import { DeckEditor, SLIDE_CSS, newDeck, THEMES } from './deck.js';
import { deckTabs } from './rib-deck.js';
import { readPptx, writePptx } from './pptx.js';
export const KIND = 'deck', NAME = 'Palabas', ONE = 'presentation', MANY = 'Presentations', EXT = 'pptx', OFFICE = 'PowerPoint', css = SLIDE_CSS, Editor = DeckEditor, tabs = deckTabs, keepSrc = false, accept = '.pptx,.pptm,application/vnd.openxmlformats-officedocument.presentationml.presentation';
export const templates = Object.fromEntries(Object.keys(THEMES).map(n => [n, () => newDeck(n)])), looks = THEMES;
export const read = b => readPptx(b); export const write = (d, E, name) => writePptx(d, name);
export const fromNotes = n => `This file has ${n.join(', ')} that Palabas cannot keep. Your original file is unchanged. If you need those parts, keep the original and export from here under another name.`;
export const extra = E => [['image', 'This slide as a picture', 'png', () => E.png()]];
export const upgrade = null;
