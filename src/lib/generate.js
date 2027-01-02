// Builds a workout from a text prompt using only the exercise library. It runs in
// the browser and matches keywords (no AI service), and follows the plan's rules:
// one anchor lift, McGill Big 3 before cardio, knee-caution moves only if named.
import EXERCISES from "../data/exercises.js";

const byId = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
const MCGILL = [102, 103, 104];

// Which main-work exercises train what. Warm-ups and stretches are grouped by region below.
const GROUPS = {
  chest: [5, 6, 8, 12, 35, 36, 38, 94, 96, 97, 98, 99],
  back: [66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 122],
  shoulders: [7, 9, 11, 34, 37, 40, 92, 95, 101, 110, 118, 119],
  triceps: [10, 39, 41, 93, 120],
  biceps: [53, 54, 55, 56, 57],
  quads: [20, 21, 22, 24, 26, 27, 87, 112, 113, 114, 124],
  posterior: [23, 25, 83, 84, 85, 86, 88, 89, 115],
  core: [42, 43, 44, 45, 133],
  grip: [61, 80, 105, 121],
  functional: [7, 72, 105, 110, 114, 117, 118, 121, 123, 124, 132, 137],
};
const WARM = { upper: [1, 2, 3, 4, 31, 32, 33, 59, 60, 63, 64, 109, 134], lower: [16, 17, 19, 62, 65, 111, 116] };
const COOL = { upper: [13, 14, 15, 49, 50, 51, 81, 82, 90, 100], lower: [28, 29, 30], any: [58, 91] };
const BACK_LOADING = [20, 21, 23, 62, 67, 68, 69, 76, 83, 84, 85, 86, 132, 133];
const OVERHEAD = [7, 9, 11, 34, 37, 92, 94, 95, 110, 117, 118, 122, 132];
const NEEDS_KIT = [60, 61, 64, 94, 113, 122]; // "bodyweight" moves that still need a bar, bench or box
const TWINS = [[23, 84], [85, 86], [76, 78], [13, 100]]; // near-identical moves: use one per workout
const AUTO_CARDIO_MAX = 45;
const LOWER = ["quads", "posterior"];

const FOCUS = [
  ["Full body", /\b(full|whole|total)[ -]?body\b/, ["quads", "back", "chest", "posterior", "shoulders", "grip"]],
  ["Upper body", /\bupper([ -]?body)?\b/, ["chest", "back", "shoulders", "back", "triceps", "biceps"]],
  ["Legs", /\b(lower[ -]?body|legs?|leg day)\b/, LOWER],
  ["Push", /\bpush(ing)?\b(?![ -]?(ups?|press))/, ["chest", "shoulders", "triceps"]],
  ["Pull", /\bpull(ing)?\b(?![ -]?(ups?|aparts?|down))/, ["back", "biceps", "grip"]],
  ["Chest", /\b(chest|pecs?)\b/, ["chest"]],
  ["Back", /\b(back|lats?)\b(?! squat)/, ["back"]],
  ["Shoulders", /\b(shoulders?|delts?)\b/, ["shoulders"]],
  ["Arms", /\barms?\b/, ["biceps", "triceps"]],
  ["Biceps", /\bbiceps?\b/, ["biceps"]],
  ["Triceps", /\btriceps?\b/, ["triceps"]],
  ["Quads", /\bquads?\b/, ["quads"]],
  ["Glutes + Hamstrings", /\b(glutes?|hamstrings?|hammies|posterior chain|hips?)\b/, ["posterior"]],
  ["Core", /\b(core|abs?|trunk)\b/, ["core"]],
  ["Grip", /\b(grip|forearms?)\b/, ["grip"]],
  ["Functional", /\b(functional|conditioning|carr(y|ies))\b/, ["functional"]],
];
const EQUIP = [
  ["dumbbell", /\b(dumb ?bells?|dbs?)\b/], ["barbell", /\bbar ?bells?\b/], ["band", /\b(resistance )?bands?\b/],
  ["cable", /\bcables?\b/], ["machine", /\bmachines?\b/], ["trap bar", /\b(trap|hex) bar\b/], ["plate", /\b(weight )?plates?\b/],
  ["landmine", /\blandmine\b/], ["sled", /\bsled\b/], ["bodyweight", /\b(body ?weight|calisthenics)\b/],
];
const CARDIO = [
  ["Stair climber", /\b(stairs?( ?(climber|master))?|climber)\b/, 126, "stair climber"],
  ["Bike", /\b(bike|biking|cycling|spin)\b/, 127, "bike"],
  ["Ruck", /\b(ruck(ing)?|weighted vest)\b/, 136, "weighted vest"],
  ["Row", /\b(erg|rower|rowing|row machine|row)\b/, 125, "erg"],
];
const CARDIO_WORD = "(?:easy |steady |hard |of |on the |a )*(?:zone ?2|z2|cardio|aerobic|row(?:ing|er)?|erg|bike|cycling|stairs?|stair climber|climber|ruck|intervals?|hiit)";
// Shorthand for exercises people rarely name in full.
const ALIASES = [
  [/\b(trap|hex) bar( deadlifts?)?\b/, 83], [/\bdeadlifts?\b/, 83], [/\b(rdls?|romanian deadlifts?)\b/, 84],
  [/\bfront squats?\b/, 20], [/\bback squats?\b/, 21], [/\bgoblet squats?\b/, 116], [/\bsquats?\b/, 20],
  [/\b(pull|chin)[ -]?ups?\b/, 122], [/\bpush[ -]?ups?\b/, 8], [/\b(lat )?pull[ -]?downs?\b/, 70],
  [/\bincline( bench)?( press)?\b/, 5], [/\b(bench|chest|dumbbell|db) press\b|\bbench\b/, 6], [/\b(overhead|shoulder) press\b|\bohp\b/, 92],
  [/\bpush press\b/, 7], [/\bdips?\b/, 94], [/\blunges?\b/, 87], [/\bstep[ -]?ups?\b/, 114], [/\bplanks?\b/, 43],
  [/\bfarmer'?s? (carry|carries|walks?)\b/, 121], [/\bsuitcase (carry|carries)\b/, 105], [/\b(weighted |dumb ?bell |dbs? )?burpees?\b/, 137], [/\bface pulls?\b/, 74],
  [/\bcurls?\b/, 53], [/\blateral raises?\b/, 101], [/\bdead ?hangs?\b/, 61], [/\bbear crawls?\b/, 123], [/\bsled push(es)?\b/, 124],
  [/\b(bent[ -]?over|barbell) rows?\b/, 67], [/\b(dumbbell|db) rows?\b/, 77], [/\bcable rows?\b/, 71], [/\brows\b/, 77],
];
const STOP = new Set(("a an and the i me my we want wants need would like please give make build create generate do doing some with for of on in to at is are it its but or then plus also " +
  "workout workouts session sessions training train exercise exercises routine day today tonight tomorrow morning evening gym work out focus focused focusing emphasis based using use only just " +
  "about around approx than too easy total long time minute minutes min mins hour hours that this have has got good great nice quick short more less extra lots lot bit little into from up include including no not without").split(" "));

const norm = (s) => s.toLowerCase().replace(/[’]/g, "'").replace(/[–—]/g, "-").replace(/\s+/g, " ");
const words = (s) => s.match(/[a-z][a-z'-]+/g) || [];
const singular = (w) => w.replace(/(?<!s)s$/, "");

export function parsePrompt(prompt) {
  let text = ` ${norm(prompt)} `;
  const take = (re) => { const m = text.match(re); if (m) text = text.replace(re, " ; "); return m; };
  const spec = {
    minutes: null, cardioMinutes: null, focus: [], groups: [], equipment: null, named: [],
    excludeIds: new Set(), excludeEquip: new Set(), excludeGroups: new Set(), off: new Set(),
    cardio: null, style: null, sauna: false, notes: [], ignored: [],
  };
  const dropGroups = (label, groups) => { groups.forEach((g) => spec.excludeGroups.add(g)); spec.notes.push(`No ${label.toLowerCase()}`); };

  // Sore or injured areas
  const HURT = "bad|sore|injured|hurt|hurting|achy|aching|tired|painful|tweaked";
  const areas = "knees?|lower back|back|shoulders?|legs?|chest|arms?";
  const hurt = [
    new RegExp(`\\b(?:${HURT}|easy on|careful with|protect)\\s+(?:(?:the|my|left|right)\\s+)*(${areas})\\b`),
    new RegExp(`\\b(?:(?:my|left|right)\\s+)*(${areas})(?:\\s+(?:is|are|feels?|a bit|still)\\b)*[ -](?:${HURT}|hurts|pain|issues?|injury|friendly|rehab)\\b`),
  ];
  for (const re of hurt) for (let m; (m = take(re));) {
    const a = m[1];
    if (/knee/.test(a)) { spec.kneeCare = true; if (/rehab/.test(m[0])) spec.knee = true; spec.notes.push("Knee-friendly"); }
    else if (/back/.test(a)) { BACK_LOADING.forEach((i) => spec.excludeIds.add(i)); spec.notes.push("Easy on the back"); }
    else if (/shoulder/.test(a)) { OVERHEAD.forEach((i) => spec.excludeIds.add(i)); spec.notes.push("No overhead work"); }
    else { const f = FOCUS.find(([, r]) => r.test(a)); dropGroups(f[0], f[2]); }
  }

  if (take(/\b(no|without( any)?|zero) (equipment|gear|weights?|gym)\b/)) {
    spec.equipment = new Set(["bodyweight"]);
    NEEDS_KIT.forEach((i) => spec.excludeIds.add(i));
  }

  // "no X", "without X": everything up to the end of that clause
  const NEG = /\b(?:no|without|avoid(?:ing)?|skip(?:ping)?|except|don't want|not)\s+(.+?)(?=[,.;]|\bbut\b|\bwith\b|\bplus\b|\band \d|\d+ ?min|\s$)/;
  for (let m; (m = take(NEG));) {
    let neg = m[1];
    const takeNeg = (re) => { const hit = re.test(neg); if (hit) neg = neg.replace(re, " "); return hit; };
    for (const [name, re] of EQUIP) if (takeNeg(re)) { spec.excludeEquip.add(name); spec.notes.push(`No ${name}`); }
    if (takeNeg(/\bcardio\b/)) { spec.off.add("cardio"); spec.notes.push("No cardio"); }
    if (takeNeg(/\bmcgill( big (3|three))?\b/)) { spec.off.add("mcgill"); spec.notes.push("No McGill"); }
    if (takeNeg(/\bwarm[ -]?ups?\b/)) { spec.off.add("warmup"); spec.notes.push("No warm-up"); }
    if (takeNeg(/\b(cool[ -]?downs?|stretch(es|ing)?)\b/)) { spec.off.add("cooldown"); spec.notes.push("No cool-down"); }
    if (takeNeg(/\boverhead( work| press(es|ing)?)?\b/)) { OVERHEAD.forEach((i) => spec.excludeIds.add(i)); spec.notes.push("No overhead work"); }
    if (takeNeg(/\bsauna\b/)) spec.notes.push("No sauna");
    if (takeNeg(/\bknees?\b/)) { spec.kneeCare = true; spec.notes.push("Knee-friendly"); }
    for (const [name, re, , eq] of CARDIO) if (name !== "Row" && takeNeg(re)) { spec.excludeEquip.add(eq); spec.notes.push(`No ${name.toLowerCase()}`); }
    if (takeNeg(/\b(erg|rower|rowing)\b/)) { spec.excludeEquip.add("erg"); spec.notes.push("No erg"); }
    for (const w of words(neg).map(singular)) {
      if (STOP.has(w) || w.length < 3) continue;
      const f = FOCUS.find(([, re]) => re.test(w));
      const hits = EXERCISES.filter((e) => words(norm(e.name)).map(singular).includes(w));
      if (f) { if (f[0] === "Core") spec.off.add("mcgill"); dropGroups(f[0], f[2]); }
      else if (hits.length) { hits.forEach((e) => spec.excludeIds.add(e.id)); spec.notes.push(`No ${w}s`); }
      else spec.ignored.push(`no ${w}`);
    }
  }

  // Time: "20 min bike" is cardio time, any other duration is the total
  let m = take(new RegExp(`\\b(\\d+)[ -]?(?:minutes?|mins?|m)\\b (?=${CARDIO_WORD}\\b)`));
  if (m) spec.cardioMinutes = Number(m[1]);
  if ((m = take(/\b(\d+(?:\.\d+)?)[ -]?(?:hours?|hrs?|h)\b(?: (?:and )?(\d+)[ -]?(?:minutes?|mins?|m)\b)?/))) spec.minutes = Math.round(m[1] * 60) + Number(m[2] || 0);
  else if (take(/\bhalf (an |a )?hour\b/)) spec.minutes = 30;
  else if (take(/\b(an|one) hour\b/)) spec.minutes = 60;
  else if ((m = take(/\b(\d+)\+?[ -]?(?:minutes?|mins?|m)\b/))) spec.minutes = Number(m[1]);
  if (spec.minutes) spec.minutes = Math.min(180, Math.max(10, spec.minutes));
  if (spec.cardioMinutes) spec.cardioMinutes = Math.min(150, Math.max(3, spec.cardioMinutes));

  // Exercises named in full, longest first, then shorthand
  const flat = (s) => norm(s).replace(/\(.*?\)/g, "").replace(/-/g, " ").trim();
  for (const e of [...EXERCISES].sort((a, b) => b.name.length - a.name.length)) {
    if (e.block === "cardio" || e.block === "recovery") continue;
    const re = new RegExp(`\\b${flat(e.name).replace(/[^a-z0-9 ]/g, ".").replace(/ +/g, "[ -]")}s?\\b`);
    if (take(re)) spec.named.push(e.id);
  }
  if (take(/\bmcgill( big (3|three))?\b/)) spec.mcgill = true;
  for (const [re, id] of ALIASES) if (take(re)) spec.named.push(id);
  spec.named = [...new Set(spec.named)];

  // Cardio
  const HARD = [/\b(4 ?x ?4|vo2( ?max)?|norwegian)( intervals?)?\b/, /\b(threshold|tempo|zone ?3)( intervals?)?\b/, /\b(intervals?|hiit|sprints?)\b/];
  const EASY = /\b(zone ?2|z2|easy cardio|cardio|aerobic)\b/;
  const STYLE = [/\b(mobility|stretch(ing|es)?|recovery|flexibility|yoga)\b/, /\b(circuits?|amrap|metcon)\b/, /\b(strength|heavy|strong)\b/, /\b(hypertrophy|muscle|pump|size|volume)\b/];
  const hard = take(HARD[0]) ? "4x4"
    : take(HARD[1]) ? "threshold"
    : take(HARD[2]) ? "intervals" : null;
  const modes = CARDIO.filter(([, re]) => take(re));
  const easy = take(EASY);
  if (hard || modes.length || easy || spec.cardioMinutes) spec.cardio = { hard, modes };
  if (take(/\bsauna\b/)) spec.sauna = true;

  // Style
  if (take(STYLE[0])) spec.style = "mobility";
  else if (take(STYLE[1])) spec.style = "circuit";
  if (take(STYLE[2]) && !spec.style) spec.style = "strength";
  if (take(STYLE[3]) && !spec.style) spec.style = "hypertrophy";

  for (const [name, re] of EQUIP) if (take(re)) (spec.equipment ||= new Set(["bodyweight"])).add(name);
  for (const [label, re, groups] of FOCUS) if (take(re)) { spec.focus.push(label); spec.groups.push(...groups); }
  if (take(/\bknees?\b/)) { spec.knee = true; spec.kneeCare = true; }

  // A repeated or overridden keyword was still understood
  for (const re of [...HARD, EASY, ...STYLE, /\bsauna\b/, ...[ALIASES, EQUIP, CARDIO, FOCUS].flatMap((t) => t.map((r) => r.find((x) => x instanceof RegExp)))]) text = text.replace(new RegExp(re, "g"), " ; ");
  spec.ignored.push(...words(text).filter((w) => w.length > 2 && !STOP.has(w)));
  spec.ignored = [...new Set(spec.ignored)];
  return spec;
}

// Dose from the library note, e.g. "4×6–8, 90s rest." or "8/side."
const DOSE_FIX = { 4: "5 / side", 11: "max reps", 13: "45 sec / side", 14: "30 sec / side", 15: "30 sec / side", 32: "8 each", 40: "10+10+10 reps", 109: "6 each", 111: "15 right / 25 left", 113: "12 left" };
const NUM = "\\d+(?:[–-]\\d+)?";
const UNIT = "sec|s|min|m|steps|reps";
export function doseOf(ex) {
  const n = ex.note;
  const unit = (v, u, tail) => {
    const name = { s: "sec", sec: "sec", min: "min", m: "m", steps: "steps" }[u] || "reps";
    const side = /side/.test(tail || "") ? " / side" : /each/.test(tail || "") ? " each" : "";
    return v === "max" ? "max hold" : name === "reps" && side ? `${v}${side}` : `${v} ${name}${side}`;
  };
  const tail = "(\\s*hold)?(\\s*(?:\\/|per )\\s*side| each)?";
  const a = n.match(new RegExp(`(${NUM})×(${NUM}|max)\\s*(${UNIT})?\\b${tail}`));
  const b = a || n.match(new RegExp(`()\\b(${NUM})\\s*(${UNIT})\\b${tail}(?!.*(?:${NUM})\\s*(?:reps|\\/side))`)) || n.match(new RegExp(`()\\b(${NUM})()()(\\/side)`));
  const rest = n.match(/(\d+(?:[–-]\d+)?\s*(?:s|min)) rest/)?.[1];
  return { sets: a?.[1], detail: DOSE_FIX[ex.id] || (b ? unit(b[2], b[3], b[5]) : "10 reps"), rest };
}

function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

const oneSet = (id) => { const d = doseOf(byId[id]); return { ex: id, detail: d.detail }; };

function cardioSection(spec, minutes, groups) {
  const ok = (eq) => !spec.excludeEquip.has(eq);
  let modes = spec.cardio?.modes || [];
  if (!modes.length) {
    // Spare the muscles the lifting used: climber after upper body, bike after legs
    const pref = groups.some((g) => LOWER.includes(g)) ? ["Bike", "Row", "Stair climber"] : ["Stair climber", "Bike", "Row"];
    modes = pref.map((n) => CARDIO.find((c) => c[0] === n)).filter((c) => ok(c[3])).slice(0, 1);
  }
  const hard = spec.cardio?.hard;
  if (hard && ok("erg")) {
    const opts = {
      "4x4": [[128, 4, 240, 180]], threshold: [[129, 3, 480, 150]],
      intervals: [[128, 4, 240, 180], [107, 3, 120, 60], [130, 5, 60, 60], [106, 3, 90, 30]],
    }[hard];
    const len = ([, reps, work, rest]) => (reps * work + (reps - 1) * rest) / 60;
    const [ex, reps, work, rest] = opts.find((o) => len(o) + 4 <= minutes) || opts[opts.length - 1];
    const main = Math.ceil(len([ex, reps, work, rest]));
    const extra = Math.max(4, minutes - main);
    const easyEx = modes[0]?.[2] || 125;
    const cool = extra >= 8 ? 2 : Math.floor(extra / 2);
    const lead = extra - cool;
    return {
      id: "cardio", label: "Intervals", minutes: main + extra, kind: "cardio",
      cardio: { z2: lead >= 8 ? lead : 0, hard: Math.round((reps * work) / 60) },
      items: [
        { ex: easyEx, detail: `${lead} min ${lead >= 8 ? "Zone 2" : "easy"}`, seconds: lead * 60, zone: lead >= 8 ? "z2" : "easy" },
        { ex, detail: `${reps} × (${work / 60} min hard / ${rest / 60} min easy)`, repeat: { reps, work, rest } },
        { ex: easyEx, detail: `${cool} min easy`, seconds: cool * 60, zone: "easy" },
      ],
    };
  }
  if (!modes.length) return null;
  const ends = minutes >= 10 ? 1 : 0;
  const z2 = minutes - 2 * ends;
  const each = Math.floor(z2 / modes.length);
  const items = modes.map(([, , ex], i) => {
    const min = i ? each : z2 - each * (modes.length - 1);
    return { ex, detail: `${min} min Zone 2`, seconds: min * 60, zone: "z2" };
  });
  if (ends) {
    items.unshift({ ex: modes[0][2], detail: "1 min easy", seconds: 60, zone: "easy" });
    items.push({ ex: modes[modes.length - 1][2], detail: "1 min easy", seconds: 60, zone: "easy" });
  }
  return { id: "cardio", label: `Zone 2 — ${modes.map((c) => c[0]).join(" + ")}`, minutes, kind: "cardio", cardio: { z2, hard: 0 }, items };
}

export function generateWorkout(prompt, seed = 1) {
  const spec = parsePrompt(prompt);
  const rand = rng(seed);
  const shuffle = (a) => a.map((x) => [rand(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

  const allowed = (id) => {
    const e = byId[id];
    if (spec.excludeIds.has(id) || spec.excludeEquip.has(e.equipment)) return false;
    if (spec.equipment && !spec.equipment.has(e.equipment)) return false;
    if (spec.kneeCare && id === 20) return false; // heavy squatting
    if (e.flags?.some((f) => f.endsWith("-caution"))) return false; // plan rule: only when named
    if ([...spec.excludeGroups].some((g) => GROUPS[g].includes(id))) return false;
    return !(e.type === "legs" && spec.excludeGroups.has("quads") && spec.excludeGroups.has("posterior"));
  };
  const named = spec.named.filter((id) => !spec.excludeIds.has(id));
  const namedMain = named.filter((id) => !["warm-up", "cool-down"].includes(byId[id].block) && !MCGILL.includes(id) || id === 116);

  const mobility = spec.style === "mobility" && !namedMain.length;
  const cardioOnly = !!spec.cardio && !spec.groups.length && !namedMain.length && !spec.knee && !spec.mcgill
    && !spec.style && !spec.equipment;
  const saunaOnly = spec.sauna && !spec.cardio && !spec.groups.length && !named.length && !spec.style && !spec.knee && !spec.minutes;
  let groups = [...new Set(spec.groups)];
  if (!groups.length && namedMain.length) groups = Object.keys(GROUPS).filter((g) => g !== "functional" && namedMain.some((id) => GROUPS[g].includes(id)));
  if (!groups.length) groups = spec.knee ? ["quads", "posterior"] : FOCUS[0][2];
  groups = groups.filter((g) => !spec.excludeGroups.has(g));
  if (!groups.length) groups = Object.keys(GROUPS).filter((g) => !spec.excludeGroups.has(g));

  const total = spec.minutes || (saunaOnly ? 20 : cardioOnly ? spec.cardioMinutes || 35 : Math.max(mobility ? 20 : 60, (spec.cardioMinutes || 0) + 30));
  const regions = [groups.some((g) => !LOWER.includes(g)) && "upper", groups.some((g) => LOWER.includes(g) || g === "functional") && "lower"].filter(Boolean);
  const sections = [];
  const used = new Set();
  const use = (id) => { used.add(id); TWINS.find((t) => t.includes(id))?.forEach((t) => used.add(t)); };
  const pickFrom = (pool, n) => {
    const out = shuffle(pool.filter((id) => allowed(id) && !used.has(id))).slice(0, n);
    out.forEach(use);
    return out;
  };
  const alternate = (lists) => { const out = []; for (let i = 0; lists.some((l) => l[i]); i++) for (const l of lists) if (l[i]) out.push(l[i]); return out; };
  const warmPool = (n) => {
    const want = named.filter((id) => byId[id].block === "warm-up" && id !== 116);
    want.forEach((id) => used.add(id));
    const pool = alternate(regions.map((r) => shuffle(WARM[r]))).filter((id) => allowed(id) && !used.has(id) && id !== 116).slice(0, Math.max(0, n - want.length));
    pool.forEach((id) => used.add(id));
    return [...want, ...pool];
  };
  const coolPool = (n) => {
    const want = named.filter((id) => byId[id].block === "cool-down");
    want.forEach((id) => used.add(id));
    const pool = [...alternate(regions.map((r) => shuffle(COOL[r]))), ...COOL.any].filter((id) => allowed(id) && !used.has(id)).slice(0, Math.max(0, n - want.length));
    pool.forEach((id) => used.add(id));
    return [...want, ...pool];
  };

  let left = total;
  const sauna = spec.sauna ? {
    id: "sauna", label: "Sauna Finisher", minutes: 20, kind: "sauna",
    items: [{ ex: 131, detail: "5 min wait · 500 ml water", seconds: 300, zone: "easy" }, { ex: 131, detail: "15 min", seconds: 900, zone: "heat" }],
  } : null;
  if (sauna) left = Math.max(left - 20, Math.min(left, 20));

  if (saunaOnly) {
    left = 0;
  } else if (cardioOnly) {
    const c = cardioSection(spec, left, []);
    if (c) sections.push(c);
  } else if (mobility) {
    const cardioMin = spec.cardio ? spec.cardioMinutes || Math.round(left / 2) : 0;
    const moves = Math.max(5, left - cardioMin);
    const n = Math.max(2, Math.round(moves / 3)); // about 90 sec a move, two rounds
    const warm = warmPool(Math.ceil(n / 2));
    const cool = coolPool(Math.floor(n / 2));
    const half = Math.round(moves / 2);
    sections.push({ id: "mobility", label: "Mobility", minutes: half, kind: "warmup", rounds: 2, items: warm.map(oneSet) });
    if (cool.length) sections.push({ id: "stretch", label: "Stretch", minutes: moves - half, kind: "cooldown", rounds: 2, items: cool.map(oneSet) });
    if (cardioMin) { const c = cardioSection(spec, cardioMin, groups); if (c) sections.splice(1, 0, c); }
  } else {
    const warmMin = spec.off.has("warmup") ? 0 : left >= 40 ? 6 : 4;
    const coolMin = spec.off.has("cooldown") || (left < 25 && !named.some((id) => byId[id].block === "cool-down")) ? 0 : 3;
    const mcg = spec.mcgill || named.some((id) => MCGILL.includes(id)) || (left >= 30 && !spec.off.has("mcgill") && !spec.excludeGroups.has("core"));
    const mcgMin = mcg ? 6 : 0;
    left -= warmMin + coolMin + mcgMin;

    // Cardio is the plan's primary goal: include some in longer sessions unless told not to
    let cardioMin = 0;
    if (spec.cardio) cardioMin = spec.cardioMinutes || Math.max(8, Math.round(left * (spec.cardio.hard ? 0.5 : 0.4)));
    else if (!spec.off.has("cardio") && total >= 45 && !spec.equipment) cardioMin = Math.round(left * 0.3);
    if (cardioMin) cardioMin = Math.max(5, Math.min(cardioMin, Math.max(5, left - 8)));
    let cardio = cardioMin ? cardioSection(spec, cardioMin, groups) : null;
    left = Math.max(6, left - (cardio?.minutes || 0));

    // Main work
    const queue = namedMain.slice();
    queue.forEach(use);
    let gi = 0;
    const next = () => {
      if (queue.length) return queue.shift();
      for (let t = 0; t < groups.length; t++) {
        const g = groups[gi++ % groups.length];
        // Functional and isometric work suits circuits; otherwise any non-anchor move, then spare anchors
        const [id] = pickFrom(GROUPS[g].filter((i) => byId[i].block !== "strength"), 1);
        const pick = id ?? pickFrom(GROUPS[g], 1)[0];
        if (pick) return pick;
      }
      // With no particular focus, any other group will do before running short
      if (!spec.groups.length) for (const g of shuffle(["functional", "core", ...groups])) {
        if (spec.excludeGroups.has(g)) continue;
        const [id] = pickFrom(GROUPS[g], 1);
        if (id) return id;
      }
      return null;
    };
    const work = [];
    const isStrength = (id) => byId[id].block === "strength";
    if (spec.style !== "circuit" && left >= 10) {
      let id = queue.find(isStrength);
      if (id) queue.splice(queue.indexOf(id), 1);
      else if (!queue.length || left >= 20) for (const g of groups) { [id] = pickFrom(GROUPS[g].filter(isStrength), 1); if (id) { gi = groups.indexOf(g) + 1; break; } }
      if (id) {
        const d = doseOf(byId[id]);
        const min = left >= 20 ? 12 : 10;
        const hyper = spec.style === "hypertrophy";
        work.push({
          id: "anchor", label: byId[id].name, minutes: min, kind: "anchor",
          items: [
            ...(byId[id].equipment === "bodyweight" ? [] : [{ ex: id, sets: "1", detail: "8 reps @ ~60%", rest: "60s", note: "Ramp set." }]),
            { ex: id, sets: hyper ? "4" : (d.sets || "4"), detail: hyper ? "8–12 reps @ RPE 8" : `${d.detail} @ RPE 7–8`, rest: d.rest || "90s" },
          ],
        });
        left -= min;
      }
    }
    if (spec.knee && left >= 4 && allowed(112) && !used.has(112)) {
      used.add(112);
      work.push({ id: "knee", label: "Knee Isometric", minutes: 4, kind: "knee", items: [{ ex: 112, sets: "3", detail: "45 sec hold", rest: "30s" }] });
      left -= 4;
    }
    const circuitStyle = spec.style === "circuit" || spec.groups.includes("functional");
    let letter = 0;
    while (left >= 5 || queue.length) {
      const circuit = circuitStyle || (spec.style === "strength" || spec.style === "hypertrophy" ? false : left >= 10 && left < 17);
      const size = circuit ? (left >= 10 ? 4 : 3) : 2;
      const ids = [];
      while (ids.length < size) { const id = next(); if (id == null) break; ids.push(id); }
      if (!ids.length) break;
      const single = ids.length === 1;
      const min = single ? 5 : Math.max(5, Math.min(left < 14 ? left : circuit ? 10 : 8, circuit ? 13 : 10));
      const sec = { id: `work${letter}`, minutes: min };
      letter++;
      if (circuit && !single) {
        Object.assign(sec, { label: "Circuit", kind: "circuit", rounds: min >= 8 ? 3 : 2, restBetweenRounds: "60s", items: ids.map(oneSet) });
      } else {
        const sets = min >= 7 ? "3" : "2";
        Object.assign(sec, {
          label: ids.length > 1 ? "Superset" : byId[ids[0]].name, kind: ids.length > 1 ? "superset" : "standard",
          items: ids.map((id, i) => ({ ex: id, sets, detail: doseOf(byId[id]).detail, rest: i < ids.length - 1 ? "→" : "60s" })),
        });
      }
      work.push(sec);
      left -= min;
    }
    // Number repeated blocks: "Superset A", "Superset B"
    for (const kind of ["superset", "circuit"]) {
      const same = work.filter((s) => s.kind === kind);
      if (same.length > 1) same.forEach((s, i) => { s.label += ` ${String.fromCharCode(65 + i)}`; });
    }
    // Spare minutes go to cardio, or to the last block if there isn't any
    if (left > 0) {
      if (cardio && !spec.cardioMinutes) cardio = cardioSection(spec, Math.max(cardio.minutes, Math.min(cardio.minutes + left, AUTO_CARDIO_MAX)), groups);
      else if (left <= 4 && work.length) work[work.length - 1].minutes += left;
    }

    const warm = warmMin ? warmPool(warmMin >= 6 ? 4 : 3) : [];
    if (warm.length) sections.push({ id: "warmup", label: "Warm-up", minutes: warmMin, kind: "warmup", items: warm.map((id) => ({ ...oneSet(id), sets: "1" })) });
    sections.push(...work);
    if (mcg) sections.push({
      id: "mcgill", label: "Core — McGill Big 3", minutes: 6, kind: "mcgill", rounds: 2, restBetweenRounds: "30s",
      items: [{ ex: 102, detail: "8 reps / side" }, { ex: 103, detail: "6 reps / side" }, { ex: 104, detail: "30 sec / side" }],
    });
    if (cardio) sections.push(cardio);
    const cool = coolMin ? coolPool(3) : [];
    if (cool.length) sections.push({ id: "cooldown", label: "Cool-down", minutes: coolMin, kind: "cooldown", items: cool.map(oneSet) });
  }
  if (sauna) sections.push(sauna);

  const cardioSec = sections.find((s) => s.kind === "cardio");
  const focusLabel = cardioOnly || saunaOnly ? null : mobility ? ["Mobility", ...spec.focus].join(" · ")
    : spec.focus.join(" + ") || (spec.knee ? "Knee" : named.length ? byId[namedMain[0] ?? named[0]].name : "Full body");
  const cardioLabel = cardioSec && (cardioSec.cardio.hard ? "Intervals" : "Zone 2");
  const minutes = sections.reduce((a, s) => a + s.minutes, 0);
  const equipment = [...new Set(sections.flatMap((s) => s.items.map((i) => byId[i.ex].equipment)))].filter((e) => e !== "bodyweight");

  const understood = [
    spec.minutes || spec.cardioMinutes ? `${spec.minutes || total} min` : `${total} min (default)`,
    saunaOnly ? null : cardioOnly ? "Cardio only" : mobility ? "Mobility" : spec.focus.length ? spec.focus.join(", ") : named.length || spec.knee ? null : "Full body (default)",
    spec.style && !mobility ? spec.style[0].toUpperCase() + spec.style.slice(1) : null,
    spec.equipment ? `Only ${[...spec.equipment].sort((a, b) => (a === "bodyweight") - (b === "bodyweight")).join(", ")}` : null,
    ...named.map((id) => byId[id].name),
    spec.knee ? "Knee work" : null,
    spec.cardio ? `${spec.cardioMinutes ? `${spec.cardioMinutes} min ` : ""}${[...spec.cardio.modes.map((c) => c[0]), spec.cardio.hard === "4x4" ? "4×4 intervals" : spec.cardio.hard].filter(Boolean).join(", ") || "Zone 2"}` : null,
    spec.sauna ? "Sauna" : null,
    ...spec.notes,
  ].filter(Boolean);

  return {
    understood: [...new Set(understood)], ignored: spec.ignored,
    short: minutes < total - 5 ? total : null, // asked-for minutes, when matching exercises ran out
    askedCardio: !!spec.cardio,
    session: {
      title: [focusLabel, cardioLabel, sauna && "Sauna"].filter(Boolean).join(" + "),
      focus: saunaOnly ? "Recovery" : cardioOnly ? "Cardio" : focusLabel, minutes,
      equipment: equipment.join(" · ") || "Bodyweight",
      coachNote: `Generated from: "${prompt.trim()}"`,
      sections,
    },
  };
}

// Add a generated workout's main work to an existing one, before its cool-down.
// Warm-up, cool-down and anything the workout already has are left out, and so is
// extra cardio unless the prompt asked for it.
export function appendTo(target, { session: generated, askedCardio }, newId) {
  const have = new Set(target.sections.flatMap((s) => s.items.map((i) => i.ex)));
  const hasCardio = target.sections.some((s) => s.kind === "cardio");
  const main = generated.sections.filter((s) => s.kind !== "warmup" && s.kind !== "cooldown");
  const add = (main.length ? main : generated.sections)
    .filter((s) => !(s.kind === "cardio" && hasCardio && !askedCardio))
    .filter((s) => !(s.kind === "sauna" && target.sections.some((t) => t.kind === "sauna")))
    .map((s) => ({ ...s, id: newId("sec"), label: `Added · ${s.label}`, items: s.kind === "cardio" || s.kind === "sauna" ? s.items : s.items.filter((i) => !have.has(i.ex)) }))
    .filter((s) => s.items.length);
  const strength = add.filter((s) => s.kind !== "cardio" && s.kind !== "sauna");
  const rest = add.filter((s) => s.kind === "cardio" || s.kind === "sauna");
  const sections = [...target.sections];
  // Lifting goes before the workout's McGill and cardio, extra cardio after them
  const late = (s) => ["cardio", "mcgill", "cooldown", "sauna"].includes(s.kind);
  let at = sections.length;
  while (at > 0 && late(sections[at - 1])) at--;
  sections.splice(at, 0, ...strength);
  let end = sections.length;
  while (end > 0 && ["cooldown", "sauna"].includes(sections[end - 1].kind)) end--;
  sections.splice(end, 0, ...rest);
  return { ...target, sections };
}
