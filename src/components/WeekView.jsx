import { useRef } from "react";
import { GOALS, PRINCIPLES, WEEK } from "../data/plan.js";
import { syncText } from "./SyncPage.jsx";
import { DEFAULTS_BY_ID, sessionCardio, sessionMinutes } from "../lib/store.js";

// The same mark is in the icon files in public/.
const Logo = () => (
  <svg className="logo" viewBox="0 0 96 96" aria-hidden="true">
    <rect width="96" height="96" rx="20" />
    <path d="M23 68A29 29 0 1 1 73 68" />
    <path className="needle" d="M48 54L63 39" />
    <circle cx="48" cy="54" r="5" />
  </svg>
);

function SessionCard({ s, slot, onOpen, edited }) {
  const c = sessionCardio(s);
  return (
    <button className="session-card" onClick={onOpen}>
      <div className="row between">
        <span className="eyebrow">{s.day}{s.week ? ` · Week ${s.week}` : ""}</span>
        {edited && <span className="tag tag-edited">Edited</span>}
      </div>
      <div className="sc-title">{s.title}</div>
      <div className="muted small">{slot || s.slot}</div>
      <div className="sc-focus">{s.focus}</div>
      <div className="sc-stats">
        <span><b>{sessionMinutes(s)}</b> min</span>
        <span><b>{c.z2}</b> Z2</span>
        {c.hard > 0 && <span><b>{c.hard}</b> hard</span>}
        {s.sections.some((x) => x.kind === "sauna") && <span>sauna</span>}
      </div>
    </button>
  );
}

export default function WeekView({ byId, weekAB, setWeekAB, stored, customs, light, setLight, go, onNew, onExport, onImport, sync, lock, onLock, onUnlock }) {
  const fileRef = useRef(null);
  const resolve = (ref) => byId[typeof ref === "string" ? ref : ref[weekAB]];
  const planned = WEEK.filter((d) => d.type === "session").map((d) => resolve(d.session));
  const totals = planned.reduce((a, s) => {
    const c = sessionCardio(s);
    return { z2: a.z2 + c.z2, hard: a.hard + c.hard, min: a.min + sessionMinutes(s) };
  }, { z2: 0, hard: 0, min: 0 });
  const optionalZ2 = 2 * 40;
  const target = 150;
  const pct = (v) => `${Math.min(100, (v / target) * 100)}%`;

  return (
    <div className="week">
      <header className="hero">
        <div className="row between center-v">
          <div className="eyebrow"><span className="pulse" />Weekly template</div>
          <label className="check"><input type="checkbox" checked={light} onChange={(e) => setLight(e.target.checked)} />Light theme</label>
        </div>
        <h1 className="brand"><Logo />Engine Room</h1>
        <ul className="goals">
          {GOALS.map((g) => <li key={g.rank}><span className="k">{g.rank}</span>{g.text}</li>)}
        </ul>
      </header>

      <section className="panel">
        <div className="row between center-v wrap gap">
          <h2>This week</h2>
          <div className="seg" role="group" aria-label="Saturday rotation">
            <span className="muted small">Saturday</span>
            {["A", "B"].map((w) => (
              <button key={w} className={`chip ${weekAB === w ? "on" : ""}`} onClick={() => setWeekAB(w)}>
                Week {w} · {w === "A" ? "Front squat" : "Trap bar"}
              </button>
            ))}
          </div>
        </div>
        <ol className="days">
          {WEEK.map((d) => {
            const s = d.type === "session" ? resolve(d.session) : null;
            return (
              <li key={d.day} className={`day d-${d.type}`}>
                <span className="day-name">{d.day}</span>
                {s ? (
                  <button className="day-link" onClick={() => go(`/s/${s.id}`)}>{s.title}<span className="muted small">{d.slot}</span></button>
                ) : (
                  <span>{d.label}{d.note && <span className="muted small">{d.note}</span>}</span>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="cards">
        {WEEK.filter((d) => d.type === "session").map((d) => {
          const s = resolve(d.session);
          return <SessionCard key={d.day} s={s} slot={d.slot} edited={!!stored[s.id]} onOpen={() => go(`/s/${s.id}`)} />;
        })}
      </div>

      <section className="panel">
        <h2>Weekly cardio</h2>
        <div className="volume">
          <div className="vol-bar" aria-label={`Zone 2: ${totals.z2} of ${target} minutes from sessions`}>
            <div className="vol-fill z2" style={{ width: pct(totals.z2) }} />
            <div className="vol-fill opt" style={{ left: pct(totals.z2), width: pct(optionalZ2) }} />
          </div>
          <div className="vol-legend small">
            <span><i className="sw z2" />Sessions: {totals.z2} min Zone 2</span>
            <span><i className="sw opt" />Optional off-days: up to {optionalZ2} min</span>
            <span><i className="sw hard" />Hard: {totals.hard} min</span>
            <span className="muted">Target {target}+ min Zone 2 · ~{totals.min} min planned training</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>More sessions</h2>
        <div className="cards">
          <SessionCard s={byId["trap-db"]} edited={!!stored["trap-db"]} onOpen={() => go("/s/trap-db")} />
          <SessionCard s={byId.ruck} edited={!!stored.ruck} onOpen={() => go("/s/ruck")} />
          <SessionCard s={byId.benchmark} edited={!!stored.benchmark} onOpen={() => go("/s/benchmark")} />
          {(weekAB === "A" ? [byId["sat-b"]] : [byId["sat-a"]]).map((s) => (
            <SessionCard key={s.id} s={s} edited={!!stored[s.id]} onOpen={() => go(`/s/${s.id}`)} />
          ))}
          {customs.map((s) => <SessionCard key={s.id} s={s} edited onOpen={() => go(`/s/${s.id}`)} />)}
        </div>
        <button className="btn sm" onClick={onNew}>+ New blank session</button>
      </section>

      <section className="panel">
        <h2>How the plan works</h2>
        <dl className="principles">
          {PRINCIPLES.map((p) => (
            <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>
          ))}
        </dl>
      </section>

      <section className="panel">
        <h2>Your data</h2>
        <p className="muted small">
          {sync.conn ? "Your edits and workout log are saved in this browser and synced to your private GitHub repository." : "Your edits and workout log are saved only in this browser. Turn on sync to have them in your other browsers too."} <b>Back up everything</b> includes your log and heart rate data, so keep that file private. <b>Export plan only</b> has just your workouts and notes, to share or send to Claude for the default plan.
          {Object.keys(stored).length > 0 ? ` ${Object.keys(stored).length} session(s) changed.` : " No changes yet."}
        </p>
        <div className="row gap wrap">
          <button className="btn sm" onClick={() => onExport(true)}>Back up everything</button>
          <button className="btn sm ghost" onClick={() => onExport(false)}>Export plan only</button>
          <button className="btn sm ghost" onClick={() => fileRef.current?.click()}>Import</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ""; }} />
        </div>
        <div className="toolbar small">
          <span className="muted">{sync.conn ? syncText(sync) : "Sync is off."}</span>
          {sync.conn && <button className="btn sm ghost" disabled={sync.running} onClick={sync.sync}>Sync now</button>}
          <a className="btn sm ghost" href="#/sync">{sync.conn ? "Sync settings" : "Set up sync"}</a>
        </div>
        <div className="toolbar small">
          <span className="muted">{lock === "locked" ? "Edits and exports are locked." : lock === "open" ? "Edits and exports are unlocked until you close this page." : "No edit password is set."}</span>
          {lock && <button className="btn sm ghost" onClick={lock === "locked" ? onUnlock : onLock}>{lock === "locked" ? "Unlock" : "Lock now"}</button>}
          <a className="btn sm ghost" href="#/password">{lock ? "Change password" : "Set password"}</a>
        </div>
      </section>
      <footer className="muted small foot">Default plan: {Object.keys(DEFAULTS_BY_ID).length} sessions.</footer>
    </div>
  );
}
