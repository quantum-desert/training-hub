// Optional weights on logged exercises: `weight` (a number) and `unit` ("lb" or "kg").
import EXERCISES from "../data/exercises.js";

const BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
const BY_NAME = Object.fromEntries(EXERCISES.map((e) => [e.name, e]));
export const UNITS = ["lb", "kg"];
const MAX = 2000;

// Barbell and trap bar lifts, strength work with dumbbells or cables, and these other
// heavy moves: split squat, RDL, rows, carries, goblet squat to box, sled push.
const ALSO = [22, 23, 73, 76, 77, 78, 105, 116, 121, 124];
export function takesWeight({ ex, name, dose = "", kind }) {
  const e = BY_ID[ex] || BY_NAME[name];
  if (!e || ["warmup", "cooldown"].includes(kind)) return false;
  if (/ramp|\d\s*%|bar ×/i.test(dose)) return false; // ramp sets use several weights
  return ["barbell", "trap bar"].includes(e.equipment) || (e.block === "strength" && ["dumbbell", "cable"].includes(e.equipment)) || ALSO.includes(e.id);
}
export const weightHint = (ex) => ({ barbell: "Including the bar", "trap bar": "Including the bar", dumbbell: "One dumbbell", sled: "Plates on the sled" }[BY_ID[ex]?.equipment] || "");

// "185", "82.5 kg" → { weight, unit }. Empty → {} (no weight). Anything else → null.
export function parseWeight(text, unit = "lb") {
  const t = String(text).trim();
  if (!t) return {};
  const m = t.match(/^(\d+(?:[.,]\d{1,2})?)\s*(lbs?|kgs?)?$/i);
  const weight = m && Number(m[1].replace(",", "."));
  return weight > 0 && weight <= MAX ? { weight, unit: m[2] ? m[2].toLowerCase().slice(0, 2) : unit } : null;
}

export const cleanWeight = ({ weight, unit }) => (weight > 0 && weight <= MAX && UNITS.includes(unit) ? { weight, unit } : {});
export const weightText = (e) => (e?.weight ? `${e.weight} ${e.unit}` : "");

export function setWeight(log, id, value) {
  return log.map((e) => {
    if (e.id !== id) return e;
    const { weight, unit, ...rest } = e;
    return { ...rest, ...value };
  });
}

// The most recent weight used for an exercise, other than in entry `exceptId`.
export const lastWeight = (log, ex, exceptId) => log.reduce((best, e) => (e.ex === ex && e.weight && e.id !== exceptId && (!best || e.at > best.at) ? e : best), null);
