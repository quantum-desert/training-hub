// Default sessions for the weekly template.
// Item fields: ex (exercise id), sets, detail, rest, note, alt.
// Cardio items add seconds + zone ("easy" | "z2" | "hard"), and optionally
// repeat: { reps, work, rest } for interval blocks (seconds).
// Section kinds: warmup, anchor, standard, superset, circuit, knee, mcgill, cardio, sauna, cooldown.
// cardio: { z2, hard } = minutes counted toward weekly totals.

const MCGILL = (rest = "30s") => ({
  id: "mcgill",
  label: "Core — McGill Big 3",
  minutes: 6,
  kind: "mcgill",
  rounds: 2,
  restBetweenRounds: rest,
  callout: "Before the cardio, every session: the Big 3 switch the spinal stabilisers on before the cardio loads the back.",
  items: [
    { ex: 102, detail: "8 reps / side", note: "Opposite arm and leg, 2-sec hold, hips level." },
    { ex: 103, detail: "6 reps / side", note: "One knee bent, hands under the lumbar curve, head and shoulders only." },
    { ex: 104, detail: "30 sec / side", note: "Elbow under shoulder, body in a straight line." },
  ],
});

const SESSIONS = [
  // ───────────────────────────────── THURSDAY ─────────────────────────────────
  {
    id: "thu-upper",
    day: "Thursday",
    slot: "Evening",
    title: "Upper Strength + Zone 2",
    focus: "Chest · Back · Shoulders · Grip",
    equipment: "DBs · Pull-up bar · Landmine · Cable · Stair climber",
    coachNote:
      "Incline press is the anchor; everything after it pairs a push with a pull so the upper body stays balanced. Grip and carries are here because hanging, holding and carrying are the most useful upper-body strengths outside the gym. Evening session: keep the cardio genuinely easy so it doesn't keep you up. Running long? Drop the face pulls, then the second carry set.",
    sections: [
      {
        id: "warmup", label: "Warm-up", minutes: 7, kind: "warmup",
        items: [
          { ex: 46, detail: "2 min", note: "Rate 18–20, light." },
          { ex: 2, sets: "1", detail: "20 reps", rest: "15s" },
          { ex: 109, sets: "1", detail: "6 each", rest: "15s", note: "Prone on a bench, 2-sec hold in each position." },
          { ex: 60, sets: "1", detail: "8 reps", note: "Depress and retract from a dead hang without bending the elbows." },
        ],
      },
      {
        id: "anchor", label: "Incline DB Press", minutes: 12, kind: "anchor",
        items: [
          { ex: 5, sets: "1", detail: "8 reps @ ~60%", rest: "60s", note: "Ramp set." },
          { ex: 5, sets: "4", detail: "6–8 reps @ RPE 8", rest: "90s", note: "30–45° bench, full stretch at the bottom, elbows 45–60° from the body. When all 4 sets reach 8 reps, go up a dumbbell size. Log the weight." },
        ],
      },
      {
        id: "ssa", label: "Superset A — Vertical Pull + Press", minutes: 10, kind: "superset",
        items: [
          { ex: 122, sets: "3", detail: "5–8 reps", rest: "→", note: "Full hang at the bottom. Fewer than 5 clean reps: band-assist, or neutral-grip pulldown 3×10." },
          { ex: 118, sets: "3", detail: "8 / side", rest: "60s" },
        ],
      },
      {
        id: "ssb", label: "Superset B — Row + Rear Delt", minutes: 8, kind: "superset",
        items: [
          { ex: 77, sets: "3", detail: "10 reps", rest: "→", note: "Chest on a 30–45° bench, 1-sec squeeze at the top. No lower-back load." },
          { ex: 74, sets: "3", detail: "15 reps", rest: "45s", note: "Rope to the ears, rotate out at the finish." },
        ],
      },
      {
        id: "grip", label: "Grip + Carry", minutes: 5, kind: "standard",
        items: [
          { ex: 61, sets: "2", detail: "max hang (aim 45–60s)", rest: "→" },
          { ex: 121, sets: "2", detail: "40 m, heavy", rest: "45s", note: "Heaviest pair you can carry without leaning or shuffling." },
        ],
      },
      MCGILL(),
      {
        id: "cardio", label: "Zone 2 — Stair Climber", minutes: 18, kind: "cardio", cardio: { z2: 16, hard: 0 },
        items: [
          { ex: 126, detail: "1 min easy", seconds: 60, zone: "easy", note: "Find the rhythm." },
          { ex: 126, detail: "16 min Zone 2", seconds: 960, zone: "z2", note: "Conversational, hands off the rails, HR ~120–140." },
          { ex: 126, detail: "1 min easy", seconds: 60, zone: "easy" },
        ],
      },
      {
        id: "cooldown", label: "Cool-down", minutes: 3, kind: "cooldown",
        items: [
          { ex: 13, detail: "45 sec / side" },
          { ex: 51, detail: "30 sec / side" },
          { ex: 58, detail: "60 sec" },
        ],
      },
    ],
  },

  // ───────────────────────────── SATURDAY — WEEK A ─────────────────────────────
  {
    id: "sat-a",
    day: "Saturday",
    slot: "Morning",
    week: "A",
    title: "Front Squat + Functional + Sauna",
    focus: "Quads · Posterior chain · Carry · Zone 2",
    equipment: "Barbell · DBs · Plate · Band · Box · Erg · Sauna",
    coachNote:
      "Week A: front squat anchor. Build back to your best 5×5 only when every set looks like the first; drop the weight for the last sets rather than grinding. Running long? Cut the circuit to 2 rounds, then the row to 18 min. Keep the squat, McGill and sauna.",
    sections: [
      {
        id: "warmup", label: "Warm-up", minutes: 7, kind: "warmup",
        items: [
          { ex: 46, detail: "2 min", note: "Rate 18–20, light." },
          { ex: 111, sets: "1", detail: "15 R / 25 L" },
          { ex: 116, sets: "2", detail: "8 reps, light", rest: "20s" },
          { ex: 65, sets: "1", detail: "12 reps" },
        ],
      },
      {
        id: "anchor", label: "Front Squat", minutes: 15, kind: "anchor",
        items: [
          { ex: 20, sets: "3", detail: "Bar × 8 · 50% × 5 · 70% × 3", rest: "60s", note: "Ramp sets. Check the rack position and the left knee." },
          { ex: 20, sets: "5", detail: "5 reps @ RPE 7–8", rest: "2 min", note: "Sleeve on the left knee. Depth to parallel only. Elbows high, brace every rep. Log the weight." },
        ],
      },
      {
        id: "support", label: "Supporting Hinge", minutes: 7, kind: "standard",
        items: [
          { ex: 84, sets: "3", detail: "8 reps", rest: "75s", note: "3-sec lowering, flat back, stop at mid-shin." },
        ],
      },
      {
        id: "knee", label: "Knee Isometric", minutes: 4, kind: "knee",
        callout: "Mild discomfort (≤3/10) that settles by the next day is fine. Sharp pain, or pain that's worse the next morning: stop and get the knee looked at.",
        items: [
          { ex: 112, sets: "3", detail: "45 sec hold", rest: "30s" },
        ],
      },
      {
        id: "circuit", label: "Functional Circuit", minutes: 10, kind: "circuit", rounds: 3, restBetweenRounds: "60s",
        callout: "Move straight from one to the next, rest after the last. Steady pace; stop a round early if form slips.",
        items: [
          { ex: 117, detail: "10 reps @ 20 kg" },
          { ex: 105, detail: "30 m / side", alt: "No heavy kettlebell: heaviest dumbbell or a plate pinched by the rim. Fallback: Standing Side Crunch (light), 12/side." },
          { ex: 114, detail: "8 / side" },
          { ex: 115, detail: "10 steps each way" },
        ],
      },
      MCGILL(),
      {
        id: "cardio", label: "Zone 2 — Erg", minutes: 25, kind: "cardio", cardio: { z2: 21, hard: 0 },
        callout: "Easy rows tend to drift into the middle zone. Keep the rate at 18–22 with each stroke strong; ease off pressure, not rate, if HR passes ~140.",
        items: [
          { ex: 125, detail: "2 min easy", seconds: 120, zone: "easy" },
          { ex: 125, detail: "21 min Zone 2", seconds: 1260, zone: "z2", note: "Legs are tired from squatting: expect a slower split at the same HR." },
          { ex: 125, detail: "2 min easy", seconds: 120, zone: "easy" },
        ],
      },
      {
        id: "sauna", label: "Sauna Finisher", minutes: 20, kind: "sauna",
        items: [
          { ex: 131, detail: "5 min wait · 500 ml water", seconds: 300, zone: "easy", note: "Stretch during the wait: couch stretch (gentle on the left), child's pose." },
          { ex: 131, detail: "15 min", seconds: 900, zone: "heat" },
        ],
      },
    ],
  },

  // ───────────────────────────── SATURDAY — WEEK B ─────────────────────────────
  {
    id: "sat-b",
    day: "Saturday",
    slot: "Morning",
    week: "B",
    title: "Trap Bar + Functional + Sauna",
    focus: "Posterior chain · Quads · Carry · Zone 2",
    equipment: "Trap bar · DBs · Sled · Band · Box · Erg · Sauna",
    coachNote:
      "Week B: trap bar anchor, so the heavy hinge and the heavy squat alternate weeks rather than stacking. No trap bar weight is logged yet; pick it by RPE and log it. Running long? Cut the circuit to 2 rounds, then the row to 18 min.",
    sections: [
      {
        id: "warmup", label: "Warm-up", minutes: 7, kind: "warmup",
        items: [
          { ex: 46, detail: "2 min" },
          { ex: 111, sets: "1", detail: "15 R / 25 L" },
          { ex: 62, sets: "2", detail: "12 reps", rest: "15s" },
          { ex: 65, sets: "1", detail: "12 reps" },
        ],
      },
      {
        id: "anchor", label: "Trap Bar Deadlift", minutes: 14, kind: "anchor",
        items: [
          { ex: 83, sets: "2–3", detail: "5 → 3 → 2 ramp", rest: "60s" },
          { ex: 83, sets: "4", detail: "5 reps @ RPE 7", rest: "2 min", note: "High handles, brace, reset at the floor every rep. Log the weight." },
        ],
      },
      {
        id: "support", label: "Supporting Squat", minutes: 8, kind: "standard",
        items: [
          { ex: 116, sets: "3", detail: "10 reps, moderate", rest: "60s", note: "Knee-safe quad volume with a depth cap." },
        ],
      },
      {
        id: "knee", label: "Knee Isometric", minutes: 4, kind: "knee",
        callout: "Mild discomfort (≤3/10) that settles by the next day is fine. Sharp pain, or worse the next morning: stop.",
        items: [
          { ex: 112, sets: "3", detail: "45 sec hold", rest: "30s" },
        ],
      },
      {
        id: "circuit", label: "Functional Circuit", minutes: 13, kind: "circuit", rounds: 3, restBetweenRounds: "60s",
        callout: "Move straight through, rest after the last. Steady pace.",
        items: [
          { ex: 124, detail: "20 m", alt: "No sled: 10 fast Low-Box Step-Ups per side." },
          { ex: 121, detail: "40 m" },
          { ex: 137, detail: "6 reps" },
          { ex: 113, detail: "10 left / 6 right" },
          { ex: 123, detail: "15 m forward + back" },
        ],
      },
      MCGILL(),
      {
        id: "cardio", label: "Zone 2 — Erg", minutes: 25, kind: "cardio", cardio: { z2: 21, hard: 0 },
        items: [
          { ex: 125, detail: "2 min easy", seconds: 120, zone: "easy" },
          { ex: 125, detail: "21 min Zone 2", seconds: 1260, zone: "z2", note: "Rate 18–22, HR ~120–140." },
          { ex: 125, detail: "2 min easy", seconds: 120, zone: "easy" },
        ],
      },
      {
        id: "sauna", label: "Sauna Finisher", minutes: 20, kind: "sauna",
        items: [
          { ex: 131, detail: "5 min wait · 500 ml water", seconds: 300, zone: "easy" },
          { ex: 131, detail: "15 min", seconds: 900, zone: "heat" },
        ],
      },
    ],
  },

  {
    id: "trap-db",
    day: "Saturday option",
    slot: "Replaces Week B",
    title: "Trap Bar + Dumbbells + Pulldowns",
    focus: "Posterior chain · Carry · Push · Pull · Zone 2",
    equipment: "Trap bar · DBs · Incline bench · Sled · Band · Lat pulldown with power grip bar · Erg",
    coachNote:
      "Week B's warm-up, trap bar, functional circuit, core and row, with a dumbbell circuit and pulldowns in place of the squat and knee work. Pick dumbbells that leave 2–3 good reps in reserve, since Thursday and Sunday train the upper body too. Running long? Cut the dumbbell circuit to 2 rounds, then skip the pulldowns.",
    sections: [
      {
        id: "warmup", label: "Warm-up", minutes: 7, kind: "warmup",
        items: [
          { ex: 46, detail: "2 min" },
          { ex: 111, sets: "1", detail: "15 R / 25 L" },
          { ex: 62, sets: "2", detail: "12 reps", rest: "15s" },
          { ex: 65, sets: "1", detail: "12 reps" },
        ],
      },
      {
        id: "anchor", label: "Trap Bar Deadlift", minutes: 14, kind: "anchor",
        items: [
          { ex: 83, sets: "2–3", detail: "5 → 3 → 2 ramp", rest: "60s" },
          { ex: 83, sets: "4", detail: "5 reps @ RPE 7", rest: "2 min", note: "High handles, brace, reset at the floor every rep. Log the weight." },
        ],
      },
      {
        id: "circuit", label: "Functional Circuit", minutes: 13, kind: "circuit", rounds: 3, restBetweenRounds: "60s",
        callout: "Move straight through, rest after the last. Steady pace.",
        items: [
          { ex: 124, detail: "20 m", alt: "No sled: 10 fast Low-Box Step-Ups per side." },
          { ex: 121, detail: "40 m" },
          { ex: 137, detail: "6 reps" },
          { ex: 113, detail: "10 left / 6 right" },
          { ex: 123, detail: "15 m forward + back" },
        ],
      },
      {
        id: "db", label: "Dumbbell Circuit", minutes: 12, kind: "circuit", rounds: 3, restBetweenRounds: "60s",
        callout: "Palms face in on every lift, so the wrists stay neutral. One pair of dumbbells for the press and row, a light pair for the rest.",
        items: [
          { ex: 35, detail: "10 reps" },
          { ex: 77, detail: "10 reps", note: "Palms facing each other, 1-sec pause at the top." },
          { ex: 101, detail: "12 reps", note: "Light. Lead with the elbows, stop at shoulder height." },
          { ex: 55, detail: "10 / side", note: "Alternate arms, no swinging." },
        ],
      },
      {
        id: "pulldown", label: "Power Grip Pulldown", minutes: 7, kind: "standard",
        items: [
          { ex: 70, sets: "3", detail: "10 reps", rest: "60s", note: "Use the power grip bar with palms facing each other and wrists straight. Drive the elbows down, full stretch at the top. No bar free: any neutral-grip handle." },
        ],
      },
      MCGILL(),
      {
        id: "cardio", label: "Zone 2 — Erg", minutes: 25, kind: "cardio", cardio: { z2: 21, hard: 0 },
        items: [
          { ex: 125, detail: "2 min easy", seconds: 120, zone: "easy" },
          { ex: 125, detail: "21 min Zone 2", seconds: 1260, zone: "z2", note: "Rate 18–22, HR ~120–140." },
          { ex: 125, detail: "2 min easy", seconds: 120, zone: "easy" },
        ],
      },
    ],
  },

  // ───────────────────────────────── SUNDAY ─────────────────────────────────
  {
    id: "sun-engine",
    day: "Sunday",
    slot: "Morning",
    title: "Engine + Functional Upper",
    focus: "VO₂ max · Long Zone 2 · Pull · Trunk",
    equipment: "Erg or bike · Stair climber · DBs · Pull-up bar",
    coachNote:
      "The week's one hard cardio session, then the longest Zone 2 block. Legs are tired from Saturday, so the strength work here is upper-body and trunk. If the intervals were on the erg, do the long Zone 2 on the climber and bike; if they were on the bike, the erg is fine. Every 4–6 weeks, swap the intervals for the 30-min row benchmark.",
    sections: [
      {
        id: "warmup", label: "Warm-up", minutes: 8, kind: "warmup",
        items: [
          { ex: 127, detail: "4 min, building", note: "Easy to moderate." },
          { ex: 59, sets: "1", detail: "8 reps" },
          { ex: 19, sets: "1", detail: "3 / side" },
          { ex: 2, sets: "1", detail: "20 reps" },
        ],
      },
      {
        id: "intervals", label: "4×4 Intervals", minutes: 27, kind: "cardio", cardio: { z2: 0, hard: 16 },
        callout: "Hard means RPE 8–9: breathing hard, can't talk, but the same pace on all four. Expect HR to climb toward about 90% of your max by the end of each rep.",
        items: [
          { ex: 128, detail: "4 × (4 min hard / 3 min easy)", repeat: { reps: 4, work: 240, rest: 180 }, note: "Erg at rate 24–28, or bike. Even pacing beats a fast first rep." },
          { ex: 128, detail: "2 min easy", seconds: 120, zone: "easy", note: "The warm-up bike counts as the lead-in." },
        ],
      },
      {
        id: "circuit", label: "Functional Upper Circuit", minutes: 12, kind: "circuit", rounds: 3, restBetweenRounds: "60s",
        callout: "Move straight through, rest after the bear crawl.",
        items: [
          { ex: 122, detail: "5–8 reps", alt: "Dead hang 30–45 s, or pulldown 10." },
          { ex: 7, detail: "8 / side" },
          { ex: 72, detail: "6 / side", note: "Feet wide, hips square, no rocking." },
          { ex: 123, detail: "15 m forward + back" },
        ],
      },
      MCGILL(),
      {
        id: "cardio", label: "Long Zone 2 — Climber + Bike", minutes: 38, kind: "cardio", cardio: { z2: 38, hard: 0 },
        items: [
          { ex: 126, detail: "19 min Zone 2", seconds: 1140, zone: "z2", note: "Conversational, HR ~120–140." },
          { ex: 127, detail: "19 min Zone 2", seconds: 1140, zone: "z2", note: "Same HR. The bike is easiest on Saturday's legs." },
        ],
      },
      {
        id: "cooldown", label: "Cool-down", minutes: 4, kind: "cooldown",
        items: [
          { ex: 28, detail: "45 sec / side", note: "Gentle on the left." },
          { ex: 29, detail: "45 sec / side" },
          { ex: 58, detail: "60 sec" },
        ],
      },
    ],
  },


  // ─────────────────────────────────── RUCK ───────────────────────────────────
  {
    id: "ruck",
    day: "Monthly or more",
    slot: "Replaces Sunday · outdoors",
    title: "Weighted Vest Ruck",
    focus: "Long Zone 2 · Loaded carry · Trunk",
    equipment: "Plate vest (40–60 lb) · Trail shoes · Knee sleeve · Water",
    coachNote:
      "Replaces the whole Sunday session once a month, so that week has no 4×4. It's still a big Zone 2 day: ~80 minutes, plus a loaded carry far longer than anything in the gym. Progression: first ruck at 40 lb for about 4 flat miles. Each ruck after, add either 5 lb or ~1 mile, never both, up to 60 lb. If the left knee or lower back complains the next day, repeat the last load and distance. For a shorter version on an optional off-day, do 45 min at a lighter load.",
    sections: [
      {
        id: "prep", label: "Before You Go", minutes: 8, kind: "mcgill", rounds: 1,
        callout: "McGill Big 3 first: a loaded vest compresses the spine for over an hour, so switch the stabilisers on before it goes on.",
        items: [
          { ex: 111, sets: "1", detail: "15 R / 25 L", note: "Wakes up the left quad before a long time on your feet." },
          { ex: 102, detail: "8 reps / side" },
          { ex: 103, detail: "6 reps / side" },
          { ex: 104, detail: "30 sec / side" },
        ],
      },
      {
        id: "ruck", label: "Ruck", minutes: 90, kind: "cardio", cardio: { z2: 80, hard: 0 },
        callout: "Vest high and snug so it doesn't bounce. Tall, ribs down, arms swinging. Drink every 20–30 min. Stop and fix any hot spot on your feet straight away.",
        items: [
          { ex: 136, detail: "5 min easy", seconds: 300, zone: "easy", note: "Settle the vest; adjust straps now, not a mile in." },
          { ex: 136, detail: "80 min · 40–60 lb", seconds: 4800, zone: "z2", note: "Conversational. If HR passes ~140 on hills, slow down rather than push. Short steps and slower on every descent." },
          { ex: 136, detail: "5 min easy", seconds: 300, zone: "easy" },
        ],
      },
      {
        id: "cooldown", label: "After", minutes: 6, kind: "cooldown",
        items: [
          { ex: 91, detail: "10 reps", note: "Vest off first. Reverses the spinal compression from carrying the load." },
          { ex: 28, detail: "45 sec / side", note: "Gentle on the left." },
          { ex: 29, detail: "45 sec / side" },
          { ex: 58, detail: "60 sec" },
        ],
      },
    ],
  },

  // ───────────────────────────────── BENCHMARK ─────────────────────────────────
  {
    id: "benchmark",
    day: "Every 4–6 weeks",
    slot: "Replaces Sunday intervals",
    title: "30-min Row Benchmark",
    focus: "Aerobic fitness test",
    equipment: "Erg · HR strap",
    coachNote:
      "Same conditions every time: same time of day, similar sleep, no hard session the day before. Record metres and average HR. More metres at the same HR cap is the clearest sign the primary goal is moving.",
    sections: [
      {
        id: "warmup", label: "Warm-up", minutes: 5, kind: "cardio", cardio: { z2: 0, hard: 0 },
        items: [{ ex: 125, detail: "5 min easy", seconds: 300, zone: "easy" }],
      },
      {
        id: "test", label: "Test", minutes: 30, kind: "cardio", cardio: { z2: 30, hard: 0 },
        items: [{ ex: 135, detail: "30 min, HR cap 140", seconds: 1800, zone: "z2", note: "Hold HR just under 140 the whole way. Record distance and average HR." }],
      },
      {
        id: "cooldown", label: "Cool-down", minutes: 3, kind: "cardio", cardio: { z2: 0, hard: 0 },
        items: [{ ex: 125, detail: "3 min easy", seconds: 180, zone: "easy" }],
      },
    ],
  },
];

export default SESSIONS;
