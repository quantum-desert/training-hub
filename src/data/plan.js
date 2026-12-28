// Weekly structure and the rules behind it.

export const WEEK = [
  { day: "Mon", type: "optional", label: "Optional Zone 2", note: "30–45 min brisk walk, easy bike, or a short ruck" },
  { day: "Tue", type: "rest", label: "Rest" },
  { day: "Wed", type: "optional", label: "Optional Zone 2", note: "30–45 min brisk walk or easy bike" },
  { day: "Thu", type: "session", session: "thu-upper", slot: "Evening · 60–75 min" },
  { day: "Fri", type: "rest", label: "Rest" },
  { day: "Sat", type: "session", session: { A: "sat-a", B: "sat-b" }, slot: "Morning · 90+ min" },
  { day: "Sun", type: "session", session: "sun-engine", slot: "Morning · 90+ min" },
];

export const GOALS = [
  { rank: "Primary", text: "Cardiovascular and circulatory fitness." },
  { rank: "Secondary", text: "Functional strength and endurance: carrying, hanging, pushing, pulling and moving well while tired, more than numbers on isolated lifts." },
];

export const PRINCIPLES = [
  { title: "Polarized cardio", text: "Most cardio easy (Zone 2, conversational, HR ~120–140), one deliberately hard session a week (Sunday 4×4). Avoid letting easy sessions drift into the middle." },
  { title: "Weekly Zone 2 target: 150+ min", text: "The three sessions give about 75–80 min. The two optional off-day sessions close the gap and are the easiest way to move the primary goal." },
  { title: "One heavy anchor per session", text: "Incline press Thursday; front squat or trap bar on alternating Saturdays. RPE 7–8, log the weight, add load only when every set looks like the first." },
  { title: "Knee rules", text: "No heavy deep knee bend or loaded lunges on the left. Squat to parallel, sleeve on. Extra left-side TKE and Spanish squat work. Stop at sharp pain or anything over 3/10." },
  { title: "Spine rules", text: "McGill Big 3 every session, before the cardio. Prefer anti-movement trunk work (carries, side bridge, Pallof) over loaded bending and twisting." },
  { title: "Rucking", text: "Once a month or more, an outdoor ruck in a 40–60 lb vest replaces Sunday. Build up over several rucks: add 5 lb or about a mile each time, not both. Shorter rucks can also fill an optional off-day." },
  { title: "When short on time", text: "Cut circuits and accessory sets first. Keep the anchor lift, McGill and the cardio." },
  { title: "Track", text: "Resting HR and HRV each morning. 30-min row benchmark every 4–6 weeks. Anchor-lift weights after each session." },
];
