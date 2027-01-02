# Engine Room

A static site for a 3-day training week (Thursday evening, Saturday and Sunday mornings), built around:

1. **Primary goal:** cardiovascular and circulatory fitness (polarized cardio, 150+ min Zone 2 a week, one hard session).
2. **Secondary goal:** functional strength and endurance (one heavy anchor lift per session, plus carries, hangs, circuits).

## What's in it

- **Week** – the template, the Saturday A/B rotation (front squat / trap bar), weekly Zone 2 totals and the rules behind the plan.
- **Sessions** – every session with check-offs, a rest timer, and a phase-by-phase interval timer for cardio and sauna blocks.
- **Edit** – change sets, reps, rest and notes, swap or add exercises from the library, add or reorder sections, duplicate a session or start a blank one. Edits save in your browser; export them (with your log) as JSON to move devices or to fold them into the default plan.
- **Generate** – describe a workout ("45 min upper body, dumbbells only, no overhead") and get one built from the library, then save it as new, replace an existing workout, add it to one, or discard it. It matches keywords in the browser (no AI service, works offline) and shows what it understood. Words it doesn't know get a "Try…" suggestion, and "What you can type" lists every kind of phrase. Rules live in `src/lib/generate.js`; the list and suggestions in `src/lib/prompts.js`.
- **Session tab** – tap Start workout (or check something off) and the workout stays one tap away until you close it. Starting again within 12 hours resumes it; later, it starts with clean checks.
- **Log** – every workout started, every exercise you check off and every completed workout, by day. Unchecking an exercise removes its entry; "Clear checks" resets a session for next time and keeps the log. Cardio is ticked as a whole block, by hand or when its timer runs out. Every workout ends with an optional sauna card with a stopwatch; its time is logged (and can be added or changed from the log) but doesn't count toward completion. A workout counts as complete when everything is checked, or tap Finish workout to mark it complete with only what you ticked.
- **Strength snapshot** – a workout in progress also takes one Zepp snapshot for everything except cardio and sauna, below its cards. Earlier workouts can get one from the log. It stays out of cardio minutes and the cardio heart rate chart.
- **Weights** – optional. Tick a barbell, trap bar or heavy dumbbell lift and a box appears for the weight (lb or kg), with last time's beside it. Weights can be added or changed later from the log. `src/lib/weight.js` decides which exercises get one.
- **Trends** – work per week or month (sets, reps, cardio, sauna, workouts), work by body area (push, pull, core, legs, cardio) and exercise, and cardio heart rate from Zepp snapshots. All worked out from the log in `src/lib/stats.js`.
- **Zepp snapshots** – add a Zepp share image to a cardio block, or from the Log for cardio on its own. It is read in the browser (`src/lib/zepp.js`, Tesseract files in `public/ocr/`). Only workout numbers, the date and the activity type are kept; the image and everything else in it are discarded.
- **Light theme** – checkbox at the top of the Week page. Follows your device until you change it.
- **Library** – 137 exercises, filterable by type, block, equipment and flags (McGill, knee-friendly, knee or spine caution).

## Files

| Path | What |
|---|---|
| `src/data/sessions.js` | The default sessions |
| `src/data/plan.js` | Week layout, goals, principles |
| `src/data/exercises.js` | Exercise library |
| `app/index.html` | Source page (Vite entry) |
| `docs/` | Built site served by GitHub Pages |
| `index.html` | Forwards to `docs/` when Pages serves the repo root |

## Develop

```bash
npm install
npm run dev      # local preview
npm run build    # rebuilds docs/
```

Commit `docs/` after building. GitHub Pages can serve **`main` / `/docs`** (direct) or **`main` / (root)**, where `index.html` forwards to `docs/`.

## Sync

Optional, set up once per browser at `#/sync` with a private GitHub repository and a fine-grained access key limited to it (Contents: read and write). The log, ticks and workout edits are kept in one file, `engine-room.json`.

- The site refuses to sync to a repository that isn't private, and checks every time.
- The newer version of each log entry or workout wins, and deletions carry over. The repository's history keeps earlier versions.
- It syncs when the page opens or comes back into view, and a few seconds after a change. Offline changes go up next time.
- The key is kept in that browser's storage. Pages on the same web address could read it, which is why it should only reach the one repository. Delete it on GitHub to cut a lost device off.

## Edit password

Viewing is public. When a password is set, exporting, or anything that changes the plan or the log, asks for it once, then stays unlocked until the page is closed.

- **Set or change:** open `#/password`, choose a password, and put the code it makes in `src/data/lock.js`. Then build and deploy.
- **Forgot it:** set `LOCK` back to `null` in `src/data/lock.js`, build and deploy. Only someone who can push to this repository can do that.

It keeps other people from casually changing things in your browser. It isn't encryption, and the published site can only be changed through GitHub either way.

## Privacy

This repository and its site are public. Everything you record (log, heart rate, edits) stays in your browser's storage. It only leaves if you turn on sync, and then only to your own private repository.

- The built page has a Content-Security-Policy that blocks the page from contacting any site except GitHub's API, which only sync uses. Fonts and the text reader are served from here.
- "Back up everything" includes the training log, so keep that file private. "Export plan only" doesn't.
- `npm run build` ends with `scripts/check-privacy.js`, which fails on email addresses, exported data, photos or links to unexpected sites. `.gitignore` covers exports and photos too.
