// Optional sync between the user's own browsers, through one file in a private GitHub
// repository. Off until the user connects a browser on the Sync page.
//
// Every saved thing is a record with the time it last changed. Two copies are merged by
// keeping the newer version of each record; a record without `v` marks a deletion.
//   "s/<session id>" edited session   "l/<event id>" log entry   "c/<session id>" ticks
import { cleanEvent } from "./log.js";

const API = "https://api.github.com";
const FILE = "engine-room.json";
const KINDS = { s: "sessions", l: "log", c: "checks" };

export const toItems = ({ sessions, log, checks }) => ({
  ...Object.fromEntries(Object.entries(sessions).map(([id, v]) => [`s/${id}`, v])),
  ...Object.fromEntries(log.map((e) => [`l/${e.id}`, e])),
  ...Object.fromEntries(Object.entries(checks).map(([id, v]) => [`c/${id}`, v])),
});

const isObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
export function fromRecords(records) {
  const out = { sessions: {}, log: [], checks: {} };
  for (const [key, { v }] of Object.entries(records)) {
    if (!isObject(v)) continue;
    const id = key.slice(2);
    if (key[0] === "l") { if (typeof v.sessionId === "string" && !Number.isNaN(Date.parse(v.at))) out.log.push(cleanEvent(v)); }
    else if (key[0] === "c") out.checks[id] = v;
    else if (key[0] === "s" && Array.isArray(v.sections)) out.sessions[id] = v;
  }
  out.log.sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  return out;
}

export const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

// Record what changed between two sets of items. Returns null when nothing did.
export function stamp(records, before, after, now = Date.now()) {
  const next = { ...records };
  let changed = false;
  const put = (key, extra) => { next[key] = { t: Math.max(now, (records[key]?.t || 0) + 1), ...extra }; changed = true; };
  for (const key in after) if (!(key in before) || !same(before[key], after[key])) put(key, { v: after[key] });
  for (const key in before) if (!(key in after)) put(key);
  return changed ? next : null;
}

// Things saved before this browser was connected have no known time, so they never
// replace something already synced.
export function adopt(records, items) {
  const next = { ...records };
  for (const key in items) if (!next[key]) next[key] = { t: 1, v: items[key] };
  return next;
}

// Newer wins; on a tie the synced copy does, so every browser ends up the same.
export function merge(local, remote) {
  const next = { ...remote };
  for (const key in local) if (!remote[key] || local[key].t > remote[key].t) next[key] = local[key];
  return next;
}

const readFile = (text) => {
  const data = JSON.parse(text);
  if (data?.app !== "engine-room-sync" || !isObject(data.records)) throw new SyncError("The sync file in that repository isn't readable. Nothing was changed.");
  return Object.fromEntries(Object.entries(data.records).filter(([k, r]) => KINDS[k[0]] && k[1] === "/" && Number.isFinite(r?.t)));
};
const writeFile = (records) => JSON.stringify({ app: "engine-room-sync", version: 1, records });

const encode = (text) => {
  const bytes = new TextEncoder().encode(text);
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
};
const decode = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

export class SyncError extends Error {}

async function call({ repo, token }, path, options = {}) {
  let res;
  try {
    res = await fetch(`${API}/repos/${repo}${path}`, {
      ...options, cache: "no-store", credentials: "omit",
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, ...(options.body && { "Content-Type": "application/json" }) },
    });
  } catch { throw new SyncError("Can't reach GitHub. It will try again."); }
  if (res.status === 401) throw new SyncError("GitHub didn't accept the access key. It may have expired.");
  if (res.status === 403 || res.status === 429) throw new SyncError("GitHub refused. The key needs read and write access to Contents.");
  return res;
}

// Must pass before anything is read or written: training data only goes somewhere private.
export async function checkPrivate(conn) {
  const res = await call(conn, "");
  if (res.status === 404) throw new SyncError("Can't find that repository. Check the name, and that the key has access to it.");
  if (!res.ok) throw new SyncError(`GitHub had a problem (${res.status}).`);
  if ((await res.json()).private !== true) throw new SyncError("That repository isn't private, so nothing will be synced to it.");
}

async function pull(conn) {
  const res = await call(conn, `/contents/${FILE}`);
  if (res.status === 404) return { records: {}, sha: undefined };
  if (!res.ok) throw new SyncError(`GitHub had a problem (${res.status}).`);
  let { content, sha } = await res.json();
  if (!content) { // files over 1 MB come separately
    const blob = await call(conn, `/git/blobs/${sha}`);
    if (!blob.ok) throw new SyncError(`GitHub had a problem (${blob.status}).`);
    content = (await blob.json()).content;
  }
  let text;
  try { text = decode(content); return { records: readFile(text), sha }; }
  catch (e) { throw e instanceof SyncError ? e : new SyncError("The sync file in that repository isn't readable. Nothing was changed."); }
}

// Bring both sides together. `local()` is read as late as possible, so edits made while
// waiting for GitHub are kept. `onMerged` gets the result before it is uploaded.
export async function exchange(conn, local, onMerged) {
  await checkPrivate(conn);
  for (let attempt = 0; attempt < 4; attempt++) {
    const { records: remote, sha } = await pull(conn);
    const merged = merge(local(), remote);
    onMerged(merged);
    if (Object.keys(merged).every((k) => merged[k] === remote[k])) return;
    const res = await call(conn, `/contents/${FILE}`, {
      method: "PUT", body: JSON.stringify({ message: "Sync", content: encode(writeFile(merged)), ...(sha && { sha }) }),
    });
    if (res.ok) return;
    if (res.status !== 409 && res.status !== 422) throw new SyncError(res.status === 404 ? "The key can't write to that repository. It needs read and write access to Contents." : `GitHub had a problem (${res.status}).`);
    // Another browser saved first: read its version and try again
  }
  throw new SyncError("Another browser is syncing. It will try again.");
}
