// Everything is kept in IndexedDB on the tablet.
let dbp;
const STORES = ['files', 'content', 'src', 'kv'];
const open = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('opisina', 1); r.onupgradeneeded = () => STORES.forEach(s => r.result.createObjectStore(s, { keyPath: 'id' })); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
async function run(s, mode, fn) { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(s, mode), q = fn(t.objectStore(s)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error || new Error('Storage error')); }); }
export const db = { get: (s, id) => run(s, 'readonly', o => o.get(id)), all: s => run(s, 'readonly', o => o.getAll()), put: (s, v) => run(s, 'readwrite', o => o.put(v)), del: (s, id) => run(s, 'readwrite', o => o.delete(id)) };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
