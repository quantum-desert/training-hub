import { useState } from "react";
import { generateWorkout, parsePrompt } from "../lib/generate.js";
import { EXAMPLES, GUIDE, suggestPrompts, understoodAnything } from "../lib/prompts.js";
import { EX_BY_ID } from "../lib/store.js";

const newSeed = () => Math.floor(Math.random() * 1e9) + 1;
const nameOf = (s) => `${s.day}${s.week ? ` ${s.week}` : ""} · ${s.title}`;

export default function GenerateView({ draft, setDraft, sessions, active, onNew, onReplace, onAdd }) {
  const [targetId, setTargetId] = useState(active?.id || sessions[0].id);
  const target = sessions.find((s) => s.id === targetId) || sessions[0];
  const [showGuide, setShowGuide] = useState(!draft.result);
  const { prompt, result, missed } = draft;
  const run = (text) => {
    if (!text.trim()) return;
    const spec = parsePrompt(text);
    // Nothing recognised: suggest something instead of inventing a workout
    const missed = spec.ignored.length > 0 && !understoodAnything(spec);
    setDraft({ prompt: text, missed, suggestions: suggestPrompts(text), result: missed ? null : generateWorkout(text, newSeed()) });
    setShowGuide(missed);
  };
  const append = (phrase) => setDraft({ ...draft, prompt: prompt.trim() ? `${prompt.trim().replace(/,$/, "")}, ${phrase}` : phrase });
  const suggestions = draft.suggestions?.length > 0 && (
    <div className="gen-try">
      <span className="small">Try</span>
      {draft.suggestions.map((s) => <button key={s} type="button" className="btn gen-phrase" onClick={() => run(s)}>“{s}”</button>)}
    </div>
  );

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
        {missed && (
          <div role="status">
            <p className="caution">I didn't understand that prompt, so there's no workout yet.</p>
            {suggestions}
          </div>
        )}
        <button type="button" className="btn ghost gen-toggle" aria-expanded={showGuide} onClick={() => setShowGuide(!showGuide)}>
          {showGuide ? "Hide what you can type" : "What you can type"}
        </button>
        {showGuide && (
          <div className="gen-guide">
            <h3>Examples <span className="muted small">tap to generate</span></h3>
            <div className="gen-tags">{EXAMPLES.map((x) => <button key={x} type="button" className="btn gen-phrase" onClick={() => run(x)}>{x}</button>)}</div>
            <h3>Mix your own <span className="muted small">tap to add to the prompt</span></h3>
            {GUIDE.map(([label, phrases]) => (
              <div key={label} role="group" aria-label={label}>
                <div className="k">{label}</div>
                <div className="gen-tags">{phrases.map((x) => <button key={x} type="button" className="btn gen-phrase" onClick={() => append(x)}>{x}</button>)}</div>
              </div>
            ))}
            <p className="muted small">You can also name any exercise in the <a href="#/library">Library</a>. A time next to a cardio word sets the cardio time; any other time is the whole workout.</p>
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
            {suggestions}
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
            <div><button className="btn ghost" onClick={() => { setDraft({ prompt: "", result: null }); setShowGuide(true); }}>Discard</button></div>
          </section>
        </>
      )}
    </div>
  );
}
