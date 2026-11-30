# Contributing to Bigs 2 Editor

Thanks for helping. Bug reports, file-format discoveries and pull requests are all welcome.

## Ground rules

- **Never commit game files** (`.bcd`, `.big`, `.tex`, `.bcs`, audio, `EBOOT`, extracted textures). `.gitignore` blocks the common ones. Screenshots of the editor are fine.
- **Keep the editor safe to use.** All writes go through the server's file API, which only touches files inside the data folder and backs up each original before its first overwrite. Keep it that way.
- **Container formats must round-trip byte for byte.** If you change a reader or writer in `web/core.js`, load a file and save it without changes, then check the output is identical.

## Getting set up

See [Building from source](README.md#building-from-source). Typical loop:

```bash
cd ui && node build.mjs && cd ..          # only when ui/src changes
go run . -data "/path/to/a/COPY/of/PS3_GAME/USRDIR/data"
```

`web/*.js` is plain JavaScript loaded by `index.html`, with no build step, so reload the page after editing. `ui/src/*` goes through esbuild and needs `node build.mjs`.

## Where things live

- **A new screen:** `web/app.js`. Add it to `NAV` (which builds `TABS`), write a `render<Name>()` function, and register it in the screen table inside `render()`.
- **A new file format:** `web/core.js`, and document it in `docs/GAME-DATA.md`.
- **3D:** `web/player3d.js`.
- **Server/API:** `main.go`.
- **Shared UI helpers** (icons, toasts, command palette, virtual lists, drag and drop, face detection): `ui/src/main.js`, exposed as `window.UI`.

## File-format findings

If you work out what a byte or field does, add it to [docs/GAME-DATA.md](docs/GAME-DATA.md). Say how sure you are: *confirmed in game* or *best guess from the data*. The editor marks unconfirmed fields with "?" in the interface.

## Pull requests

- Keep each PR to one change, and describe what you tested in game (RPCS3, or Xenia / The Bigs 2 Recompiled for Xbox 360 data) if anything.
- Run the end-to-end tests that touch your area (`tests/e2e/`), against a copy of your game data.
- Match the existing style: compact code, and plain-English interface text written for players rather than programmers.
