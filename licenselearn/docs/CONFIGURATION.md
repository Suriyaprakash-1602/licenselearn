# Configuration Documentation

## Default Practice Exam Settings

Level 4 ships with the following **practice defaults** (clearly labelled in the UI as editable defaults, not guaranteed official RTO settings):

| Setting | Default | Configurable Range |
| --- | --- | --- |
| Number of Questions | `20` | `10`, `15`, `20`, `25`, `30`, `40` |
| Duration | `20 minutes` | `5`, `10`, `15`, `20`, `30`, `45` min |
| Passing Percentage | `70%` | `60%`, `65%`, `70%`, `73%`, `75%`, `80%`, `85%` |

## State / UT Presets (`src/data/config.ts`)

Presets are defined inside `STATE_PRESETS` and can be switched either from **Settings** or directly before starting a **Level 4** mock exam:

- India Practice Default (MoRTH / IRC:67)
- Maharashtra
- Karnataka
- Tamil Nadu
- Delhi NCT
- Kerala
- Gujarat

Each preset stores `examQuestionsDefault`, `examDurationMinDefault`, `passPercentDefault`, `minAgeGearless`, `minAgeLMV`, and a reminder note pointing learners to verify live rules on `parivahan.gov.in`.

## Level Unlock Thresholds (`LEVEL_PASS_THRESHOLDS`)

- **Level 1 → Level 2**: `≥ 70%`
- **Level 2 → Level 3**: `≥ 75%`
- **Level 3 → Level 4**: `≥ 80%`
- **Level 4 Certificate**: configurable (default `70%`)

For instructors or reviewers who want to test any level immediately, **Settings → Preview Unlock All Levels** unlocks Levels 2–4 without overwriting actual level completion status.

## Scoring & XP Rewards (`XP_REWARDS`)

| Event | XP / Points |
| --- | --- |
| Standard correct answer | `+10 XP` |
| Quick Recognition correct (Level 1D) | `+15 XP` |
| Find the Mistake correct (Level 2C) | `+15 XP` |
| Safe simulation decision (Level 3) | `+50 XP` |
| Unsafe simulation decision (Level 3) | `-15 pts penalty` (total XP floored at `0`) |
| Level first-time completion bonus | `+100 XP` |
| Perfect score (100%) bonus | `+75 XP` |

## Browser Persistence

Player state is persisted automatically to `localStorage` under key `licenselearn_progress_v1`. Users can clear all saved state from **Settings → Reset Progress**.
