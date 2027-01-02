// Reads a Zepp workout screenshot on the device. Privacy rules for this file:
// - the image is never uploaded, stored or shown; it only exists in memory while read
// - only the workout fields below are returned, each a checked number, a date, or a
//   sport from a fixed list. The raw text (which can hold a username, device or place)
//   is dropped, so nothing else can reach the log.
export const SPORTS = [
  "Rowing machine", "Indoor cycling", "Outdoor cycling", "Stair climber", "Elliptical", "Treadmill",
  "Outdoor running", "Walking", "Hiking", "Pool swimming", "Jump rope", "HIIT", "Strength training", "Cardio",
];
export const STRENGTH = "Strength training";
// Fields that make no sense for strength work
export const fieldsFor = (sport) => (sport === STRENGTH ? FIELDS.filter(([k]) => !["avgRate", "maxRate", "strokes", "distanceKm"].includes(k)) : FIELDS);
const SPORT_WORDS = [
  [/row/i, 0], [/indoor cycl|spinning|exercise bike|stationary bike/i, 1], [/cycl|bik/i, 2], [/stair|climb/i, 3], [/ellipt/i, 4],
  [/treadmill|indoor run/i, 5], [/run/i, 6], [/walk/i, 7], [/hik|trek/i, 8], [/swim/i, 9], [/jump|rope|skipping/i, 10], [/hiit|interval/i, 11], [/strength|functional|core train|cross ?train|weight ?lift/i, 12],
];

// key, label, min, max, decimals
export const FIELDS = [
  ["avgHr", "Avg heart rate", 30, 240, 0], ["maxHr", "Max heart rate", 30, 240, 0],
  ["calories", "Calories", 1, 9999, 0], ["avgRate", "Avg stroke rate", 5, 200, 0], ["maxRate", "Max stroke rate", 5, 250, 0],
  ["strokes", "Strokes", 1, 99999, 0], ["distanceKm", "Distance (km)", 0.01, 500, 2],
  ["aerobicTe", "Aerobic effect", 0, 5, 1], ["anaerobicTe", "Anaerobic effect", 0, 5, 1], ["rpe", "RPE (1–10)", 1, 10, 0],
];
const ZONES = [["VO₂ max", /VO.{0,3}\s*MAX/i], ["Anaerobic", /ANAEROBIC/i], ["Aerobic", /\bAEROBIC/i], ["Intensive", /INTENSIVE/i], ["Light", /\bLIGHT/i]];

export const mmss = (s) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = String(Math.round(s % 60)).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`;
};
export const parseTime = (t) => {
  const m = String(t).trim().match(/^(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)$/);
  return m ? Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) : null;
};

// The only way into the log: known keys, numbers in range, a listed sport.
export function cleanStats(raw) {
  const out = { sport: SPORTS.includes(raw.sport) ? raw.sport : "Cardio" };
  const at = new Date(raw.at);
  if (!Number.isNaN(at.getTime())) out.at = at.toISOString();
  if (raw.seconds > 0 && raw.seconds < 86400) out.seconds = Math.round(raw.seconds);
  for (const [k, , min, max, dec] of FIELDS) {
    const v = raw[k] === "" || raw[k] == null ? NaN : Number(raw[k]);
    if (v >= min && v <= max) out[k] = Number(v.toFixed(dec));
  }
  if (Array.isArray(raw.zones)) {
    const zones = raw.zones.filter((z) => ZONES.some(([n]) => n === z.name) && [z.lo, z.hi, z.seconds].every(Number.isFinite))
      .map(({ name, lo, hi, seconds }) => ({ name, lo, hi, seconds }));
    if (zones.length) out.zones = zones;
  }
  return out;
}

// lines: [{ words: [{ text, x0, y0, x1, y1 }] }], in image pixels. W: image width.
export function parseZepp(lines, W, now = new Date()) {
  const words = lines.flatMap((l) => l.words);
  const cx = (b) => (b.x0 + b.x1) / 2;
  const find = (re, from = 0, to = Infinity) => {
    for (const l of lines) {
      const text = l.words.map((w) => w.text).join(" ");
      const m = text.match(re);
      if (!m) continue;
      let pos = 0;
      const hit = l.words.filter((w) => { const s = pos; pos += w.text.length + 1; return s < m.index + m[0].length && s + w.text.length > m.index; });
      const box = { x0: hit[0].x0, x1: hit[hit.length - 1].x1, y0: Math.min(...hit.map((w) => w.y0)), y1: Math.max(...hit.map((w) => w.y1)) };
      if (box.y0 >= from && box.y0 < to) return { ...box, m };
    }
    return null;
  };
  // Zepp puts each value just above its label
  const above = (label, re) => {
    if (!label) return null;
    const near = words.filter((w) => re.test(w.text) && w.y1 <= label.y0 + 4 && label.y0 - w.y1 < W * 0.1 && Math.abs(cx(w) - cx(label)) < W * 0.12);
    near.sort((a, b) => b.y1 - a.y1);
    return near[0]?.text ?? null;
  };
  const INT = /^\d+$/;
  const out = { zones: [] };

  const top = W * 0.35;
  const header = lines.filter((l) => l.words[0].y0 < W * 0.09).map((l) => l.words.map((w) => w.text).join(" ")).join(" ");
  const sport = SPORT_WORDS.find(([re]) => re.test(header));
  out.sport = sport ? SPORTS[sport[1]] : "Cardio";

  const d = find(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{1,2})(?:,? (20\d\d))?,? (?:at )?(\d{1,2}):(\d\d)(?: ?([AP])M)?/i, 0, top)?.m;
  if (d) {
    const month = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(d[1].toLowerCase()) / 3;
    const hour = d[6] ? (Number(d[4]) % 12) + (d[6].toUpperCase() === "P" ? 12 : 0) : Number(d[4]);
    const at = new Date(d[3] ? Number(d[3]) : now.getFullYear(), month, Number(d[2]), hour, Number(d[5]));
    if (!d[3] && at - now > 86400000) at.setFullYear(at.getFullYear() - 1); // no year shown: most recent past date
    out.at = at;
  }

  const hr = find(/HEART RATE(?! ZONE)/)?.y0 ?? Infinity;
  const zone = find(/HEART RATE ZONE/)?.y0 ?? Infinity;
  const rate = find(/(STROKE|STEP|CADENCE).*\(/)?.y0 ?? find(/STROKE RATE/)?.y0 ?? Infinity;
  const effect = find(/TRAINING EFFECT/)?.y0 ?? Infinity;
  const rpe = find(/YOUR RPE/);

  out.seconds = parseTime(above(find(/Workout time|Duration/i, 0, hr), /^(\d+:)?\d+:\d\d$/) || "");
  out.calories = above(find(/Calories/i, 0, hr), INT);
  out.avgHr = above(find(/Avg heart rate/i, 0, hr), INT) ?? above(find(/Avg/, hr, zone), INT);
  out.maxHr = above(find(/Max/, hr, zone), INT);
  out.avgRate = above(find(/Avg stroke rate/i, 0, hr), INT);
  out.maxRate = Number.isFinite(rate) ? above(find(/Max/, rate, effect), INT) : null;
  const dist = find(/Distance/i, 0, hr);
  const km = above(dist, /^\d+[.,]\d+$/);
  if (km) out.distanceKm = Number(km.replace(",", ".")) * (/mi\b/i.test(lines.filter((l) => Math.abs(l.words[0].y0 - dist.y0) < W * 0.12).map((l) => l.words.map((w) => w.text).join(" ")).join(" ")) ? 1.609344 : 1);

  if (Number.isFinite(zone)) {
    const row = (y) => words.filter((w) => Math.abs((w.y0 + w.y1) / 2 - y) < W * 0.02);
    for (const w of words) {
      const m = w.y0 > zone && w.y0 < Math.min(rate, effect) && w.text.match(/^(\d{2,3})[-–](\d{2,3})$/);
      if (!m) continue;
      const time = row((w.y0 + w.y1) / 2).map((x) => parseTime(x.text)).find((x) => x != null);
      const title = lines.filter((l) => l.words[0].y0 < w.y0 && w.y0 - l.words[0].y0 < W * 0.09).map((l) => l.words.map((x) => x.text).join(" ")).reverse();
      const name = title.map((t) => ZONES.find(([, re]) => re.test(t))?.[0]).find(Boolean);
      if (time != null && name) out.zones.push({ name, lo: Number(m[1]), hi: Number(m[2]), seconds: time });
    }
  }
  const te = words.filter((w) => /^[0-5]\.\d$/.test(w.text) && w.y0 > effect && w.y0 < (rpe?.y0 ?? Infinity));
  out.aerobicTe = te.find((w) => cx(w) < W / 2)?.text;
  out.anaerobicTe = te.find((w) => cx(w) > W / 2)?.text;
  if (rpe) out.rpe = words.filter((w) => /^(10|[1-9])$/.test(w.text) && w.y0 > rpe.y1 && w.y0 - rpe.y1 < W * 0.12 && w.x0 < W * 0.2)[0]?.text;
  return out;
}

const WIDTH = 1084; // text in a Zepp share image reads best at this width

async function toCanvas(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = WIDTH, h = Math.round((img.naturalHeight * w) / img.naturalWidth);
    if (h > 14000) throw new Error("Image too tall");
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h);
    const a = px.data;
    let sum = 0;
    for (let i = 0; i < a.length; i += 4) { a[i] = a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114; sum += a[i]; }
    const dark = sum / (a.length / 4) < 128;
    for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = dark ? 255 - a[i] : a[i];
    ctx.putImageData(px, 0, 0);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function readZepp(file, onProgress = () => {}) {
  const canvas = await toCanvas(file);
  const { createWorker } = await import("tesseract.js");
  const base = new URL("./ocr/7.0.0", document.baseURI).href;
  const worker = await createWorker("eng", 1, {
    workerPath: `${base}/worker.min.js`, corePath: `${base}/tesseract-core-simd-lstm.wasm.js`, langPath: base,
    workerBlobURL: false, cacheMethod: "none", // same-origin files, kept for offline use by sw.js
    logger: (m) => { if (m.status === "recognizing text") onProgress(m.progress); },
  });
  try {
    await worker.setParameters({ tessedit_pageseg_mode: "11" });
    const { data } = await worker.recognize(canvas, {}, { text: false, blocks: true });
    const lines = (data.blocks || []).flatMap((b) => b.paragraphs).flatMap((p) => p.lines)
      .map((l) => ({ words: l.words.map((w) => ({ text: w.text, ...w.bbox })) })).filter((l) => l.words.length);
    const out = parseZepp(lines, canvas.width);

    // The stroke count is set in much larger type, so read that corner again, smaller
    if (out.seconds && out.avgRate) {
      const crop = document.createElement("canvas");
      const W = canvas.width;
      crop.width = W * 0.15; crop.height = W * 0.045;
      crop.getContext("2d").drawImage(canvas, W * 0.6, W * 0.18, W * 0.4, W * 0.12, 0, 0, crop.width, crop.height);
      await worker.setParameters({ tessedit_pageseg_mode: "7" });
      const n = Number((await worker.recognize(crop)).data.text.match(/\d{2,5}/)?.[0]);
      const expected = (out.seconds / 60) * out.avgRate;
      if (Math.abs(n - expected) < expected * 0.15) out.strokes = n; // otherwise a misread
    }
    return cleanStats(out);
  } finally {
    await worker.terminate();
    canvas.width = canvas.height = 0;
  }
}
