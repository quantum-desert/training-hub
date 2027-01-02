import { useRef, useState } from "react";
import { FIELDS, SPORTS, STRENGTH, cleanStats, fieldsFor, mmss, parseTime, readZepp } from "../lib/zepp.js";

const localInput = (d) => { const x = new Date(d); return new Date(x - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

export function ZeppStats({ stats }) {
  const total = stats.zones?.reduce((a, z) => a + z.seconds, 0);
  const cell = (label, value) => value != null && <div key={label}><span className="k">{label}</span><span>{value}</span></div>;
  return (
    <div className="zepp-stats">
      <div className="meta">
        {cell("Zepp", stats.sport)}
        {cell("Recorded", stats.at && new Date(stats.at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))}
        {cell("Time", stats.seconds && mmss(stats.seconds))}
        {FIELDS.map(([k, label]) => cell(label, stats[k]))}
      </div>
      {total > 0 && (
        <ul className="zepp-zones">
          {stats.zones.map((z) => (
            <li key={z.name}>
              <span>{z.name} <span className="muted">{z.lo}–{z.hi} bpm</span></span><span>{mmss(z.seconds)}</span>
              <div className="bar"><div className="bar-fill" style={{ width: `${(z.seconds / total) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// targets (optional): [{ id, label, day, strength }] what the snapshot can attach to: logged
// cardio, or the strength part of a workout. `strength` is set when it can only be that.
export default function ZeppImport({ onSave, targets, strength, label = "Add Zepp snapshot" }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(null); // progress 0–1 while reading
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("");

  const match = (sport, at) => targets?.find((t) => !!t.strength === (sport === STRENGTH) && t.day === new Date(at).toDateString())?.id || "";
  const open = (stats, note) => {
    const at = stats.at || new Date().toISOString();
    const sport = strength && stats.sport === "Cardio" ? STRENGTH : stats.sport; // "Cardio" means not recognised
    setForm({ ...stats, sport, at: localInput(at), time: stats.seconds ? mmss(stats.seconds) : "" });
    setTarget(match(sport, at));
    setMessage(note);
  };
  const read = async (file) => {
    setBusy(0); setForm(null); setMessage("");
    try {
      const stats = await readZepp(file, setBusy);
      const missing = [!stats.at && "date", !stats.seconds && "time", !stats.avgHr && "heart rate"].filter(Boolean);
      open(stats, missing.length ? `Couldn't read the ${missing.join(", ")}. Fill in what you need.` : "Check the numbers, then save.");
    } catch {
      open({ sport: "Cardio" }, "Couldn't read that image. You can fill in the numbers yourself.");
    } finally {
      setBusy(null);
    }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const seconds = form && parseTime(form.time);
  const close = () => { setForm(null); setMessage(""); };

  return (
    <div className="zepp">
      <input ref={fileRef} type="file" accept="image/*" hidden aria-label="Zepp snapshot" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) read(f); }} />
      {!form && <button className="btn sm" disabled={busy != null} onClick={() => fileRef.current.click()}>{busy != null ? `Reading… ${Math.round(busy * 100)}%` : label}</button>}
      {form && (
        <form className="zepp-form" onSubmit={(e) => { e.preventDefault(); if (!seconds) return; onSave(cleanStats({ ...form, at: form.at, seconds }), target || null); close(); }}>
          <p className="small" role="status">{message}</p>
          <div className="zepp-grid">
            <label>Activity<select value={form.sport} onChange={(e) => { set("sport")(e); setTarget(match(e.target.value, form.at)); }}>{SPORTS.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>Time (m:ss)<input value={form.time} inputMode="text" placeholder="20:10" onChange={set("time")} /></label>
            <label className="wide">Date<input type="datetime-local" value={form.at} onChange={set("at")} /></label>
            {fieldsFor(form.sport).map(([k, name, min, max, dec]) => (
              <label key={k}>{name}<input type="number" min={min} max={max} step={dec ? 10 ** -dec : 1} value={form[k] ?? ""} onChange={set(k)} /></label>
            ))}
            {targets?.length > 0 && (
              <label className="wide">Save as
                <select value={target} onChange={(e) => setTarget(e.target.value)}>
                  <option value="">Its own entry</option>
                  {targets.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </label>
            )}
          </div>
          {form.zones && <p className="muted small">Heart rate zones read: {form.zones.map((z) => `${z.name} ${mmss(z.seconds)}`).join(" · ")}</p>}
          <div className="row gap wrap">
            <button className="btn primary sm" type="submit" disabled={!seconds || !form.at}>Save</button>
            <button className="btn ghost sm" type="button" onClick={close}>Cancel</button>
          </div>
          {!seconds && <p className="caution small">Enter the workout time to save.</p>}
        </form>
      )}
      <p className="muted small zepp-note">Read on this device. The picture, your name, photo, device and QR code are never saved.</p>
    </div>
  );
}
