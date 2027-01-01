# NEON OVERDRIVE — Android APK project

This project wraps the Three.js game in an Android WebView. The GitHub Actions workflow bundles Three.js locally and builds an installable debug APK. The game does not depend on a live Three.js CDN at runtime.

## Build the APK on GitHub

1. Create a new GitHub repository (for example, `neon-overdrive`).
2. Upload **all files and folders from this project** to the repository root, including the hidden `.github/workflows/build-apk.yml` file.
3. Open the repository's **Actions** tab.
4. Select **Build NEON OVERDRIVE APK**, then choose **Run workflow**. A push to `main` or `master` also starts a build automatically.
5. When the run completes, open it and download the **NEON-OVERDRIVE-APK** artifact.
6. Extract the artifact ZIP and install `app-debug.apk` on your Android phone.

The APK is debug-signed for testing and direct installation. A Play Store release needs a separately configured release signing key and a release build.

## Startup reliability

- Three.js and its addons are installed as npm dependencies and bundled into the app during the GitHub build. The Android app does not fetch Three.js from a runtime CDN.
- Android WebView loads the packaged page through AndroidX `WebViewAssetLoader` on a local HTTPS-style origin, which also allows the local Web Worker to load.
- A visible in-game error panel reports startup errors instead of leaving a silent black screen.

## Performance / worker design

- A dedicated Web Worker updates road dashes, building transforms, window transforms, traffic movement and collision checks at 30 Hz.
- Three.js WebGL rendering stays on the main thread and GPU. A normal WebGLRenderer cannot be moved into a generic worker without an OffscreenCanvas renderer rewrite; the worker moves simulation and matrix-building work off the UI thread.
- The worker path has a main-thread fallback if Web Workers are unavailable or fail.
- Mobile rendering is capped at 30 FPS; desktop rendering is capped at 60 FPS.
- Mobile defaults reduce pixel ratio, shadow-map size, reflection resolution/refresh frequency and procedural texture-generation work.
- The animation loop and worker are suspended while the app is backgrounded; drive audio is quieted until the app returns.

## Local web preview

Run `npm install`, then `npm run build`, and serve the `dist` folder with a static web server. Open `dist/index.html` over HTTP(S), not directly from `file://`, so the worker can load.

## Geometry merge fix (1.0.1)

The high-detail car builder no longer relies on a strict geometry merge that fails when rounded boxes, tubes and wheel primitives expose different buffer layouts. It normalizes position, normal and UV attributes and concatenates compatible non-indexed buffers per material. This preserves the detailed car and keeps material batching. Android versionCode is now 2.
