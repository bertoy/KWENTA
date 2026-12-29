// The tab strip and its command bar.
import { el, icon, btn } from './ui.js';
export const big = (ic, label, fn, o = {}) => { const b = el('button.rb' + (o.on ? '.on' : ''), { type: 'button', title: o.tip || label, 'aria-label': o.tip || label, disabled: !!o.off, onclick: fn }, icon(ic, 24), el('span', {}, label, o.drop && el('i', {}, '▾'))); return b; };
export const sm = (ic, label, fn, on) => btn(ic, label, fn, '.s' + (on ? '.on' : ''));
export const row = (ic, label, fn, on) => el('button.rr' + (on ? '.on' : ''), { type: 'button', title: label, 'aria-label': label, onclick: fn }, icon(ic, 18), el('span', {}, label));
export const drop = (label, val, fn, w) => el('button.tsel', { type: 'button', 'aria-label': label, title: label, style: w ? `min-width:${w}px` : '', onclick: fn }, el('span', {}, val), el('i', {}, '▾'));
export const check = (label, on, fn) => el('label.rc', {}, el('input', { type: 'checkbox', checked: !!on, onchange: e => fn(e.target.checked) }), label);
export const stack = (...rows) => el('div.cl', {}, rows.map(r => el('div.cr', {}, r)));
export const num = (label, v, step, fn, max = 1000) => el('label.rn', {}, el('span', {}, label), el('input', { type: 'number', value: v, step, min: 0, max, 'aria-label': label, onchange: e => fn(+e.target.value || 0) }));
export class Ribbon {
  constructor(tabs, onFile) { this.tabs = tabs; this.cur = 'Home'; this.strip = el('div.rtabs', { role: 'tablist' }); this.panel = el('div.rpanel', { role: 'toolbar', 'aria-label': 'Commands' }); this.onFile = onFile; this.panel.addEventListener('mousedown', e => { if (!/INPUT|SELECT/.test(e.target.tagName)) e.preventDefault(); }); this.draw(); }
  list() { return this.tabs().filter(Boolean); }
  draw() { // called whenever the selection changes
    const L = this.list(); if (!L.some(t => t.id === this.cur)) this.cur = this.prev && L.some(t => t.id === this.prev) ? this.prev : 'Home'; const sig = L.map(t => t.id).join() + this.cur;
    if (sig !== this.sig) { this.sig = sig; const x = this.strip.scrollLeft; this.strip.replaceChildren(el('button.rt', { type: 'button', onclick: () => this.onFile() }, 'File'), ...L.map(t => el('button.rt' + (t.id === this.cur ? '.on' : '') + (t.ctx ? '.ctx' : ''), { type: 'button', role: 'tab', 'aria-selected': String(t.id === this.cur), onclick: () => { if (t.id === this.cur) { this.panel.hidden = !this.panel.hidden; return; } this.panel.hidden = false; if (!L.find(q => q.id === this.cur).ctx) this.prev = this.cur; this.cur = t.id; this.panel.scrollLeft = 0; this.draw(); } }, t.id))); this.strip.scrollLeft = x; }
    if (this.panel.contains(document.activeElement) && document.activeElement.type === 'number') return; const x = this.panel.scrollLeft; this.panel.replaceChildren(...L.find(t => t.id === this.cur).groups().filter(Boolean).map(([label, ...items]) => el('div.rg', {}, el('div.ri', {}, items.flat().filter(Boolean)), el('div.rl', {}, label)))); this.panel.scrollLeft = x;
  }
  show(id) { if (this.list().some(t => t.id === id)) { if (this.cur !== id) this.prev = this.cur; this.cur = id; this.panel.hidden = false; this.draw(); } }
}
