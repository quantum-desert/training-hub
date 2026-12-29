import { useEffect, useRef, useState } from "react";
import { MIN_LENGTH, hasLock, makeCode, unlock } from "../lib/lock.js";

// Asked once, before the first edit.
export function PasswordPrompt({ onOpen, onCancel }) {
  const ref = useRef(null);
  const [value, setValue] = useState("");
  const [state, setState] = useState("");
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  const submit = async (e) => {
    e.preventDefault();
    setState("checking");
    let ok = false;
    try { ok = await unlock(value); } catch { return setState("failed"); }
    if (ok) onOpen();
    else { setState("wrong"); setValue(""); }
  };
  return (
    <dialog ref={ref} className="ask" aria-labelledby="ask-title" onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <form onSubmit={submit}>
        <h2 id="ask-title">Enter password</h2>
        <p className="muted small">You'll stay unlocked until you close this page. It's needed for edits and exports, not for viewing.</p>
        <input type="password" aria-label="Password" autoComplete="current-password" autoFocus value={value} onChange={(e) => setValue(e.target.value)} />
        <p className="small" role="status">{{ wrong: "That password isn't right.", failed: "Couldn't check the password in this browser." }[state] || ""}</p>
        <div className="toolbar">
          <button className="btn primary" disabled={!value || state === "checking"}>{state === "checking" ? "Checking…" : "Unlock"}</button>
          <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </dialog>
  );
}

// Turns a password into the code that goes in src/data/lock.js.
export function PasswordPage() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    if (a !== b) return setNote("The two passwords don't match.");
    setNote("Working…");
    try { setCode(await makeCode(a)); setNote(""); setA(""); setB(""); } catch { setNote("This browser can't make the code. Try another one."); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setNote("Copied."); } catch { setNote("Couldn't copy. Select the code and copy it yourself."); }
  };
  return (
    <>
      <header className="hero">
        <div className="eyebrow">Settings</div>
        <h1>Edit password</h1>
        <p className="muted small">{hasLock() ? "Edits are locked with a password. Make a new code here to change it." : "No password is set yet, so editing is open."} Viewing is always open to everyone.</p>
      </header>
      <form className="panel pw-form" onSubmit={submit}>
        <label>New password<input type="password" autoComplete="new-password" minLength={MIN_LENGTH} required value={a} onChange={(e) => setA(e.target.value)} /></label>
        <label>Again<input type="password" autoComplete="new-password" required value={b} onChange={(e) => setB(e.target.value)} /></label>
        <p className="muted small">At least {MIN_LENGTH} characters, and not one you use anywhere else: the code made from it is public. The password itself never leaves this page.</p>
        <div className="toolbar"><button className="btn primary" disabled={note === "Working…"}>Make code</button></div>
        <p className="small" role="status">{note}</p>
        {code && (
          <>
            <p className="small">Send this code, not your password, to Claude and ask to set it as the edit password. Nothing changes until the site is updated.</p>
            <code className="pw-code">{code}</code>
            <button type="button" className="btn sm" onClick={copy}>Copy code</button>
          </>
        )}
      </form>
    </>
  );
}
