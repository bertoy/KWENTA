// Turns page content into sharp pictures and PDF pages.
import { PDFDocument } from 'pdf-lib';
import { fontCss } from './fonts.js';
export async function toCanvas(node, w, h, scale, css = '', clear) {
  const box = document.createElement('div'); box.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml'); box.style.cssText = `position:relative;width:${w}px;height:${h}px;overflow:hidden;${clear ? '' : 'background:#fff'}`;
  const st = document.createElement('style'); box.append(node); st.textContent = css + fontCss(box.innerHTML); box.prepend(st);
  const x = new XMLSerializer().serializeToString(box).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * scale)}" height="${Math.round(h * scale)}" viewBox="0 0 ${w} ${h}"><foreignObject width="${w}" height="${h}">${x}</foreignObject></svg>`;
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode();
  const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
}
export async function pdfOf(n, get, title) { // get(i) => {canvas, w, h} with w and h in px at 96 dpi
  const out = await PDFDocument.create(); out.setTitle(title);
  for (let i = 0; i < n; i++) { const { canvas, w, h } = await get(i), b = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.92)), im = await out.embedJpg(await b.arrayBuffer()); out.addPage([w * 0.75, h * 0.75]).drawImage(im, { x: 0, y: 0, width: w * 0.75, height: h * 0.75 }); }
  return new Blob([await out.save()], { type: 'application/pdf' });
}
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
export const b64e = s => btoa(unescape(encodeURIComponent(s))), b64d = s => decodeURIComponent(escape(atob(s)));
export async function shrink(file, max = 1600) { // picture file => data URL
  const b = await createImageBitmap(file), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  return { src: c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.88), w: c.width, h: c.height };
}
