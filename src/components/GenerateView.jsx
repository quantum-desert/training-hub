import { useState } from "react";
import { generateWorkout } from "../lib/generate.js";
import { EX_BY_ID } from "../lib/store.js";

const EXAMPLES = [
  "45 min upper body, dumbbells only, no overhead",
  "Legs with a bad knee, 60 min",
  "20 min bodyweight circuit",
  "4x4 intervals and core, 50 min",
  "Pull-ups, farmer carries and 20 min bike",
  "Mobility, 20 min",
];
const newSeed = () => Math.floor(Math.random() * 1e9) + 1;
const nameOf = (s) => `${s.day}${s.week ? ` ${s.week}` : ""} · ${s.title}`;

export default function GenerateView({ draft, setDraft, sessions, active, onNew, onReplace, onAdd }) {
  const [targetId, setTargetId] = useState(active?.id || sessions[0].id);
  const target = sessions.find((s) => s.id === targetId) || sessions[0];
  const { prompt, result } = draft;
  const run = (text) => { if (text.trim()) setDraft({ prompt: text, result: generateWorkout(text, newSeed()) }); };

  return (
    <div className="generate">
      <header className="hero">
        <div className="eyebrow"><span className="pulse" />Built from the library</div>
        <h1>Generate</h1>
        <p className="muted small">Describe the workout: time, focus, equipment, exercises you want, things to avoid. It picks up keywords and follows your plan's knee and spine rules.</p>
      </header>

      <form className="panel" onSubmit={(e) => { e.preventDefault(); run(prompt); }}>
        <label>Prompt
          <textarea rows={3} value={prompt} placeholder={`e.g. ${EXAMPLES[0]}`} onChange={(e) => setDraft({ ...draft, prompt: e.target.value })} />
        </label>
        <button className="btn primary" type="submit" disabled={!prompt.trim()}>Generate</button>
        {!result && (
          <div className="gen-tags" style={{ marginTop: 14 }}>
            {EXAMPLES.map((x) => <button key={x} type="button" className="btn xs ghost" onClick={() => run(x)}>{x}</button>)}
          </div>
        )}
      </form>

      {result && (
        <>
          <section className="panel" aria-live="polite">
            <div className="sc-title">{result.session.title}</div>
            <div className="muted small">~{result.session.minutes} min · {result.session.equipment}</div>
            <div className="gen-tags" style={{ marginTop: 10 }}>
              {result.understood.map((u) => <span key={u} className="tag">{u}</span>)}
            </div>
            {result.ignored.length > 0 && <p className="caution small">Not understood, so ignored: {result.ignored.join(", ")}</p>}
            {result.short && <p className="caution small">Shorter than the {result.short} min you asked for: the library ran out of matching exercises.</p>}
            <ol className="gen-secs">
              {result.session.sections.map((sec) => (
                <li key={sec.id}>
                  <strong>{sec.label}</strong> <span className="muted small">{sec.minutes} min{sec.rounds > 1 ? ` · ${sec.rounds} rounds` : ""}</span>
                  <ul>
                    {sec.items.map((it, i) => <li key={i}><span>{EX_BY_ID[it.ex].name}</span><span>{it.sets ? `${it.sets} × ` : ""}{it.detail}</span></li>)}
                  </ul>
                </li>
              ))}
            </ol>
            <button className="btn sm" onClick={() => run(prompt)}>Try another version</button>
          </section>

          <section className="panel gen-actions">
            <h2>Use this workout</h2>
            <div><button className="btn primary" onClick={onNew}>Save as new workout</button></div>
            <div>
              <label>Or change an existing workout
                <select value={target.id} onChange={(e) => setTargetId(e.target.value)}>
                  {sessions.map((s) => <option key={s.id} value={s.id}>{nameOf(s)}{s.id === active?.id ? " (open now)" : ""}</option>)}
                </select>
              </label>
              <div className="row gap wrap">
                <button className="btn" onClick={() => onAdd(target)}>Add to it</button>
                <button className="btn" onClick={() => onReplace(target)}>Replace it</button>
              </div>
            </div>
            <div><button className="btn ghost" onClick={() => setDraft({ prompt: "", result: null })}>Discard</button></div>
          </section>
        </>
      )}
    </div>
  );
}
