import { useMemo, useState } from "react";
import EXERCISES from "../data/exercises.js";

const uniq = (k) => [...new Set(EXERCISES.map((e) => e[k]))].sort();
const TYPES = ["push", "pull", "legs", "both"];
const BLOCKS = uniq("block");
const EQUIP = uniq("equipment");
const FLAG_LABEL = { mcgill: "McGill Big 3", knee: "Knee-friendly", "knee-caution": "Knee caution", "spine-caution": "Spine caution" };

export function Flags({ flags }) {
  if (!flags?.length) return null;
  return flags.map((f) => <span key={f} className={`tag tag-${f}`}>{FLAG_LABEL[f] || f}</span>);
}

function Chips({ label, options, value, onChange }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      <span className="chips-label">{label}</span>
      <button className={`chip ${value === "all" ? "on" : ""}`} onClick={() => onChange("all")}>All</button>
      {options.map((o) => (
        <button key={o} className={`chip ${value === o ? "on" : ""}`} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  );
}

// usedIn: { [exId]: ["Thursday · Upper", ...] }
export default function Library({ usedIn = {}, onPick, initialBlock = "all", compact = false }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [block, setBlock] = useState(initialBlock);
  const [equip, setEquip] = useState("all");
  const [flag, setFlag] = useState("all");
  const [open, setOpen] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const active = [type, block, equip, flag].filter((v) => v !== "all").length;

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return EXERCISES.filter(
      (e) =>
        (type === "all" || e.type === type) &&
        (block === "all" || e.block === block) &&
        (equip === "all" || e.equipment === equip) &&
        (flag === "all" || e.flags?.includes(flag)) &&
        (!s || e.name.toLowerCase().includes(s) || e.note.toLowerCase().includes(s))
    );
  }, [q, type, block, equip, flag]);

  return (
    <div className={`library ${compact ? "compact" : ""}`}>
      <input className="search" placeholder={`Search ${EXERCISES.length} exercises…`} value={q} onChange={(e) => setQ(e.target.value)} />
      <button className="btn sm filter-toggle" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>
        {showFilters ? "Hide filters" : `Filters${active ? ` · ${active} on` : ""}`}
      </button>
      <div className={`filters ${showFilters ? "" : "closed"}`}>
        <Chips label="Type" options={TYPES} value={type} onChange={setType} />
        <Chips label="Block" options={BLOCKS} value={block} onChange={setBlock} />
        <Chips label="Equipment" options={EQUIP} value={equip} onChange={setEquip} />
        <Chips label="Flags" options={Object.keys(FLAG_LABEL)} value={flag} onChange={setFlag} />
      </div>
      <div className="muted small">{list.length} shown</div>
      <ul className="ex-list">
        {list.map((e) => (
          <li key={e.id} className="ex-card">
            <div className="ex-row">
            <button className="ex-head" onClick={() => setOpen(open === e.id ? null : e.id)} aria-expanded={open === e.id}>
              <span className="ex-id">#{e.id}</span>
              <span className="ex-name">{e.name}</span>
              <span className="ex-tags">
                <span className="tag">{e.block}</span>
                <span className="tag">{e.equipment}</span>
                <Flags flags={e.flags} />
              </span>
            </button>
            {onPick && <button className="btn sm primary use" onClick={() => onPick(e)}>Use</button>}
            </div>
            {open === e.id && (
              <div className="ex-body">
                <p>{e.note}</p>
                {e.caution && <p className="caution">{e.caution}</p>}
                {!onPick && usedIn[e.id]?.length > 0 && <p className="muted small">Used in: {usedIn[e.id].join(" · ")}</p>}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
