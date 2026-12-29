// Turns every picture format found in Office files into something the screen can show.
import { emf } from './emf.js';
import * as WMFJS from 'rtf.js/dist/WMFJS.bundle.min.js';
import UTIF from 'utif2';
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', jpe: 'image/jpeg', jfif: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', dib: 'image/bmp', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', avif: 'image/avif' };
WMFJS.loggingEnabled(false);
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const url = (u, m) => `data:${m};base64,${b64(u)}`;
const sniff = (u, e) => u[0] === 0x89 && u[1] === 0x50 ? 'png' : u[0] === 0xff && u[1] === 0xd8 ? 'jpg' : u[0] === 0x47 && u[1] === 0x49 ? 'gif' : u[0] === 0x42 && u[1] === 0x4d ? 'bmp' : u[0] === 0x52 && u[8] === 0x57 ? 'webp' : (u[0] === 0x49 && u[1] === 0x49 && u[2] === 42) || (u[0] === 0x4d && u[1] === 0x4d && u[3] === 42) ? 'tif' : u[40] === 0x20 && u[41] === 0x45 && u[42] === 0x4d && u[43] === 0x46 ? 'emf' : (u[0] === 0xd7 && u[1] === 0xcd) || ((u[0] === 1 || u[0] === 2) && u[1] === 0 && u[2] === 9) ? 'wmf' : e;
// EMF and WMF often carry one ordinary bitmap; otherwise draw their lines and text
function meta(u, e) {
  const d = new DataView(u.buffer, u.byteOffset, u.byteLength); let W = 400, H = 300;
  if (u[0] === 0xd7) { const l = d.getInt16(6, true), t = d.getInt16(8, true), rr = d.getInt16(10, true), b = d.getInt16(12, true), q = d.getUint16(14, true) || 1440; W = Math.max(1, Math.abs(rr - l) / q * 96); H = Math.max(1, Math.abs(b - t) / q * 96); }
  const r = new WMFJS.Renderer(u.slice().buffer); const s = r.render({ width: W + 'px', height: H + 'px', xExt: W, yExt: H, mapMode: 8 }); s.setAttribute('width', W); s.setAttribute('height', H); if (!s.getAttribute('viewBox')) s.setAttribute('viewBox', `0 0 ${W} ${H}`); return s;
}
export async function mediaUrl(bytes, name) {
  const u = new Uint8Array(bytes); let e = sniff(u, (name.split('.').pop() || '').toLowerCase());
  try {
    if (e === 'emz' || e === 'wmz' || (u[0] === 0x1f && u[1] === 0x8b)) return mediaUrl(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), 'x.' + e.slice(0, 2) + 'f');
    if (e === 'tif' || e === 'tiff') { const f = UTIF.decode(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength)); UTIF.decodeImage(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength), f[0]); const c = document.createElement('canvas'); c.width = f[0].width; c.height = f[0].height; const g = c.getContext('2d'), p = g.createImageData(c.width, c.height); p.data.set(UTIF.toRGBA8(f[0])); g.putImageData(p, 0, 0); return c.toDataURL('image/png'); }
    if (e === 'emf') return await emf(u);
    if (e === 'wmf') { const s = meta(u, e); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(new XMLSerializer().serializeToString(s)))); }
  } catch (x) { console.warn('picture', name, x); return null; }
  return MIME[e] ? url(u, MIME[e]) : null;
}
// Any picture as a PNG or JPEG that Office can read back
export async function plain(src) { if (/^data:image\/(png|jpeg|gif)/.test(src)) return src; const i = new Image(); i.src = src; await i.decode(); const w = i.naturalWidth || 600, h = i.naturalHeight || 400, k = /svg/.test(src.slice(0, 30)) ? Math.max(1, Math.min(4, 1200 / w)) : 1, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/png'); }
export async function crop(src, [l, t, r, b]) { const i = new Image(); i.src = src; await i.decode(); const w = i.naturalWidth || 600, h = i.naturalHeight || 400, c = document.createElement('canvas'); c.width = Math.max(1, w * (1 - l - r)); c.height = Math.max(1, h * (1 - t - b)); c.getContext('2d').drawImage(i, -w * l, -h * t, w, h); return c.toDataURL('image/png'); }
