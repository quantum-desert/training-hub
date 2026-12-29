import { groupByDay } from "../lib/log.js";

const time = (at) => new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const date = (d) => new Date(d).toLocaleDateString([], { weekday: "long", month: "short", day: "numeric", year: "numeric" });

export default function LogView({ log, byId, onRemove }) {
  const days = groupByDay(log);
  const workouts = log.filter((e) => e.type === "workout").length;
  return (
    <div className="log">
      <header className="hero">
        <div className="eyebrow"><span className="pulse" />Training history</div>
        <h1>Log</h1>
        <p className="muted small">
          {log.length
            ? `${workouts} completed workout${workouts === 1 ? "" : "s"} · ${log.length - workouts} exercises checked off. Saved in this browser.`
            : "Nothing logged yet. Check off an exercise in a session and it will appear here."}
        </p>
      </header>
      {days.map(({ day, groups }) => (
        <section key={day}>
          <h2>{date(day)}</h2>
          {groups.map((events) => {
            const s = events[events.length - 1];
            const done = events.findLast((e) => e.type === "workout");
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
                {done && <div className="log-done">✓ Workout complete · {time(done.at)}</div>}
                <ul className="log-items">
                  {exercises.map((e) => (
                    <li key={e.id}>
                      <span>{e.name}<span className="muted small">{[e.section, e.dose].filter(Boolean).join(" · ")}</span></span>
                      <time className="muted small" dateTime={e.at}>{time(e.at)}</time>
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
