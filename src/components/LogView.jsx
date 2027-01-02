import ZeppImport, { ZeppStats } from "./ZeppImport.jsx";
import { takesWeight, weightText } from "../lib/weight.js";
import { syncText } from "./SyncPage.jsx";
import { groupByDay, hasStrength, saunaTime } from "../lib/log.js";

const time = (at) => new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const date = (d) => new Date(d).toLocaleDateString([], { weekday: "long", month: "short", day: "numeric", year: "numeric" });

export default function LogView({ log, byId, onRemove, onSnapshot, sauna, onSaunaTime, onWeight, sync }) {
  // Recent cardio, and workouts' strength parts, with no snapshot yet
  const strength = (e) => e.type === "start" && (!byId[e.sessionId] || hasStrength(byId[e.sessionId]));
  const targets = log.filter((e) => !e.stats && (strength(e) || (e.type === "exercise" && e.section === "Cardio"))).slice(-30).reverse()
    .map((e) => ({ id: e.id, strength: e.type === "start", day: new Date(e.at).toDateString(), label: `${e.type === "start" ? "Strength part" : e.name} · ${e.session}, ${new Date(e.at).toLocaleDateString([], { month: "short", day: "numeric" })}` }));
  const days = groupByDay(log);
  const workouts = log.filter((e) => e.type === "workout").length;
  const checked = log.filter((e) => e.type === "exercise").length;
  return (
    <div className="log">
      <header className="hero">
        <div className="eyebrow"><span className="pulse" />Training history</div>
        <h1>Log</h1>
        <p className="muted small">
          {log.length
            ? `${workouts} completed workout${workouts === 1 ? "" : "s"} · ${checked} exercise${checked === 1 ? "" : "s"} checked off.`
            : "Nothing logged yet. Start a workout or check off an exercise and it will appear here."}
          {" "}{sync.conn ? syncText(sync) : "Saved only in this browser."}{(!sync.conn || sync.error) && <> <a href="#/sync">{sync.conn ? "Sync settings" : "Set up sync"}</a></>}
        </p>
        <ZeppImport targets={targets} onSave={onSnapshot} />
        {sauna && <p className="small">Sauna stopwatch {sauna.startedAt ? "running" : "paused"}. Its time is saved here when you press Stop. <a href={`#/s/${sauna.sessionId}`}>Go to the stopwatch</a></p>}
      </header>
      {days.map(({ day, groups }) => (
        <section key={day}>
          <h2>{date(day)}</h2>
          {groups.map((events) => {
            const s = events[events.length - 1];
            const done = events.findLast((e) => e.type === "workout");
            const starts = events.filter((e) => e.type === "start");
            const exercises = events.filter((e) => e.type === "exercise");
            return (
              <article key={s.sessionId} className="panel">
                <div className="row between gap">
                  <div>
                    <div className="sc-title">{byId[s.sessionId] ? <a href={`#/s/${s.sessionId}`}>{s.session}</a> : s.session}</div>
                    <div className="muted small">{s.week ? `Week ${s.week} · ` : ""}{exercises.length} exercise{exercises.length === 1 ? "" : "s"}</div>
                  </div>
                  <button className="btn xs ghost" aria-label={`Remove ${s.session} on ${date(day)} from the log`}
                    onClick={() => { if (confirm(`Remove "${s.session}" on ${date(day)} from the log?`)) onRemove(events.map((e) => e.id)); }}>Remove</button>
                </div>
                {starts.map((e) => <div key={e.id} className="log-start">Started · {time(e.at)}</div>)}
                {starts.filter((e) => e.stats).map((e) => (
                  <div key={`${e.id}-zepp`} className="log-strength"><span className="small">Strength part</span><ZeppStats stats={e.stats} /></div>
                ))}
                {done && <div className="log-done">✓ Workout complete{done.done < done.total ? ` · ${done.done} of ${done.total} exercises` : ""} · {time(done.at)}</div>}
                <ul className="log-items">
                  {exercises.map((e) => (
                    <li key={e.id} className={e.stats ? "with-stats" : ""}>
                      {e.section === "Sauna" ? (
                        <span>{e.name}{e.dose && `: ${saunaTime(e.dose)}`}
                          <button className="btn xs ghost sauna-time" onClick={() => onSaunaTime(e)}>{e.dose ? "Edit time" : "Add time"}</button>
                        </span>
                      ) : (
                        <span>{e.name}{e.weight && `: ${weightText(e)}`}<span className="muted small">{[e.section, e.dose].filter(Boolean).join(" · ")}</span>
                          {(e.weight || takesWeight(e)) && <button className="btn xs ghost sauna-time" aria-label={`${e.weight ? "Edit" : "Add"} weight for ${e.name}`} onClick={() => onWeight(e)}>{e.weight ? "Edit weight" : "Add weight"}</button>}
                        </span>
                      )}
                      <time className="muted small" dateTime={e.at}>{time(e.at)}</time>
                      {e.stats && <ZeppStats stats={e.stats} />}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}
