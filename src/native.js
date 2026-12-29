// Everything that touches Android. In a plain browser it falls back to downloads.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';
import { dialog, el, toast } from './ui.js';
import { NAME } from './kind.js';

export const isNative = Capacitor.isNativePlatform();
const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
async function write(blob, path, directory) {
  const step = 3 * 512 * 1024; let uri; // written in pieces so a big PDF does not exhaust memory
  for (let i = 0; i === 0 || i < blob.size; i += step) {
    const data = await b64(blob.slice(i, i + step));
    if (i === 0) uri = (await Filesystem.writeFile({ path, data, directory, recursive: true })).uri;
    else await Filesystem.appendFile({ path, data, directory });
  }
  return uri;
}
export const cacheFile = (blob, name) => write(blob, name, Directory.Cache);
export async function deliver(blob, name) {
  name = name.replace(/[\\/:*?"<>|\n]+/g, ' ').trim() || 'file';
  if (!isNative) {
    const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Saved ' + name); return;
  }
  const how = await dialog({ title: 'Export file', body: el('p', {}, name), actions: [{ label: 'Save to Documents', value: 'save' }, { label: 'Share', value: 'share', main: true }] });
  if (!how) return;
  try {
    if (how === 'save') {
      const dot = name.lastIndexOf('.'), d = new Date(), stamp = d.toTimeString().slice(0, 8).replace(/:/g, '');
      const n = `${name.slice(0, dot)} ${stamp}${name.slice(dot)}`;
      await write(blob, NAME + '/' + n, Directory.Documents); toast(`Saved in Documents, ${NAME} folder: ${n}`, 4500);
    } else {
      const uri = await write(blob, name, Directory.Cache); await Share.share({ title: name, files: [uri] });
    }
  } catch (e) { if (!/cancel/i.test(e.message || '')) toast('Could not export: ' + e.message, 5000); }
}
export function statusBar(dark) {
  if (!isNative) return;
  StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
  StatusBar.setBackgroundColor({ color: dark ? '#16181b' : '#f2f4f7' }).catch(() => {});
}
export function onBack(fn) { if (isNative) App.addListener('backButton', () => { if (!fn()) App.minimizeApp(); }); }
// "Open with" from the file manager, Gmail and so on
export function onOpenFile(fn) {
  if (!isNative) return; let last = '', at = 0;
  const go = async url => { if (!/^(content|file):/.test(url || '') || (url === last && Date.now() - at < 4000)) return; last = url; at = Date.now(); try { const r = await fetch(Capacitor.convertFileSrc(url)); if (!r.ok) throw new Error('file not readable'); const seg = decodeURIComponent(url.split('?')[0]).split('/').pop(); fn(await r.arrayBuffer(), /\.(docx|xlsx|xlsm|pptx|csv)$/i.test(seg) ? seg : ''); } catch (e) { toast(`That file could not be opened. Use Open inside ${NAME} instead.`, 5000); } };
  App.addListener('appUrlOpen', e => go(e.url)); App.getLaunchUrl().then(u => u && go(u.url)).catch(() => {});
}
export function onPause(fn) {
  document.addEventListener('visibilitychange', () => { if (document.hidden) fn(); }); addEventListener('pagehide', fn);
  if (isNative) App.addListener('pause', fn);
}
