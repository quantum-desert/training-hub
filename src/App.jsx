import { useEffect, useMemo, useRef, useState } from "react";
import WeekView from "./components/WeekView.jsx";
import SessionView from "./components/SessionView.jsx";
import Library from "./components/Library.jsx";
import GenerateView from "./components/GenerateView.jsx";
import LogView from "./components/LogView.jsx";
import TrendsView from "./components/TrendsView.jsx";
import { appendTo } from "./lib/generate.js";
import { RestTimer } from "./components/Timers.jsx";
import { DONE, WORKOUT, addCardio, canResume, clearChecks, mergeLogs, askSaunaTime, removeEvents, saunaSection, setDose, setStats, startEvent, startWorkout, toggleCheck } from "./lib/log.js";
import { lastWeight, parseWeight, setWeight, weightText } from "./lib/weight.js";
import { mmss } from "./lib/zepp.js";
import { PasswordPage, PasswordPrompt } from "./components/Password.jsx";
import { hasLock, isUnlocked, lockAgain } from "./lib/lock.js";
import SyncPage from "./components/SyncPage.jsx";
import { useSync } from "./lib/useSync.js";
import { useTheme } from "./lib/theme.js";
import { DEFAULTS_BY_ID, clone, exportAll, load, mergeSessions, newId, save } from "./lib/store.js";

function useHashRoute() {
  const read = () => (typeof window === "undefined" ? "/" : window.location.hash.replace(/^#/, "") || "/");
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return [route, (r) => { window.location.hash = r; }];
}

export default function App({ initialRoute }) {
  const [hashRoute, go] = useHashRoute();
  const route = initialRoute || hashRoute;
  const [stored, setStored] = useState(() => load("sessions", {}));
  const [checks, setChecksAll] = useState(() => load("checks", {}));
  const [log, setLogState] = useState(() => load("log", []));
  const [activeId, setActiveState] = useState(() => load("active", null)); // session of the workout in progress
  const [sauna, setSaunaState] = useState(() => load("sauna", null)); // stopwatch: { sessionId, startedAt | null, banked } in ms
  const [draft, setDraft] = useState({ prompt: "", result: null }); // Generate page, kept while the app is open
  const [light, setLight] = useTheme();
  const [waiting, setWaiting] = useState(null); // edit held back until the password is entered
  const [, refresh] = useState(0);
  const [weekAB, setWeekABState] = useState(() => load("weekAB", "A"));

  const sessions = useMemo(() => mergeSessions(stored), [stored]);
  const byId = useMemo(() => Object.fromEntries(sessions.map((s) => [s.id, s])), [sessions]);
  const customs = sessions.filter((s) => !DEFAULTS_BY_ID[s.id]);

  const usedIn = useMemo(() => {
    const m = {};
    for (const s of sessions) for (const sec of s.sections) for (const it of sec.items) {
      if (!it.ex) continue;
      const tag = `${s.day.slice(0, 3)}${s.week ? " " + s.week : ""} · ${sec.label}`;
      (m[it.ex] ||= []).includes(tag) || m[it.ex].push(tag);
    }
    return m;
  }, [sessions]);

  // What was last saved, up to date at once. State only catches up on the next render,
  // which is too late for sync to compare against.
  const saved = useRef({ sessions: stored, log, checks });
  const persist = (next) => { saved.current = { ...saved.current, sessions: next }; setStored(next); save("sessions", next); };
  const persistChecks = (next) => { saved.current = { ...saved.current, checks: next }; setChecksAll(next); save("checks", next); };
  const persistLog = (next) => { saved.current = { ...saved.current, log: next }; setLogState(next); save("log", next); };
  const setActive = (id) => { setActiveState(id); save("active", id); };
  const setSauna = (s) => { setSaunaState(s); save("sauna", s); };
  const setWeekAB = (w) => { setWeekABState(w); save("weekAB", w); };

  const sync = useSync(saved, (s) => { persist(s.sessions); persistLog(s.log); persistChecks(s.checks); }, !!waiting, [stored, log, checks]);

  // Wrap everything that changes the plan or the log, and exports. Theme and the A/B week are view settings.
  const guard = (fn) => (...args) => (isUnlocked() ? fn(...args) : setWaiting(() => () => fn(...args)));

  const saveSession = (s) => persist({ ...stored, [s.id]: s });
  const resetSession = (id) => { const n = { ...stored }; delete n[id]; persist(n); persistChecks({ ...checks, [id]: clearChecks(checks[id] || {}) }); };
  const duplicate = (s) => {
    const copy = { ...clone(s), id: newId(), title: `${s.title} (copy)`, day: "Custom", slot: "Your session", week: undefined };
    persist({ ...stored, [copy.id]: copy });
    go(`/s/${copy.id}`);
  };
  const newBlank = () => {
    const s = {
      id: newId(), day: "Custom", slot: "Your session", title: "New session", focus: "", equipment: "", coachNote: "",
      sections: [{ id: "warmup", label: "Warm-up", minutes: 6, kind: "warmup", items: [] }],
    };
    persist({ ...stored, [s.id]: s });
    go(`/s/${s.id}`);
  };

  // The plan alone is safe to share. The backup also holds the training log.
  const exportEdits = (withLog) => {
    const blob = new Blob([exportAll({ sessions: stored, weekAB, ...(withLog && { log }) })], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `engine-room-${withLog ? "PRIVATE-backup" : "plan"}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const importEdits = async (file) => {
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "training-hub" || typeof data.sessions !== "object") throw new Error("Not an Engine Room export");
      if (!confirm(`Replace your current edits with ${Object.keys(data.sessions).length} session(s) from this file? Its log entries are added to yours.`)) return;
      persist(data.sessions);
      if (data.weekAB) setWeekAB(data.weekAB);
      if (Array.isArray(data.log)) persistLog(mergeLogs(load("log", []), data.log));
    } catch (e) {
      alert(`Couldn't import: ${e.message}`);
    }
  };

  const active = byId[activeId];
  // Stop the sauna stopwatch and log its time. Takes and returns { log, checks } so
  // it can be combined with whatever else is being saved.
  const stopSauna = (state) => {
    const s = byId[sauna?.sessionId];
    if (sauna) setSauna(null);
    const ms = sauna ? sauna.banked + (sauna.startedAt ? Date.now() - sauna.startedAt : 0) : 0;
    if (!s || ms < 1000) return state;
    const sec = saunaSection(s);
    const ck = state.checks[s.id] || {};
    if (ck[`${sec.id}:${DONE}`]) return state;
    const n = toggleCheck({ log: state.log, checks: ck, session: s, sec, index: DONE, dose: mmss(Math.floor(ms / 1000)) });
    return { log: n.log, checks: { ...state.checks, [s.id]: n.checks } };
  };
  const commit = (state) => { persistLog(state.log); persistChecks(state.checks); };
  // Make a workout the open one, closing any other.
  const begin = (s) => {
    const state = sauna && sauna.sessionId !== s.id ? stopSauna({ log, checks }) : { log, checks };
    const n = startWorkout({ log: state.log, checks: state.checks[s.id] || {}, session: s });
    setActive(s.id);
    return { log: n.log, checks: { ...state.checks, [s.id]: n.checks } };
  };
  const okToSwitch = (s) => !active || active.id === s.id || confirm(`Close "${active.title}" and start "${s.title}"?`);

  const okToAdd = (stats, id) => !log.some((e) => e.id !== id && e.stats && e.stats.at === stats.at && e.stats.seconds === stats.seconds)
    || confirm("This Zepp workout is already in your log. Add it again?");

  let body;
  const viewing = route === "/session" ? active : byId[route.match(/^\/s\/(.+)$/)?.[1]];
  if (viewing) {
    const s = viewing;
    const isActive = s.id === active?.id;
    const ck = checks[s.id] || {};
    const toggle = (sec, index, stats, dose) => {
      // Checking something off starts the workout if it isn't in progress.
      let state = { log, checks };
      if (!isActive && !ck[sec ? `${sec.id}:${index}` : WORKOUT]) {
        if (!okToSwitch(s)) return { log, checks };
        state = begin(s);
      }
      const n = toggleCheck({ log: state.log, checks: state.checks[s.id] || {}, session: s, sec, index, dose });
      if (stats) n.log = setStats(n.log, n.checks[`${sec.id}:${index}`], stats);
      return { log: n.log, checks: { ...state.checks, [s.id]: n.checks } };
    };
    body = (
      <SessionView
        key={s.id}
        session={s}
        customized={!!stored[s.id]}
        userMade={!DEFAULTS_BY_ID[s.id]}
        guard={guard}
        onSave={guard(saveSession)}
        onReset={guard(() => resetSession(s.id))}
        onDuplicate={guard(() => duplicate(s))}
        onDelete={guard(() => { resetSession(s.id); if (isActive) setActive(null); if (sauna?.sessionId === s.id) setSauna(null); go("/"); })}
        checks={ck}
        startedAt={isActive ? startEvent(log, ck)?.at : undefined}
        active={isActive}
        resumable={canResume(log, ck)}
        onStart={guard(() => {
          if (!okToSwitch(s)) return;
          commit(begin(s));
        })}
        onClose={guard(() => { commit(stopSauna({ log, checks })); setActive(null); })}
        sauna={sauna?.sessionId === s.id ? sauna : null}
        onSauna={guard((action) => {
          if (action === "stop") return commit(stopSauna({ log, checks }));
          if (action === "pause") return setSauna({ ...sauna, startedAt: null, banked: sauna.banked + Date.now() - sauna.startedAt });
          if (!isActive) {
            if (!okToSwitch(s)) return;
            commit(begin(s));
          }
          setSauna({ sessionId: s.id, startedAt: Date.now(), banked: sauna?.sessionId === s.id ? sauna.banked : 0 });
        })}
        doseFor={(sec) => log.find((e) => e.id === ck[`${sec.id}:${DONE}`])?.dose}
        strength={startEvent(log, ck)?.stats}
        onStrength={guard((stats) => {
          const id = startEvent(log, ck)?.id;
          if (id && (!stats || okToAdd(stats, id))) persistLog(setStats(log, id, stats));
        })}
        entryFor={(sec, index) => log.find((e) => e.id === ck[`${sec.id}:${index}`])}
        lastFor={(ex, id) => lastWeight(log, ex, id)}
        onWeight={guard((id, w) => persistLog(setWeight(log, id, w)))}
        setChecks={guard((c) => persistChecks({ ...checks, [s.id]: c }))}
        completion={log.find((e) => e.id === ck[WORKOUT])}
        onToggle={guard((sec, index) => {
          let dose;
          // Ticking the sauna by hand: ask how long it was
          if (sec?.kind === "sauna" && !ck[`${sec.id}:${index}`]) {
            dose = askSaunaTime(sec.minutes ? "15" : "");
            if (dose == null) return;
          }
          commit(toggle(sec, index, undefined, dose));
        })}
        statsFor={(sec) => log.find((e) => e.id === ck[`${sec.id}:${DONE}`])?.stats}
        onStats={guard((sec, stats) => {
          const id = ck[`${sec.id}:${DONE}`];
          if (!okToAdd(stats, id)) return;
          if (id) persistLog(setStats(log, id, stats));
          else commit(toggle(sec, DONE, stats)); // a snapshot means it was done
        })}
        onFinish={guard(() => { commit(stopSauna(toggle())); setActive(null); go("/log"); })}
        usedIn={usedIn}
      />
    );
  } else if (route === "/session") {
    body = (
      <header className="hero">
        <div className="eyebrow">Session</div>
        <h1>No session open</h1>
        <p className="muted small">Pick a workout from the week and tap Start workout. It stays here until you close it.</p>
        <div className="toolbar"><a className="btn primary" href="#/">Go to the week</a></div>
      </header>
    );
  } else if (route === "/generate") {
    const saveGenerated = (s) => { saveSession(s); setDraft({ prompt: "", result: null }); go(`/s/${s.id}`); };
    body = (
      <GenerateView
        draft={draft} setDraft={setDraft} sessions={sessions} active={active}
        onNew={guard(() => saveGenerated({ day: "Custom", slot: "Generated", ...draft.result.session, id: newId() }))}
        onReplace={guard((t) => {
          if (!confirm(`Replace the contents of "${t.title}" with this workout?${DEFAULTS_BY_ID[t.id] ? " You can go back with Reset to default." : " This can't be undone."}`)) return;
          persistChecks({ ...checks, [t.id]: clearChecks(checks[t.id] || {}) });
          saveGenerated({ ...t, ...draft.result.session });
        })}
        onAdd={guard((t) => saveGenerated(appendTo(t, draft.result, newId)))}
      />
    );
  } else if (route === "/password") {
    body = <PasswordPage />;
  } else if (route === "/sync") {
    body = <SyncPage sync={sync} guard={guard} />;
  } else if (route === "/trends") {
    body = <TrendsView log={log} byId={byId} />;
  } else if (route === "/log") {
    body = (
      <LogView sync={sync} log={log} byId={byId} sauna={byId[sauna?.sessionId] ? sauna : null}
        onWeight={guard((e) => {
          const text = prompt(`Weight for ${e.name}, like 185 lb or 80 kg. Leave empty for none.`, weightText(e));
          const w = text == null ? null : parseWeight(text, load("unit", "lb"));
          if (w) persistLog(setWeight(log, e.id, w));
          else if (text != null) alert("That isn't a weight. Use a number, like 185 or 80 kg.");
        })}
        onSaunaTime={guard((e) => { const dose = askSaunaTime(e.dose); if (dose != null) persistLog(setDose(log, e.id, dose)); })}
        onSnapshot={guard((stats, id) => okToAdd(stats, id) && persistLog(id ? setStats(log, id, stats) : addCardio(log, stats)))} onRemove={guard((ids) => {
        const n = removeEvents(log, checks, ids);
        // Removing the open workout's start discards that workout.
        if (active && ids.includes(startEvent(log, checks[active.id] || {})?.id)) { setActive(null); if (sauna?.sessionId === active.id) setSauna(null); }
        persistLog(n.log);
        persistChecks(n.checks);
      })} />
    );
  } else if (route === "/library") {
    body = (
      <div className="lib-page">
        <header className="hero">
          <div className="eyebrow"><span className="pulse" />Exercise repository</div>
          <h1>Library</h1>
          <p className="muted small">Tap an exercise for notes, cautions and where it's used in the plan.</p>
        </header>
        <Library usedIn={usedIn} />
      </div>
    );
  } else {
    body = (
      <WeekView byId={byId} weekAB={weekAB} setWeekAB={setWeekAB} stored={stored} customs={customs}
        light={light} setLight={setLight} go={go} onNew={guard(newBlank)} onExport={guard(exportEdits)} onImport={guard(importEdits)}
        sync={sync} lock={hasLock() && (isUnlocked() ? "open" : "locked")} onLock={() => { lockAgain(); refresh((n) => n + 1); }} onUnlock={guard(() => refresh((n) => n + 1))} />
    );
  }

  const tab = route === "/library" ? "lib" : route === "/log" ? "log" : route === "/trends" ? "trends" : route === "/generate" ? "gen" : route === "/session" || (viewing && viewing.id === active?.id) ? "s" : "week";
  return (
    <>
      <nav className="nav">
        <a href="#/" className={tab === "week" ? "on" : ""}>Week</a>
        <a href="#/library" className={tab === "lib" ? "on" : ""}>Library</a>
        <a href="#/generate" className={tab === "gen" ? "on" : ""}>Generate</a>
        <a href="#/log" className={tab === "log" ? "on" : ""}>Log</a>
        <a href="#/trends" className={tab === "trends" ? "on" : ""}>Trends</a>
        <a href="#/session" className={`${tab === "s" ? "on" : ""} ${active ? "" : "none"}`}>
          {active ? <><span className="live" />Session</> : "No session"}
        </a>
      </nav>
      <main>{body}</main>
      {(active || viewing) && <RestTimer />}
      {waiting && <PasswordPrompt onCancel={() => setWaiting(null)} onOpen={() => { setWaiting(null); waiting(); }} />}
    </>
  );
}
