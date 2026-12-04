# Range Book

A phone-first training app built from add-on **courses**: the red-dot 9mm pistol plan and a PCC course for the Springfield Kuna, each with dry-fire sessions, range-day cards, standards and targets. Plus a par timer and microphone shot timer, a results log with trend charts, target photos with before/after comparison, an **Arsenal** with round counts and maintenance reminders, and print packets for the range.

It's a static web app (no build step). It installs to your home screen, works offline, and syncs through your own Supabase project when you sign in.

## How it works

| Piece | What it does |
|---|---|
| `index.html`, `css/`, `js/app.js` | The app: Today, Drills, Log, Targets, Print, Plan |
| `js/packs/*.js` | Courses: drills, phases, sessions, range cards, standards, targets. Add a file here to add a course |
| `js/targets.js` | Printable targets (true inches, corner marks, 1-inch scale check, paper guidance, buy links) |
| `js/store.js` | Saves everything on the device first (IndexedDB), then syncs to Supabase when you're signed in and online |
| `sw.js`, `manifest.webmanifest` | Offline support and home-screen install |
| `js/config.js` | Your Supabase URL and anon key (empty = offline, single-device mode) |
| `supabase/schema.sql` | One-time database and photo-storage setup with per-user access rules |

Sync model: every change is written locally and marked as pending. When you're online and signed in, pending changes are pushed and anything newer from your other devices is pulled. When the same item is edited on two devices, the newest edit wins. Target photos go to a private storage bucket under your user ID.

## Setup (about 10 minutes)

### 1. Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: paste `supabase/schema.sql` and click **Run**.
3. **Authentication → URL Configuration**: set **Site URL** to your app's address (step 2 below), e.g. `https://<user>.github.io/range-book/`.
4. **Project Settings → API**: copy the **Project URL** and the **anon / publishable** key into `js/config.js`.

### 2. Hosting (GitHub Pages)
1. Repo **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, branch **main**, folder **/ (root)**.
2. GitHub Pages on a **private** repo needs a paid GitHub plan. On a free account, make the repo public — it holds only app code, never your data.
3. Your app will be at `https://<user>.github.io/range-book/`.

### 3. First sign-in, then lock it down
1. Open the app → **Plan → Setup and sync → Create account**. Confirm the email Supabase sends you, then sign in.
2. In Supabase **Authentication → Sign In / Providers → Email**, turn off **Allow new users to sign up** so nobody else can create an account on your project.

### 4. Install on your phone
- **iPhone:** open the app URL in Safari → Share → **Add to Home Screen**.
- **Android:** Chrome menu → **Install app**.

Sign in on each device; your log, checkmarks, plan start date and photos sync between them.

## Using the timers
- **Par timer:** random-delay start beep, then a par beep. For dry fire.
- **Shot timer (mic):** listens for shots after the start beep and shows each shot time and split; it stops 4 s after the last shot. Set **Sensitivity** so a shot crosses the white line on the meter but room noise doesn't. Neighbouring lanes can trigger it, and phone microphones vary, so check it against a dedicated shot timer once.

## Updating the app
Edit the files, bump `VERSION` in `sw.js`, and push to `main`. Installed copies pick up the new version on their next launch.

## Backups
**Plan → Setup and sync → Export backup** saves your log, checkmarks and settings as JSON; **Import backup** merges one back in. Photos are backed up by sync, not by the JSON export.

## Version 2 layout

- **Today** — one merged session per day across every course (dry fire, range day, family talk), plus Coach's pick.
- **Train** — courses (core, skill add-ons, family) and the drill library.
- **Range** — the merged range card, pack-and-check list, tools (shot timer, par timer, random call, log a result) and **live mode**: a big-button shot timer that keeps every string's time, first shot and splits per drill, then saves them as one log entry with hits, group, distance, voice entry and a target photo.
- **Progress** — skills radar with forecasts, log (string times, first-shot and best-time trends, linked target photos) and target photos with pattern tags.
- **Gear** — Arsenal, print packets, shop list. Settings sit behind the gear icon in the header.

**Schedule (2.2):** range days are "trips" on an adjustable rhythm (every week … once a month, or when I can). Any day can be skipped, moved or have a trip added (Today › Adjust, Range › Move / skip). Each course takes its range card on every Nth trip, so fewer trips spread the cards out instead of dropping them. Courses can hold a phase or repeat a week; Settings can push everything back a week.

Code is split into `js/core.js`, `timer.js`, `train.js`, `today.js`, `range.js`, `progress.js`, `gear.js` and `main.js`; courses live in `js/packs/`.
The shared result editor lives in `js/result.js`. Version 2.1 removed live video; any clips left on a phone are cleared on first launch.

## Native app

See `native/README.md` to build an iOS or Android app from the same code with Capacitor.
