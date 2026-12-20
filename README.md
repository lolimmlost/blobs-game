# Blob Game

A p5.js blob-eating game (based on Daniel Shiffman's Coding Train blob
tutorial, credited in the source headers), packaged as a fully offline iOS
app with [Capacitor](https://capacitorjs.com/).

## Layout

| Path | What |
| --- | --- |
| `backend/` | Game source (`index.html`, `sketch.js`, `blob.js`, `haptics.js`, `style.css`) |
| `scripts/build.mjs` | Builds `www/`: copies `backend/` and vendors p5 + p5.sound from `node_modules` |
| `www/` | Build output that Capacitor ships (`webDir`). Git-ignored: run `npm run build` |
| `capacitor.config.json` | `appId: com.appahouse.blobs`, `appName: Blob Game`, `webDir: www`, no `server.url` |
| `backend copy/` | A slightly different duplicate of `backend/`. It's probably a leftover and isn't used by the build. Kept for now. |

There's no CDN at runtime. p5 1.4.1 and p5.sound come from npm (`p5@1.4.1`,
LGPL-2.1). The build copies the minified files, with their version headers, plus
`vendor/p5-LICENSE.txt` into `www/vendor/`.

## Controls

- **Touch (phone):** put a finger on the screen and the blob steers toward it.
  Drag to steer. Lift your finger and it coasts to a stop.
- **Desktop:** hold the mouse button and the blob steers toward the cursor.
  WASD or the arrow keys also move it.
- **Skin / Weather:** tap the buttons at the top right (44pt tap targets). On
  desktop you can also press `S` / `W`.
- **Co-op:** desktop only. Press `M` to toggle it, and player 2 uses `IJKL`.
  It's turned off on touch devices because it needs a second keyboard player.

The page stops scrolling, rubber-band bounce, pinch/double-tap zoom, text
selection and long-press callouts.

## Screen and orientation

The canvas fills the whole screen, including under the notch and home indicator
(`viewport-fit=cover`). The HUD is kept inside the safe area with
`env(safe-area-inset-*)`. The canvas resizes when the window changes size or
the phone rotates, and the player is moved back on screen if it ends up outside.

**The app is meant to run in portrait.** You steer one-handed with your thumb,
and a resize in the middle of a game puts food and enemies in the wrong place.
Lock portrait in Xcode (see below).

## Haptics

`@capacitor/haptics`: a light impact when you eat food or pick up a power-up,
a heavy impact when you lose size (enemy, boss or minion), a warning
notification when a boss appears or is hit, and a success notification when a
boss is defeated. `backend/haptics.js` checks for `window.Capacitor` and a
native platform first, so the plain web build runs without Capacitor and the
haptic calls do nothing there. Collision haptics are throttled because hits are
checked every frame.

## Local web build

Requires **Node 24+**, because the Capacitor 9 CLI requires it.

```sh
npm ci
npm run build          # -> www/
npm run serve          # builds, then serves www/ on http://localhost:47123
```

## Build and run on an iPhone (on your Mac)

Requires macOS with Xcode (and its command line tools), Node 24+, and
CocoaPods or Swift Package Manager as Capacitor asks.

```sh
npm ci
npm run build
npx cap add ios        # first time only; creates ios/
npx cap sync ios       # run again after every `npm run build`
npx cap open ios       # opens the Xcode project
```

Then in Xcode:

1. Select the **App** target, then **Signing & Capabilities**. Tick
   *Automatically manage signing* and pick your **Personal Team** (your Apple
   ID). If the bundle id `com.appahouse.blobs` is already taken for your team,
   change it to something unique.
2. **General**, then **Deployment Info**, then *iPhone Orientation*: tick only
   **Portrait**.
3. Plug in your iPhone, select it as the run destination, and press **Run**.
   The first time, on the phone, trust the developer profile
   (Settings > General > VPN & Device Management) and turn on Developer Mode if
   asked.

Apps signed with a free personal team stop launching after 7 days. Re-run from
Xcode to re-sign.

After you commit `ios/`, the normal loop is: edit `backend/`, then
`npm run cap:sync`, then Run in Xcode.

## Licensing note

The game started from Daniel Shiffman's Coding Train blob tutorial code
(<https://youtu.be/JXuxYMGe4KI>). **Check that code's license before any
public distribution** (for example on the App Store or TestFlight beyond
personal testing). p5.js / p5.sound are LGPL-2.1, and their license ships in
`www/vendor/`.
