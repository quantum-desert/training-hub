// Password check for edits. Only a salted, slow hash of the password is published.
// This deters casual edits on your device; it isn't encryption. All edits live in
// each visitor's own browser, so nobody can change the published site from here.
import { LOCK } from "../data/lock.js";

const ROUNDS = 600000;
const KEY = "th:unlocked"; // sessionStorage: survives reloads, gone once the page is closed
export const MIN_LENGTH = 12;

const toText = (bytes) => btoa(String.fromCharCode(...bytes));
const toBytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function hash(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
  return toText(new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS }, key, 256)));
}

export async function makeCode(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `${toText(salt)}.${await hash(password, salt)}`;
}

let open = false; // for when session storage is unavailable
export const hasLock = () => !!LOCK;
export function isUnlocked() {
  if (!LOCK || open) return true;
  try { return sessionStorage.getItem(KEY) === LOCK; } catch { return false; }
}

export async function unlock(password) {
  const [salt, expected] = LOCK.split(".");
  if ((await hash(password, toBytes(salt))) !== expected) return false;
  open = true;
  try { sessionStorage.setItem(KEY, LOCK); } catch { /* stays open until reload */ }
  return true;
}

export function lockAgain() {
  open = false;
  try { sessionStorage.removeItem(KEY); } catch { /* nothing saved */ }
}
