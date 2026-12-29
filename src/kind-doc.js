import { DocEditor, DOC_CSS } from './doc.js';
import { docTabs } from './rib-doc.js';
import { MATH_CSS, eqHtml } from './math.js';
import { readDocx, writeDocx, BASE } from './docx.js';
export const KIND = 'doc', NAME = 'Sulat', ONE = 'document', MANY = 'Documents', EXT = 'docx', OFFICE = 'Word', css = DOC_CSS + MATH_CSS, Editor = DocEditor, tabs = docTabs, keepSrc = true, accept = '.docx,.docm,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const tb = (r, w) => `<table style="width:100%">${w ? `<colgroup>${w.map(x => `<col style="width:${x}px">`).join('')}</colgroup>` : ''}<tbody>${r.map(q => `<tr>${q.map(c => `<td><p>${c || '<br>'}</p></td>`).join('')}</tr>`).join('')}</tbody></table>`, m = o => ({ ...BASE, ...o }), P = (t, s) => `<p${s ? ` style="${s}"` : ''}>${t || '<br>'}</p>`;
export const templates = {
  Blank: () => ({ html: '<p><br></p>', meta: m() }),
  'Exam paper': () => ({ html: P('<b>College of Engineering and Technology</b>', 'text-align:center;margin-bottom:0pt') + P('<b>[Course code] [Course title]</b>', 'text-align:center;margin-bottom:0pt') + P('[Midterm] Examination', 'text-align:center') + tb([['<b>Name:</b>', '<b>Date:</b>'], ['<b>Section:</b>', '<b>Score:</b>']], [420, 180]) + '<h2>Part I. Multiple choice</h2>' + P('Write the letter of the best answer. Two points each.') + '<ol><li>[Question]<ol style="list-style-type:upper-alpha"><li>[Choice]</li><li>[Choice]</li><li>[Choice]</li><li>[Choice]</li></ol></li><li>[Question]<ol style="list-style-type:upper-alpha"><li>[Choice]</li><li>[Choice]</li><li>[Choice]</li><li>[Choice]</li></ol></li></ol><h2>Part II. Problem solving</h2>' + P('Show your complete solution. Ten points each.') + `<ol><li>[Problem with all the givens. Example of an equation: ${eqHtml('\\eta=1-\\frac{Q_L}{Q_H}')}]</li></ol>`, meta: m({ font: 'Times New Roman', w: 816, h: 1248, mt: 72, mb: 72, ml: 72, mr: 72, numbers: true, after: 6 }) }),
  'Lab report': () => ({ html: '<p class="title">[Experiment title]</p>' + tb([['<b>Name</b>', ''], ['<b>Group</b>', ''], ['<b>Date performed</b>', '']], [160, 440]) + ['Objectives', 'Theory', 'Equipment', 'Procedure', 'Data and results', 'Computations', 'Discussion', 'Conclusion'].map(h => `<h1>${h}</h1><p><br></p>`).join(''), meta: m({ numbers: true }) }),
  Letter: () => ({ html: P('[Your name]', 'margin-bottom:0pt') + P('[Your position and office]') + P(new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })) + P('[Recipient]', 'margin-bottom:0pt') + P('[Position]', 'margin-bottom:0pt') + P('[Office and address]') + P('Dear [Name]:') + P('[Message]') + P('Respectfully yours,') + P() + P('<b>[Your name]</b>'), meta: m() }),
};
export const read = async b => { const r = await readDocx(b); return { data: { html: r.html, meta: r.meta }, notes: r.notes }; };
export const write = (d, E, name, src) => writeDocx(d, src);
export const fromNotes = n => `In this document, ${n.join(' and ')}. They are written back when you export to Word.`;
export const extra = () => [];
export const looks = null;
// Files opened with the first version did not show their headers; read them from the kept original
export const upgrade = async (d, src) => { const m = d.meta || {}; if (!m.hasHF || m.hp) return; const b = await src(); if (!b) return; try { const r = (await readDocx(b)).meta; Object.assign(m, { hf: r.hf, hp: r.hp, first: r.first, odd: r.odd, hd: r.hd, fd: r.fd, imp: true }); delete m.header; delete m.numbers; } catch (_) {} };
