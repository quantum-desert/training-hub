// Exercise library. ids 1–110 from the original exercise-repo.jsx; 111+ added Dec 2026.
const EXERCISES = [
 {
  "id": 1,
  "name": "Arm Circles",
  "type": "push",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Small → large, forward & back. 30 sec each direction."
 },
 {
  "id": 2,
  "name": "Band Pull-Aparts",
  "type": "push",
  "block": "warm-up",
  "equipment": "band",
  "note": "Activate rear delts & retract scapula. 3×15."
 },
 {
  "id": 3,
  "name": "Push-Up to Down-Dog",
  "type": "push",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Flow through full ROM — prime chest & shoulders. 2×8."
 },
 {
  "id": 4,
  "name": "Wall Shoulder CARs",
  "type": "push",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Controlled articular rotations — prep shoulder joint. 1×5 each."
 },
 {
  "id": 5,
  "name": "Incline Dumbbell Press",
  "type": "push",
  "block": "strength",
  "equipment": "dumbbell",
  "note": "45° incline — upper chest emphasis. 4×6–8, 90s rest."
 },
 {
  "id": 6,
  "name": "Flat Dumbbell Press",
  "type": "push",
  "block": "strength",
  "equipment": "dumbbell",
  "note": "Elbows ~75°, retract scaps. 4×8–10, 90s rest."
 },
 {
  "id": 7,
  "name": "Single-Arm DB Push Press",
  "type": "push",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Hip-drive transfers force through chain — sport-specific power. 8/side."
 },
 {
  "id": 8,
  "name": "DB Push-Up (on DBs)",
  "type": "push",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Neutral grip reduces wrist stress; add a row at top. 12 reps."
 },
 {
  "id": 9,
  "name": "Tall-Kneeling DB OHP",
  "type": "push",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Removes leg drive — isolates shoulder stability and core bracing. 10 reps."
 },
 {
  "id": 10,
  "name": "DB Tricep Kickback",
  "type": "push",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Maintain hip hinge — anti-rotation challenge. 12/side."
 },
 {
  "id": 11,
  "name": "Pike Push-Ups",
  "type": "push",
  "block": "finisher",
  "equipment": "bodyweight",
  "note": "Bodyweight overhead strength — shoulders & upper chest. 3×max."
 },
 {
  "id": 12,
  "name": "Close-Grip DB Floor Press",
  "type": "push",
  "block": "finisher",
  "equipment": "dumbbell",
  "note": "Tricep burnout at long length. 2×15."
 },
 {
  "id": 13,
  "name": "Doorframe Chest Stretch",
  "type": "push",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "45 sec each side. Also used as pec stretch post-hypertrophy work."
 },
 {
  "id": 14,
  "name": "Cross-Body Shoulder Stretch",
  "type": "push",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "30 sec each side."
 },
 {
  "id": 15,
  "name": "Overhead Tricep Stretch",
  "type": "push",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "30 sec each side."
 },
 {
  "id": 16,
  "name": "Hip 90/90 Rotations",
  "type": "legs",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Seated floor — rotate between internal and external hip positions slowly. 60 sec."
 },
 {
  "id": 17,
  "name": "Glute Bridge Hold",
  "type": "legs",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Drive through heels, squeeze glutes at top. 2–3×30s hold. Also used in low-back block."
 },
 {
  "id": 18,
  "name": "Goblet Squat (warm-up)",
  "type": "legs",
  "block": "warm-up",
  "equipment": "dumbbell",
  "note": "Deep, slow, controlled — prime ankle dorsiflexion and thoracic extension. 3×10.",
  "flags": [
   "knee-caution"
  ],
  "caution": "Deep goblet squat goes into the full knee bend that bothers the left knee. Use Goblet Squat to Box instead for now."
 },
 {
  "id": 19,
  "name": "World's Greatest Stretch",
  "type": "legs",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Hip flexor, thoracic rotation, hamstring — full lower body prep. 5/side."
 },
 {
  "id": 20,
  "name": "Front Squat",
  "type": "legs",
  "block": "strength",
  "equipment": "barbell",
  "note": "Elbows high, upright torso — heavy quad demand, brutal core requirement. 4×5–6, 2 min rest."
 },
 {
  "id": 21,
  "name": "Back Squat",
  "type": "legs",
  "block": "strength",
  "equipment": "barbell",
  "note": "Posterior chain emphasis, sit back into hips, knees track toes. 4×6–8, 90s rest.",
  "flags": [
   "knee-caution"
  ],
  "caution": "Deep loaded knee bend. Front squat to parallel is the current anchor instead."
 },
 {
  "id": 22,
  "name": "Bulgarian Split Squat",
  "type": "legs",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Rear foot elevated — unilateral load exposes and corrects imbalances. 8/side.",
  "flags": [
   "knee-caution"
  ],
  "caution": "Deep loaded knee bend on the front leg. Avoid on the left until the knee settles; use Low-Box Step-Up."
 },
 {
  "id": 23,
  "name": "Romanian Deadlift (DBs)",
  "type": "legs",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Hinge from hips, soft knee bend — full hamstring stretch at bottom. 10 reps."
 },
 {
  "id": 24,
  "name": "Lateral Lunge",
  "type": "legs",
  "block": "functional",
  "equipment": "bodyweight",
  "note": "Step wide, sit into hip — trains frontal plane strength. 8/side.",
  "flags": [
   "knee-caution"
  ],
  "caution": "Deep single-leg knee bend. Keep shallow or swap for Banded Lateral Walk."
 },
 {
  "id": 25,
  "name": "Single-Leg Glute Bridge",
  "type": "legs",
  "block": "functional",
  "equipment": "bodyweight",
  "note": "Anti-pelvic-drop challenge, direct glute med activation. 12/side."
 },
 {
  "id": 26,
  "name": "Goblet Squat Pulse",
  "type": "legs",
  "block": "finisher",
  "equipment": "dumbbell",
  "note": "Bottom ⅓ of squat only — metabolic quad burnout. 3×20.",
  "flags": [
   "knee-caution"
  ],
  "caution": "Bottom-range pulsing is the range that hurts. Swap for Spanish Squat Isometric."
 },
 {
  "id": 27,
  "name": "Wall Sit",
  "type": "legs",
  "block": "finisher",
  "equipment": "bodyweight",
  "note": "90° at knee — isometric quad endurance. 2×max hold.",
  "flags": [
   "knee-caution"
  ],
  "caution": "Fine at 90° if pain-free; stop at 3/10 discomfort."
 },
 {
  "id": 28,
  "name": "Couch Stretch",
  "type": "legs",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Hip flexor and quad release — essential after heavy squatting. 60 sec/side."
 },
 {
  "id": 29,
  "name": "Supine Hamstring Stretch",
  "type": "legs",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Strap or towel around foot, leg toward ceiling. 45 sec/side."
 },
 {
  "id": 30,
  "name": "Pigeon Pose",
  "type": "legs",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Deep glute and external rotator release. 45 sec/side."
 },
 {
  "id": 31,
  "name": "Thoracic Rotations",
  "type": "push",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Side-lying, stack knees, rotate upper back only. 45 sec/side."
 },
 {
  "id": 32,
  "name": "Prone Y-T-W Raises",
  "type": "push",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Face down — recruit lower traps and rear delts. 2×8 each."
 },
 {
  "id": 33,
  "name": "Scap Push-Ups",
  "type": "push",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Arms locked out, protract and retract only — trains serratus anterior. 2×10."
 },
 {
  "id": 34,
  "name": "Arnold Press",
  "type": "push",
  "block": "strength",
  "equipment": "dumbbell",
  "note": "Palms face you at start, rotate out as you press — all three delt heads. 4×8, 90s rest."
 },
 {
  "id": 35,
  "name": "Neutral-Grip DB Floor Press",
  "type": "push",
  "block": "strength",
  "equipment": "dumbbell",
  "note": "Floor limits ROM at top — no shoulder impingement risk. 4×8–10, 90s rest."
 },
 {
  "id": 36,
  "name": "Alternating DB Bench Press",
  "type": "push",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "One DB locked out while the other presses — anti-rotation core demand. 10/side."
 },
 {
  "id": 37,
  "name": "DB Z-Press",
  "type": "push",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Seated on floor, legs straight — exposes shoulder stability and thoracic mobility. 10 reps."
 },
 {
  "id": 38,
  "name": "DB Svend Press",
  "type": "push",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Pinch two DBs together, press at chest height — constant pec tension. 15 reps."
 },
 {
  "id": 39,
  "name": "Overhead Tricep Extension",
  "type": "push",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Single DB, long-head stretch at full overhead. 12 reps."
 },
 {
  "id": 40,
  "name": "DB Lateral Raise Drop Set",
  "type": "push",
  "block": "accessory",
  "equipment": "dumbbell",
  "note": "Drop weight twice without rest — mid-delt hypertrophy. 3×10+10+10."
 },
 {
  "id": 41,
  "name": "Lying DB Skull Crusher",
  "type": "push",
  "block": "accessory",
  "equipment": "dumbbell",
  "note": "Lower to temples, extend through elbow only. 3×12."
 },
 {
  "id": 42,
  "name": "Dead Bug",
  "type": "both",
  "block": "core",
  "equipment": "bodyweight",
  "note": "Opposite arm/leg extend, lower back pinned to floor — anti-extension. 10/side. McGill-aligned."
 },
 {
  "id": 43,
  "name": "Plank to Push-Up",
  "type": "push",
  "block": "core",
  "equipment": "bodyweight",
  "note": "Elbow → high plank and back, one arm at a time — oblique and serratus demand. 8/side."
 },
 {
  "id": 44,
  "name": "Hollow Body Hold",
  "type": "both",
  "block": "core",
  "equipment": "bodyweight",
  "note": "Arms overhead, lower back flat, legs low — anterior core tension. 30 sec hold."
 },
 {
  "id": 45,
  "name": "Pallof Press",
  "type": "both",
  "block": "core",
  "equipment": "band",
  "note": "Anti-rotation — resist the band pulling sideways, press and lock out. 10/side."
 },
 {
  "id": 46,
  "name": "Easy Warm Row",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "Rate 18–20 spm, low pressure. 2 min. Used across all sessions with erg finish."
 },
 {
  "id": 47,
  "name": "4×90s Hard / 30s Easy Row",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "Hard rate 26–28, easy rate 18. 4 rounds. Lock in split on round 1."
 },
 {
  "id": 48,
  "name": "Easy Cool Row",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "Rate 16–18 spm, arms-and-body only. 2 min. Mandatory after all erg work."
 },
 {
  "id": 49,
  "name": "Sleeper Stretch",
  "type": "push",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Lie on side, internally rotate shoulder to floor — posterior capsule. 45 sec/side."
 },
 {
  "id": 50,
  "name": "Pec Minor Stretch",
  "type": "push",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Hand on doorframe, rotate body away. 45 sec/side."
 },
 {
  "id": 51,
  "name": "Overhead Lat Stretch",
  "type": "both",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "One arm overhead, lean into it. 30 sec/side."
 },
 {
  "id": 52,
  "name": "Wrist Flexor Stretch",
  "type": "both",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Arm straight, fingers back. 30 sec/side."
 },
 {
  "id": 53,
  "name": "Incline DB Curl",
  "type": "pull",
  "block": "accessory",
  "equipment": "dumbbell",
  "note": "Incline stretches bicep at bottom — max growth stimulus, elbow-safe. 3–4×10–12."
 },
 {
  "id": 54,
  "name": "Cable Curl",
  "type": "pull",
  "block": "accessory",
  "equipment": "cable",
  "note": "Constant tension throughout ROM. EZ-bar or straight bar. 3×12–15."
 },
 {
  "id": 55,
  "name": "Hammer Curl",
  "type": "pull",
  "block": "accessory",
  "equipment": "dumbbell",
  "note": "Neutral grip — no supination, heavy brachialis load. Alternate arms. 3×12."
 },
 {
  "id": 56,
  "name": "Spider Curl",
  "type": "pull",
  "block": "accessory",
  "equipment": "dumbbell",
  "note": "Face-down on incline bench — removes momentum, constant tension at peak. 3×12–15."
 },
 {
  "id": 57,
  "name": "Bayesian Cable Curl",
  "type": "pull",
  "block": "accessory",
  "equipment": "cable",
  "note": "Cable anchored behind you — full bicep length under load. Best stretch-position stimulus. 3–4×12–15."
 },
 {
  "id": 58,
  "name": "Child's Pose",
  "type": "both",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Arms extended forward — full lat, anterior shoulder, and lower back release. 60 sec."
 },
 {
  "id": 59,
  "name": "Cat-Cow",
  "type": "both",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Slow full spinal flexion to extension — lumbar mobility before hinge or row work. 2×10."
 },
 {
  "id": 60,
  "name": "Scap Pull-Up",
  "type": "pull",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "From dead hang, pull shoulder blades down and together — no elbow bend. Primes lats without taxing biceps. 2×8."
 },
 {
  "id": 61,
  "name": "Dead Hang Hold",
  "type": "pull",
  "block": "grip",
  "equipment": "bodyweight",
  "note": "Spinal decompression and grip endurance. 3×max (cap at 45s). Also used as warm-up."
 },
 {
  "id": 62,
  "name": "Banded Good Morning",
  "type": "legs",
  "block": "warm-up",
  "equipment": "band",
  "note": "Light band around hips, hinge deep — activates glutes and hamstrings before deadlift work. 3×12."
 },
 {
  "id": 63,
  "name": "Banded Shoulder Rotations",
  "type": "push",
  "block": "warm-up",
  "equipment": "band",
  "note": "Light band, internal and external rotation — direct rotator cuff prep before pressing. 2×15 each direction."
 },
 {
  "id": 64,
  "name": "Incline Bench Reach-Through",
  "type": "push",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Lie on incline, one arm reaches under then opens to ceiling — thoracic rotation and pec stretch. 2×10."
 },
 {
  "id": 65,
  "name": "Banded Glute Bridge",
  "type": "legs",
  "block": "warm-up",
  "equipment": "band",
  "note": "Band just above knees — drive knees out, squeeze glutes at top. Activates glute med before hinge work. 3×15."
 },
 {
  "id": 66,
  "name": "Weighted Lat Pulldown",
  "type": "pull",
  "block": "strength",
  "equipment": "cable",
  "note": "Wide overhand grip — drive elbows down and back, full stretch at top. Fully seated, legs removed. 4×6–8, 2 min rest."
 },
 {
  "id": 67,
  "name": "Barbell Bent-Over Row",
  "type": "pull",
  "block": "strength",
  "equipment": "barbell",
  "note": "Soft hip hinge, flat back, pull to lower ribs — squeeze at top. 4×8, 90s rest."
 },
 {
  "id": 68,
  "name": "T-Bar Row",
  "type": "pull",
  "block": "accessory",
  "equipment": "barbell",
  "note": "Chest-supported if available — neutral grip, mid-back volume at angle pulldown and bent-over row don't cover. 4×10–12, 60s rest."
 },
 {
  "id": 69,
  "name": "Pendlay Row",
  "type": "pull",
  "block": "strength",
  "equipment": "barbell",
  "note": "Bar to floor between every rep — full dead stop, explosive pull to lower chest. Torso nearly parallel. No momentum. 4×4–5, 2 min rest."
 },
 {
  "id": 70,
  "name": "Neutral-Grip Lat Pulldown",
  "type": "pull",
  "block": "strength",
  "equipment": "cable",
  "note": "Close neutral handles — elbows drive straight down, chest up. Different lat recruitment angle, easier on wrists. 4×8–10, 90s rest."
 },
 {
  "id": 71,
  "name": "Seated Cable Row",
  "type": "pull",
  "block": "strength",
  "equipment": "cable",
  "note": "Neutral grip, neutral spine — drive elbows back, squeeze at finish. Legs fully removed by the seat. 4×12, 60s rest."
 },
 {
  "id": 72,
  "name": "Renegade Row",
  "type": "pull",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Static plank — no leg drive, all anti-rotation tension through lats and core while one arm rows. 8/side."
 },
 {
  "id": 73,
  "name": "Bench-Supported Single-Arm Row",
  "type": "pull",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Knee and hand on bench — legs completely removed. Full lat stretch and squeeze. 10/side."
 },
 {
  "id": 74,
  "name": "Face Pull",
  "type": "pull",
  "block": "functional",
  "equipment": "band",
  "note": "Pull to ears, externally rotate at finish — direct rear delt and rotator cuff. Non-negotiable after heavy pulling. 15 reps."
 },
 {
  "id": 75,
  "name": "Straight-Arm Pulldown",
  "type": "pull",
  "block": "functional",
  "equipment": "band",
  "note": "Band or cable, arms locked — pure lat isolation without bicep contribution. Pull from above to hips. 12–15 reps."
 },
 {
  "id": 76,
  "name": "Single-Arm DB Row (hinge)",
  "type": "pull",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Braced hip hinge — elbow drives straight back, full stretch at bottom, scapular retraction at top. No torso rotation. 10/side."
 },
 {
  "id": 77,
  "name": "Chest-Supported DB Row",
  "type": "pull",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Face-down on incline bench — lower back completely removed. Pull elbows high, 1-sec pause at top. 10–12 reps."
 },
 {
  "id": 78,
  "name": "Neutral-Grip DB Row",
  "type": "pull",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Single arm, hinge position — neutral grip, elbow straight back. Scapular retraction through full ROM. 10/side."
 },
 {
  "id": 79,
  "name": "Bench-Supported Rear Delt Fly",
  "type": "pull",
  "block": "accessory",
  "equipment": "dumbbell",
  "note": "Chest pinned to incline bench — lower back and legs removed. Controlled arc, 1-sec squeeze at top. 15 reps."
 },
 {
  "id": 80,
  "name": "Reverse-Grip Wrist Curl",
  "type": "pull",
  "block": "accessory",
  "equipment": "dumbbell",
  "note": "Palms down, forearms on thighs — builds grip and forearm strength that pull-ups and rows depend on. 2–3×15."
 },
 {
  "id": 81,
  "name": "Cross-Body Rear Delt Stretch",
  "type": "pull",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Pull arm across chest — releases rear delt and upper back after row and fly volume. 30 sec/side."
 },
 {
  "id": 82,
  "name": "Bicep Wall Stretch",
  "type": "pull",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Arm behind, palm on wall, rotate away — full bicep length stretch at the shoulder end. 30 sec/side."
 },
 {
  "id": 83,
  "name": "Trap Bar Deadlift",
  "type": "legs",
  "block": "strength",
  "equipment": "trap bar",
  "note": "High handles, neutral spine, drive floor away explosively. Centred load reduces lumbar shear vs conventional. 4–5×3–6, 2–3 min rest."
 },
 {
  "id": 84,
  "name": "DB Romanian Deadlift",
  "type": "legs",
  "block": "strength",
  "equipment": "dumbbell",
  "note": "Moderate load, 10–12 reps — volume hinge, not a max effort. Full hamstring stretch at bottom, squeeze glutes to stand. 4×10–12, 90s rest."
 },
 {
  "id": 85,
  "name": "Single-Leg RDL (DB)",
  "type": "legs",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Contralateral DB — hip stability and anti-rotation the bilateral deadlift bypasses. Hinge to hamstring load. 8/side."
 },
 {
  "id": 86,
  "name": "Single-Leg RDL (bodyweight)",
  "type": "legs",
  "block": "functional",
  "equipment": "bodyweight",
  "note": "Bodyweight only — focus is hip hinge mechanics and balance. Hinge until torso and back leg are parallel. Good for lighter days. 10/side."
 },
 {
  "id": 87,
  "name": "Reverse Lunge to High Knee",
  "type": "legs",
  "block": "functional",
  "equipment": "bodyweight",
  "note": "Step back into lunge, drive knee up on return — connects posterior chain strength to hip flexor power. 8/side.",
  "flags": [
   "knee-caution"
  ],
  "caution": "Lunging on the left is off the list for now. Use Low-Box Step-Up."
 },
 {
  "id": 88,
  "name": "Lying Hamstring Curl",
  "type": "legs",
  "block": "functional",
  "equipment": "machine",
  "note": "3-sec eccentric every rep — real work is on the way down. Hamstring isolation with zero spinal load. 15 reps."
 },
 {
  "id": 89,
  "name": "Seated Leg Curl",
  "type": "legs",
  "block": "accessory",
  "equipment": "machine",
  "note": "Seated position keeps hip flexed — longer hamstring position than lying version, increases stretch stimulus. 3×15."
 },
 {
  "id": 90,
  "name": "Child's Pose w/ Lat Shift",
  "type": "both",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Walk hands to each side — decompresses lats and thoracic spine after row volume. 30 sec/side."
 },
 {
  "id": 91,
  "name": "Prone Press-Up (McKenzie)",
  "type": "both",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Lie face down, push upper body up while hips stay down — gentle lumbar extension. Often immediately reduces disc-related low back pain. 8 reps."
 },
 {
  "id": 92,
  "name": "Standing DB OHP",
  "type": "push",
  "block": "strength",
  "equipment": "dumbbell",
  "note": "No back support — demands core bracing and scapular stability the seated version forgives. 4×8–10, 90s rest."
 },
 {
  "id": 93,
  "name": "Cable Tricep Pushdown",
  "type": "push",
  "block": "accessory",
  "equipment": "cable",
  "note": "Elbows pinned to ribs, extend fully and hold 1 sec at bottom — lateral head, constant tension. 3×15."
 },
 {
  "id": 94,
  "name": "Weighted Dips",
  "type": "push",
  "block": "strength",
  "equipment": "bodyweight",
  "note": "Slight forward lean for chest emphasis. Belt, vest, or DB between legs for load. Full depth, upper arm parallel at bottom. 4×6–8, 2 min rest."
 },
 {
  "id": 95,
  "name": "Seated DB Shoulder Press",
  "type": "push",
  "block": "strength",
  "equipment": "dumbbell",
  "note": "Strict seated press — no leg drive. Brace core, press straight overhead, control descent. 4×8–10, 90s rest."
 },
 {
  "id": 96,
  "name": "Cable Chest Fly",
  "type": "push",
  "block": "hypertrophy",
  "equipment": "cable",
  "note": "Cables at mid-height — constant tension through full arc. Arms slightly bent, drive from elbows, squeeze hard at centre. 3×13–15."
 },
 {
  "id": 97,
  "name": "Low-to-High Cable Fly",
  "type": "push",
  "block": "hypertrophy",
  "equipment": "cable",
  "note": "Cables anchored at bottom, arc upward — hits upper and inner chest at angle no press covers. Cross slightly past centre. 3×15."
 },
 {
  "id": 98,
  "name": "Pec Deck / Machine Fly",
  "type": "push",
  "block": "hypertrophy",
  "equipment": "machine",
  "note": "Full ROM, touch the stretch, 1-sec squeeze at close — maintains tension where cables and DBs taper off. 3×15–20."
 },
 {
  "id": 99,
  "name": "DB Pullover",
  "type": "push",
  "block": "hypertrophy",
  "equipment": "dumbbell",
  "note": "Upper back across flat bench, DB overhead — lower behind head until full chest/lat stretch, pull back over. Keep it light, prioritise ROM. 2×12."
 },
 {
  "id": 100,
  "name": "Low Doorframe Pec Stretch",
  "type": "push",
  "block": "cool-down",
  "equipment": "bodyweight",
  "note": "Hand lower (~hip height), rotate away — hits lower and mid pec that cable flyes and pec deck pump up. 45 sec/side."
 },
 {
  "id": 101,
  "name": "DB Lateral Raise",
  "type": "push",
  "block": "accessory",
  "equipment": "dumbbell",
  "note": "Slight forward lean, lead with elbows — mid-delt isolation. Stop at shoulder height, 2-sec eccentric. 3×15."
 },
 {
  "id": 102,
  "name": "Bird Dog",
  "type": "both",
  "block": "core",
  "equipment": "bodyweight",
  "note": "McGill Big 3 — all-fours, extend opposite arm and leg, hold 2 sec, hips level. Trains multifidus and erector spinae to resist rotation. 3×10/side.",
  "flags": [
   "mcgill"
  ]
 },
 {
  "id": 103,
  "name": "McGill Curl-Up",
  "type": "both",
  "block": "core",
  "equipment": "bodyweight",
  "note": "McGill Big 3 — one knee bent, hands under lumbar curve, lift only head and shoulders. No spinal flexion. Anterior core without disc compression. 3×8/side.",
  "flags": [
   "mcgill"
  ]
 },
 {
  "id": 104,
  "name": "Side Bridge",
  "type": "both",
  "block": "core",
  "equipment": "bodyweight",
  "note": "McGill Big 3 — elbow under shoulder, body straight, hold without hip drop. Targets QL and lateral obliques resisting lateral spinal shear. 2–3×30 sec/side.",
  "flags": [
   "mcgill"
  ]
 },
 {
  "id": 105,
  "name": "Suitcase Carry",
  "type": "both",
  "block": "low-back",
  "equipment": "dumbbell",
  "note": "Heavy DB in one hand, walk tall — resist leaning toward the weight. Builds QL and lateral spine stabilisers. 2×20 steps/side."
 },
 {
  "id": 106,
  "name": "3×90s Hard / 30s Easy Row",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "Hard rate 26–28, easy rate 18. 3 rounds. Shorter pieces than 4×90s — pace the first, hold it across all three."
 },
 {
  "id": 107,
  "name": "3×2min Hard / 1min Easy Row",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "Longer effort rewards pacing over explosiveness — find a split in round 1 and hold it. Hard rate 26–28, easy rate 18."
 },
 {
  "id": 108,
  "name": "5×500m Row",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "Max sustainable effort per piece — 2 min rest between. Aim to negative split each 500. Track split on every piece, hold within 2 sec across all five."
 },
 {
  "id": 109,
  "name": "IYTs",
  "type": "push",
  "block": "warm-up",
  "equipment": "bodyweight",
  "note": "Prone on a bench or floor — arms form I (straight overhead), Y (45° diagonal), T (straight out to sides), each position held 2 sec. Targets lower and mid trap, rear delt, and rhomboids. One of the best shoulder health movements available; use before any pressing session. Light DBs optional but bodyweight is sufficient and preferred for warm-up."
 },
 {
  "id": 110,
  "name": "Plate Goblet Push Press",
  "type": "push",
  "block": "functional",
  "equipment": "plate",
  "note": "Hold a weight plate vertically at chest height in a goblet grip — dip slightly at the knees and use hip extension to drive the plate overhead. Teaches the overhead press timing and shoulder-lock pattern. Easier to cue than a barbell push press and the plate's shape keeps the wrists neutral. 8–10 reps at a load that lets you fully lock out overhead."
 },
 {
  "id": 111,
  "name": "Banded Terminal Knee Extension",
  "type": "legs",
  "block": "warm-up",
  "equipment": "band",
  "note": "Band behind the knee, drive to full lockout, squeeze the inner quad 2 sec. 15 right / 25 left.",
  "flags": [
   "knee"
  ]
 },
 {
  "id": 112,
  "name": "Spanish Squat Isometric",
  "type": "legs",
  "block": "accessory",
  "equipment": "band",
  "note": "Heavy band behind both knees, sit back with vertical shins at 60–70° knee bend and hold. Heavy quad load, low knee-joint strain. 3×45 sec. Effort, not pain (≤3/10).",
  "flags": [
   "knee"
  ]
 },
 {
  "id": 113,
  "name": "Peterson Step-Up",
  "type": "legs",
  "block": "accessory",
  "equipment": "bodyweight",
  "note": "Low step, heel raised, straighten the knee slowly to a hard lockout. Works the last degrees of knee extension. 2×12 left.",
  "flags": [
   "knee"
  ]
 },
 {
  "id": 114,
  "name": "Low-Box Step-Up",
  "type": "legs",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Box at knee height or lower so the knee never bends deeply. Drive through the whole foot, stand tall, lower slowly. 8/side.",
  "flags": [
   "knee"
  ]
 },
 {
  "id": 115,
  "name": "Banded Lateral Walk",
  "type": "legs",
  "block": "functional",
  "equipment": "band",
  "note": "Band above the knees, quarter-squat, step wide without the knees caving. Glute medius for knee tracking. 10 steps each way."
 },
 {
  "id": 116,
  "name": "Goblet Squat to Box",
  "type": "legs",
  "block": "warm-up",
  "equipment": "dumbbell",
  "note": "Sit to a box at parallel. Grooves an upright torso and caps depth for the left knee. 2–3×8–10.",
  "flags": [
   "knee"
  ]
 },
 {
  "id": 117,
  "name": "Plate Squat to Shoulder Press",
  "type": "both",
  "block": "functional",
  "equipment": "plate",
  "note": "Plate at chest, squat to parallel, drive up into an overhead press in one movement. Ribs down at the top. Usual load: 10 reps @ 20 kg."
 },
 {
  "id": 118,
  "name": "Half-Kneeling Landmine Press",
  "type": "push",
  "block": "functional",
  "equipment": "landmine",
  "note": "Kneel on the pressing side, press up and forward along the bar's arc. Shoulder-friendly overhead path plus anti-rotation core work. 3×8/side."
 },
 {
  "id": 119,
  "name": "Cable Lateral Raise",
  "type": "push",
  "block": "accessory",
  "equipment": "cable",
  "note": "Lead with the elbow, stop at shoulder height. Constant tension at the bottom. 2–3×15/side."
 },
 {
  "id": 120,
  "name": "Overhead Cable Tricep Extension",
  "type": "push",
  "block": "accessory",
  "equipment": "cable",
  "note": "Rope, facing away, elbows forward, full stretch behind the head. Long-head triceps. 3×12."
 },
 {
  "id": 121,
  "name": "Farmer Carry",
  "type": "both",
  "block": "grip",
  "equipment": "dumbbell",
  "note": "Heavy dumbbells or kettlebells, walk tall, short quick steps, shoulders packed. Grip, traps, trunk. 2–3×40 m."
 },
 {
  "id": 122,
  "name": "Neutral-Grip Pull-Up",
  "type": "pull",
  "block": "strength",
  "equipment": "bodyweight",
  "note": "Parallel handles, dead hang start, chest to the handles, full lower. Band-assist or swap to Neutral-Grip Lat Pulldown if under 5 reps. 3×5–8."
 },
 {
  "id": 123,
  "name": "Bear Crawl",
  "type": "both",
  "block": "functional",
  "equipment": "bodyweight",
  "note": "Knees an inch off the floor, opposite hand and foot move together, back flat. Shoulders, trunk, conditioning. 15 m forward + back."
 },
 {
  "id": 124,
  "name": "Sled Push",
  "type": "legs",
  "block": "functional",
  "equipment": "sled",
  "note": "Arms long, body at 45°, drive with short powerful steps. Almost no eccentric load, so very knee- and soreness-friendly. 20 m. No sled: heavy plate push on turf or a fast low-box step-up set.",
  "flags": [
   "knee"
  ]
 },
 {
  "id": 125,
  "name": "Zone 2 Row",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "Rate 18–22 with a strong leg drive, fully conversational, HR ~120–140. Ease off pressure, not rate, if HR drifts above 140."
 },
 {
  "id": 126,
  "name": "Zone 2 Stair Climber",
  "type": "both",
  "block": "cardio",
  "equipment": "stair climber",
  "note": "Conversational pace, hands off the rails, HR ~120–140. No upper-back load, so good before back or pull days."
 },
 {
  "id": 127,
  "name": "Zone 2 Bike",
  "type": "both",
  "block": "cardio",
  "equipment": "bike",
  "note": "Conversational, HR ~120–140. Almost no eccentric load, so it adds aerobic volume without adding leg soreness."
 },
 {
  "id": 128,
  "name": "4×4 min Intervals",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "4 min hard (RPE 8–9, ~90% max HR, breathing hard) / 3 min easy, ×4. The weekly hard session for VO₂ max. Erg or bike."
 },
 {
  "id": 129,
  "name": "Zone 3 Row 3×8 min",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "3×8 min at rate 22–24, short phrases only / 2.5 min easy. Threshold work; swap in for the 4×4 occasionally."
 },
 {
  "id": 130,
  "name": "5×1 min Hard / 1 min Easy Row",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "Hard at rate 26–28 with full leg drive, easy at rate 18. Hold the same split every round."
 },
 {
  "id": 131,
  "name": "Sauna",
  "type": "both",
  "block": "recovery",
  "equipment": "sauna",
  "note": "80–100°C (~180°F), 12–20 min. Wait 5–10 min after cardio, 500 ml water before and 500–750 ml after. Leave early if lightheaded."
 },
 {
  "id": 132,
  "name": "Plate Ground-to-Overhead",
  "type": "both",
  "block": "functional",
  "equipment": "plate",
  "note": "Wide stance, toes out, hips back with a flat back. Hold the plate by its top edge so it touches the floor without squatting deep. Stand, bring to chest, then press. 3×8.",
  "flags": [
   "knee-caution"
  ],
  "caution": "Reach the floor through the hips, not by squatting deep or rounding the back. Use a low step if the back starts to round."
 },
 {
  "id": 133,
  "name": "Standing Side Crunch (light)",
  "type": "both",
  "block": "core",
  "equipment": "dumbbell",
  "note": "Light dumbbell in one hand, slow bend toward it, pull upright with the opposite side. Small range, no bouncing. Bends the spine under load, so prefer a carry when possible. 12/side.",
  "flags": [
   "spine-caution"
  ],
  "caution": "Loaded side bending. A suitcase carry or side bridge trains the same muscles without bending the spine."
 },
 {
  "id": 134,
  "name": "Banded External Rotation",
  "type": "push",
  "block": "warm-up",
  "equipment": "band",
  "note": "Elbow pinned to the side, rotate out slowly. Rotator cuff before pressing. 12/side."
 },
 {
  "id": 135,
  "name": "30-min Row Benchmark",
  "type": "both",
  "block": "cardio",
  "equipment": "erg",
  "note": "30 min on the erg with HR capped at 140. Record distance and average HR. Repeat every 4–6 weeks: more metres at the same HR = aerobic fitness improving."
 },
 {
  "id": 136,
  "name": "Weighted Vest Ruck",
  "type": "both",
  "block": "cardio",
  "equipment": "weighted vest",
  "note": "Brisk walk outdoors in a plate vest worn high and tight. Tall posture, short steps, no running under load. Pace ~15–17 min/mile, HR ~120–140. Counts as Zone 2 and loaded carry at once.",
  "flags": ["knee-caution"],
  "caution": "Downhills and stairs under load are the hard part for the knee. Shorten your stride, slow down on descents, use trekking poles if the route is hilly, and wear the knee sleeve."
 },
 {
  "id": 137,
  "name": "Dumbbell Burpee (light)",
  "type": "both",
  "block": "functional",
  "equipment": "dumbbell",
  "note": "Light dumbbells on the floor, hands on the handles so the wrists stay straight. Step or jump the feet back, one push-up, feet back in wide, then hinge with a flat back and stand tall with the dumbbells at your sides. 6–8 reps.",
  "flags": ["knee-caution"],
  "caution": "Step the feet instead of jumping, and reach the floor through the hips rather than a deep squat. Hexagonal dumbbells only: round ones roll."
 }
];
export default EXERCISES;
