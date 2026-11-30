<div align="center">

# The Bigs 2 Editor

**An all-in-one editor for _The Bigs 2_ game files: the PS3 version (BLUS30280, for the RPCS3 emulator) and the Xbox 360 version (for Xenia, or the PC port [The Bigs 2 Recompiled](https://github.com/mdomangue26/The-Bigs-2-Recompiled)).**

Rosters, lineups, players, ratings, faces, uniforms, ballparks, cameras, power-ups, announcer audio and game text, all in one app. It shows 3D previews built from the game's own models.

[![License: MIT](https://img.shields.io/badge/license-MIT-2F6EA3.svg)](LICENSE)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-5FA8E6.svg)
![Go](https://img.shields.io/badge/Go-1.24-00ADD8.svg)
![Version](https://img.shields.io/badge/version-2.2.2-D2393E.svg)

<img src="docs/screenshots/players-3d.png" alt="Bigs 2 Editor: the Players screen with the 3D player preview" width="900">

</div>

> **Fan project.** This project is not affiliated with or endorsed by 2K Sports, Take-Two Interactive, Blue Castle Games, Sony or Major League Baseball. **The repository contains no game files.** You need your own copy of *The Bigs 2*. The editor only reads and writes files inside the game folder you point it at.

---

## Contents

- [Features](#features)
- [Quick start](#quick-start)
- [Building from source](#building-from-source)
- [Project layout](#project-layout)
- [How it works](#how-it-works)
- [Tests](#tests)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### League

**Overview.** A dashboard of your game folder. It shows player, team, face and texture counts, rosters that need attention, and shortcuts to every screen.

<img src="docs/screenshots/overview.png" alt="Overview screen" width="900">

**Rosters & lineups.** Edit each team's 18-man roster, starting rotation, bullpen and batting order with **drag and drop**. Drag a free agent from the player pool onto a roster slot to sign him. *Auto-build* fills all four lineups from player ratings. Problems such as a lineup using a player who isn't on the roster are flagged as you go.

<img src="docs/screenshots/rosters.png" alt="Rosters and lineups with drag and drop" width="900">

**Players.** All 736 players appear in a fast virtual list, with filters and sorting by any rating. Each player has six tabs:

| Profile | Ratings |
|---|---|
| <img src="docs/screenshots/players-profile.png" alt="Player profile tab"> | <img src="docs/screenshots/players-ratings.png" alt="Player ratings tab"> |
| Name, number, position, bats/throws, height and weight, power-up. | Batting and fielding as star cards. Pitchers get the game's four-pitch setup (fastball plus three), each with its own star rating. |
| **Appearance** | **Voice** |
| <img src="docs/screenshots/players-appearance.png" alt="Player appearance tab"> | <img src="docs/screenshots/players-voice.png" alt="Player voice tab"> |
| Profile photo (or render one from the 3D model in the game's framing), face, skin, body type and gear. *Copy look from another player.* | The PA announcer and play-by-play name calls tied to the player, read from the game's speech tables. Play them, mute a reused slot, or point it at another player's recordings. |

The **3D** tab renders the player from the game's own models: body type, uniform, face, cap or helmet, glove and gear. You can play the game's batting stances and pitching motions on him. The **Advanced** tab exposes the raw 214-byte record.

### Face from photo

Load a front-facing photo and the editor fits it onto the player's 3D head:

- **Finds the face automatically**, in the photo and on the head you are replacing. It uses 68 landmarks from face-api, which runs offline inside the app.
- **Fits the photo piece by piece**, with an affine fit plus a thin-plate-spline warp, so eyes, nose, mouth and jaw each land on the head's own features.
- **Blends seamlessly**: skin tone is matched across the whole head, including ears and neck, and the face is blended in the gradient domain (Poisson). The head's own eyelids are kept so the game's 3D eyeballs still fit.
- **Detects the cap brim**, so the brim and its shadow stay out of the face.
- **Lets you correct anything**: zoom and pan both sides, drag the 8 key dots (nearby points follow), or drag any one of the 68 points on its own.
- **Updates the bump (normal) map** too, so the old face's wrinkles and stubble don't show through.
- **Offers three presets** (Natural, Photo-accurate, Game-like), with full controls under *Advanced*.

<img src="docs/screenshots/face-from-photo.png" alt="Face from photo: automatic landmarks on photo and head, live 3D preview" width="900">

### Looks & ballparks

| Teams | Uniforms |
|---|---|
| <img src="docs/screenshots/teams.png" alt="Teams screen with uniform cards"> | <img src="docs/screenshots/uniforms.png" alt="Uniforms screen with 3D preview"> |
| City, name, abbreviations, league, division, home park, logos and the uniform cards from `teamunis.big`. | Every uniform's colours and texture IDs, with a live 3D preview on any player. |

**Stadiums.** Names, asset codes and stadium pictures, plus a **3D ballpark viewer** (day and night, home plate, outfield and overhead views). Click anything in the 3D view to jump to its texture.

<img src="docs/screenshots/stadiums.png" alt="Stadiums screen with 3D ballpark" width="900">

**Textures & faces.** Browse every face, logo, menu image, uniform and stadium texture. View faces in 3D, replace textures with your own images, copy them between players or parks, or export PNGs. Normal maps convert to and from standard blue normal maps without loss.

| Texture browser | Built-in painter |
|---|---|
| <img src="docs/screenshots/textures.png" alt="Textures and faces browser"> | <img src="docs/screenshots/painter.png" alt="Built-in texture painter"> |

The **painter** has a brush, restore-original brush, fill, eraser, text, image placement, recolour and adjustments, with undo and a hold-to-compare button. It writes back into the game's own DXT formats.

### Gameplay

| Power-ups | Cameras |
|---|---|
| <img src="docs/screenshots/power-ups.png" alt="Power-ups editor"> | <img src="docs/screenshots/cameras.png" alt="Cameras editor with live 3D preview"> |
| Edit `boosts.txt`: what each power-up does, when it applies, who it affects, the size of the effect and its menu text. Shows how many players use each one. | Every camera in `camera.txt`, previewed live from its own position in a 3D ballpark. Includes presets (Classic high, Broadcast, Close, Wide, No blur…) and a quick *batting view* adjuster. |

### Sound

| Announcer & audio | Sound mix |
|---|---|
| <img src="docs/screenshots/announcer-audio.png" alt="Announcer and audio banks"> | <img src="docs/screenshots/sound-mix.png" alt="Sound mix editor"> |
| Listen to every recording in the game's audio banks (ATRAC3 on PS3, XMA on Xbox 360: PA names, play-by-play, umpire, hecklers, music…), label them, export WAV, mute cues or repoint them. | Edit `audiomixer.txt`. Switch the commentator, PA, hecklers, organ, music or chants off everywhere, or set per-situation volumes in dB. |

### Files & tools

| Game text | Data files |
|---|---|
| <img src="docs/screenshots/game-text.png" alt="Game text editor"> | <img src="docs/screenshots/data-files.png" alt="Data files in a code editor"> |
| All 3,666 strings in `globstr.bcs`, searchable and editable. Strings can change length. | The game's plain-text data in a CodeMirror editor with line numbers, highlighting and find & replace. |
| **Bulk edit (CSV)** | **Backups & mods** |
| <img src="docs/screenshots/bulk-edit.png" alt="Bulk edit with CSV"> | <img src="docs/screenshots/backups-mods.png" alt="Backups and mods"> |
| Export players or rosters to CSV, edit them in Excel, Google Sheets or LibreOffice, and import them back as normal, reviewable changes. | Each original is backed up automatically before its first overwrite. Restore one file or everything, pack your changes into a shareable `.zip` mod, or install someone else's. |

### Working safely

| Search everything (Ctrl+K) | Change history |
|---|---|
| <img src="docs/screenshots/search.png" alt="Command palette search"> | <img src="docs/screenshots/change-history.png" alt="Change history drawer"> |
| Jump to any player, team, ballpark, data file or screen. | Every unsaved edit is described in words, with *Undo to here*. |

**Review before saving.** Lists every pending change with a *Revert* button. It also warns about problems your edits introduce, such as two teammates with one number or missing head files.

<img src="docs/screenshots/review.png" alt="Review changes panel" width="900">

**Crash recovery.** Unsaved edits are kept as you work, in your user settings folder rather than the game folder. If the editor or PC closes before you save, the next start offers to restore them.

---

## Quick start

1. Download `Bigs2Editor-<version>.zip` from the [Releases](../../releases) page and unzip it.
2. Copy `Bigs2Editor.exe` anywhere inside your game folder, for example:
   ```
   …\rpcs3\games\The Bigs 2 BLUS30280\PS3_GAME\USRDIR
   ```
   It searches for `data\database\players.bcd`. If it can't find the folder, it asks you to pick it.
3. Double-click it. It opens in its own window, using the Edge or Chrome already on your PC.
   Windows SmartScreen may warn that the app isn't code-signed. Choose **More info → Run anyway**.
4. Edit, then press **Save all** (Ctrl+S). Restart the game in RPCS3 to see the changes.

**Xbox 360 version.** The editor also reads and writes the Xbox 360 version's `data` folder. It notices which version it has and shows *Xbox 360 game files* under its name. Everything works the same way, with a few differences:

- Textures are stored in the Xbox 360 GPU's tiled, byte-swapped layout. The editor converts them both ways, including the Xbox 360 normal-map formats (DXN for shirts and pants, CTX1 for caps). The handful of 16-bit float (HDR) stadium textures can be viewed but not edited.
- Sound banks hold XMA audio instead of ATRAC3. Recordings play and export as WAV. Muting a cue in a bank without silent recordings of its own (such as `paname.big`) adds one short silent XMA packet to that bank.
- Recording lengths in the sound lists are estimates (marked `~`), because XMA has no fixed bitrate.

For **The Bigs 2 Recompiled**, point the editor at the `game/data` folder: the one next to the portable AppImage or `thebigs2.exe`, or `~/.local/share/thebigs2/game/data` on Linux. A copy of `Bigs2Editor` placed next to the `game` folder finds it on its own. Quit the game before saving, then start it again to see the changes.

**Other platforms.** The same program builds for Linux and macOS (see below). It serves the editor on `127.0.0.1` and opens your default browser.

**Browser-only version.** `scripts/build.py` also writes `build/The-Bigs2-Editor-browser.html`, a single self-contained page. Open it in Chrome or Edge and choose the game files to edit. Edits are downloaded as files instead of being saved into the game folder.

### Command-line options

| Flag | Meaning |
|---|---|
| `-data <path>` | The game's `data` folder (skips the search) |
| `-port <n>` | Port to listen on (default: random) |
| `-nobrowser` | Don't open a window; just print the address |
| `-stay` | Keep running after the window closes |

---

## Building from source

**Requirements:** [Go](https://go.dev/dl/) 1.24 or newer, [Node.js](https://nodejs.org/) 20 or newer, and Python 3.

```bash
git clone https://github.com/kn1meR/The-Bigs2-Editor.git
cd The-Bigs2-Editor

# 1. Install the interface libraries (once)
cd ui && npm ci && cd ..

# 2. Build everything: Windows exe, browser version and release zip, written to build/
python3 scripts/build.py
```

To run it on your own machine while developing:

```bash
cd ui && node build.mjs && cd ..                     # bundles web/ui.js and web/ui.css
go run . -data "/path/to/PS3_GAME/USRDIR/data"       # or: go build -o bigs2editor .
```

> `web/ui.js` and `web/ui.css` are generated by `ui/build.mjs` and are not committed. Run the UI build before `go build`, or the embedded page will be missing its interface library.

The Windows icon and manifest come from `winres/` and are compiled into `rsrc_windows_amd64.syso`. To change the icon, edit `winres/` and regenerate the file with [go-winres](https://github.com/tc-hib/go-winres) (`go-winres make`).

---

## Project layout

```
.
├── main.go                  # Local server: finds the game folder, serves the UI, token-protected file API, backups, recovery
├── sys_windows.go           # Windows message box + hidden child processes
├── sys_other.go             # The same for Linux and macOS
├── winres/ + *.syso         # Windows icon, manifest and version info
├── web/                     # The editor itself (embedded into the exe)
│   ├── index.html
│   ├── core.js              # Game formats: .bcd databases, .big/.tex containers, DXT, strings, speech tables, banks
│   ├── app.js               # All screens (Players, Rosters, Face from photo, …)
│   ├── player3d.js          # WebGL viewer for players, uniforms, heads and ballparks
│   ├── face3d.js            # Face/head preview
│   ├── imged.js             # Texture painter
│   ├── atrac3.js            # ATRAC3 audio decoder (port of FFmpeg's, LGPL-2.1+)
│   ├── xma.js               # XMA audio decoder for the Xbox 360 version (port of FFmpeg's, LGPL-2.1+)
│   └── style.css            # Theme (colours taken from the game's cover)
├── ui/                      # npm project for the interface libraries, bundled by esbuild into web/ui.js + web/ui.css
│   └── src/                 # main.js (icons, toasts, palette, editor, lists, drag & drop), face.js (face-api), theme.css
├── scripts/build.py         # Release build: exe + single-file browser page + zip
├── tests/e2e/               # Playwright end-to-end tests (need your own game files)
└── docs/
    ├── ARCHITECTURE.md      # How the pieces fit together
    ├── GAME-DATA.md         # Everything learned about the game's file formats
    └── screenshots/
```

---

## How it works

The exe is a small Go program that embeds the web interface. On start it:

1. finds the game's `data` folder by searching from its own location (or uses `-data`),
2. serves the interface on `127.0.0.1` with a random token, and
3. opens it in a chromeless Edge or Chrome app window.

All reads and writes go through a token-protected API that **only touches files inside the data folder**. The first time a file is changed, its original is copied to `Bigs2Editor_Backups` next to the data folder. Writes are atomic.

Everything else runs in the page: parsing the game's formats, the 3D viewers, the painter, audio decoding and face detection. That is why the same code also works as a single offline HTML file.

See **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** for details. See **[docs/GAME-DATA.md](docs/GAME-DATA.md)** for the file formats: player records, speech tables, audio banks, photos, heads, normal maps, cameras and more.

---


## Contributing

Issues and pull requests are welcome. Discoveries about the game's file formats are especially useful: please add them to [docs/GAME-DATA.md](docs/GAME-DATA.md). See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

Bigs 2 Editor is released under the [MIT License](LICENSE), with two exceptions: `web/atrac3.js` and `web/xma.js` are ports of FFmpeg's ATRAC3 and XMA decoders and stay under the [GNU LGPL 2.1 or later](LICENSES/LGPL-2.1.txt).

The bundled interface libraries keep their own licenses. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

*The Bigs 2* and all related names, logos and game content belong to their respective owners.
