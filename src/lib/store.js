// Browser-only persistence. Every read and write is guarded: storage can be
// unavailable (private mode, blocked site data) and the app must still work.
import EXERCISES from "../data/exercises.js";
import DEFAULT_SESSIONS from "../data/sessions.js";

const PREFIX = "th:";

export function load(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    if (value === undefined) window.localStorage.removeItem(PREFIX + key);
    else window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep working in memory */
  }
}

export const EX_BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
export const DEFAULTS_BY_ID = Object.fromEntries(DEFAULT_SESSIONS.map((s) => [s.id, s]));

export const clone = (o) => JSON.parse(JSON.stringify(o));

export function sessionMinutes(s) {
  return s.sections.reduce((a, sec) => a + (Number(sec.minutes) || 0), 0);
}

export function sessionCardio(s) {
  return s.sections.reduce(
    (a, sec) => ({ z2: a.z2 + (sec.cardio?.z2 || 0), hard: a.hard + (sec.cardio?.hard || 0) }),
    { z2: 0, hard: 0 }
  );
}

// Merge stored edits over defaults; stored customs that aren't defaults are user-made.
export function mergeSessions(stored) {
  const list = DEFAULT_SESSIONS.map((d) => stored[d.id] || d);
  for (const [id, s] of Object.entries(stored)) if (!DEFAULTS_BY_ID[id]) list.push(s);
  return list;
}

export function newId(prefix = "custom") {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

export function exportAll(state) {
  // "training-hub" is the site's first name, kept so older backups still import
  return JSON.stringify({ app: "training-hub", version: 1, exportedAt: new Date().toISOString(), ...state }, null, 2);
}
