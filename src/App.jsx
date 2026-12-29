import { useEffect, useMemo, useState } from "react";
import WeekView from "./components/WeekView.jsx";
import SessionView from "./components/SessionView.jsx";
import Library from "./components/Library.jsx";
import LogView from "./components/LogView.jsx";
import { mergeLogs, removeEvents, toggleCheck } from "./lib/log.js";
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
  const [light, setLight] = useTheme();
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

  const persist = (next) => { setStored(next); save("sessions", next); };
  const persistChecks = (next) => { setChecksAll(next); save("checks", next); };
  const persistLog = (next) => { setLogState(next); save("log", next); };
  const setWeekAB = (w) => { setWeekABState(w); save("weekAB", w); };

  const saveSession = (s) => persist({ ...stored, [s.id]: s });
  const resetSession = (id) => { const n = { ...stored }; delete n[id]; persist(n); persistChecks({ ...checks, [id]: {} }); };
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

  const exportEdits = () => {
    const blob = new Blob([exportAll({ sessions: stored, weekAB, log })], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `training-hub-edits-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const importEdits = async (file) => {
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "training-hub" || typeof data.sessions !== "object") throw new Error("Not a Training Hub export");
      if (!confirm(`Replace your current edits with ${Object.keys(data.sessions).length} session(s) from this file? Its log entries are added to yours.`)) return;
      persist(data.sessions);
      if (data.weekAB) setWeekAB(data.weekAB);
      if (Array.isArray(data.log)) persistLog(mergeLogs(log, data.log));
    } catch (e) {
      alert(`Couldn't import: ${e.message}`);
    }
  };

  let body;
  const m = route.match(/^\/s\/(.+)$/);
  if (m && byId[m[1]]) {
    const s = byId[m[1]];
    const ck = checks[s.id] || {};
    body = (
      <SessionView
        key={s.id}
        session={s}
        customized={!!stored[s.id]}
        userMade={!DEFAULTS_BY_ID[s.id]}
        onSave={saveSession}
        onReset={() => resetSession(s.id)}
        onDuplicate={() => duplicate(s)}
        onDelete={() => { resetSession(s.id); go("/"); }}
        checks={ck}
        setChecks={(c) => persistChecks({ ...checks, [s.id]: c })}
        onToggle={(sec, index) => {
          const n = toggleCheck({ log, checks: ck, session: s, sec, index });
          persistLog(n.log);
          persistChecks({ ...checks, [s.id]: n.checks });
        }}
        usedIn={usedIn}
      />
    );
  } else if (route === "/log") {
    body = (
      <LogView log={log} byId={byId} onRemove={(ids) => {
        const n = removeEvents(log, checks, ids);
        persistLog(n.log);
        persistChecks(n.checks);
      }} />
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
        light={light} setLight={setLight} go={go} onNew={newBlank} onExport={exportEdits} onImport={importEdits} />
    );
  }

  const tab = route === "/library" ? "lib" : route === "/log" ? "log" : route.startsWith("/s/") ? "s" : "week";
  return (
    <>
      <nav className="nav">
        <a href="#/" className={tab === "week" ? "on" : ""}>Week</a>
        <a href="#/library" className={tab === "lib" ? "on" : ""}>Library</a>
        <a href="#/log" className={tab === "log" ? "on" : ""}>Log</a>
        {tab === "s" && <span className="crumb">Session</span>}
      </nav>
      <main>{body}</main>
    </>
  );
}
