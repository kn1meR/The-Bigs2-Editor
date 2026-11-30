# Architecture

Bigs 2 Editor is a small Go server plus a browser interface. The interface does nearly all the work. The server exists to read and write files in the game folder safely, and to give the app a window of its own.

```
┌──────────────── Bigs2Editor.exe (Go) ────────────────┐
│  finds data/ ─ serves embedded web/ on 127.0.0.1     │
│  /api/* (token)  file · backups · restore · original │
│                  recovery · info · setdata · reveal  │
└──────────────┬───────────────────────────────────────┘
               │ fetch (X-Token)
┌──────────────▼──────────── Edge/Chrome app window ───┐
│ core.js   game formats (bcd, big, tex/DXT, strings,  │
│           speech tables, audio banks, cache.big)     │
│ app.js    screens, undo/history, review, recovery    │
│ player3d  WebGL: players, uniforms, heads, ballparks │
│ imged     painter        atrac3, xma  audio decoders │
│ ui.js     Web Awesome, Lucide, Fuse, CodeMirror,     │
│           TanStack Virtual, SortableJS, face-api     │
└──────────────────────────────────────────────────────┘
```

## Server (`main.go`)

- **Finding the game.** It searches upward and downward from the exe's folder for `data/database/players.bcd`, or takes `-data`. A folder picked by hand is remembered in `Bigs2Editor.json` next to the exe.
- **Window.** It opens a chromeless app window with Edge (or Chrome) on Windows, or the default browser elsewhere. A watchdog shuts the server down once the window stops pinging, unless `-stay` is given.
- **API.** Everything lives under `/api/`. Every call needs the random per-run token (header `X-Token`), and a host guard rejects non-localhost `Host` headers.

  | Route | Methods | What it does |
  |---|---|---|
  | `info` | GET | Version, data folder, OS |
  | `setdata` | POST | Choose the data folder |
  | `file?p=` | GET / PUT | Read or atomically write a file inside the data folder. The first write backs the original up to `Bigs2Editor_Backups/`. Large archives patched in place only back up their header and index (`.head`). |
  | `backups` | GET | List backed-up files |
  | `restore` | POST | Restore one file or everything from the backups |
  | `original?p=` | GET | The backed-up original of a file (404 if it was never changed) |
  | `recovery` | GET / PUT / DELETE | Unsaved-edit snapshot, kept in `<UserConfigDir>/Bigs2Editor/recovery-<sha1(dataDir)[:8]>.bin` (GET returns 204 when there is none) |
  | `reveal?p=` | POST | Show a file in Explorer, Finder or the file manager |
  | `ping` | GET | Keep-alive for the watchdog |

- **Path safety.** `resolve()` cleans every path and rejects anything that leaves the data folder.

## Interface (`web/`)

The page runs entirely from the embedded files, with no network access. `scripts/build.py` also inlines everything into one HTML file (the browser version). In that version, files are opened with a file picker and saved as downloads.

- **`core.js`: game formats.**
  - `.bcd` fixed-record databases (players, teams, rosters, uniforms, stadiums).
  - `.big` archives and `.tex` texture containers (`buildTexFile` reproduces the original byte for byte).
  - DXT1/DXT5 decode and encode.
  - `globstr.bcs` strings; `filetbl.txt`.
  - `gasp.big` speech tables; audio bank indexes and `cache.big`.
- **`app.js`: the screens.**
  - Navigation is defined by `NAV` (groups) and `TABS`. `render()` dispatches to `renderHome`, `renderRosters`, `renderPlayers`, `renderTable('teams')` and so on.
  - Edits go through `write()`, which records an undo entry with a plain-English description (`describeWrite`). That entry drives the **History** drawer and the **Review** panel.
  - **Crash recovery** snapshots every dirty document a moment after each edit. The format is `B2ER` + header length + JSON + blobs, with a fingerprint of each original. On the next start, `recCheck` offers to restore it.
- **`player3d.js`: one WebGL viewer for everything 3D.**
  - Body types, uniforms, heads, caps and helmets, gloves and bats.
  - Animations from `anim/default.big`.
  - Stadium scene graphs.
  - Helper passes: `shot()` for PNG renders, and `uvShot()` (mode 4 packs texture coordinates into RGB) used by *Face from photo* to map screen points onto the head texture.
- **`imged.js`:** the texture painter.
- **`atrac3.js`:** ATRAC3 decoder (a port of FFmpeg's, LGPL). Banks are decoded to PCM for playback and WAV export.
- **`xma.js`:** XMA2 decoder for the Xbox 360 version's banks (a port of the XMA path of FFmpeg's WMA Pro decoder, LGPL; its output matches FFmpeg's to float rounding). It also builds the silent packet used to mute cues.
- **Xbox 360 data:** detected from the sound banks (recordings named `<n>.xma`) and from each texture's header (version 5). `core.js` converts textures to and from the Xbox 360 GPU layout (`x360Levels`, `x360GetLevel`/`x360SetLevel`) and reads models' `D3DVertexDesc`; `app.js` switches the sound screens to XMA (`AUD_XMA`). See *Xbox 360 version* in `GAME-DATA.md`.
- **`ui.js` / `ui.css`:** built from `ui/src` by esbuild, exposed as `window.UI`.
  - `UI.icon` and `UI.svg` (Lucide), `UI.toast`, `UI.paletteOpen` (Fuse.js command palette), `UI.codeEditor` (CodeMirror 6), `UI.keys` (tinykeys).
  - `UI.vlist` (TanStack Virtual lists for players, strings and audio cues), `UI.sortable` (SortableJS in swap mode for rosters).
  - `UI.face.detect` (face-api tiny face detector plus 68 landmarks, models embedded as binary).

## Face from photo (`fpCompute` in `app.js`)

1. **Landmarks.**
   - Photo: face-api finds 68 points.
   - Head: the head is rendered flat from the front (18° FOV) and face-api runs on that render. A `uvShot()` pass then turns each point into a texture coordinate.
2. **Fit.** An affine camera (3D head point → photo) is fitted on a steady 32-point subset. A thin-plate spline handles the remaining error: λ 0.3, 12 zero-displacement anchors on a ring, evaluated on a 128² lookup grid.
3. **Masks.**
   - A facing fade, and a face polygon (jaw plus lifted brows).
   - The cap curve, found per column as the first sustained "not skin" run above the brows.
   - The chin line.
   - Ellipses around the head's own eyes, which keep its eyelids.
4. **Colour.**
   - Lighting is normalised relative to each side's mean.
   - Skin tone moves toward a mix of the photo and head means, applied to the photo and to the whole head texture, so ears and neck match.
5. **Blend.** A gradient-domain (Poisson) blend using a cascadic multigrid SOR solver, with no gradient guidance inside the eye areas.
6. **Normal map.** The old face's fine bump detail is swapped for detail from the new face, keeping the broad shapes.

Settings are saved per player in `localStorage` (`b2e.fp.<id>`).

## Build (`scripts/build.py`)

1. `node ui/build.mjs` writes `web/ui.js` and `web/ui.css`.
2. All of `web/` is inlined into `build/bigs2-editor-browser.html`.
3. `go build` for Windows (`-H windowsgui`, with the icon from `rsrc_windows_amd64.syso`) writes `build/Bigs2Editor.exe`.
4. The exe and a README go into `build/Bigs2Editor-<version>.zip`. The version comes from `appVersion` in `main.go`.
