# LicenseLearn — Learn. Practice. Drive.

An interactive, modern, mobile-friendly four-level driving licence preparation game focused on **Indian traffic signs (IRC:67)**, **Motor Vehicles Act road-rule principles**, **defensive driving simulations**, and a **computer-based RTO mock examination simulator**.

> **Educational Disclaimer:** LicenseLearn is an independent educational tool designed for learning and practice. It does **not** reproduce leaked official examination questions, and the generated practice certificate is **not** a legal driving licence. Always verify current state-specific Learner's Licence (LL) examination formats, fees, and rules on your official regional RTO / [Parivahan Sarathi](https://parivahan.gov.in) portal.

## Features — Four Distinct Playable Levels

| Level | Name | Difficulty | Gameplay Style | Unlock Target |
| --- | --- | --- | --- | --- |
| **1** | Traffic Sign Explorer | Easy | Identify the Sign, Tap/Drag Match, Classification (Mandatory / Cautionary / Informatory), Timed Quick Recognition + 32-sign Reference Library | ≥ 70% |
| **2** | Road Rules Academy | Medium | 20 essential topics · Choose the Rule, True/False, Illustrated **Find the Mistake** road scenes, and Rule Matching | ≥ 75% |
| **3** | Smart Driver Challenge | Hard | **Interactive HTML5 Canvas 2D top-down road simulation** with 10 animated scenarios, tappable hazard inspection, safe-driver scoring & unsafe decision penalties | ≥ 80% |
| **4** | RTO Exam Simulator | Advanced | Configurable CBT exam engine, randomised 215-question pool, countdown timer, question palette, Mark for Review, auto-submit, full answer review & printable Knowledge Certificate | Configurable (default 70%) |

## Additional Highlights

- **215+ unique, structured questions** across 8 categories (Traffic Signs, Traffic Rules, Road Markings, Vehicle Safety, Driving Responsibilities, Legal Requirements, Emergency Situations, Practical Road Scenarios)
- **32 custom SVG Indian traffic signs** following IRC:67 shapes & colour coding
- **Mobile-First & Offline Ready**: Sticky mobile bottom navigation bar, safe-area insets, tap-to-match banners, 2-column mobile Sign Library, 16px form inputs, PWA manifest/icons, and **Capacitor 9 Android app** (`com.licenselearn.app`) with hardware Back button support
- **Configurable State/UT presets** (India Practice Default, Maharashtra, Karnataka, Tamil Nadu, Delhi NCT, Kerala, Gujarat)
- **Progression & Gamification**: XP, rank ladder, category accuracy analytics, exam history, streak tracking, and 6 unlockable achievements persisted in `localStorage`
- **Web Audio API sound synthesizer** (correct/incorrect chimes, click, countdown tick, level complete fanfare, achievement unlock) with mute & volume controls — zero broken audio files
- **Responsive Design**: Phone, tablet, laptop, and desktop friendly, plus clean `@media print` certificate output

## Quick Start (Web)

```bash
# 1. Install dependencies
npm install

# 2. Validate the question bank integrity (counts, uniqueness, options, sign IDs)
npm run validate-bank

# 3. Start local dev server
npm run dev

# 4. Type-check & create production build
npm run build
```

## Build Android APK (Capacitor)

Requires Node.js, JDK 21, and Android SDK (`platforms/android-37.0`, `build-tools/36.0.0`).

```bash
npm install
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The installable debug APK will be generated at:
`android/app/build/outputs/apk/debug/app-debug.apk`

## Project Structure

```
licenselearn/
├── index.html
├── package.json
├── capacitor.config.ts          # Capacitor 9 Android config
├── tsconfig.json
├── vite.config.ts
├── public/                      # PWA manifest & PNG/SVG launcher icons
├── android/                     # Native Android shell (icons, splashes, WebView)
├── docs/
│   ├── CONFIGURATION.md         # State presets, exam defaults & scoring rules
│   └── QUESTION_BANK.md         # Schema, category distribution & source notes
├── scripts/
│   └── validate-bank.mjs        # Automated integrity checker for 200+ questions
└── src/
    ├── main.tsx
    ├── App.tsx                  # State controller, routing, Back button & toasts
    ├── types/index.ts           # TypeScript interfaces
    ├── styles/global.css        # Design system, mobile polish & print styles
    ├── utils/
    │   ├── audio.ts             # Web Audio synthesizer
    │   ├── shuffle.ts           # Fisher-Yates shuffle, timers, certificate ID
    │   └── storage.ts           # localStorage persistence, ranks & achievements
    ├── data/
    │   ├── config.ts            # State presets, thresholds, XP rewards, badges
    │   ├── signs.ts             # 32 Indian IRC:67 traffic signs
    │   ├── questionsL1.ts       # 50 Level 1 sign questions
    │   ├── questionsL2.ts       # 75 Level 2 rules & True/False questions
    │   ├── questionsL3.ts       # 45 Level 3 situational questions
    │   ├── questionsL4.ts       # 45 Level 4 advanced RTO mock questions
    │   ├── questionBank.ts      # Unified pool & balanced exam generator
    │   ├── mistakeScenes.ts     # 6 interactive Find-the-Mistake scenes
    │   ├── ruleMatching.ts      # 3 Rule Matching sets
    │   └── scenarios.ts         # 10 Canvas simulation scenarios
    └── components/
        ├── Logo.tsx
        ├── Navbar.tsx           # Desktop header + sticky mobile bottom nav
        ├── Dashboard.tsx
        ├── ProgressView.tsx
        ├── AchievementsView.tsx
        ├── SettingsView.tsx
        ├── HowToPlayView.tsx
        ├── TrafficSignSVG.tsx
        ├── MistakeSceneSVG.tsx
        ├── Certificate.tsx
        ├── common/FeedbackBanner.tsx
        └── levels/
            ├── Level1Signs.tsx
            ├── Level2Rules.tsx
            ├── Level3Simulator.tsx
            └── Level4Exam.tsx
```

## Contributing / Extending

- Add new questions to `src/data/questionsL1.ts` – `questionsL4.ts`, then run `npm run validate-bank` to verify zero duplicate IDs, options, or broken `signId` references.
- Add new state presets in `src/data/config.ts` (`STATE_PRESETS`).
- Add new Indian traffic signs in both `src/data/signs.ts` and `src/components/TrafficSignSVG.tsx`.
