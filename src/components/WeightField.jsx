import { useEffect, useState } from "react";
import { load, save } from "../lib/store.js";
import { isUnlocked } from "../lib/lock.js";
import { UNITS, parseWeight, weightHint, weightText } from "../lib/weight.js";

// Shown under a heavy exercise: last time's weight, and once it's ticked, a box for today's.
export default function WeightField({ name, ex, entry, last, onSave, guard }) {
  const [text, setText] = useState(entry?.weight ?? "");
  const [unit, setUnit] = useState(entry?.unit || last?.unit || load("unit", "lb"));
  const [bad, setBad] = useState(false);
  useEffect(() => { setText(entry?.weight ?? ""); if (entry?.unit) setUnit(entry.unit); setBad(false); }, [entry?.id, entry?.weight, entry?.unit]);

  const before = last && <span className="muted small">Last time {weightText(last)}</span>;
  if (!entry) return before ? <div className="weight">{before}</div> : null;

  const commit = (value, u) => {
    const w = parseWeight(value, u);
    setBad(!w);
    if (!w) return;
    if (w.unit) setUnit(w.unit);
    setText(w.weight ?? "");
    if (w.weight !== entry.weight || w.unit !== entry.unit) onSave(w);
  };
  return (
    <div className="weight" onClick={(e) => e.stopPropagation()}>
      <input inputMode="decimal" enterKeyHint="done" aria-label={`Weight for ${name}, optional`} placeholder="Weight" value={text}
        onFocus={(e) => { if (!isUnlocked()) { e.target.blur(); guard(() => {})(); } }}
        onChange={(e) => setText(e.target.value)} onBlur={() => commit(text, unit)}
        onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }} />
      <select aria-label="Unit" value={unit} onChange={(e) => { setUnit(e.target.value); save("unit", e.target.value); if (entry.weight) commit(text, e.target.value); }}>
        {UNITS.map((u) => <option key={u}>{u}</option>)}
      </select>
      <span className="muted small">{bad ? "Use a number, like 185." : ["Optional", weightHint(ex), last && `Last time ${weightText(last)}`].filter(Boolean).join(" · ")}</span>
    </div>
  );
}
