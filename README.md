# Training Hub

A static site for a 3-day training week (Thursday evening, Saturday and Sunday mornings), built around:

1. **Primary goal:** cardiovascular and circulatory fitness (polarized cardio, 150+ min Zone 2 a week, one hard session).
2. **Secondary goal:** functional strength and endurance (one heavy anchor lift per session, plus carries, hangs, circuits).

## What's in it

- **Week** – the template, the Saturday A/B rotation (front squat / trap bar), weekly Zone 2 totals and the rules behind the plan.
- **Sessions** – every session with check-offs, a rest timer, and a phase-by-phase interval timer for cardio and sauna blocks.
- **Edit** – change sets, reps, rest and notes, swap or add exercises from the library, add or reorder sections, duplicate a session or start a blank one. Edits save in your browser; export them as JSON to move devices or to fold them into the default plan.
- **Library** – 135 exercises, filterable by type, block, equipment and flags (McGill, knee-friendly, knee or spine caution).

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
