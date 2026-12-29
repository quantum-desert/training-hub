import { useState } from "react";
import { SyncError, checkPrivate } from "../lib/sync.js";

const KEY_LINK = "https://github.com/settings/personal-access-tokens/new?name=Engine+Room+sync&contents=write&expires_in=365";
const REPO = /^[\w-]+\/[\w.-]+$/;

export const syncText = (s) => (s.running ? "Syncing…" : s.error || (s.at ? `Synced ${new Date(s.at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}` : "Not synced yet"));

export default function SyncPage({ sync, guard }) {
  const [repo, setRepo] = useState("");
  const [token, setToken] = useState("");
  const [note, setNote] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    const c = { repo: repo.trim().replace(/^https:\/\/github\.com\//, "").replace(/(\.git)?\/?$/, ""), token: token.trim() };
    if (!REPO.test(c.repo)) return setNote("Write the repository as owner/name.");
    setNote("Checking…");
    try { await checkPrivate(c); } catch (err) { return setNote(err instanceof SyncError ? err.message : "Couldn't connect."); }
    setToken(""); setNote("");
    sync.connect(c);
  };
  return (
    <>
      <header className="hero">
        <div className="eyebrow">Settings</div>
        <h1>Sync</h1>
        <p className="muted small">Keeps your log, ticks and workout edits the same in every browser you connect, through a private GitHub repository. Other visitors still see only the public plan.</p>
      </header>
      {sync.conn ? (
        <section className="panel">
          <h2>Connected</h2>
          <p className="small">{sync.conn.repo}</p>
          <p className="small" role="status">{syncText(sync)}</p>
          <div className="toolbar">
            <button className="btn primary" disabled={sync.running} onClick={sync.sync}>Sync now</button>
            <button className="btn ghost" onClick={guard(() => { if (confirm("Stop syncing this browser? Your data stays here and in the repository.")) sync.disconnect(); })}>Disconnect</button>
          </div>
        </section>
      ) : (
        <form className="panel pw-form" onSubmit={(e) => { e.preventDefault(); guard(submit)(e); }}>
          <ol className="steps small">
            <li>Have a <b>private</b> GitHub repository just for this, such as engine-room-data. It can be empty.</li>
            <li><a href={KEY_LINK} target="_blank" rel="noreferrer">Make an access key on GitHub</a>. Under Repository access, choose <b>Only select repositories</b> and pick that one. Under Permissions, <b>Contents</b> should say Read and write.</li>
            <li>Paste both here. Do this once in each browser.</li>
          </ol>
          <label>Repository<input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="owner/engine-room-data" autoCapitalize="none" autoCorrect="off" spellCheck={false} required /></label>
          <label>Access key<input type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" required /></label>
          <p className="muted small">The key is saved in this browser and sent only to GitHub. Use it only on devices you trust. If this browser and the synced copy both have edits to the same workout, the synced copy is kept.</p>
          <div className="toolbar"><button className="btn primary" disabled={note === "Checking…"}>Connect</button></div>
          <p className="small" role="status">{note}</p>
        </form>
      )}
    </>
  );
}
