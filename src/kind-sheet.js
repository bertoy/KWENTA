import { SheetEditor, newSheet } from './sheet.js';
import { sheetTabs } from './rib-sheet.js';
import { readXlsx, writeXlsx, readCsv } from './xlsx.js';
import { parseInput, NF } from './calc.js';
export const KIND = 'sheet', NAME = 'Kwenta', ONE = 'spreadsheet', MANY = 'Spreadsheets', EXT = 'xlsx', OFFICE = 'Excel', css = '', Editor = SheetEditor, tabs = sheetTabs, keepSrc = false, accept = '.xlsx,.xlsm,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv';
const build = (name, rows, o = {}) => { const s = newSheet(name), hd = { b: 1, bg: '#188048', c: '#ffffff', bd: [1, 1, 1, 1], al: 'c', wr: 1 }, bd = { bd: [1, 1, 1, 1] }; rows.forEach((r, i) => r.forEach((v, j) => { if (v === null) return; const p = typeof v === 'string' && v[0] === '=' ? { f: v.slice(1) } : v === '' ? {} : { v }; const st = i === 0 ? { b: 1, sz: 14 } : i === 2 ? hd : i > 2 ? { ...bd, ...((o.nf || {})[j] ? { nf: o.nf[j] } : {}) } : null; s.cells[i + ',' + j] = { ...p, ...(st ? { s: st } : {}) }; })); return Object.assign(s, { cw: o.cw || {}, fr: 3 }, o.more || {}); };
export const templates = {
  Blank: () => ({ sheets: [newSheet('Sheet1')], active: 0 }),
  'Class record': () => ({ sheets: [build('Class Record', [['Class record: [Course and section]'], ['Weights', 0.3, 0.3, 0.4, null, null], ['Student', 'Quizzes', 'Problem sets', 'Exam', 'Grade', 'Remark'], ...Array.from({ length: 40 }, (_, i) => { const r = i + 4; return ['', '', '', '', `=IF(COUNT(B${r}:D${r})=0,"",ROUND(SUMPRODUCT(B${r}:D${r},$B$2:$D$2),2))`, `=IF(E${r}="","",IF(E${r}>=75,"Passed","Failed"))`]; })], { cw: { 0: 210, 1: 80, 2: 90, 3: 80, 4: 80, 5: 90 }, nf: { 4: '0.00' }, more: { cf: [{ range: [3, 5, 42, 5], rule: 'eq', v1: 'Failed', bg: '#ffc7ce', c: '#9c0006' }], dv: [{ range: [3, 1, 42, 3], type: 'decimal', min: 0, max: 100 }] } })], active: 0 }),
  Budget: () => ({ sheets: [build('Budget', [['Budget: [Project]'], [null], ['Item', 'Quantity', 'Unit', 'Unit cost', 'Amount'], ...Array.from({ length: 20 }, (_, i) => ['', '', '', '', `=IF(B${i + 4}="","",B${i + 4}*D${i + 4})`]), ['Total', '', '', '', '=SUM(E4:E23)']], { cw: { 0: 240, 1: 80, 2: 80, 3: 110, 4: 120 }, nf: { 3: NF.peso, 4: NF.peso } })], active: 0 }),
};
export const read = async (b, fname) => { if (/\.(csv|txt)$/i.test(fname)) { const s = newSheet('Sheet1'); s.cells = readCsv(new TextDecoder().decode(b), parseInput); return { data: { sheets: [s], active: 0 }, notes: [] }; } return readXlsx(b); };
export const write = (d, E) => writeXlsx(d, (S, c) => E.chartFor(S, c));
export const fromNotes = n => `This file has ${n.join(', ')} that Kwenta cannot keep. Your original file is unchanged. If you need those parts, keep the original and export from here under another name.`;
export const extra = (E, go) => [['text', 'This sheet as CSV', 'csv', async () => new Blob([E.csv()], { type: 'text/csv' })]];
export const looks = null;
export const upgrade = null;
