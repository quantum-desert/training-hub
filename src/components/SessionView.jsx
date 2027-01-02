import { useState } from "react";
import { EX_BY_ID, clone, sessionCardio, sessionMinutes } from "../lib/store.js";
import { DONE, clearChecks, hasStrength, isTimed, progress, remapChecks, saunaSection, saunaTime, tickKeys } from "../lib/log.js";
import Library, { Flags } from "./Library.jsx";
import ZeppImport, { ZeppStats } from "./ZeppImport.jsx";
import WeightField from "./WeightField.jsx";
import { takesWeight } from "../lib/weight.js";
import { IntervalPlayer, Stopwatch, phasesFor } from "./Timers.jsx";

const KIND_BADGE = {
  anchor: "Anchor", mcgill: "McGill Big 3", knee: "Left knee", cardio: "Cardio",
  sauna: "Optional", superset: "Superset", circuit: "Circuit",
};
const KINDS = ["warmup", "anchor", "standard", "superset", "circuit", "knee", "mcgill", "cardio", "sauna", "cooldown"];

// Library notes often end with a default dose ("3×15.", "8/side."). When a
// session item uses the library note, drop those so they can't contradict the
// item's own sets and reps.
const DOSE = /(\d+\s*[×x]\s*[\dm]|^\s*\d+(\s*[–-]\s*\d+)?\s*(reps?|sec|s|min|m|\/side)\b|\d+\s*\/\s*side|^\s*\d+\s*sec)/i;
export function stripDose(note = "") {
  const parts = note.split(/(?<=\.)\s+/);
  const kept = parts.filter((p) => !DOSE.test(p));
  return (kept.length ? kept : parts).join(" ").trim();
}

function restText(r) {
  if (!r) return null;
  if (r.startsWith("→")) return "then next";
  return `↺ ${r} rest`;
}

function Item({ it, done, onToggle, edit, onEdit, onSwap, onRemove, onMove, timed, weight }) {
  const ex = EX_BY_ID[it.ex];
  const name = it.name || ex?.name || "Custom exercise";
  const note = it.note || (!it.ex ? "" : stripDose(ex?.note));
  if (edit) {
    return (
      <li className="item editing">
        <div className="item-edit-head">
          <strong>{name}</strong>
          <span className="row gap">
            <button className="btn xs ghost" onClick={() => onMove(-1)} aria-label="Move up">↑</button>
            <button className="btn xs ghost" onClick={() => onMove(1)} aria-label="Move down">↓</button>
            <button className="btn xs" onClick={onSwap}>Swap</button>
            <button className="btn xs danger" onClick={onRemove}>Remove</button>
          </span>
        </div>
        <div className="grid3">
          <label>Sets<input value={it.sets || ""} onChange={(e) => onEdit({ sets: e.target.value })} /></label>
          <label>Reps / time<input value={it.detail || ""} onChange={(e) => onEdit({ detail: e.target.value })} /></label>
          <label>Rest<input value={it.rest || ""} placeholder="e.g. 60s or →" onChange={(e) => onEdit({ rest: e.target.value })} /></label>
        </div>
        {timed && (
          <label className="small">Timer seconds
            <input type="number" min="0" value={it.seconds || ""} onChange={(e) => onEdit({ seconds: Number(e.target.value) || undefined })} />
          </label>
        )}
        <label className="small">Note<textarea rows={2} value={it.note || ""} placeholder={ex?.note} onChange={(e) => onEdit({ note: e.target.value })} /></label>
      </li>
    );
  }
  return (
    <li className={`item ${done ? "done" : ""} ${onToggle ? "tappable" : ""}`} onClick={onToggle || undefined}>
      {onToggle ? (
        <button className={`cb ${done ? "on" : ""}`} aria-pressed={done} aria-label={`Mark ${name} done`}>{done ? "✓" : ""}</button>
      ) : <span className={`zdot big z-${it.repeat ? "hard" : it.zone || "z2"}`} />}
      <div className="item-body">
        <div className="item-name">{name} <Flags flags={ex?.flags} /></div>
        <div className="item-dose">
          <span>{it.sets ? `${it.sets} × ` : ""}{it.detail}</span>
          {restText(it.rest) && <span className="muted">{restText(it.rest)}</span>}
        </div>
        {note && <div className="item-note">{note}</div>}
        {ex?.caution && <div className="caution small">{ex.caution}</div>}
        {it.alt && <div className="alt"><span className="eyebrow">Optional swap</span> {it.alt}</div>}
      </div>
      {weight}
    </li>
  );
}

export default function SessionView({ session, onSave, onReset, customized, userMade, onDuplicate, onDelete, checks, setChecks, onToggle, active, startedAt, resumable, completion, onStart, onClose, onFinish, statsFor, onStats, sauna, onSauna, doseFor, usedIn, guard, entryFor, lastFor, onWeight, strength, onStrength }) {
  const { total, done: doneCount } = progress(session, checks);
  const [edit, setEdit] = useState(false);
  const [openSec, setOpenSec] = useState(() => {
    // Coming back mid-workout: open the first section with something left to do.
    const next = session.sections.find((sec) => tickKeys(sec).some((k) => !checks[k]));
    return new Set([(doneCount > 0 && next ? next : session.sections[0])?.id]);
  });
  const [player, setPlayer] = useState(null);
  const [picker, setPicker] = useState(null); // { si, ii | null, block }

  const saunaSec = saunaSection(session);
  // While editing, show only what is really in the plan
  const cards = edit || session.sections.includes(saunaSec) ? session.sections : [...session.sections, saunaSec];
  const mins = sessionMinutes(session);
  const cardio = sessionCardio(session);

  const update = (fn) => { const s = clone(session); fn(s); onSave(s); };
  // Change a section's items; `order` keeps checks with their exercises (see remapChecks).
  const reorder = (si, order, fn) => {
    update((s) => fn(s.sections[si].items));
    setChecks(remapChecks(checks, session.sections[si].id, order));
  };
  const toggleSec = (id) => setOpenSec((o) => { const n = new Set(o); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const pick = (ex) => {
    const { si, ii } = picker;
    const order = session.sections[si].items.map((_, i) => (i === ii ? null : i));
    reorder(si, order, (items) => {
      if (ii == null) items.push({ ex: ex.id, sets: "3", detail: "10 reps" });
      else items[ii] = { ...items[ii], ex: ex.id, name: undefined, note: undefined, alt: undefined };
    });
    setPicker(null);
  };

  return (
    <div className="session">
      <header className="hero">
        <div className="eyebrow"><span className="pulse" />{session.day} · {session.slot}{session.week ? ` · Week ${session.week}` : ""}</div>
        {edit ? (
          <input className="title-input" value={session.title} onChange={(e) => update((s) => { s.title = e.target.value; })} />
        ) : <h1>{session.title}</h1>}
        <div className="meta">
          <div><span className="k">Duration</span><span>~{mins} min</span></div>
          <div><span className="k">Focus</span><span>{session.focus}</span></div>
          <div><span className="k">Cardio</span><span>{cardio.z2} Z2{cardio.hard ? ` · ${cardio.hard} hard` : ""}</span></div>
        </div>
        <div className="row gap center-v">
          <div className="bar flex"><div className="bar-fill" style={{ width: `${total ? (doneCount / total) * 100 : 0}%` }} /></div>
          <span className="muted small">{doneCount}/{total}</span>
        </div>
        <div className="toolbar workout-bar">
          {active ? (
            <>
              {!completion && (
                <button className="btn primary" onClick={() => { if (sauna || Object.keys(checks).some((k) => k.includes(":")) || confirm("Nothing is ticked. Mark the workout complete anyway?")) onFinish(); }}>Finish workout</button>
              )}
              <button className="btn" onClick={onClose}>Close session</button>
              <span className="small in-progress"><span className="live" />In progress{startedAt ? ` · started ${new Date(startedAt).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}` : ""}</span>
            </>
          ) : <button className="btn primary" onClick={onStart}>{resumable ? "Resume workout" : "Start workout"}</button>}
        </div>
        <div className="toolbar">
          {completion && <span className="tag tag-complete">✓ Completed{completion.done < completion.total ? ` · ${completion.done} of ${completion.total}` : ""}</span>}
          {completion?.manual && resumable && <button className="btn sm ghost" onClick={() => onToggle()}>Undo complete</button>}
          <button className={`btn sm ${edit ? "primary" : ""}`} onClick={() => (edit ? setEdit(false) : guard(() => setEdit(true))())}>{edit ? "Done editing" : "Edit"}</button>
          <button className="btn sm ghost" onClick={onDuplicate}>Duplicate</button>
          {doneCount > 0 && <button className="btn sm ghost" title="Your log is kept" onClick={() => setChecks(clearChecks(checks))}>Clear checks</button>}
          {customized && !userMade && <button className="btn sm ghost" onClick={() => { if (confirm("Reset this session to the default plan?")) onReset(); }}>Reset to default</button>}
          {userMade && <button className="btn sm danger" onClick={() => { if (confirm("Delete this custom session?")) onDelete(); }}>Delete</button>}
          {customized && <span className="tag tag-edited">{userMade ? "Your session" : "Edited"}</span>}
        </div>
      </header>

      <div className="timeline" role="tablist">
        {session.sections.map((s) => (
          <button key={s.id} className={`tl ${openSec.has(s.id) ? "on" : ""} k-${s.kind}`} onClick={() => toggleSec(s.id)}>
            <span className="tl-bar" /><span>{s.minutes}′</span>
          </button>
        ))}
      </div>

      <div className="sections">
        {cards.map((sec, si) => {
          const open = openSec.has(sec.id) || edit;
          const timed = isTimed(sec);
          const timedDone = timed && !!checks[`${sec.id}:${DONE}`];
          const keys = tickKeys(sec);
          const ticked = keys.filter((k) => checks[k]).length;
          const status = ticked === 0 ? "none" : ticked < keys.length ? "some" : "all";
          const stats = sec.kind === "cardio" ? statsFor(sec) : undefined;
          const tickTimed = () => { if (!(stats || (timedDone && isSauna)) || confirm(stats ? "Untick this and remove its Zepp data?" : "Untick the sauna and remove it from the log?")) onToggle(sec, DONE); };
          const isSauna = sec === saunaSec;
          const phases = sec.kind === "cardio" ? phasesFor(sec) : [];
          return (
            <section key={sec.id} className={`card k-${sec.kind} ${open ? "open" : ""}`}>
              <button className="card-head" onClick={() => toggleSec(sec.id)} aria-expanded={open}>
                <span className="stripe" />
                <span className="card-title">
                  <span className="label">{sec.label}</span>
                  {KIND_BADGE[sec.kind] && <span className={`badge b-${sec.kind}`}>{KIND_BADGE[sec.kind]}</span>}
                  {timedDone && open && <span className="badge tag-complete">✓ Done</span>}
                  {sec.rounds > 1 && <span className="badge">{sec.rounds} rounds</span>}
                </span>
                <span className="muted small">{sec.kind === "sauna" ? <>{sec.minutes ? `~${sec.minutes} min` : "Record your time"}{timedDone ? <> · <span className="count p-all">✓ {saunaTime(doseFor(sec))}</span></> : sauna && isSauna ? <> · <span className="live" />stopwatch {sauna.startedAt ? "running" : "paused"}</> : ""}</> : <>{sec.minutes} min · {open || !keys.length ? sec.items.length : <span className={`count p-${status}`} aria-label={`${ticked} of ${keys.length} done`}>{ticked}/{keys.length}</span>}{sec.restBetweenRounds ? ` · ${sec.restBetweenRounds} between rounds` : ""}</>}</span>
                <span className="chev">{open ? "▴" : "▾"}</span>
              </button>
              {!open && keys.length > 0 && (
                <div className={`card-progress p-${status}`} aria-hidden="true"><div style={{ width: `${(ticked / keys.length) * 100}%` }} /></div>
              )}
              {open && (
                <div className="card-body">
                  {edit && (
                    <div className="sec-edit">
                      <label>Label<input value={sec.label} onChange={(e) => update((s) => { s.sections[si].label = e.target.value; })} /></label>
                      <label>Minutes<input type="number" min="0" value={sec.minutes} onChange={(e) => update((s) => { s.sections[si].minutes = Number(e.target.value) || 0; })} /></label>
                      <label>Type<select value={sec.kind} onChange={(e) => update((s) => { s.sections[si].kind = e.target.value; })}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
                      <label>Rounds<input type="number" min="0" value={sec.rounds || ""} onChange={(e) => update((s) => { s.sections[si].rounds = Number(e.target.value) || undefined; })} /></label>
                      {sec.kind === "cardio" && (
                        <>
                          <label>Zone 2 min<input type="number" min="0" value={sec.cardio?.z2 || 0} onChange={(e) => update((s) => { s.sections[si].cardio = { ...(s.sections[si].cardio || {}), z2: Number(e.target.value) || 0 }; })} /></label>
                          <label>Hard min<input type="number" min="0" value={sec.cardio?.hard || 0} onChange={(e) => update((s) => { s.sections[si].cardio = { ...(s.sections[si].cardio || {}), hard: Number(e.target.value) || 0 }; })} /></label>
                        </>
                      )}
                      <div className="row gap">
                        <button className="btn xs ghost" disabled={si === 0} onClick={() => update((s) => { const [x] = s.sections.splice(si, 1); s.sections.splice(si - 1, 0, x); })}>Move up</button>
                        <button className="btn xs ghost" disabled={si === session.sections.length - 1} onClick={() => update((s) => { const [x] = s.sections.splice(si, 1); s.sections.splice(si + 1, 0, x); })}>Move down</button>
                        <button className="btn xs danger" onClick={() => { if (confirm(`Remove "${sec.label}"?`)) update((s) => { s.sections.splice(si, 1); }); }}>Remove section</button>
                      </div>
                    </div>
                  )}
                  {sec.callout && !edit && <p className={`callout c-${sec.kind}`}>{sec.callout}</p>}
                  {timed && phases.length > 0 && !edit && (
                    <button className="btn primary sm play" onClick={() => setPlayer({ title: sec.label, phases, sec })}>▶ Start timer · {phases.length} phase{phases.length > 1 ? "s" : ""}</button>
                  )}
                  {isSauna && !edit && !timedDone && <Stopwatch state={sauna} onAction={onSauna} />}
                  {timed && (sec.items.length > 0 || isSauna) && !edit && !(isSauna && sauna) && (
                    <div className="item tappable timed-tick" onClick={tickTimed}>
                      <button className={`cb ${timedDone ? "on" : ""}`} aria-pressed={timedDone} aria-label={`Mark ${sec.label} done`}>{timedDone ? "✓" : ""}</button>
                      <div><div className="item-name">{timedDone ? "Done" : "Mark as done"}</div><div className="muted small">{sec.kind !== "sauna" ? "With or without the timer" : timedDone ? saunaTime(doseFor(sec)) : "If you didn't use the stopwatch"}</div></div>
                    </div>
                  )}
                  {sec.kind === "cardio" && !edit && (stats ? <ZeppStats stats={stats} /> : null)}
                  {sec.kind === "cardio" && !edit && (active || resumable
                    ? <ZeppImport label={stats ? "Replace Zepp snapshot" : "Add Zepp snapshot"} onSave={(x) => onStats(sec, x)} />
                    : <p className="muted small">Start the workout to add a Zepp snapshot here, or add an earlier one from the <a href="#/log">Log</a>.</p>)}
                  <ul className="items">
                    {sec.items.map((it, ii) => {
                      const key = `${sec.id}:${ii}`;
                      return (
                        <Item
                          key={ii}
                          it={it}
                          timed={timed}
                          edit={edit}
                          done={!!checks[key]}
                          onToggle={timed ? null : () => { if (!entryFor(sec, ii)?.weight || confirm("Untick this and remove its weight?")) onToggle(sec, ii); }}
                          weight={!timed && takesWeight({ ex: it.ex, dose: it.detail, kind: sec.kind })
                            ? <WeightField name={it.name || EX_BY_ID[it.ex]?.name} ex={it.ex} entry={entryFor(sec, ii)} last={lastFor(it.ex, entryFor(sec, ii)?.id)} onSave={(w) => onWeight(entryFor(sec, ii).id, w)} guard={guard} /> : null}
                          onEdit={(patch) => update((s) => { Object.assign(s.sections[si].items[ii], patch); })}
                          onSwap={() => setPicker({ si, ii, block: EX_BY_ID[it.ex]?.block || "all" })}
                          onRemove={() => reorder(si, sec.items.map((_, i) => i).filter((i) => i !== ii), (items) => { items.splice(ii, 1); })}
                          onMove={(d) => {
                            const j = ii + d;
                            if (j < 0 || j >= sec.items.length) return;
                            const swap = (arr) => { [arr[ii], arr[j]] = [arr[j], arr[ii]]; };
                            const order = sec.items.map((_, i) => i);
                            swap(order);
                            reorder(si, order, swap);
                          }}
                        />
                      );
                    })}
                  </ul>
                  {edit && <button className="btn sm" onClick={() => setPicker({ si, ii: null, block: "all" })}>+ Add exercise</button>}
                </div>
              )}
            </section>
          );
        })}
        {edit && (
          <button className="btn" onClick={() => update((s) => { s.sections.push({ id: `sec-${Date.now().toString(36)}`, label: "New section", minutes: 5, kind: "standard", items: [] }); })}>+ Add section</button>
        )}
      </div>

      {!edit && hasStrength(session) && (strength || active || resumable) && (
        <section className="panel strength-zepp">
          <h2>Strength snapshot</h2>
          <p className="muted small">Optional. One Zepp recording for everything except cardio and sauna.</p>
          {strength && <ZeppStats stats={strength} />}
          {(active || resumable) && <ZeppImport strength label={strength ? "Replace Zepp snapshot" : "Add Zepp snapshot"} onSave={onStrength} />}
          {strength && <button className="btn sm ghost" onClick={() => { if (confirm("Remove the strength snapshot?")) onStrength(undefined); }}>Remove snapshot</button>}
        </section>
      )}

      {(session.coachNote || edit) && (
        <aside className="note-card">
          <div className="eyebrow">Coach note</div>
          {edit ? (
            <textarea rows={4} value={session.coachNote || ""} onChange={(e) => update((s) => { s.coachNote = e.target.value; })} />
          ) : <p>{session.coachNote}</p>}
        </aside>
      )}

      {player && <IntervalPlayer title={player.title} phases={player.phases} onDone={() => { if (!checks[`${player.sec.id}:${DONE}`]) onToggle(player.sec, DONE); }} onClose={() => setPlayer(null)} />}
      {picker && (
        <div className="overlay" role="dialog" aria-label="Choose an exercise">
          <div className="sheet">
            <div className="row between center-v">
              <strong>{picker.ii == null ? "Add exercise" : "Swap exercise"}</strong>
              <button className="btn sm ghost" onClick={() => setPicker(null)}>Cancel</button>
            </div>
            <Library compact onPick={pick} initialBlock={picker.block} usedIn={usedIn} />
          </div>
        </div>
      )}
    </div>
  );
}
