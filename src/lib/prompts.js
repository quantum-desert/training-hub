// What the Generate prompt understands, for the on-page guide, and suggestions for
// prompts it doesn't. Keep GUIDE in step with the keyword tables in generate.js.
import EXERCISES from "../data/exercises.js";
import { parsePrompt } from "./generate.js";

export const EXAMPLES = [
  "Legs, bad knee, 60 min",
  "45 min upper body, dumbbells only, no overhead",
  "20 min bodyweight circuit",
  "4x4 intervals and core, 50 min",
  "Pull-ups, farmer carries and 20 min bike",
  "Mobility, 20 min",
];

export const GUIDE = [
  ["Time", ["20 min", "45 min", "1 hour", "90 min"]],
  ["Focus", ["full body", "upper body", "legs", "push", "pull", "chest", "back", "shoulders", "arms", "biceps", "triceps", "quads", "glutes", "hamstrings", "core", "grip", "functional"]],
  ["Style", ["strength", "hypertrophy", "circuit", "mobility", "recovery", "knee rehab"]],
  ["Cardio", ["zone 2", "20 min bike", "20 min row", "20 min stair climber", "60 min ruck", "intervals", "4x4", "threshold", "sauna"]],
  ["Equipment", ["dumbbells", "barbell", "bands", "cables", "machines", "trap bar", "plates", "landmine", "sled", "bodyweight", "no equipment"]],
  ["Sore or injured", ["bad knee", "sore back", "sore shoulder", "sore legs"]],
  ["Leave out", ["no cardio", "no overhead", "no barbell", "no squats", "no legs", "no core", "no warm-up", "no cool-down"]],
  ["Exercises", ["front squat", "deadlift", "pull-ups", "bench press", "incline press", "dips", "rows", "farmer carry", "step-ups", "face pulls", "curls", "plank"]],
];

// Common words with no match in the library, and the nearest thing that has one
const NEAREST = [
  [/^(kettle ?bells?|kb|weights?|freeweights?)$/, "dumbbells"], [/^(treadmill|run|running|jog|jogging|elliptical|walk|walking|cycle)$/, "bike"],
  [/^(swim|swimming)$/, "row"], [/^(home|hotel|travel|travelling|traveling|outdoors?|park)$/, "no equipment"],
  [/^(calf|calves|thighs?|adductors?|abductors?)$/, "legs"], [/^(obliques?|stomach|belly|midsection)$/, "core"],
  [/^(traps?|rhomboids?|posture)$/, "back"], [/^(hard|intense|sweat|sweaty|burn|fat|weight ?loss|endurance|stamina)$/, "intervals"],
  [/^(relax|relaxed|relaxing|gentle|rest|light|foam|rolling)$/, "recovery"], [/^(athletic|crossfit|bootcamp)$/, "circuit"],
];

// Everyday words that aren't misspellings of anything in the vocabulary
const EVERYDAY = new Set("hey hello claude what why how when should could something anything like last next easier harder easy hard best better same different similar ankle wrist elbow neck hurts sore room week weekend monday tuesday wednesday thursday friday saturday sunday random surprise fast slow".split(" "));
// Filler to leave out of a suggested prompt
const FILLER = /\b(hey|hello|please|(can|could|would) you|i('d)? (want|need|like)|i would like|make|give|create|generate|build|me|do|today|tonight|some|something|like|session|work ?outs?|training|exercises?)\b/g;

const VOCAB = ["leg", "bad", "arms", ...new Set([
  ...GUIDE.flatMap(([, phrases]) => phrases), ...EXERCISES.map((e) => e.name.toLowerCase()),
].flatMap((p) => p.toLowerCase().match(/[a-z]{4,}/g) || []))];

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const tidy = (s) => {
  const parts = s.split(/[,;.]+/).map((p) => p.replace(/\s+/g, " ").trim()
    .replace(/^((and|with|for|at|in|on|a|an|the|my|but|plus|or|of)\b ?)+/i, "").replace(/( ?\b(and|with|for|at|in|on|a|an|the|my|but|plus|or|of|no|without))+$/i, "").trim());
  return [...new Set(parts.filter(Boolean))].join(", ");
};
const isClean = (text) => text && parsePrompt(text).ignored.length === 0;
export const understoodAnything = (spec) => !!(spec.minutes || spec.cardioMinutes || spec.focus.length || spec.named.length || spec.cardio
  || spec.style || spec.sauna || spec.equipment || spec.knee || spec.kneeCare || spec.mcgill || spec.notes.length);

// Up to three prompts to try instead, closest first. Each is checked to be fully understood.
export function suggestPrompts(prompt) {
  if (!parsePrompt(prompt).ignored.length) return [];
  let text = prompt.toLowerCase().replace(/[’]/g, "'");
  let corrected = false;
  // One word at a time, since fixing one can make its neighbour make sense
  for (let n = 0; n < 20; n++) {
    const entry = parsePrompt(text).ignored[0];
    if (!entry) break;
    const before = text;
    const w = entry.replace(/^no /, "");
    const find = `${w.replace(/[^a-z]/g, ".")}(?:e?s)?\\b`;
    const swap = NEAREST.find(([re]) => re.test(w))?.[1];
    const limit = w.length <= 5 ? 1 : 2;
    const near = swap || w.length < 4 || EVERYDAY.has(w) ? [] : VOCAB.filter((v) => v[0] === w[0]).map((v) => [distance(w, v), v]).filter(([d]) => d <= limit).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
    const replaceWith = (v) => text.replace(new RegExp(`\\b${find}`, "g"), v);
    const spelled = near.map(replaceWith).find((t) => !parsePrompt(t).ignored.some((x) => x === entry || near.includes(x.replace(/^no /, ""))));
    if (spelled) { text = spelled; corrected = true; }
    else if (swap && !entry.startsWith("no ")) {
      text = text.replace(new RegExp(`(?:\\b(?:at|in|on|a|the|my) )*\\b${find}`, "g"), swap === "no equipment" ? `, ${swap},` : swap);
      corrected = true;
    } else text = text.replace(new RegExp(`(?:\\b(?:no|without|avoid|skip|not) )?\\b${find}`, "g"), " ");
    if (text === before) return EXAMPLES.slice(0, 3);
  }
  text = tidy(text.replace(FILLER, " "));

  const out = [];
  const push = (t) => { if (isClean(t) && understoodAnything(parsePrompt(t)) && t !== prompt.trim().toLowerCase() && !out.some((o) => o.toLowerCase() === t.toLowerCase())) out.push(t); };
  if (corrected) push(text);
  const spec = parsePrompt(text);
  if (understoodAnything(spec)) {
    // Keep what was understood and fill in what a good prompt usually has
    const add = [];
    if (!spec.focus.length && !spec.named.length && !spec.cardio && !spec.style && !spec.knee) add.push(spec.kneeCare ? "legs" : "full body");
    if (!spec.minutes && !spec.cardioMinutes) add.push("45 min");
    if (!corrected || add.length) push([text, ...add].join(", "));
    if (!spec.cardio && !spec.notes.includes("No cardio") && spec.style !== "mobility") push([text, ...add, "20 min bike"].join(", "));
  }
  if (understoodAnything(spec) && out.length) return out.slice(0, 2);
  EXAMPLES.forEach(push);
  return out.slice(0, 3);
}
