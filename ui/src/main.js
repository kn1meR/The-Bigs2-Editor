/* Bigs 2 Editor 2.0 interface layer.
   Bundled by esbuild into web/ui.js + web/ui.css (no network at run time). The editor's screens (app.js) call window.UI. */
import '@awesome.me/webawesome/dist/styles/themes/default.css';
import { registerIconLibrary } from '@awesome.me/webawesome/dist/webawesome.js';
import '@awesome.me/webawesome/dist/components/icon/icon.js';
import '@awesome.me/webawesome/dist/components/button/button.js';
import '@awesome.me/webawesome/dist/components/dialog/dialog.js';
import '@awesome.me/webawesome/dist/components/tooltip/tooltip.js';
import '@awesome.me/webawesome/dist/components/toast/toast.js';
import '@awesome.me/webawesome/dist/components/badge/badge.js';
import '@awesome.me/webawesome/dist/components/divider/divider.js';
import '@awesome.me/webawesome/dist/components/spinner/spinner.js';
import { History, GripVertical, LifeBuoy, ArrowLeftRight, ArchiveRestore, ArrowRight, Box, Camera, ChevronDown, ChevronRight, Circle, CircleAlert, CircleCheck, CircleHelp, ClipboardList, Command, CornerDownLeft, Download, File, FileCode, FileText, Folder, FolderOpen, House, Image, Info, Keyboard, Landmark, ListChecks, Megaphone, Mic, Music, Package, Palette, Rotate3d, Save, ScanFace, Search, Settings, Sheet, Shield, Shirt, SlidersHorizontal, Sparkles, Star, TriangleAlert, Trophy, Type, Undo2, Upload, User, Users, Video, Volume2, WandSparkles, X, Zap } from 'lucide';
import Fuse from 'fuse.js';
import { tinykeys } from 'tinykeys';
import { Virtualizer, observeElementRect, observeElementOffset, elementScroll, measureElement } from '@tanstack/virtual-core';
import Sortable from 'sortablejs/modular/sortable.complete.esm.js';
import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { search, openSearchPanel } from '@codemirror/search';
import { HighlightStyle, syntaxHighlighting, StreamLanguage } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import './theme.css';
import { Face } from './face.js';

/* ---------- icons: Lucide, served to <wa-icon> and to plain HTML ---------- */
const ICONS = {
  home: House, rosters: ClipboardList, players: User, powerups: Zap, teams: Shield, stadiums: Landmark,
  uniforms: Shirt, cameras: Video, textures: Image, strings: Type, data: FileCode, audio: Megaphone,
  mixer: SlidersHorizontal, bulk: Sheet, backups: ArchiveRestore, help: CircleHelp, search: Search,
  undo: Undo2, review: ListChecks, save: Save, x: X, 'chevron-right': ChevronRight, 'chevron-down': ChevronDown,
  enter: CornerDownLeft, file: File, 'file-text': FileText, box: Box, mic: Mic, music: Music, info: Info,
  alert: CircleAlert, check: CircleCheck, warn: TriangleAlert, camera: Camera, wand: WandSparkles,
  sparkles: Sparkles, palette: Palette, face: ScanFace, volume: Volume2, trophy: Trophy, command: Command,
  keyboard: Keyboard, rotate: Rotate3d, settings: Settings, star: Star, folder: Folder, 'folder-open': FolderOpen,
  package: Package, history: History, grip: GripVertical, lifebuoy: LifeBuoy, swap: ArrowLeftRight, download: Download, upload: Upload, arrow: ArrowRight, users: Users,
};
const attr = o => Object.entries(o).map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`).join(' ');
function svg(name, size = 18, sw = 1.9) {
  const node = ICONS[name] || Circle;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${node.map(([tag, a]) => `<${tag} ${attr(a)}/>`).join('')}</svg>`;
}
// Font Awesome names Web Awesome uses internally for its own toasts and buttons, mapped onto Lucide
const FA = { 'circle-info': 'info', 'circle-check': 'check', 'triangle-exclamation': 'warn', 'circle-exclamation': 'alert', xmark: 'x', gear: 'settings', 'magnifying-glass': 'search' };
registerIconLibrary('default', {
  resolver: name => 'data:image/svg+xml,' + encodeURIComponent(svg(FA[name] || name, 24)),
  mutator: el => el.setAttribute('fill', 'none'),
});

/* ---------- toasts ---------- */
let toaster = null;
function toast(html, ms, variant) {
  if (!toaster) toaster = document.getElementById('toast');
  if (!toaster || !toaster.create) return;
  const text = String(html);
  const v = variant || (/could not|failed|error|not found|missing|need |enter 0|bad"/i.test(text) ? 'danger' : /saved|applied|restored|installed|set\.|copied|done|exported/i.test(text) ? 'success' : 'brand');
  const icon = v === 'danger' ? 'alert' : v === 'success' ? 'check' : 'info';
  toaster.create(text, { allowHtml: true, variant: v, duration: Math.max(3500, ms || 4200), icon });
}

/* ---------- command palette (Ctrl+K) ---------- */
let pal = null;
function paletteOpen(getItems, initial = '') {
  if (!pal) {
    pal = document.createElement('wa-dialog');
    pal.className = 'b2-palette';
    pal.setAttribute('without-header', '');
    pal.setAttribute('light-dismiss', '');
    pal.innerHTML = `<div class="pal-in"><span class="pal-ic">${svg('search', 18)}</span><input id="palQ" placeholder="Search players, teams, ballparks, files, screens…" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div>
      <div class="pal-list" id="palL" role="listbox"></div>
      <div class="pal-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Ctrl</kbd><kbd>K</kbd> anywhere</span></div>`;
    document.body.appendChild(pal);
  }
  const items = getItems();
  const fuse = new Fuse(items, { keys: [{ name: 'label', weight: 3 }, { name: 'sub', weight: 1 }, { name: 'kw', weight: 1 }], threshold: 0.38, ignoreLocation: true });
  const q = pal.querySelector('#palQ'), list = pal.querySelector('#palL');
  let cur = 0, shown = [];
  const draw = () => {
    const s = q.value.trim();
    shown = s ? fuse.search(s, { limit: 40 }).map(r => r.item) : items.filter(i => i.top).slice(0, 40);
    cur = Math.min(cur, Math.max(0, shown.length - 1));
    let lastG = null;
    list.innerHTML = shown.map((it, i) => {
      const g = it.group !== lastG ? `<div class="pal-g">${it.group}</div>` : ''; lastG = it.group;
      return `${g}<div class="pal-i${i === cur ? ' on' : ''}" data-i="${i}" role="option"><span class="pal-ic">${svg(it.icon || 'arrow', 16)}</span><span class="pal-l">${esc(it.label)}</span><span class="pal-s">${esc(it.sub || '')}</span></div>`;
    }).join('') || `<div class="pal-empty">Nothing matches “${esc(s)}”.</div>`;
    const on = list.querySelector('.pal-i.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const run = i => { const it = shown[i]; if (!it) return; pal.open = false; setTimeout(() => it.run(), 30); };
  q.oninput = () => { cur = 0; draw(); };
  q.onkeydown = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); cur = Math.min(shown.length - 1, cur + 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cur = Math.max(0, cur - 1); draw(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(cur); }
  };
  list.onclick = e => { const el = e.target.closest('.pal-i'); if (el) run(+el.dataset.i); };
  list.onmousemove = e => { const el = e.target.closest('.pal-i'); if (el && +el.dataset.i !== cur) { cur = +el.dataset.i; list.querySelectorAll('.pal-i').forEach(x => x.classList.toggle('on', +x.dataset.i === cur)); } };
  q.value = initial; draw();
  pal.open = true;
  setTimeout(() => { q.focus(); q.select(); }, 60);
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- code editor for the game's text data files ---------- */
// light syntax colouring for the game's key = value / block text formats
const gameTxt = StreamLanguage.define({
  token(stream) {
    if (stream.match(/^\/\/.*/) || stream.match(/^#.*/) || stream.match(/^;.*/)) return 'comment';
    if (stream.match(/^"(?:[^"\\]|\\.)*"?/)) return 'string';
    if (stream.match(/^-?\d+(\.\d+)?f?\b/)) return 'number';
    if (stream.match(/^c[A-Z]\w*/)) return 'typeName';
    if (stream.match(/^[A-Z][A-Z0-9_]{2,}\b/)) return 'atom';
    if (stream.match(/^[{}()[\]]/)) return 'bracket';
    if (stream.match(/^[=:,]/)) return 'operator';
    if (stream.match(/^[A-Za-z_]\w*(?=\s*[=:])/)) return 'propertyName';
    stream.next(); return null;
  },
});
const hl = HighlightStyle.define([
  { tag: t.comment, color: '#6f8196', fontStyle: 'italic' },
  { tag: t.string, color: '#f2a07b' },
  { tag: t.number, color: '#e2b45c' },
  { tag: t.typeName, color: '#7cc4ff', fontWeight: '600' },
  { tag: t.atom, color: '#9fd3c7' },
  { tag: t.propertyName, color: '#c9d6e6' },
  { tag: t.operator, color: '#8aa0b8' },
  { tag: t.bracket, color: '#8aa0b8' },
]);
const cmTheme = EditorView.theme({
  '&': { color: '#e6ebf1', backgroundColor: '#08121c', height: '100%', fontSize: '13px', borderRadius: '10px' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.55' },
  '.cm-content': { caretColor: '#ef7f5a' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#ef7f5a' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#2f6ea355 !important' },
  '.cm-gutters': { backgroundColor: '#0a1622', color: '#55697e', border: 'none', borderRight: '1px solid #1b2f43' },
  '.cm-activeLine': { backgroundColor: '#ffffff08' }, '.cm-activeLineGutter': { backgroundColor: '#ffffff0d', color: '#a9b7ca' },
  '.cm-panels': { backgroundColor: '#0c1926', color: '#e6ebf1', borderColor: '#1b2f43' },
  '.cm-searchMatch': { backgroundColor: '#e2b45c44', outline: '1px solid #e2b45c88' }, '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: '#ef7f5a66' },
  '.cm-textfield': { background: '#08121c', border: '1px solid #23384c', color: 'inherit', borderRadius: '6px' },
  '.cm-button': { background: '#14283c', border: '1px solid #23384c', color: 'inherit', borderRadius: '6px', backgroundImage: 'none' },
}, { dark: true });
function codeEditor(host, text, onChange) {
  const view = new EditorView({
    parent: host,
    state: EditorState.create({
      doc: text,
      extensions: [EditorState.lineSeparator.of('\n'), basicSetup, search({ top: true }), gameTxt, syntaxHighlighting(hl), cmTheme,
        EditorView.updateListener.of(u => { if (u.docChanged) onChange(u.state.doc.toString()); })],
    }),
  });
  return {
    view,
    get value() { return view.state.doc.toString(); },
    set value(v) { view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: v } }); },
    find() { openSearchPanel(view); },
    focus() { view.focus(); },
  };
}

/* ---------- keyboard ---------- */
function keys(map) { return tinykeys(window, map); }

/* ---------- virtual lists (TanStack Virtual): only the rows on screen exist in the page ----------
   vlist(scroller, {key, count, estimate(i), render(i) -> html of ONE element, bind(el, i), dynamic, overscan}) */
const VL = {};
function vlist(scroller, opt) {
  if (opt.key && VL[opt.key]) VL[opt.key].destroy();
  scroller.textContent = '';
  const inner = document.createElement('div');
  inner.className = 'vl-inner';
  inner.style.cssText = 'position:relative;width:100%;';
  scroller.appendChild(inner);
  let O = { overscan: 8, estimate: () => 40, ...opt };
  const rows = new Map();
  const make = i => {
    const t = document.createElement('template'); t.innerHTML = O.render(i).trim();
    const el = t.content.firstElementChild; el.setAttribute('data-vi', i);
    el.style.position = 'absolute'; el.style.left = '0'; el.style.right = '0'; el.style.top = '0';
    return el;
  };
  const draw = () => {
    const items = v.getVirtualItems();
    inner.style.height = v.getTotalSize() + 'px';
    const keep = new Set();
    for (const it of items) {
      keep.add(it.index);
      let el = rows.get(it.index);
      if (!el) { el = make(it.index); inner.appendChild(el); rows.set(it.index, el); if (O.bind) O.bind(el, it.index); if (O.dynamic) v.measureElement(el); }
      el.style.transform = `translateY(${it.start}px)`;
    }
    for (const [i, el] of rows) if (!keep.has(i)) { el.remove(); rows.delete(i); }
  };
  const v = new Virtualizer({
    count: O.count, getScrollElement: () => scroller, estimateSize: i => O.estimate(i), overscan: O.overscan,
    observeElementRect, observeElementOffset, scrollToFn: elementScroll, measureElement, indexAttribute: 'data-vi',
    onChange: () => draw(),
  });
  const unmount = v._didMount(); v._willUpdate(); draw();
  const api = {
    v,
    get count() { return O.count; },
    // new data: count/render/bind can all change; visible rows are rebuilt
    update(o = {}) { O = { ...O, ...o }; v.setOptions({ ...v.options, count: O.count, estimateSize: i => O.estimate(i) }); v.measure(); for (const el of rows.values()) el.remove(); rows.clear(); v._willUpdate(); draw(); },
    // same data, rows re-rendered (after an edit)
    refresh(i) { const idx = i == null ? [...rows.keys()] : [i]; for (const k of idx) { const el = rows.get(k); if (!el) continue; const n = make(k); n.style.transform = el.style.transform; el.replaceWith(n); rows.set(k, n); if (O.bind) O.bind(n, k); if (O.dynamic) v.measureElement(n); } },
    scrollToIndex(i, o) { v.scrollToIndex(i, o || { align: 'center' }); },
    destroy() { try { unmount(); } catch (_) {} if (opt.key && VL[opt.key] === api) delete VL[opt.key]; },
  };
  if (opt.key) VL[opt.key] = api;
  return api;
}

/* ---------- drag and drop (SortableJS) ---------- */
function sortable(el, o) { return Sortable.create(el, { animation: 150, forceFallback: true, fallbackOnBody: true, fallbackTolerance: 3, ghostClass: 'dnd-ghost', chosenClass: 'dnd-chosen', dragClass: 'dnd-drag', ...o }); }

window.UI = { svg, icon: svg, toast, paletteOpen, codeEditor, keys, vlist, sortable, face: Face, version: '2.2' };
