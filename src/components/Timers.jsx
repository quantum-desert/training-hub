import { useEffect, useRef, useState } from "react";
import { beep, fmt, holdWakeLock } from "../lib/sound.js";
import { mmss } from "../lib/zepp.js";
import { EX_BY_ID } from "../lib/store.js";

// Turn a cardio/sauna section into a flat list of timed phases.
export function phasesFor(section) {
  const out = [];
  for (const it of section.items) {
    const name = it.name || EX_BY_ID[it.ex]?.name || "Segment";
    if (it.repeat) {
      for (let r = 1; r <= it.repeat.reps; r++) {
        out.push({ label: `Hard ${r}/${it.repeat.reps}`, sub: name, sec: it.repeat.work, zone: "hard" });
        if (it.repeat.rest && r < it.repeat.reps) out.push({ label: `Easy ${r}/${it.repeat.reps}`, sub: "Recover", sec: it.repeat.rest, zone: "easy" });
      }
    } else if (it.seconds) {
      out.push({ label: it.detail || name, sub: name, sec: it.seconds, zone: it.zone || "z2" });
    }
  }
  return out;
}

export function IntervalPlayer({ title, phases, onClose, onDone }) {
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(phases[0]?.sec || 0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [finished, setFinished] = useState(false);
  const lock = useRef(null);
  const endAt = useRef(null);
  const warned = useRef(-1);

  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + left * 1000;
    const t = setInterval(() => {
      const rem = (endAt.current - Date.now()) / 1000;
      if (rem <= 3 && rem > 0 && warned.current !== idx && (phases[idx]?.sec || 0) > 10) { warned.current = idx; beep(660, 90, 3); }
      if (rem <= 0) {
        setIdx((i) => {
          const n = i + 1;
          if (n >= phases.length) {
            setRunning(false); setDone(true); setFinished(true); setLeft(0); beep(990, 200, 3);
            return i;
          }
          beep(phases[n].zone === "hard" ? 1040 : 740, 220, 2);
          setLeft(phases[n].sec);
          endAt.current = Date.now() + phases[n].sec * 1000;
          return n;
        });
      } else setLeft(rem);
    }, 200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, idx]);

  useEffect(() => {
    let cancelled = false;
    if (running) holdWakeLock().then((l) => { if (cancelled) l?.release?.(); else lock.current = l; });
    return () => { cancelled = true; lock.current?.release?.(); lock.current = null; };
  }, [running]);

  // Finished on the clock (not skipped to the end): tell the session once
  useEffect(() => { if (finished) onDone?.(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [finished]);

  const total = phases.reduce((a, p) => a + p.sec, 0);
  const elapsed = phases.slice(0, idx).reduce((a, p) => a + p.sec, 0) + ((phases[idx]?.sec || 0) - left);
  const ph = phases[idx];
  const next = phases[idx + 1];

  const skip = () => {
    if (idx + 1 >= phases.length) { setRunning(false); setDone(true); setLeft(0); return; }
    setIdx(idx + 1); setLeft(phases[idx + 1].sec);
  };
  const reset = () => { setRunning(false); setDone(false); setFinished(false); setIdx(0); setLeft(phases[0].sec); };

  return (
    <div className="overlay" role="dialog" aria-label={`${title} timer`}>
      <div className={`player zone-${done ? "done" : ph.zone}`}>
        <div className="player-top">
          <span className="eyebrow">{title}</span>
          <button className="btn ghost sm" onClick={onClose}>Close</button>
        </div>
        <div className="player-label">{done ? "Done" : ph.label}</div>
        <div className="player-time">{fmt(done ? 0 : left)}</div>
        <div className="player-sub">{done ? `${fmt(total)} completed` : ph.sub}</div>
        <div className="bar"><div className="bar-fill" style={{ width: `${Math.min(100, (elapsed / total) * 100)}%` }} /></div>
        <div className="player-meta">
          <span>{fmt(elapsed)} / {fmt(total)}</span>
          <span>{next && !done ? `Next: ${next.label} · ${fmt(next.sec)}` : ""}</span>
        </div>
        <div className="row gap center">
          {!running && !done && <button className="btn primary" onClick={() => { beep(880, 120); setRunning(true); }}>{elapsed > 0 ? "Resume" : "Start"}</button>}
          {running && <button className="btn" onClick={() => setRunning(false)}>Pause</button>}
          {!done && <button className="btn ghost" onClick={skip}>Skip</button>}
          <button className="btn ghost" onClick={reset}>Reset</button>
        </div>
        <ol className="phase-list">
          {phases.map((p, i) => (
            <li key={i} className={i === idx && !done ? "cur" : i < idx || done ? "past" : ""}>
              <span className={`zdot z-${p.zone}`} />{p.label}<span className="muted">{fmt(p.sec)}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// Counts up from timestamps, so it stays right through locks, reloads and page changes.
export function Stopwatch({ state, onAction }) {
  const [, tick] = useState(0);
  const running = !!state?.startedAt;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(t);
  }, [running]);
  const ms = state ? state.banked + (running ? Date.now() - state.startedAt : 0) : 0;
  return (
    <div className="stopwatch">
      <div className="rest-time" role="timer">{mmss(Math.max(0, Math.floor(ms / 1000)))}</div>
      <div className="row gap center">
        {running
          ? <button className="btn" onClick={() => onAction("pause")}>Pause</button>
          : <button className="btn primary" onClick={() => onAction("start")}>Start</button>}
        <button className="btn" disabled={!state} onClick={() => onAction("stop")}>Stop</button>
      </div>
    </div>
  );
}

export function RestTimer() {
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      const rem = (endAt.current - Date.now()) / 1000;
      if (rem <= 0) { setLeft(0); setRunning(false); beep(990, 200, 2); }
      else setLeft(rem);
    }, 200);
    return () => clearInterval(t);
  }, [running]);

  const start = (s) => { endAt.current = Date.now() + s * 1000; setLeft(s); setRunning(true); setOpen(true); };

  return (
    <div className={`rest-dock ${open ? "open" : ""}`}>
      {open ? (
        <>
          <div className="rest-time">{fmt(left)}</div>
          <div className="row gap wrap">
            {[30, 45, 60, 90, 120, 150].map((s) => (
              <button key={s} className="btn sm" onClick={() => start(s)}>{s < 60 ? `${s}s` : fmt(s)}</button>
            ))}
          </div>
          <div className="row gap">
            {running ? <button className="btn sm ghost" onClick={() => setRunning(false)}>Stop</button> : null}
            <button className="btn sm ghost" onClick={() => { setRunning(false); setOpen(false); }}>Hide</button>
          </div>
        </>
      ) : (
        <button className="btn primary" onClick={() => setOpen(true)}>Rest timer</button>
      )}
    </div>
  );
}
