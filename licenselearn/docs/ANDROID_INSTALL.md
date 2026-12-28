# Android APK Build & Installation Guide

## Installing the APK (End Users)
1. Copy `LicenseLearn-v1.2.apk` onto your Android phone (Android **8.0+** required).
2. Tap the `.apk` file in your File Manager, Chrome Downloads, WhatsApp, or Drive.
3. If prompted, enable **Install unknown apps** for the app opening the file.
4. Tap **Install**, then **Open**.
   - All 215 questions, 32 SVG traffic signs, Canvas simulations, Web Audio chimes, and `localStorage` progress work completely **offline**.

## Building From Source
Prerequisites:
- Node.js 20+
- OpenJDK 21 (`JAVA_HOME`)
- Android SDK (`ANDROID_HOME`) with `platforms/android-37.0` and `build-tools/36.0.0`

Steps:
```bash
cd licenselearn
npm install
npm run validate-bank
npm test
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

Output APK location:
`android/app/build/outputs/apk/debug/app-debug.apk`

## Notes & Limitations
- Debug builds are signed with a standard Android debug keystore for direct sideloading. For Google Play Store distribution, generate a private release keystore and build a signed `.aab` bundle.
- Certificate printing uses `window.print()`, which depends on the phone's Android print service inside WebView (taking a screenshot works everywhere as a fallback).
