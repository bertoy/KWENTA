import * as L from 'lucide';
const I = {
  right2: L.ChevronRight,
  refresh: L.RefreshCw,
  left_: L.ChevronLeft,
  back: L.ChevronLeft, menu: L.Menu, search: L.Search, plus: L.Plus, more: L.EllipsisVertical, note: L.NotebookText, todo: L.SquareCheckBig, star: L.Star, trash: L.Trash2, folder: L.Folder, folderPlus: L.FolderPlus,
  pen: L.PenLine, fountain: L.PenTool, brush: L.Brush, pencil: L.Pencil, hl: L.Highlighter, eraser: L.Eraser, lasso: L.Lasso, shapes: L.Shapes, text: L.Type, laser: L.Sparkles, hand: L.Hand, finger: L.Pointer,
  undo: L.Undo2, redo: L.Redo2, mic: L.Mic, pages: L.PanelRight, share: L.Share2, image: L.Image, camera: L.Camera, pdf: L.FileText, full: L.Maximize2, split: L.Minimize2,
  line: L.Minus, arrow: L.MoveUpRight, rect: L.Square, ellipse: L.Circle, tri: L.Triangle, axes: L.ChartSpline, copy: L.Copy, cut: L.Scissors, paste: L.ClipboardPaste, dup: L.CopyPlus, palette: L.Palette, x: L.X, check: L.Check,
  up: L.ArrowUp, down: L.ArrowDown, play: L.Play, pause: L.Pause, stop: L.Square, bold: L.Bold, italic: L.Italic, underline: L.Underline, strike: L.Strikethrough, h: L.Heading, ul: L.List, ol: L.ListOrdered, ck: L.ListChecks, left: L.AlignLeft, center: L.AlignCenter,
  gear: L.Settings, pin: L.Pin, restore: L.RotateCcw, bell: L.Bell, sort: L.ArrowUpDown, save: L.Download, edit: L.FilePenLine, paper: L.LayoutTemplate, clear: L.Ban, eye: L.BookOpen, fit: L.MoveHorizontal, lib: L.LibraryBig, mark: L.Bookmark, goto: L.Hash, toc: L.TableOfContents, view: L.Settings2, prev: L.ChevronLeft, next: L.ChevronRight, fx: L.SquareFunction, tcolor: L.Baseline, fillc: L.PaintBucket, borders: L.Grid2x2, right: L.AlignRight, justify: L.AlignJustify, wrap: L.WrapText, merge: L.TableCellsMerge, decMore: L.DecimalsArrowRight, decLess: L.DecimalsArrowLeft, sum: L.Sigma, filld: L.ArrowDownToLine, rows: L.TableProperties, chart: L.ChartColumn, minus: L.Minus, sup: L.Superscript, sub: L.Subscript, spacing: L.BetweenHorizontalStart, indent: L.ListIndentIncrease, outdent: L.ListIndentDecrease, table: L.Table, link: L.Link, pagebreak: L.SeparatorHorizontal, clearf: L.RemoveFormatting, slide: L.SquarePlus, textbox: L.TypeOutline, round: L.SquareRoundCorner, diamond: L.Diamond, theme: L.SwatchBook, valign: L.AlignVerticalJustifyCenter, layers: L.Layers, doc: L.FileText, sheet: L.Sheet, deck: L.Presentation, open: L.FolderOpen, clock: L.Clock, page: L.FileCog, replace: L.Replace, brush2: L.Paintbrush, brush: L.Paintbrush, fontup: L.AArrowUp, fontdn: L.AArrowDown, ckall: L.TextSelect, headr: L.PanelTop, datei: L.CalendarDays, pi: L.Pi, omega: L.Omega, water: L.Droplets, marg: L.Frame, orient: L.RotateCw, colsn: L.Columns2, preview: L.FileSearch, toc: L.TableOfContents, lib: L.LibraryBig, people: L.Users, tag: L.Tag, eye: L.Eye, eyeoff: L.EyeOff, mail: L.Mails, spell: L.SpellCheck, info: L.Info, note: L.MessageSquareText, list: L.MessagesSquare, lock: L.Lock, zin: L.ZoomIn, zout: L.ZoomOut, z100: L.Scan, zsel: L.ScanSearch, rowup: L.BetweenHorizontalStart, rowdn: L.BetweenHorizontalEnd, colr: L.BetweenVerticalEnd, vmid: L.AlignVerticalJustifyCenter, vtop: L.AlignVerticalJustifyStart, vbot: L.AlignVerticalJustifyEnd, goto: L.Hash,
  ruler: L.Ruler, wordart: L.CaseSensitive, caseT: L.CaseUpper, cover: L.BookImage, pilcrow: L.Pilcrow, web: L.Monitor, borderb: L.PanelBottom, tabsi: L.ArrowRightToLine, fitp: L.RectangleVertical, wrap: L.WrapText, dn: L.ChevronDown, fontadd: L.FileType,
  peso: L.PhilippinePeso, percent: L.Percent, cond: L.TableRowsSplit, pivot: L.TableProperties, hbar: L.ChartBar, linec: L.ChartLine, areac: L.ChartArea, piec: L.ChartPie, donut: L.Donut, scatterc: L.ChartScatter, curvec: L.ChartSpline, crop: L.Crop, coins: L.Coins, logic: L.CircleQuestionMark, traceIn: L.ArrowDownRight, traceOut: L.ArrowUpRight, alert: L.TriangleAlert, calc: L.Calculator, sortaz: L.ArrowDownAZ, sortza: L.ArrowDownZA, filter: L.Funnel, split: L.SquareSplitHorizontal, dedupe: L.CopyMinus, target: L.Target, freeze: L.Snowflake, code: L.CodeXml,
  trNone: L.Square, trFade: L.Blend, trPush: L.ArrowLeftToLine, trWipe: L.PanelLeftClose, trSplit: L.UnfoldHorizontal, trCover: L.SquareStack, trZoom: L.Expand, fly: L.ArrowUpFromLine, sparkle: L.Sparkles, reset: L.RotateCcw, ratio: L.RectangleHorizontal, bgfmt: L.PaintRoller, timer: L.Timer, film: L.Film, repeat: L.Repeat, grid4: L.LayoutGrid, notesp: L.StickyNote, magnet: L.Magnet, group: L.Layers, speaker: L.Volume2, printer: L.Printer, home: L.House, savec: L.CopyPlus, foot: L.PanelBottom,
};
const NS = 'http://www.w3.org/2000/svg';
export function icon(name, size = 22) {
  const s = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v);
  if (!I[name]) throw new Error('icon ' + name);
  for (const [t, a] of I[name]) { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); s.append(n); }
  return s;
}
export function el(tag, props = {}, ...kids) {
  const [t, ...cls] = tag.split('.'), n = document.createElement(t || 'div');
  if (cls.length) n.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'style') n.style.cssText = v;
    else if (k in n && k !== 'list') n[k] = v; else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat().filter(k => k != null && k !== false)); return n;
}
export const btn = (ic, label, onclick, cls = '') => el('button.ib' + cls, { type: 'button', title: label, 'aria-label': label, onclick }, icon(ic));

const overlays = [];
export const closeTop = () => { const o = overlays[overlays.length - 1]; if (o) o(); return !!o; };
export function toast(msg, ms = 2600) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = el('div.toast', { role: 'status' }, msg); document.body.append(t);
  const kill = () => t.remove(); if (ms) setTimeout(kill, ms); return { set: m => { t.textContent = m; }, kill };
}
export function pop(anchor, ...content) {
  const box = el('div.pop', { role: 'dialog' }, ...content), veil = el('div.veil', { onpointerdown: e => { if (e.target === veil) close(); } }, box);
  function close() { veil.remove(); const i = overlays.indexOf(close); if (i >= 0) overlays.splice(i, 1); }
  overlays.push(close); document.body.append(veil);
  const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : anchor, w = box.offsetWidth, h = box.offsetHeight, W = innerWidth, H = innerHeight;
  box.style.left = Math.max(10, Math.min(W - w - 10, r.left + (r.width || 0) / 2 - w / 2)) + 'px';
  let top = r.bottom + 8; if (top + h > H - 10) top = Math.max(10, r.top - h - 8);
  box.style.top = Math.max(10, Math.min(top, H - h - 10)) + 'px';
  return close;
}
export function menu(anchor, items) {
  let close; const list = items.filter(Boolean).map(i => el('button.mi' + (i.danger ? '.danger' : '') + (i.on ? '.on' : ''), { type: 'button', onclick: () => { close(); i.run(); } }, i.icon && icon(i.icon, 20), el('span', {}, i.label), i.on && icon('check', 18)));
  close = pop(anchor, el('div.menu', {}, list)); return close;
}
// Returns the value of the pressed button; null when dismissed.
export function dialog({ title, body, actions }) {
  return new Promise(res => {
    const done = v => { veil.remove(); const i = overlays.indexOf(cancel); if (i >= 0) overlays.splice(i, 1); res(v); }, cancel = () => done(null);
    const veil = el('div.veil.dim', { onpointerdown: e => { if (e.target === veil) cancel(); } },
      el('div.dialog', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, el('h2', {}, title), body,
        actions && el('div.acts', {}, actions.map(a => el('button.tb' + (a.main ? '.main' : '') + (a.danger ? '.danger' : ''), { type: 'button', onclick: () => done(a.value) }, a.label)))));
    overlays.push(cancel); document.body.append(veil); veil.done = done;
    const f = veil.querySelector('input,textarea'); if (f && f.type === 'text') { f.focus(); f.select(); }
  });
}
export async function ask(title, value = '', ok = 'Save') {
  const inp = el('input.field', { type: 'text', value, 'aria-label': title, onkeydown: e => { if (e.key === 'Enter') inp.closest('.veil').done(true); } });
  return (await dialog({ title, body: inp, actions: [{ label: 'Cancel', value: null }, { label: ok, value: true, main: true }] })) ? inp.value.trim() : null;
}
export const confirmBox = (title, text, label, danger = true) => dialog({ title, body: el('p', {}, text), actions: [{ label: 'Cancel', value: null }, { label, value: true, main: !danger, danger }] });
export function pick(accept, { multiple = false, camera = false } = {}) {
  return new Promise(res => {
    const i = el('input', { type: 'file', accept, multiple, style: 'display:none', onchange: () => { res([...i.files]); i.remove(); }, oncancel: () => { res([]); i.remove(); } });
    if (camera) i.setAttribute('capture', 'environment');
    document.body.append(i); i.click();
  });
}
// Remember and put back a selection by counting characters, for commands that lose it
export function keepSel(root) {
  const s = getSelection(); if (!s.rangeCount || !root.contains(s.anchorNode)) return () => {};
  const r = s.getRangeAt(0), n = (c, o) => { const q = document.createRange(); q.selectNodeContents(root); q.setEnd(c, o); return q.toString().length; }, a = n(r.startContainer, r.startOffset), b = n(r.endContainer, r.endOffset); if (r.startContainer.nodeType !== 3) return () => {};
  return () => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), q = document.createRange(); let t = 0, on = false; while (w.nextNode()) { const l = w.currentNode.length; if (!on && t + l >= a) { q.setStart(w.currentNode, a - t); on = true; } if (on && t + l >= b) { q.setEnd(w.currentNode, b - t); s.removeAllRanges(); s.addRange(q); return; } t += l; } };
}
