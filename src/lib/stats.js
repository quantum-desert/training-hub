// Turns the log into numbers for the Trends page. Newer events carry `ex`, `kind`,
// `sets` and `minutes`; for older ones they are worked out from the text and the plan.
import EXERCISES from "../data/exercises.js";
import { parseTime } from "./zepp.js";

const BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
const BY_NAME = Object.fromEntries(EXERCISES.map((e) => [e.name, e]));

// "3" → 3, "6–8" → 7
const mid = (s) => { const n = String(s).match(/\d+(?:\.\d+)?/g)?.map(Number); return !n ? null : n.length > 1 ? (n[0] + n[1]) / 2 : n[0]; };

// Reps in one set, or null for holds, carries and anything timed.
export function repsPerSet(detail = "") {
  const d = detail.replace(/@.*$/, "").trim();
  const sides = d.match(/(\d+)\s*(?:R|L|right|left)\s*\/\s*(\d+)\s*(?:R|L|right|left)/i);
  if (sides) return Number(sides[1]) + Number(sides[2]);
  const ramp = [...d.matchAll(/×\s*(\d+)/g)].map((m) => Number(m[1])); // "Bar × 8 · 50% × 5"
  if (ramp.length) return ramp.reduce((a, b) => a + b, 0);
  if (/^\d+(\s*[→+]\s*\d+)+/.test(d)) return d.match(/\d+/g).reduce((a, b) => a + Number(b), 0);
  if (/\d\s*(sec|s|min|m|steps?)\b/i.test(d)) return null;
  const n = d.match(/^\d+(?:\s*[–-]\s*\d+)?/);
  if (!n) return null;
  const each = /\/\s*side|each (side|way|direction)/i.test(d) ? 2 : /\beach\b/i.test(d) ? 3 : 1; // bare "each": the I, Y and T of a raise
  return mid(n[0]) * each;
}

const plannedMinutes = (dose = "") => {
  const iv = dose.match(/(\d+)\s*×\s*\(([\d.]+) min hard \/ ([\d.]+) min easy\)/);
  if (iv) return iv[1] * iv[2] + (iv[1] - 1) * iv[3];
  return [...dose.matchAll(/([\d.]+) min\b/g)].reduce((a, m) => a + Number(m[1]), 0);
};

export const AREAS = ["Push", "Pull", "Core", "Legs", "Cardio"];
// Moves that work everything are counted once, under their main job
const MAIN_AREA = { 105: "Core", 117: "Legs", 121: "Pull", 123: "Core", 132: "Legs", 137: "Legs" };
const areaOf = (ex) => MAIN_AREA[ex?.id] || (ex?.block === "core" ? "Core" : { push: "Push", pull: "Pull", legs: "Legs" }[ex?.type] || "Other");

// One flat record per ticked item.
export function toRecords(log, sessionsById) {
  return log.filter((e) => e.type === "exercise").map((e) => {
    const at = new Date(e.at);
    const base = { at, sets: 0, reps: 0, cardio: 0, sauna: 0, workout: e.sessionId.startsWith("cardio-") ? null : `${e.sessionId} ${at.toDateString()}` };
    if (e.section === "Sauna") { const s = parseTime(e.dose); return { ...base, sauna: s != null ? s / 60 : plannedMinutes(e.dose) }; }
    if (e.section === "Cardio") return { ...base, cardio: e.stats?.seconds ? e.stats.seconds / 60 : e.minutes ?? plannedMinutes(e.dose), stats: e.stats, name: e.name, area: "Cardio" };
    if (e.stats) return base; // a strength snapshot on its own says nothing about sets
    // Warm-ups and stretches aren't working volume
    if (e.kind ? ["warmup", "cooldown"].includes(e.kind) : /^(warm-?up|cool-?down|after|mobility|stretch)$/i.test(e.section || "")) return base;
    const ex = BY_ID[e.ex] || BY_NAME[e.name];
    const [, written, detail] = (e.dose || "").match(/^(\d+(?:[–-]\d+)?) × (.*)$/) || [null, null, e.dose || ""];
    const rounds = () => sessionsById[e.sessionId]?.sections.find((s) => s.label === e.section)?.rounds;
    const sets = e.sets ?? (mid(written ?? "") || rounds() || 1);
    return { ...base, sets, reps: sets * (repsPerSet(detail) || 0), name: e.name, area: areaOf(ex) };
  });
}

export const METRICS = [
  ["sets", "Sets"], ["reps", "Reps"], ["cardio", "Cardio min"], ["sauna", "Sauna min"], ["workouts", "Workouts"],
];
export const RANGES = [["4w", "4 weeks", 4], ["12w", "12 weeks", 12], ["12m", "12 months", 12]];

export function totals(records) {
  const t = { sets: 0, reps: 0, cardio: 0, sauna: 0 };
  for (const r of records) for (const k in t) t[k] += r[k];
  for (const k in t) t[k] = Math.round(t[k]);
  return { ...t, workouts: new Set(records.map((r) => r.workout).filter(Boolean)).size };
}

// Weeks (from Monday) or months, oldest first, ending with the current one.
// `offset` shifts back by whole ranges, for comparing with the period before.
export function buckets(range, now = new Date(), offset = 0) {
  const [id, , n] = RANGES.find((r) => r[0] === range);
  const monthly = id.endsWith("m");
  const monday = now.getDate() - ((now.getDay() + 6) % 7);
  const start = (i) => (monthly ? new Date(now.getFullYear(), now.getMonth() + i, 1) : new Date(now.getFullYear(), now.getMonth(), monday + i * 7));
  return Array.from({ length: n }, (_, i) => {
    const k = i - n + 1 - offset * n;
    const from = start(k);
    return {
      from, to: start(k + 1),
      label: from.toLocaleDateString([], monthly ? { month: "short" } : { month: "short", day: "numeric" }),
      title: i === n - 1 && !offset ? (monthly ? "This month" : "This week") : monthly ? from.toLocaleDateString([], { month: "long", year: "numeric" }) : `Week of ${from.toLocaleDateString([], { month: "short", day: "numeric" })}`,
    };
  });
}

export const within = (records, from, to) => records.filter((r) => r.at >= from && r.at < to);

// Sets (or cardio minutes) per exercise, biggest first.
export function topExercises(records, metric, limit = 10) {
  const m = new Map();
  for (const r of records) if (r[metric]) m.set(r.name, (m.get(r.name) || 0) + r[metric]);
  return [...m].map(([label, value]) => ({ label, value: Math.round(value) })).sort((a, b) => b.value - a.value).slice(0, limit);
}

// A round axis top at or above `max`, with an even midpoint.
export function niceMax(max) {
  const p = 10 ** Math.floor(Math.log10(Math.max(max, 2)));
  return [1, 2, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((v) => v >= max && (v / 2) % 1 === 0) || 10 * p;
}
