// Bundled fonts. Android has no Office fonts, so a free font of matching shape stands in under the Office name.
import { FILES, OFFICE, MORE } from './fonts-gen.js';
import { db } from './db.js';
const ALIAS = { ...OFFICE, ...MORE }, RANGE = { 'latin-ext': 'U+100-2FF,U+1E00-1EFF,U+20A0-20C0,U+2C60-2C7F,U+A720-A7FF', greek: 'U+370-3FF' }, own = {};
const face = (n, w, i, src, r) => `@font-face{font-family:'${n}';font-weight:${w};font-style:${i};src:url(${src})${r ? ';unicode-range:' + r : ''}}`;
const css = n => own[n] ? own[n].map(f => face(n, f.w, f.i, f.src)).join('') : (FILES[ALIAS[n]] || []).map(([s, w, i, u]) => face(n, w, i, u, RANGE[s])).join('');
export const groups = () => [...(Object.keys(own).length ? [['Your fonts', Object.keys(own).sort()]] : []), ['Office fonts', Object.keys(OFFICE)], ['More fonts', Object.keys(MORE)]];
// Only the faces a page really uses, for pictures and PDFs
export const fontCss = html => [...new Set([...Object.keys(own), ...Object.keys(ALIAS)])].filter(n => new RegExp(n.replace(/[^\w ]/g, '.') + '(?![\\w]| (Light|Narrow))', 'i').test(html)).map(css).join('');
let sheet;
const install = () => { if (!sheet) { sheet = document.createElement('style'); document.head.append(sheet); } sheet.textContent = [...new Set([...Object.keys(ALIAS), ...Object.keys(own)])].map(css).join(''); };
function names(buf) { // family and style from a .ttf or .otf
  const d = new DataView(buf), n = d.getUint16(4); let o = 0; for (let i = 0; i < n; i++) { const p = 12 + i * 16; if (d.getUint32(p) === 0x6e616d65) o = d.getUint32(p + 8); } if (!o) throw 0;
  const c = d.getUint16(o + 2), so = o + d.getUint16(o + 4), r = {}; for (let i = 0; i < c; i++) { const p = o + 6 + i * 12, pl = d.getUint16(p), id = d.getUint16(p + 6), l = d.getUint16(p + 8), s = so + d.getUint16(p + 10); if (id !== 1 && id !== 2) continue; let t = ''; if (pl === 1) for (let k = 0; k < l; k++) t += String.fromCharCode(d.getUint8(s + k)); else for (let k = 0; k < l; k += 2) t += String.fromCharCode(d.getUint16(s + k)); if (!r[id] || (pl === 3 && d.getUint16(p + 4) === 0x409)) r[id] = t; } return { family: r[1].replace(/['"\\<>{};]/g, ''), style: r[2] || '' };
}
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const put = f => { const w = /bold/i.test(f.style) ? 700 : 400, i = /ital|obli/i.test(f.style) ? 'italic' : 'normal', L = own[f.family] = (own[f.family] || []).filter(q => q.w !== w || q.i !== i); L.push({ w, i, src: 'data:font/ttf;base64,' + f.data }); };
export async function addFonts(list) { const got = new Set(); for (const f of list) try { const buf = await f.arrayBuffer(), n = names(buf), o = { id: 'font:' + n.family + ':' + n.style, ...n, data: b64(buf) }; await db.put('kv', o); put(o); got.add(n.family); } catch (_) {} install(); return [...got]; }
export async function removeFont(fam) { for (const k of await db.all('kv')) if (k.id.startsWith('font:') && k.family === fam) await db.del('kv', k.id); delete own[fam]; install(); }
export const mine = () => Object.keys(own);
export async function loadFonts() { install(); try { for (const k of await db.all('kv')) if (k.id.startsWith('font:')) put(k); if (Object.keys(own).length) install(); } catch (_) {} }
