# Fresho

**Keep It Fresh. Waste Less.**

A frontend-only Progressive Web App that tracks food, warns before it expires and helps reduce waste. No backend, no login.

## Problem statement
Food is often thrown away because people forget what they have and when it expires.

## Objectives
Record food, monitor expiry dates, remind users in time, show what to eat first, and report consumption and waste.

## Features
- Dashboard with counts, freshness chart, upcoming expiries and recent items
- Add, edit, delete, change quantity, mark consumed or discarded, optional photo
- Search, category and storage filters, sort by expiry or name
- Status: Fresh, Expiring Soon (1-3 days), Expiring Today, Expired
- Reminders: in-app centre (tomorrow, 3 days, 7 days, expired) and browser notifications
- Consume First list with food-saving tips
- Barcode scanning (camera) with manual entry fallback
- Statistics: monthly consumption and wastage trend charts
- Customize Appearance: 6 themes (Fresh Green, Botanical, Minimal White, Pastel Fresh, Dark Forest, Garden Fresh), colours, font, radius, density, uploaded banner/background/logo
- Export and import inventory (JSON), confirmed deletion
- Works offline after the first visit

## Technologies
HTML5, CSS3, JavaScript, LocalStorage, Service Worker, Web App Manifest, Chart.js (CDN).

## Folder structure
```
index.html  manifest.json  service-worker.js  README.md  .gitignore
assets/css (style, responsive, themes)   assets/js (app, storage, inventory, expiry,
notifications, barcode, customization, charts)   assets/images   assets/icons
```

## Installation and running
No install needed. Service workers and camera need `http://localhost` or HTTPS, so serve the folder:
- VS Code: install **Live Server**, right-click `index.html` → *Open with Live Server*
- or `python -m http.server 8000` in the folder, then open http://localhost:8000
(Opening `index.html` directly works for most features but not install/offline/camera.)

## How to use
Use *Add food* (or scan a barcode), watch the Dashboard and Reminders, use *Consume first*, and mark items consumed. Use *Data* to export, import or delete.

## Canva customization
Design in Canva, choose Share → Download as PNG, JPG or SVG, then upload as banner, background or logo in *Appearance*. Images are resized and stored in your browser. SVGs are shown only as images, so scripts inside them do not run. There is **no direct Canva integration**.

## PWA
Chrome, Edge and Android can offer their own install option; the app has no install button. The core app is cached for offline use. Chart.js and barcode lookup need the internet at least once.

## Data storage
Everything is in this browser's LocalStorage. **It does not sync between devices or browsers**; use export/import. Clearing site data deletes it. Changing themes never changes inventory.

## Limitations
- Notifications cannot reliably fire when the app is fully closed; that needs push services (a server), which this app avoids. Reminders appear when the app is open or running.
- Camera scanning needs `BarcodeDetector` (Chrome/Android; limited on iOS/Firefox). Product names come from the free Open Food Facts database when online and may be missing; enter details manually then.
- "Saved" statistics count items consumed on or before expiry; they are measured counts, not estimates.
- LocalStorage is about 5 MB; photos and images are downscaled.

## Future enhancements
IndexedDB storage, shopping list, cloud sync, recurring reminders, recipe suggestions.

## Change the app name and welcome screen
Open **Appearance** → *App name and welcome screen*. Edit the app name, emoji, tagline and button text, choose a style (Fresh Green, Sunrise, Night Garden, Pastel, or your own Canva image), preview it, then press **Apply design**. You can also hide the welcome screen. Defaults are in the `Welcome.DEF` object in `assets/js/customization.js`.

## Easiest way to change name, text and images
Edit `assets/js/config.js` (name, tagline, button text). Copy your Canva JPG/PNG exports into `assets/images/` as `welcome.jpg`, `banner.jpg`, `logo.png`, `background.jpg`. Refresh the browser (Live Server reloads by itself). Images uploaded inside the app (Appearance) override these files.

## Publish changes (every time)
```
git add .
git commit -m "Describe your change"
git push
```

## Hosting and Play Store
Live Server only works on your computer. To let other people use the app, host the repo for free with GitHub Pages (Settings > Pages > deploy from `main`). Pushing changes then updates the live site. A hosted PWA can be wrapped for Google Play with PWABuilder or Bubblewrap (Trusted Web Activity); this needs HTTPS hosting, a Google Play developer account (one-time fee) and a signed app bundle. Content changes on the hosted site reach users without a new Play release; changes to the app name or icon in `manifest.json` need a new release. Each user's food data stays on their own device.
