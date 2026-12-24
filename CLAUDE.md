# Contract 1161 app

**The main address now opens the new app (25 Dec 2026).** `index.html`, `app-phone-*.json`, `app-desk-*.json`, `sw.js` and `manifest.webmanifest` at the top of this repository are the new app. They are built somewhere else and copied in. Do not edit them here and never write the old app over them.

## The old app (`old/`)

The old 1161 app lives in `old/` and is kept only for people who are not management yet. The new app sends them there by itself.

The old app is one page. **Edit `src/index.html`, never `old/index.html` directly.** After any change to `src/index.html`:

```
cd tools && npm install && npm run build
```

`npm run build` writes `old/index.html` (not the top `index.html`). Then commit both `src/index.html` and `old/index.html`.

- Don't set `const VERSION='…'` by hand. `npm run build` stamps it with the real Queensland time it was built.
- `old/sw.js` must keep leaving caches named `pds-app2-…` alone: they belong to the new app.
- `new/` only sends people on to the main address.
