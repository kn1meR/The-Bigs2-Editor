// Bundles the interface layer into ../web/ui.js and ../web/ui.css (one IIFE, works offline, embedded in the exe)
import * as esbuild from 'esbuild';
await esbuild.build({
  entryPoints: ['src/main.js'], bundle: true, format: 'iife', minify: true, target: ['chrome110', 'edge110', 'firefox115', 'safari16'],
  outfile: '../web/ui.js', loader: { '.woff2': 'dataurl', '.woff': 'dataurl', '.svg': 'dataurl', '.bin': 'binary' }, legalComments: 'eof', logLevel: 'info',
});
