// Short beeps and vibration for timers. All optional: failures are ignored.
let ctx;
export function beep(freq = 880, ms = 160, times = 1) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < times; i++) {
      const t0 = ctx.currentTime + i * (ms / 1000 + 0.08);
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + ms / 1000 + 0.02);
    }
  } catch { /* no audio */ }
  try { navigator.vibrate?.(times > 1 ? [120, 80, 120] : 120); } catch { /* no vibration */ }
}

export async function holdWakeLock() {
  try {
    if ("wakeLock" in navigator) return await navigator.wakeLock.request("screen");
  } catch { /* not allowed */ }
  return null;
}

export const fmt = (s) => {
  s = Math.max(0, Math.round(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
