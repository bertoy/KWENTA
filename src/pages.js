// Splits running text into pages the way Word shows them. The text flows past full-width "gap" floats, so lines never
// sit in the margins; tables, headings and page breaks are then nudged by hand.
import { el } from './ui.js';
export const GAP = 22;
const HV = { h: 'h', f: 'f' };
export const variant = (m, i) => m.first && i === 0 ? '1' : m.odd && i % 2 ? '2' : '';
export const hfText = (m, k, i) => (m.hf || {})[HV[k] + variant(m, i)] || '';
export const fillFields = (root, i, n) => root.querySelectorAll('.fld').forEach(f => { const t = f.dataset.f || '', v = /NUMPAGES|SECTIONPAGES/i.test(t) ? n : i + 1; f.textContent = /\\\*\s*roman/.test(t) ? roman(v) : /\\\*\s*ROMAN/.test(t) ? roman(v).toUpperCase() : /\\\*\s*ALPHABETIC/i.test(t) ? String.fromCharCode((/ALPHABETIC/.test(t) ? 64 : 96) + (v - 1) % 26 + 1) : /ArabicDash/i.test(t) ? `- ${v} -` : v; });
const roman = n => [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
// ---- tab stops
const memo = new WeakMap();
export function tabs(root, colLeft, k = 1) {
  for (const t of new Set([...root.querySelectorAll('.tab')].map(t => t.closest('p,h1,h2,h3,li,td') || root))) {
    const L = [...t.querySelectorAll('.tab')].filter(q => (q.closest('p,h1,h2,h3,li,td') || root) === t), key = t.textContent + '|' + (t.dataset.tabs || '') + t.getAttribute('style') + root.offsetWidth + [...t.querySelectorAll('img')].map(i => i.style.width); if (memo.get(t) === key && L.every(q => q.style.width)) continue; memo.set(t, key);
    const cs = getComputedStyle(t), st = (t.dataset.tabs || '').split(' ').map(s => /^([\d.]+)([LCRD])(.?)$/.exec(s)).filter(Boolean).map(s => ({ x: +s[1], t: s[2], l: s[3] })).sort((a, b) => a.x - b.x), ml = parseFloat(cs.marginLeft) || 0, ti = parseFloat(cs.textIndent) || 0; if (ti < 0 && !st.some(s => Math.abs(s.x - ml) < 1)) { st.push({ x: ml, t: 'L', l: '' }); st.sort((a, b) => a.x - b.x); }
    L.forEach((q, i) => { q.style.width = '0px'; q.removeAttribute('data-l'); const base = t.getBoundingClientRect().left - ml * k, x = (q.getBoundingClientRect().left - base) / k; const cw = t.parentNode ? (t.getBoundingClientRect().width / k + ml + (parseFloat(cs.marginRight) || 0)) : 1e4; st.forEach(s => { if (s.t !== 'L' && s.x > cw) s.x = cw; }); let s = st.find(s => s.x > x + 1); if (!s) s = { x: (Math.floor((x + 1) / 48) + 1) * 48, t: 'L', l: '' }; let w = s.x - x; if (s.t !== 'L') { const r = document.createRange(); r.setStartAfter(q); if (L[i + 1]) r.setEndBefore(L[i + 1]); else r.setEndAfter(t.lastChild); const rs = [...r.getClientRects()].filter(c => c.width), a = rs.length ? (Math.max(...rs.map(c => c.right)) - Math.min(...rs.map(c => c.left))) / k : 0; w -= s.t === 'C' ? a / 2 : a; } q.style.width = Math.max(3, Math.round(w * 10) / 10) + 'px'; if (s.l) q.dataset.l = s.l; });
  }
}
// ---- floating pictures. o = page geometry in the coordinates of the positioned box
export function floats(root, o) {
  const R0 = root.getBoundingClientRect(), K = R0.width / root.offsetWidth || 1, off = a => { const p = a.closest('p,h1,h2,h3,li') || a.parentNode, r = document.createRange(); r.selectNodeContents(p); const q = [...r.getClientRects()].find(c => c.height > 1), b = p.getBoundingClientRect(); return ((q && q.top - b.top > 40 * K ? q.top : b.top) - R0.top) / K; };
  for (const a of root.querySelectorAll('.an')) { const d = a.dataset, w = parseFloat(a.style.width) || 0, h = parseFloat(a.style.height) || 0; let hx = d.x || '0', vy = d.y || '0'; if (hx === 'inside') hx = 'left'; if (hx === 'outside') hx = 'right';
    const [x0, x1] = /page/i.test(d.h) ? [-o.ml, o.w - o.ml] : /leftMargin/.test(d.h) ? [-o.ml, 0] : /rightMargin/.test(d.h) ? [o.W, o.W + o.mr] : [0, o.W]; a.style.position = 'absolute'; a.style.left = Math.round(hx === 'left' ? x0 : hx === 'right' ? x1 - w : hx === 'center' ? (x0 + x1 - w) / 2 : x0 + +hx) + 'px'; a.style.maxWidth = a.style.maxHeight = 'none'; a.style.zIndex = d.w === 'behind' ? -1 : 2;
    if (/paragraph|line|column/i.test(d.v || 'paragraph')) { a.style.marginTop = ''; a.style.top = '0px'; a.style.top = Math.round(off(a) + (/^[a-z]/.test(vy) ? 0 : +vy)) + 'px'; } else { const Y = o.pageTop(a), [y0, y1] = /^page/i.test(d.v) ? [0, o.h] : /topMargin/.test(d.v) ? [0, o.mt] : /bottomMargin/.test(d.v) ? [o.h - o.mb, o.h] : [o.mt, o.h - o.mb]; a.style.marginTop = ''; a.style.top = Math.round(Y + (vy === 'top' ? y0 : vy === 'bottom' ? y1 - h : vy === 'center' ? (y0 + y1 - h) / 2 : y0 + +vy)) + 'px'; } }
}
// ---- the flow itself
const KEEP = ['marginTop', 'paddingTop', 'paddingBottom', 'height', 'position', 'width', 'paddingLeft', 'paddingRight'];
const nudge = (n, k, v) => { if (!n.dataset.fl) n.dataset.fl = JSON.stringify(Object.fromEntries(KEEP.map(q => [q, n.style[q]]))); n.style[k] = v; };
export function clean(root) { for (const n of root.querySelectorAll('[data-fl]')) { const o = JSON.parse(n.dataset.fl); for (const k in o) n.style[k] = o[k]; delete n.dataset.fl; if (!n.getAttribute('style')) n.removeAttribute('style'); } }
export const scrub = root => { clean(root); root.querySelectorAll('.tab').forEach(t => { t.removeAttribute('style'); t.removeAttribute('data-l'); }); root.querySelectorAll('.an').forEach(a => ['position', 'left', 'top', 'marginTop', 'maxWidth', 'maxHeight', 'zIndex'].forEach(k => { a.style[k] = ''; })); root.querySelectorAll('.pick').forEach(i => i.classList.remove('pick')); };
// strip: flow-root box holding the floats and then page. geo(i) = [start, end] of the text area of page i, in strip px
export function flow(strip, page, geo, o = {}) {
  const box = page.getBoundingClientRect(), k = box.width / page.offsetWidth || 1, T0 = strip.getBoundingClientRect().top, Y = y => (y - T0) / k; clean(page); page.querySelectorAll('.tab').length && tabs(page, 0, k);
  let have = strip.querySelectorAll('.pga').length; const ensure = n => { const G = []; for (let i = 0; i < n; i++) { const [s, e] = geo(i), s2 = geo(i + 1)[0]; G.push([e - s, s2 - e]); } const A = strip.querySelectorAll('.pga'), B = strip.querySelectorAll('.pgb'); G.forEach(([a, b], i) => { const p = A[i] || el('i.pga'), q = B[i] || el('i.pgb'); if (p.h !== a) { p.style.height = a + 'px'; p.h = a; } if (q.h !== b) { q.style.height = b + 'px'; q.h = b; } if (!A[i]) page.before(p, q); }); for (let i = n; i < A.length; i++) { A[i].remove(); B[i].remove(); } have = n; };
  strip.style.paddingTop = geo(0)[0] + 'px'; ensure(Math.max(have, 2)); page.style.setProperty('--ph', Math.floor(geo(1)[1] - geo(1)[0] - 4) + 'px');
  const at = y => { let i = 0; while (y >= geo(i + 1)[0] - 0.6) { if (++i > 4000) break; } while (i + 3 > have) ensure(have + Math.max(4, have >> 1)); return i; }, first = n => { const r = document.createRange(); r.selectNodeContents(n); const c = [...r.getClientRects()].find(q => q.height > 1) || n.getBoundingClientRect(); return { a: Y(c.top), b: Y(c.bottom) }; }, last = n => { const r = document.createRange(); r.selectNodeContents(n); const l = [...r.getClientRects()].filter(q => q.height > 1); return l.length ? Y(Math.max(...l.map(q => q.bottom))) : Y(n.getBoundingClientRect().bottom); };
  const masks = [], top = []; const walk = n => { for (const c of n.children) c.tagName === 'DIV' ? walk(c) : top.push(c); }; walk(page);
  for (let q = 0; q < top.length; q++) {
    const n = top[q], nx = top[q + 1]; if (n.classList.contains('pgx')) continue;
    if (n.matches('hr.pb')) { const y = Y(n.getBoundingClientRect().top), i = at(y); nudge(n, 'height', Math.max(0, geo(i + 1)[0] - y) + 'px'); continue; }
    if (n.dataset.pb && q) { const y = first(n).a, i = at(y); if (y > geo(i)[0] + 3) { nudge(n, 'marginTop', '0px'); const z = Y(n.getBoundingClientRect().top); nudge(n, 'paddingTop', geo(i + 1)[0] - z + 'px'); } }
    if (n.tagName === 'TABLE') { table(n, nx); continue; }
    if (/^H[1-3]$/.test(n.tagName) || n.dataset.kn) { if (nx && !nx.matches('hr')) { const f = first(n), b = last(n), i = at(f.a), nf = nx.tagName === 'TABLE' && nx.rows[0] ? { a: Y(nx.rows[0].getBoundingClientRect().top), b: Y(nx.rows[0].getBoundingClientRect().bottom) } : first(nx), j = nx.tagName === 'TABLE' ? (b + nf.b - nf.a > geo(i)[1] ? i + 1 : i) : at(nf.a); if (j > i && f.a > geo(i)[0] + 60 && at(b - 2) === i) { nudge(n, 'marginTop', '0px'); const z = Y(n.getBoundingClientRect().top); nudge(n, 'paddingTop', Math.max(0, geo(i + 1)[0] - z) + 'px'); } } }
    if (n.dataset.nb && nx) { const y = last(n), i = at(y - 2); nudge(n, 'paddingBottom', Math.max(0, geo(i + 1)[0] - y) + 'px'); }
  }
  function table(t, nx) {
    const h = t.getBoundingClientRect().height / k; let p = t.previousElementSibling, y = Y(t.getBoundingClientRect().top); const pb = p ? Math.max(last(p), Y(p.getBoundingClientRect().bottom)) : geo(0)[0], i0 = at(Math.max(pb, geo(0)[0])), e0 = geo(i0)[1]; if (y + h <= geo(at(y))[1] + 0.5 && y - pb < 60) return;
    nudge(t, 'width', t.offsetWidth + 'px'); nudge(t, 'position', 'absolute'); y = Y(t.getBoundingClientRect().top); if (y < geo(0)[0]) nudge(t, 'marginTop', geo(0)[0] - y + 'px');
    const rows = [...t.rows]; let i = at(Y(t.getBoundingClientRect().top)); if (Y(t.getBoundingClientRect().top) >= geo(i)[1] - 1) { nudge(t, 'marginTop', (parseFloat(getComputedStyle(t).marginTop) || 0) + geo(i + 1)[0] - Y(t.getBoundingClientRect().top) + 'px'); i++; }
    const cut = (y, r) => { const c = getComputedStyle(r.cells[0]); masks.push([y, at(y), parseFloat(c.borderTopWidth) ? `1px solid ${c.borderTopColor}` : '0', (t.getBoundingClientRect().left - box.left) / k, t.getBoundingClientRect().width / k]); };
    rows.forEach((r, q) => { let b = r.getBoundingClientRect(), a = Y(b.top), z = Y(b.bottom); i = at(a + 1); const [s, e] = geo(i); if (z <= e + 0.6) return; const H = e - s, can = q === 0 || ![...rows[q - 1].cells].concat(rows.slice(0, q - 1).flatMap(x => [...x.cells])).some(c => c.rowSpan > 1 && Y(c.getBoundingClientRect().bottom) > a + 2);
      if (z - a <= H * 0.4 && a > s + 1 && can) { const d = geo(i + 1)[0] - a; if (q) { cut(a, r); for (const c of rows[q - 1].cells) nudge(c, 'paddingBottom', (parseFloat(getComputedStyle(c).paddingBottom) || 0) + d + 'px'); } else nudge(t, 'marginTop', (parseFloat(getComputedStyle(t).marginTop) || 0) + d + 'px'); return; }
      for (const c of r.cells) for (const x of c.querySelectorAll('p,h1,h2,h3,li,img')) { if (x.tagName === 'IMG' && (x.closest('p') || x).textContent.trim() === '' && x.closest('p')) continue; if (x.querySelector('p,li,table')) continue; const g = x.getBoundingClientRect(), u = Y(g.top), v = Y(g.bottom), j = at(u + 1); if (v > geo(j)[1] + 0.6 && v - u < geo(j)[1] - geo(j)[0]) { if (u > geo(j)[0] + 1) nudge(x, 'paddingTop', (parseFloat(getComputedStyle(x).paddingTop) || 0) + geo(j + 1)[0] - u + 'px'); } }
    });
    const end = Y(t.getBoundingClientRect().bottom); at(end); if (nx) { nudge(nx, 'marginTop', end + 'px'); const g = Y(nx.getBoundingClientRect().top); nudge(nx, 'marginTop', end + end - g + (parseFloat(getComputedStyle(t).marginBottom) || 0) * (nx.matches('hr') ? 0 : 1) + 'px'); }
  }
  if (o.place) floats(page, { ...o.place, pageTop: a => o.place.top(at(first(a.closest('p,h1,h2,h3,li,td') || a.parentNode).a)) - geo(0)[0] });
  // text beside a square-wrapped picture
  for (const a of page.querySelectorAll('.an[data-w=square],.an[data-w=tb]')) { const r = a.getBoundingClientRect(), hW = box.width, lf = r.left - box.left, rt = box.right - r.right, tb = a.dataset.w === 'tb'; for (const n of top) { if (n.tagName === 'TABLE' || n.matches('hr')) continue; const b = n.getBoundingClientRect(); if (b.bottom <= r.top + 2 || b.top >= r.bottom - 2 || (n.dataset.fl && !n.contains(a))) continue; if (tb) { nudge(n, 'paddingTop', (r.bottom - b.top) / k + 'px'); break; } if (lf <= rt) nudge(n, 'paddingLeft', Math.max(0, (r.right - box.left) / k + 12 - (parseFloat(getComputedStyle(n).marginLeft) || 0)) + 'px'); else nudge(n, 'paddingRight', Math.max(0, (box.right - r.left) / k + 12) + 'px'); } }
  const lastN = top[top.length - 1], end = lastN ? Math.max(last(lastN), lastN.tagName === 'TABLE' ? Y(lastN.getBoundingClientRect().bottom) : 0) : 0, n = at(Math.max(geo(0)[0], end - 2)) + 1; ensure(n + 1);
  return { n, masks, top, Y, at, first, k };
}
