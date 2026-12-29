import { useEffect, useRef, useState } from "react";
import { load, save } from "./store.js";
import { SyncError, adopt, exchange, fromRecords, same, stamp, toItems } from "./sync.js";

const CONN = "sync"; // { repo, token }, in this browser only
const RECORDS = "syncRecords";
const WAIT = 4000; // group quick changes into one upload

// `saved` is a ref to the latest { sessions, log, checks } and `deps` changes along with it. `apply` saves a merged state. While `busy`, an edit
// is waiting for the password, so incoming changes are held back.
export function useSync(saved, apply, busy, deps) {
  const [conn, setConn] = useState(() => load(CONN, null));
  const [status, setStatus] = useState({ at: load("syncedAt", null), error: "", running: false });
  const live = useRef({});
  live.current = { apply, busy, conn };
  const seen = useRef(null); // items as this tab last knew them
  const timer = useRef(0);
  const run = useRef({ running: false, again: false });

  const note = () => {
    const items = toItems(saved.current);
    const next = stamp(load(RECORDS, {}), seen.current, items);
    seen.current = items;
    if (next) save(RECORDS, next);
    return !!next;
  };
  const show = () => {
    if (live.current.busy || !live.current.conn) return;
    note();
    const next = fromRecords(load(RECORDS, {}));
    const items = toItems(next);
    if (same(sorted(items), sorted(seen.current))) return;
    seen.current = items;
    live.current.apply(next);
  };
  const sync = async () => {
    const c = live.current.conn;
    if (!c) return;
    if (run.current.running) { run.current.again = true; return; }
    run.current.running = true;
    clearTimeout(timer.current);
    timer.current = 0;
    setStatus((s) => ({ ...s, running: true }));
    let error = "";
    try {
      await exchange(c, () => { note(); return load(RECORDS, {}); }, (merged) => {
        if (live.current.conn !== c) throw new SyncError(""); // disconnected meanwhile
        save(RECORDS, merged);
        show();
      });
    } catch (e) { error = e instanceof SyncError ? e.message : "Sync didn't work. It will try again."; }
    run.current.running = false;
    if (live.current.conn === c) {
      const at = error ? load("syncedAt", null) : new Date().toISOString();
      if (!error) save("syncedAt", at);
      setStatus({ at, error, running: false });
    }
    if (run.current.again) { run.current.again = false; sync(); }
  };

  // Start, and pick up this browser's existing data
  useEffect(() => {
    if (!conn) return;
    seen.current = toItems(saved.current);
    save(RECORDS, adopt(load(RECORDS, {}), seen.current));
    sync();
    const wake = () => { if (document.visibilityState === "visible") sync(); else if (timer.current) sync(); };
    const online = () => sync();
    const other = (e) => { if (e.key === `th:${RECORDS}` && e.newValue) show(); }; // another tab
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", online);
    window.addEventListener("storage", other);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", online);
      window.removeEventListener("storage", other);
    };
  }, [conn]);

  useEffect(() => {
    if (!conn || !seen.current || !note()) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { timer.current = 0; sync(); }, WAIT);
  }, deps);

  useEffect(() => { if (conn && seen.current && !busy) show(); }, [busy]);

  return {
    conn, ...status, sync,
    connect: (c) => { save(RECORDS, undefined); save(CONN, c); setStatus({ at: null, error: "", running: true }); setConn(c); },
    disconnect: () => { for (const k of [CONN, RECORDS, "syncedAt"]) save(k, undefined); setStatus({ at: null, error: "", running: false }); setConn(null); },
  };
}

const sorted = (o) => Object.keys(o).sort().map((k) => [k, o[k]]);
