# Range Book — native app wrapper

The app itself is the web app in the repo root. This folder wraps it with
[Capacitor](https://capacitorjs.com) so it can go on your phone as a real app
(TestFlight / App Store, or an Android APK). Same code, same Supabase sync.

Why bother: a home-screen app that isn't evicted by Safari's storage rules,
more reliable camera/mic permission prompts in live mode, and a path to
TestFlight for family members.

## What you need

- **iPhone:** an Apple Developer account ($99/yr) and either a Mac with Xcode,
  or a cloud build service (Ionic Appflow, Codemagic) if you don't have a Mac.
- **Android:** Android Studio (any OS). No paid account needed to sideload.
- Node 20+.

## First build

```bash
cd native
npm install
npx cap add ios        # once
npx cap add android    # once (optional)
npm run ios            # copies the web app, syncs, opens Xcode
```

### iOS permissions (one time, in Xcode → App → Info)

Add these keys to `ios/App/App/Info.plist` — live mode needs them:

| Key | Text |
| --- | --- |
| `NSCameraUsageDescription` | Records your strings in live mode so you can replay them. |
| `NSMicrophoneUsageDescription` | Hears your shots for the shot timer. |
| `NSSpeechRecognitionUsageDescription` | Lets you say your hits and group size instead of typing. |

Then in Xcode pick your team under **Signing & Capabilities**, choose your
iPhone, and press Run. For TestFlight: **Product → Archive → Distribute**.

### Android permissions

Add to `android/app/src/main/AndroidManifest.xml`:
`CAMERA`, `RECORD_AUDIO`, and `MODIFY_AUDIO_SETTINGS`.

## After you change the web app

```bash
npm run ios   # or: npm run android
```

## Notes

- Inside the native app the service worker is skipped (`window.Capacitor`
  is detected in `js/main.js`); the bundled files are already offline.
- Supabase sign-in works the same. Add `capacitor://localhost` (iOS) and
  `http://localhost` (Android) to Supabase → Authentication → URL Configuration
  → Redirect URLs so confirmation links can return to the app.
