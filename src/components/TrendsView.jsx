import { useEffect, useMemo, useRef, useState } from "react";
import { AREAS, METRICS, RANGES, buckets, niceMax, toRecords, topExercises, totals, within } from "../lib/stats.js";

const num = (n) => Math.round(n).toLocaleString();
const UNIT = { sets: "sets", reps: "reps", cardio: "min cardio", sauna: "min sauna", workouts: "workouts" };
const unit = (k, n) => (n === 1 && /s$/.test(UNIT[k]) ? UNIT[k].slice(0, -1) : UNIT[k]);

function Chips({ label, options, value, onChange }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([id, text]) => <button key={id} className={`chip ${value === id ? "on" : ""}`} aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>)}
    </div>
  );
}

// The selected column's value is read out above the plot; hover, tap or tab to change it.
function Columns({ data, metric }) {
  const [picked, setPicked] = useState(null);
  const i = picked ?? data.length - 1;
  const top = niceMax(Math.max(...data.map((d) => d.value)));
  const every = Math.ceil(data.length / 6);
  return (
    <div onPointerLeave={(e) => { if (e.pointerType === "mouse") setPicked(null); }}>
      <div className="readout" aria-live="polite"><b>{num(data[i].value)}</b> {unit(metric, data[i].value)} <span className="muted">· {data[i].title}</span></div>
      <div className="plot">
        {[top, top / 2, 0].map((t) => <div key={t} className="grid-line" style={{ bottom: `${(t / top) * 100}%` }}><span>{num(t)}</span></div>)}
        <div className="cols">
          {data.map((d, k) => (
            <button key={d.title} className={`col ${k === i ? "on" : ""}`} aria-label={`${d.title}: ${num(d.value)} ${unit(metric, d.value)}`}
              onPointerEnter={() => setPicked(k)} onFocus={() => setPicked(k)} onClick={() => setPicked(k)}>
              <span style={{ height: `${(d.value / top) * 100}%` }} />
            </button>
          ))}
        </div>
      </div>
      <div className="cols x-axis" aria-hidden="true">
        {data.map((d, k) => <span key={d.title}>{(data.length - 1 - k) % every === 0 ? d.label : ""}</span>)}
      </div>
    </div>
  );
}

function Rows({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="hbars">
      {data.map((d) => (
        <li key={d.label}>
          <span className="hbar-label">{d.label}</span>
          <span className="hbar"><span style={{ width: `${(d.value / max) * 100}%` }} /></span>
          <span className="hbar-value">{num(d.value)}</span>
        </li>
      ))}
    </ul>
  );
}

const ZONE2_CAP = 140;
function HeartRate({ points, from, to }) {
  const ref = useRef(null);
  const [w, setW] = useState(300);
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const i = Math.min(picked ?? points.length - 1, points.length - 1);
  const p = points[i];
  const H = 160, L = 34, R = 10, T = 14, B = 10;
  const vals = [...points.map((x) => x.hr), ZONE2_CAP];
  const lo = Math.floor((Math.min(...vals) - 5) / 10) * 10, hi = Math.ceil((Math.max(...vals) + 5) / 10) * 10;
  const x = (d) => L + ((d - from) / (to - from)) * (w - L - R);
  const y = (v) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const nearest = (e) => {
    const px = e.clientX - ref.current.getBoundingClientRect().left;
    setPicked(points.reduce((best, q, k) => (Math.abs(x(q.at) - px) < Math.abs(x(points[best].at) - px) ? k : best), 0));
  };
  const describe = (q) => `${q.at.toLocaleDateString([], { month: "short", day: "numeric" })} · ${q.sport}, ${Math.round(q.minutes)} min`;
  return (
    <div ref={ref}>
      <div className="readout" aria-live="polite"><b>{p.hr}</b> bpm average <span className="muted">· {describe(p)}</span></div>
      <svg className="hr-plot" width={w} height={H} onPointerMove={nearest} onPointerDown={nearest} role="group" aria-label="Average heart rate by session">
        {[lo, hi].map((v) => <g key={v}><line className="g" x1={L} x2={w - R} y1={y(v)} y2={y(v)} /><text x={L - 6} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
        <line className="ref" x1={L} x2={w - R} y1={y(ZONE2_CAP)} y2={y(ZONE2_CAP)} />
        <line className="cross" x1={x(p.at)} x2={x(p.at)} y1={T} y2={H - B} />
        <polyline points={points.map((q) => `${x(q.at)},${y(q.hr)}`).join(" ")} />
        {points.map((q, k) => <circle key={k} cx={x(q.at)} cy={y(q.hr)} r={k === i ? 6 : 4.5} className={k === i ? "on" : ""} tabIndex={0} onFocus={() => setPicked(k)} role="img" aria-label={`${describe(q)}: ${q.hr} bpm`} />)}
      </svg>
      <p className="muted small">Dashed line: top of Zone 2, {ZONE2_CAP} bpm.</p>
    </div>
  );
}

export default function TrendsView({ log, byId }) {
  const [range, setRange] = useState("12w");
  const [metric, setMetric] = useState("sets");
  const [area, setArea] = useState("All");
  const records = useMemo(() => toRecords(log, byId), [log, byId]);

  const spans = buckets(range);
  const from = spans[0].from, to = spans[spans.length - 1].to;
  const now = within(records, from, to);
  const total = totals(now);
  const prev = buckets(range, new Date(), 1);
  const before = within(records, prev[0].from, from);
  const last = totals(before);
  const rows = spans.map((b) => ({ ...b, ...totals(within(now, b.from, b.to)) }));
  const inArea = (list, a) => list.filter((r) => r.area === a);
  const areaMetric = area === "Cardio" ? "cardio" : "sets";
  const top = topExercises(area === "All" ? now : inArea(now, area), areaMetric);
  const byArea = [...AREAS.filter((a) => a !== "Cardio"), "Other"].map((a) => ({ label: a, value: totals(inArea(now, a)).sets }))
    .filter((d) => d.label !== "Other" || d.value);
  const hr = now.filter((r) => r.stats?.avgHr).map((r) => ({ at: new Date(r.stats.at || r.at), hr: r.stats.avgHr, sport: r.stats.sport, minutes: r.cardio }))
    .filter((r) => r.at >= from && r.at < to).sort((a, b) => a.at - b.at);
  const rangeName = RANGES.find((r) => r[0] === range)[1];

  return (
    <div className="trends">
      <header className="hero">
        <div className="eyebrow"><span className="pulse" />From your log</div>
        <h1>Trends</h1>
        {records.length === 0
          ? <p className="muted small">Nothing to show yet. Tick off exercises or add a Zepp snapshot and your training will build up here.</p>
          : <Chips label="Time range" options={RANGES} value={range} onChange={setRange} />}
      </header>

      {records.length > 0 && (
        <>
          <div className="tiles">
            {["workouts", "sets", "cardio"].map((k) => {
              const d = total[k] - last[k];
              return (
                <div key={k} className="panel tile">
                  <span className="k">{METRICS.find((m) => m[0] === k)[1]}</span>
                  <span className="tile-value">{num(total[k])}</span>
                  {before.length > 0 && <span className="muted small">{d === 0 ? "same as" : `${d > 0 ? "+" : "−"}${num(Math.abs(d))} vs`} prior {rangeName.replace(" weeks", " wk").replace(" months", " mo")}</span>}
                </div>
              );
            })}
          </div>

          <section className="panel">
            <h2>Work over time</h2>
            <Chips label="Measure" options={METRICS} value={metric} onChange={setMetric} />
            <Columns key={range} metric={metric} data={rows.map((r) => ({ label: r.label, title: r.title, value: r[metric] }))} />
            <details>
              <summary>Show as a table</summary>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>{range === "12m" ? "Month" : "Week of"}</th>{METRICS.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead>
                  <tbody>{[...rows].reverse().map((r) => <tr key={r.title}><th>{r.label}</th>{METRICS.map(([k]) => <td key={k}>{num(r[k])}</td>)}</tr>)}</tbody>
                </table>
              </div>
            </details>
          </section>

          <section className="panel">
            <h2>By body area</h2>
            <Chips label="Body area" options={["All", ...AREAS].map((a) => [a, a])} value={area} onChange={setArea} />
            {area === "All" ? (
              <>
                <h3>Sets</h3>
                <Rows data={byArea} />
                <p className="muted small">Plus {num(total.cardio)} min of cardio.</p>
              </>
            ) : (
              <Columns key={range + area} metric={areaMetric} data={spans.map((b) => ({ label: b.label, title: b.title, value: totals(inArea(within(now, b.from, b.to), area))[areaMetric] }))} />
            )}
            <h3>{area === "Cardio" ? "Minutes by session type" : area === "All" ? "Top exercises by sets" : "Sets by exercise"}</h3>
            {top.length ? <Rows data={top} /> : <p className="muted small">Nothing logged in this range.</p>}
          </section>

          <section className="panel">
            <h2>Cardio heart rate</h2>
            {hr.length ? <HeartRate key={range} points={hr} from={from} to={to} /> : <p className="muted small">Add Zepp snapshots to your cardio to see your average heart rate over time.</p>}
          </section>

          <p className="muted small">Sets and reps are the planned amounts for what you ticked, leaving out warm-ups and stretches. Ranges like 6–8 count as the middle. Holds and carries count as sets but not reps. Cardio uses Zepp time when there is one.</p>
        </>
      )}
    </div>
  );
}
