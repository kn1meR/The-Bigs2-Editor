# Third-party notices

Bigs 2 Editor bundles the following open-source software. Running `ui/build.mjs` bundles the npm packages into `web/ui.js` and `web/ui.css`. esbuild keeps each package's license comments at the end of `web/ui.js` (`legalComments: 'eof'`).

| Component | Version | License | Used for |
|---|---|---|---|
| [Web Awesome](https://webawesome.com) (`@awesome.me/webawesome`) | 3.15 | MIT | UI components (dialogs, drawers, toasts, tabs) |
| [Lucide](https://lucide.dev) | 1.84 | ISC | Icons |
| [Fuse.js](https://www.fusejs.io) | 7.5 | Apache-2.0 | Fuzzy search (Ctrl+K palette) |
| [CodeMirror 6](https://codemirror.net) (`codemirror`, `@codemirror/*`) | 6.x | MIT | Data-file editor |
| [tinykeys](https://github.com/jamiebuilds/tinykeys) | 4.0 | MIT | Keyboard shortcuts |
| [TanStack Virtual](https://tanstack.com/virtual) (`@tanstack/virtual-core`) | 3.19 | MIT | Virtual lists |
| [SortableJS](https://sortablejs.github.io/Sortable/) | 1.15 | MIT | Drag and drop on rosters |
| [face-api](https://github.com/vladmandic/face-api) (`@vladmandic/face-api`), including its TensorFlow.js runtime and pretrained tiny face detector and 68-point landmark models | 1.7.15 | MIT (TensorFlow.js: Apache-2.0) | Face landmarks in *Face from photo* |
| [esbuild](https://esbuild.github.io) (build tool only, not shipped) | 0.28 | MIT | Bundling |
| ATRAC3 decoder ported from [FFmpeg](https://ffmpeg.org) (`web/atrac3.js`) | n/a | LGPL-2.1-or-later | Playing the game's announcer and music banks |
| XMA decoder ported from [FFmpeg](https://ffmpeg.org)'s WMA Pro decoder (`web/xma.js`) | n/a | LGPL-2.1-or-later | Playing the Xbox 360 version's sound banks |

The full LGPL 2.1 text is in [LICENSES/LGPL-2.1.txt](LICENSES/LGPL-2.1.txt). `web/atrac3.js` and `web/xma.js` are separate modules. You may replace or modify them independently of the rest of the program.

## Game content

*The Bigs 2* and all related names, logos, models, textures, audio and other game content belong to their respective owners. This repository contains no game files. The screenshots in `docs/screenshots/` show the editor working on a user's own copy of the game, for illustration only.
