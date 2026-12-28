# Changelog

## v1.2 — Mobile UX, Accessibility & Backup
- Added keyboard navigation shortcuts across Levels 1, 2, and 4 (`1–4` / `A–D`, `T`/`F`, `ArrowLeft`/`ArrowRight`, `R` to mark for review, `Enter` to advance, `Escape` to close modals/drawers).
- Added skip-to-content link and clear `:focus-visible` outlines for accessibility.
- Added search input and category filter pills (`All`, `Mandatory`, `Cautionary`, `Informatory`) to the Level 1 Sign Reference Library.
- Added recommended weak-category focus card and JSON progress backup export in `My Progress`.
- Added JSON backup restore import in `Settings`.
- Added subtle haptic vibration cues via `navigator.vibrate` on supported mobile devices.
- Added automated test script (`npm test`) covering signs, state presets, achievements, simulation scenarios, mistake scenes, Capacitor config, and scroll rules.
- Updated `Level1Signs` Sign Library to a 2-column mobile grid and added tap-to-match selection banners for Level 1B & Level 2D.
- Expanded Level 3 canvas hotspot tap radius and ensured `16px` mobile form inputs.
- Added certificate screenshot guidance for mobile / Android WebView users.

## v1.1 — Android Scroll Fix
- Fixed vertical scroll lock in Android WebView by removing `overflow-x: hidden` and `overscroll-behavior-y: contain` from `html, body`, using `overflow-x: clip` on `.app-shell`, and explicitly configuring WebView scrolling inside `MainActivity.java`.
- Removed `maximum-scale=1.0` from viewport meta tag.

## v1.0 — Initial Release & Android Packaging
- Complete four-level driving licence preparation game (215 questions, 32 SVG Indian traffic signs, 20 L2 topics, 10 animated L3 Canvas simulations, configurable L4 RTO CBT exam simulator + certificate).
- Packaged with Capacitor 9 for offline Android (`com.licenselearn.app`) with custom adaptive launcher icons, splash screens, bottom navigation bar, and hardware Back button handling.
