// Workout log. Events are snapshots, so later plan edits never rewrite history:
//   { id, type: "start" | "exercise" | "workout", at, sessionId, session, day, week?, name?, dose?, section? }
// "exercise" events also hold `ex`, `kind`, `sets` and `minutes` for the Trends page (see stats.js),
// and heavy lifts can hold `weight` and `unit` (see weight.js).
// "exercise" events for cardio can hold `stats` from a Zepp snapshot (see zepp.js). On a
// "start" event, `stats` covers the whole strength part: everything but cardio and sauna.
// "workout" events also hold `done` and `total` exercise counts, and `manual` when
// the workout was marked complete by hand rather than by ticking everything.
// A session's checks map "sectionId:index" to the id of the event that check
// created, so unchecking removes exactly that event. (Checks saved before the
// log existed hold `true` and have no event.)
import { EX_BY_ID, newId } from "./store.js";
import { cleanWeight } from "./weight.js";
import { STRENGTH, cleanStats, mmss, parseTime } from "./zepp.js";

export const WORKOUT = "workout"; // key in a session's checks holding its completion event
const STARTED = "started"; // ...and its start event
const RESUME_MS = 12 * 60 * 60 * 1000; // starting again within this continues the same workout

const makeEvent = (session, extra) => ({
  id: newId("log"), at: new Date().toISOString(), sessionId: session.id,
  session: session.title, day: session.day, week: session.week, ...extra,
});

// Cardio and sauna are ticked as a whole block, under the index DONE. Sauna is
// optional, so it never counts toward completing the workout.
export const DONE = "done";
export const isTimed = (sec) => sec.kind === "cardio" || sec.kind === "sauna";
// The sauna card every workout has: its own sauna section, or this stand-in.
const SAUNA = { id: "sauna-optional", label: "Sauna", kind: "sauna", minutes: 0, items: [] };
export const saunaSection = (session) => session.sections.find((sec) => sec.kind === "sauna") || SAUNA;
export const tickKeys = (sec) => (sec.kind === "sauna" ? [] : isTimed(sec) ? (sec.items.length ? [`${sec.id}:${DONE}`] : []) : sec.items.map((_, i) => `${sec.id}:${i}`));
const timedDose = (sec) => sec.items.filter((it) => it.zone !== "easy").map((it) => it.detail).join(" + ") || (sec.minutes ? `${sec.minutes} min` : "");

export const hasStrength = (session) => session.sections.some((sec) => !isTimed(sec) && sec.items.length > 0);

export function progress(session, checks) {
  const keys = session.sections.flatMap(tickKeys);
  return { total: keys.length, done: keys.filter((k) => checks[k]).length };
}

export const startEvent = (log, checks) => log.find((e) => e.id === checks[STARTED]);

export function canResume(log, checks) {
  const ev = startEvent(log, checks);
  return !!ev && Date.now() - Date.parse(ev.at) < RESUME_MS;
}

// Start a workout: log it and begin with clean checks, or carry on with a recent one.
export function startWorkout({ log, checks, session }) {
  if (canResume(log, checks)) return { log, checks };
  const ev = makeEvent(session, { type: "start" });
  return { log: [...log, ev], checks: { [STARTED]: ev.id } };
}

// Untick everything without forgetting that the workout was started.
export const clearChecks = (checks) => (checks[STARTED] ? { [STARTED]: checks[STARTED] } : {});

// Pass `sec` and `index` to toggle an exercise. Leave them out to mark the workout
// complete with whatever is ticked so far, or to undo that.
export function toggleCheck({ log, checks, session, sec, index, dose }) {
  const key = sec ? `${sec.id}:${index}` : WORKOUT;
  const next = { ...checks };
  const add = (k, extra) => {
    const ev = makeEvent(session, extra);
    next[k] = ev.id;
    log = [...log, ev];
  };
  const remove = (k) => {
    const id = next[k];
    delete next[k];
    log = log.filter((e) => e.id !== id);
  };

  if (next[key]) remove(key);
  else if (!sec) add(WORKOUT, { type: "workout", manual: true, ...progress(session, next) });
  else if (index === DONE) {
    add(key, { type: "exercise", name: sec.label, dose: dose ?? timedDose(sec), section: sec.kind === "sauna" ? "Sauna" : "Cardio", ...(sec.kind === "cardio" && { minutes: sec.minutes }) });
  } else {
    const it = sec.items[index];
    add(key, {
      type: "exercise",
      name: it.name || EX_BY_ID[it.ex]?.name || "Custom exercise",
      dose: `${it.sets ? `${it.sets} × ` : ""}${it.detail || ""}`,
      section: sec.label, ex: it.ex, kind: sec.kind,
      ...(!it.sets && sec.rounds && { sets: sec.rounds }),
    });
  }

  if (!sec) return { log, checks: next };

  const { total, done } = progress(session, next);
  const complete = total > 0 && done === total;
  const completion = next[WORKOUT] && log.find((e) => e.id === next[WORKOUT]);
  // Marked complete by hand: it stays complete, with the count kept up to date
  if (completion?.manual) log = log.map((e) => (e === completion ? { ...e, done, total } : e));
  else if (complete && !next[WORKOUT]) add(WORKOUT, { type: "workout", done, total });
  else if (!complete && next[WORKOUT]) remove(WORKOUT);
  return { log, checks: next };
}

// Keep checks on the right exercises when a section's items are edited.
// `order` lists the old index of each item in its new position (null = new or swapped).
export function remapChecks(checks, secId, order) {
  const next = Object.fromEntries(Object.entries(checks).filter(([k]) => k.slice(0, k.lastIndexOf(":")) !== secId));
  if (checks[`${secId}:${DONE}`]) next[`${secId}:${DONE}`] = checks[`${secId}:${DONE}`];
  order.forEach((old, i) => { const v = checks[`${secId}:${old}`]; if (v) next[`${secId}:${i}`] = v; });
  return next;
}

// Sauna time as words: "15:30" → "15 min 30 sec". Planned doses like "15 min" stay as they are.
export function saunaTime(dose) {
  const s = parseTime(dose);
  return s == null ? dose || "" : [s >= 60 && `${Math.floor(s / 60)} min`, s % 60 && `${s % 60} sec`].filter(Boolean).join(" ");
}

// Ask for a sauna time. Returns "m:ss", "" for no time, or null if cancelled.
export function askSaunaTime(current = "") {
  for (let value = current; ;) {
    value = prompt("Sauna time in minutes, or minutes:seconds (like 15 or 15:30). Leave empty for no time.", value);
    if (value == null) return null;
    value = value.trim();
    if (!value) return "";
    const s = /^\d+(\.\d+)?$/.test(value) ? Math.round(value * 60) : parseTime(value);
    if (s > 0 && s <= 4 * 3600) return mmss(s);
  }
}

export const setDose = (log, id, dose) => log.map((e) => (e.id === id ? { ...e, dose } : e));

export const setStats = (log, id, stats) => log.map((e) => (e.id === id ? { ...e, stats } : e));

// A snapshot that isn't part of a logged workout gets its own entry on its own date.
export function addCardio(log, stats) {
  const id = newId("log");
  return [...log, {
    id, type: "exercise", at: stats.at, sessionId: `cardio-${id}`, session: stats.sport, day: "Cardio",
    name: stats.sport, dose: "", section: stats.sport === STRENGTH ? "Strength" : "Cardio", stats,
  }];
}

// Remove events, and untick any checks that created them.
export function removeEvents(log, allChecks, ids) {
  const gone = new Set(ids);
  return {
    log: log.filter((e) => !gone.has(e.id)),
    checks: Object.fromEntries(Object.entries(allChecks).map(([sid, c]) => [
      sid, Object.fromEntries(Object.entries(c).filter(([, v]) => !gone.has(v))),
    ])),
  };
}

// Only known fields are taken from an imported file; anything else in it is dropped.
const TEXT = ["id", "sessionId", "session", "day", "week", "name", "dose", "section", "kind"];
const NUMBERS = ["ex", "sets", "minutes", "done", "total"];
export function cleanEvent(e) {
  const out = { type: e.type, at: new Date(e.at).toISOString() };
  for (const k of TEXT) if (typeof e[k] === "string") out[k] = e[k].slice(0, 200);
  for (const k of NUMBERS) if (Number.isFinite(e[k])) out[k] = e[k];
  if (e.manual === true) out.manual = true;
  Object.assign(out, cleanWeight(e));
  if (e.stats && typeof e.stats === "object") out.stats = cleanStats(e.stats);
  return out;
}

export function mergeLogs(log, incoming) {
  const have = new Set(log.map((e) => e.id));
  const valid = incoming
    .filter((e) => e && typeof e.id === "string" && typeof e.sessionId === "string" && ["start", "exercise", "workout"].includes(e.type) && !have.has(e.id) && !Number.isNaN(Date.parse(e.at)))
    .map(cleanEvent);
  return [...log, ...valid];
}

// Newest day first; within a day, one group per session.
export function groupByDay(log) {
  const days = new Map();
  for (const e of [...log].sort((a, b) => a.at.localeCompare(b.at))) {
    const day = new Date(e.at).toDateString();
    if (!days.has(day)) days.set(day, new Map());
    const groups = days.get(day);
    if (!groups.has(e.sessionId)) groups.set(e.sessionId, []);
    groups.get(e.sessionId).push(e);
  }
  return [...days].reverse().map(([day, groups]) => ({ day, groups: [...groups.values()].reverse() }));
}
