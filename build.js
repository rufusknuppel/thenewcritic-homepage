#!/usr/bin/env node
// Every date the build writes is New York's, wherever it runs — the Rebuild Action runs in UTC, where a post published
// in the evening fell on the next day ("fix the dates to match est time zone", 2026-12-15). Set before any Date is made.
// (the page rewrites the posts' dates in the reader's own zone since — renderLocalDatesScript; these are what stands
// before it runs and without it)
process.env.TZ = 'America/New_York';
// Builds a static homepage for The New Critic from its Substack RSS feed,
// styled to match the existing thenewcritic.com brand (same nav, hero,
// buttons, footer, fonts, and bird mark used on the Give page).
// No dependencies — uses Node's built-in fetch (Node 18+) and a small
// hand-rolled RSS parser, so there's no npm install step required.

const fs = require('fs');
const path = require('path');

// Hand-edited per-post text overrides (kicker/title/dek/meta/preview),
// keyed by URL slug — see the field guide at the top of that file.
const CONTENT_OVERRIDES = require('./content-overrides.js');
const { loadStore, renderStoreBody } = require('./store.js');
// The store's page (store.js; 2026-10-23) — every Store in the nav goes here.
const STORE_HREF = 'store.html';
// The built stylesheet's selectors made cheap to match, the cascade
// unchanged (css-fast.js, THE STYLESHEET, CHEAP TO MATCH).
const { fastCss } = require('./css-fast.js');
// The wordmark's words (THE, NEW, CRITIC, CRI, TIC), each in the files'
// old contract, read off the one editable drawing (wordmark.js).
const WORDMARK_WORDS = require('./wordmark.js').wordmarkWords(path.join(__dirname, 'assets', 'wordmark.svg'));
// (THE WORDS AS FAR APART AS THEIR DRAWING SETS THEM, 2026-10-06 — "Use
// this as the site wordmark", the MAILLE lettering: its letters stand
// half a cap apart, wider than the band's 27 between words (0.498 of its
// 54.21 cap) and the colophon's 0.6226, so the name read as twelve even
// letters. The rows now part the words by the drawing's own word space
// where it is the wider — 0.92 caps for MAILLE (1.28, then 1.03, before
// its letters closed up); the traced drawing's 0.41
// left the site's spaces as they were. --wm-space on :root, style.css,
// THE WORDS AS FAR APART AS THEIR DRAWING SETS THEM.)
const WM_SPACE = require('./wordmark.js').wordmarkSpace(path.join(__dirname, 'assets', 'wordmark.svg'));
// (the stamp's words in the hand-drawn MAILLE / SÉZANE letters since 2026-10-14 — "Use the hand drawn font not the block
// font for this new logo": the name's drawing of 10-06 as it last stood, assets/wordmark-the-new-critic-maille-site.svg;
// stampWords)
const HAND_FILE = path.join(__dirname, 'assets', 'wordmark-the-new-critic-maille-site.svg');
const HAND_WORDS = require('./wordmark.js').wordmarkWords(HAND_FILE);
const HAND_SPACE = require('./wordmark.js').wordmarkSpace(HAND_FILE);
// (THE LAST MAGAZINE in the same letters, drawn in another session — assets/wordmark-the-last-magazine.svg — and
// respaced as THE NEW CRITIC is, its letters each the gap THE NEW CRITIC's drawing leaves after the same pair —
// "Space the letters exactly like THE NEW CRITIC", 2026-10-14: assets/wordmark-the-last-magazine-spaced.svg)
const TLM_FILE = path.join(__dirname, 'assets', 'wordmark-the-last-magazine-spaced.svg');
const TLM_WORDS = fs.existsSync(TLM_FILE) ? require('./wordmark.js').wordmarkWords(TLM_FILE) : null;
// THE STAMP (2026-09-25, at the user's word): the hand-cut bird in its
// frame, traced to one path from the print (assets/stamp.svg) and
// stated once a page as a <symbol>; every stamp on the page is a <use>
// of it, printed in the ink round it (fill: currentColor, so it turns
// over with the theme). It is the band's own (src/band-mark.js): big in
// the middle of the air under the name when the page opens, it comes
// down into the band as the band rises over the name, and stands there
// in the name's miniature's place; and it stands in the middle of the
// reprint's ground over the name at the foot (renderPageFoot). THE
// DATE AND THE LIGHT / DARK TOGGLE ARE STRUCK from the band (2026-09-25,
// at the user's word): the middle is the stamp's.
const STAMP = (() => {
  const svg = fs.readFileSync(path.join(__dirname, 'assets', 'stamp.svg'), 'utf8');
  const viewBox = (svg.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 1 1';
  const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
  return { viewBox, inner };
})();
// THE STAMP IN THE NAME (2026-10-01, at the user's word): the swallow
// traced from the print, cut out of its straight-edged 4.5:5 block
// (assets/bird-stamp.svg, one even-odd path). It stands after CRITIC
// in THE LAST MAGAZINE stack's place — the words themselves are gone
// ("Remove The Last Magazine altogether") — the capitals' height, cap
// top to baseline, 36 from the name's ink and the window's edge
// (fitMastheadFill, band-mark.js). The block prints in currentColor, the stack's ink; the
// bird is a hole, so it is always the ground the masthead stands on —
// white on the light page, charcoal on the dark.
// (THE STAMP PRINTED, 2026-10-01, at the user's word — "add a thin
// texture and border around the stamp ... white border then another
// black border", "almost smooth to the site when smaller": the drawing's
// outer edge is a thin line of the ink, then a gap of the ground as wide
// as the line ("white and black outer border should be same size"),
// then the block, all inside the box the block had, so the stamp keeps
// its seat; a filter in the drawing roughens every edge by a unit or so,
// and the ink is otherwise pure ("no texture inside") but for five
// specks of the ground cut in by hand, each one of the bird's own speck
// shapes, set in the clear ground away from the bird ("specks should be
// as big as the ones in the bird, and there should only be 5"). One
// id, one stamp.)
// (TURNED OVER, 2026-10-02: "Flip the stamp so that on dark, background
// is dark and bird is white"; "Inverse for light" — the outer line and
// gap are struck, the block takes the page's ground and an ink layer
// under it shows through the bird and the specks: style.css, THE STAMP
// TURNED OVER)
// (THE BIRD ALONE, 2026-10-02: "separate bird from stamp background
// altogether" — the drawing is the swallow only, cropped to its ink, with
// two of the fifteen specks by it; the other thirteen are in the name's
// words: style.css, THE BIRD ALONE)
const BIRD_STAMP = (() => {
  const svg = fs.readFileSync(path.join(__dirname, 'assets', 'bird-stamp.svg'), 'utf8').trim();
  return svg.replace(/^<svg xmlns="[^"]*"/, '<svg class="wm-bird" aria-hidden="true" focusable="false"');
})();
// THE SHIELD (2026-10-07, "Use this as the shape. Keep the bird as is"): the
// outline the bird stands in, traced from the user's drawing (assets/
// shield-outline.svg); its width over its height sets the bird's box (the
// band's and the colophon's), which was 4.5:5 — --bird-ar on :root.
const SHIELD = (() => {
  // (THE BOX, 2026-10-07, at the user's word — "Put the bird in a 4:5/5 box
  // with the same roughness as the letters": the shield gives way to a
  // 4.5:5 box whose edge carries the wordmark's print raggedness, assets/
  // box-outline.svg; the shield stays in assets/shield-outline.svg)
  const src = fs.readFileSync(path.join(__dirname, 'assets', 'box-outline.svg'), 'utf8');
  const [w, h] = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  return { w, h, ar: w / h, d: src.match(/<path id="shield" d="([^"]+)"/)[1] };
})();
// THE STAMP'S FRAME (2026-10-07): the bird in a rounded box drawn at the
// wordmark's own weights, with an opening along the bird's spine
// (assets/stamp-frame.svg, which says how it is drawn). Where the file is,
// the band's and the colophon's stamp is this, in place of the box and
// the wings' field; its width over its height is the stamp's aspect.
const STAMP_FRAME = (() => {
  const file = path.join(__dirname, 'assets', 'stamp-frame.svg');
  if (!fs.existsSync(file)) return null;
  const src = fs.readFileSync(file, 'utf8');
  const [w, h] = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const get = id => { const m = src.match(new RegExp(`<path id="${id}" d="([^"]+)"`)); return m ? m[1] : null; };
  const seat = src.match(/<g id="bird-seat" transform="([^"]+)"/);
  // (the box from the user's picture carries its own bird and its fills —
  // #bird, #counter, #below — in place of a seat for the site's drawing)
  return { w, h, ar: w / h, d: get('frame'), birdT: seat ? seat[1] : null, bird: get('bird'), half: get('half'), holes: get('holes'), beak: get('beak'), counter: get('counter'), below: get('below'), outer: get('outer'), under: get('under') };
})();
// THE TNC MONOGRAM IN THE BAND (2026-10-08, "Replace the stamp with this in
// the top right of the site"): the band's stamp gives way to assets/
// monogram-tnc.svg, which says how it is drawn - since 2026-10-09 the
// stamp's bird in a charcoal box outlined in the highlight, white inside it
// and charcoal where its wings run out over the outline. (It carried T, N
// and C for a day; it has been the bird knocked out of a square, the bird
// in a white square with the corner under its wings filled, and a traced
// bird in a border.) The file's shapes are drawn as they stand, its white
// in the page's ground, its highlight red in the page's highlight and its
// other colours in the ink, so the charcoal and white swap on the dark
// side. Its ids are suffixed per copy (the band's, the colophon's), so a
// clip-path finds its own. The shape that
// spans the square - #border, else #frame, else #ground - carries the
// frame's classes, so the band measures and seats it as it did the stamp's
// frame (latest-rail.js, BIRD_INK); --bird-ar on the svg itself makes its
// box square. In the colophon too since ("add to colophon too"), a cap tall
// as the stamp was.
const loadMark = (name) => {
  const file = path.join(__dirname, 'assets', name);
  if (!fs.existsSync(file)) return null;
  const src = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const [w, h] = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const inner = src.slice(src.indexOf('>', src.indexOf('<svg')) + 1, src.lastIndexOf('</svg>'));
  // (white the ground, the highlight's red the page's highlight, anything else the ink)
  const ink = (v) => (/^#(?:FFF|FFFFFF)$/i.test(v) ? 'var(--nc-stamp-ground, #FDFDFB)' : /^#(?:D52B05|B3301E|1478A7|3E36FF|002FA7)$/i.test(v) ? 'var(--nc-mark, #5F9EA0)' : v === 'none' ? 'none' : 'currentColor');
  const spans = ['border', 'frame', 'ground'].find((k) => new RegExp(`id="${k}"`).test(inner));
  const body = inner.replace(/<(path|rect)\b([^>]*?)\/?>/g, (m0, tag, attrs) => {
    const id = (attrs.match(/\sid="([^"]+)"/) || [])[1];
    const fill = (attrs.match(/\sfill="([^"]+)"/) || [])[1], stroke = (attrs.match(/\sstroke="([^"]+)"/) || [])[1];
    const style = [fill ? `fill: ${ink(fill)}` : '', stroke ? `stroke: ${ink(stroke)}` : ''].filter(Boolean).join('; ');
    const rest = attrs.replace(/\s(?:id|fill|stroke)="[^"]*"/g, '');
    return `<${tag}${id === spans ? ' class="band-logo__shield band-logo__frame"' : ''}${rest}${style ? ` style="${style}"` : ''}/>`;
  }).replace(/\s*\n\s*/g, '');
  return { w, h, body };
};
const TNC_MARK = loadMark('monogram-tnc.svg');
// (the bird in its box, as the mark stood on 2026-10-09 before the box was taken out, 82d62dd — the beak out through
// the box's left side, the wings over its top and foot, the tail to its right side: the name over the content's,
// "Add back in the box around the bird from the old repo where the bird wings and beak and tail break out of the box")
const TNC_BOX = loadMark('mark-bird-box.svg') || TNC_MARK;
// THE NAME IN THE KOSUTH COVER'S LETTERING (2026-10-02, at the user's
// word — "Use it as the wordmark, making the ink 5% thinner"): the
// masthead's THE NEW CRITIC is three vector words, each traced from the
// printed lettering (Avenir Next Heavy at 93.5% width, tracked in, its
// edges roughened and worn), the ink thinner than the poster files' —
// 5% at first, then 10% again ("Make ink another 10% thinner"): the
// stems 85.6 of the field's 300-pixel cap where they were 100. Each
// word's box is its ink across and the flat cap to the baseline down —
// the round letters overshoot it, as they are drawn to — so the fitter
// reads the name's ink off the boxes. The ink is currentColor, so the
// name keeps the theme's colour and its hover.
const WORDMARK_CAP_EM = 0.708; // the words' cap, in the name's em (Avenir Next's own)
// (widthEm: the word set to a width rather than to the cap — THE NAME
// STACKED, where the four words stand at one width and each takes the
// cap that width gives it)
// (ONE CAP FOR ALL FOUR, 2026-10-04, at the user's word — "THE NEW and
// CRITIC should be same heights": the stacked words are set to the one cap,
// each as wide as its letters make it, where each was set to a width)
function wordmarkWord(word, widthEm = 0) {
  const svg = WORDMARK_WORDS[word];
  const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1].split(/\s+/).map(Number);
  const w = widthEm ? widthEm.toFixed(4) : (WORDMARK_CAP_EM * vb[2] / vb[3]).toFixed(4);
  const h = widthEm ? (widthEm * vb[3] / vb[2]).toFixed(4) : WORDMARK_CAP_EM;
  // (the round letters' dip under the baseline, as a share of the cap:
  // the fitter keeps the masthead's block open to it, so the Cs' bowls
  // are not shaved flat on the baseline — "The bottom of the cs in
  // Critic look cut off")
  // (a drawing with curves states its own dip — its arcs bottom out between
  // their end points — as data-dip on the svg; a traced one is read off its
  // points: THE LETTERS REDRAWN UPRIGHT, 2026-10-04)
  const stated = svg.match(/^<svg[^>]* data-dip="([\d.]+)"/);
  const nums = stated ? [] : ((svg.match(/ d="([^"]+)"/) || [])[1] || '').match(/-?[\d.]+/g) || [];
  let maxY = vb[1] + vb[3];
  for (let i = 1; i < nums.length; i += 2) maxY = Math.max(maxY, +nums[i]);
  const dip = stated ? (+stated[1]).toFixed(4) : ((maxY - (vb[1] + vb[3])) / vb[3]).toFixed(4);
  return svg.replace(/ data-dip="[\d.]+"/, '').replace(/^<svg xmlns="[^"]*"/,
    `<svg class="tn-svg" aria-hidden="true" focusable="false" data-dip="${dip}" style="width:${w}em;height:${h}em"`);
}
// THE NAME IN THE BAND, TWO LINES AND THE BIRD (2026-10-04, at the user's
// word — "I want to see the wordmark as THENEW/CRITIC as two stacks with
// bird to the right"): where the page opens on the band, the band carries
// the name itself — THE NEW over CRITIC, ranged left on the 72 margin, the
// bird to their right — drawn at the band's own size (style.css, THE NAME
// IN THE BAND). Each line is its drawing at a cap of 1em, as wide as its
// letters make it; the bird is the masthead's own, its filter's id its own.
// THE NAME OVER THE CONTENT (2026-10-13 — "Move the Wordmark above the Content. Have THE NEW (Bird) CRITIC on one
// line, the bird 25% taller than the letters. the letters 54px from the top and sides and content", "wordmark should
// only be in the content column. Shouldn't come across The latest and should scroll away", "Should be no rule between
// wordmark and content"): the four across the content's column at the document's top, the words the drawing's word
// space apart, the line as wide as the column less two 54s (--cn-span the line's width in caps); style.css, THE NAME
// OVER THE CONTENT; latest-rail.js sets --cn-l, duo-panel-fit.js seats the first row 54 under it
// (each word's letters a fifth further apart, ink to ink — "add 20% more spacing between letters in the wordmark",
// 2026-10-13: the word's outline split into its letters where their ink parts, each letter moved on by a fifth of
// every gap before it, the drawing widened by the fifth of them all; LETTER_K)
const LETTER_K = 1.2 * 1.2 * 1.2; // (a fifth more again since — "Increase gaps between letters in the wordmark by 20%", twice)
// (CRITIC's first C closer to its R and to the I before it — "The space between the C and the R feels off", 2026-10-14:
// the drawing leaves 35.8 and 36 there against 30 everywhere else, and the C's open side reads wider still; the
// block letters' gaps by their index in the word, in the drawing's units before LETTER_K)
// (CRITIC's T and I and NEW's E and W half as far apart as CRITIC's I and T, the T's arms and the W's slope opening the
// gaps past what the boxes say — "Half the letter spacing between I and T of Critic between the T and I of Critic and
// between the E and W of NEW", 2026-10-15: 15 of the drawing's 30; THE's T and H and CRITIC's I and T too — "Also half
// the space between the T and H in the and the I and T in Critic")
// (CRITIC's C and R and its last I and C a quarter closer, 26 to 19.5 and 30 to 22.5, as THE's H and E, NEW's N and E and
// CRITIC's R and I are in the drawing — "Reduce the space between the H and E, the N and E, the C and R, the R and I, and
// the I and C in the wordmark by 25%", 2026-11-04)
// (CRITIC's last I and C as close as its first C and R, 19.5 — the two pairs alike, a stem by a round letter, and the
// last C had stood 2.7px further off at 1440 — "Look for imperfections in the wordmark and fix them", 2026-12-13)
const WM_KERN = { the: { 1: 15 }, critic: { 1: 19.5, 3: 15, 4: 15, 5: 19.5 }, new: { 2: 15 } };
// (CRITIC's two Cs 3% bigger than the other letters, about their own middles, so they stand over the capitals' line and
// under the baseline as a round letter must to look as tall — "Make Cs 3% bigger than other letters", 2026-10-15)
const WM_GROW = { critic: { 0: 1.03, 5: 1.03 } };
// (THE LAST MAGAZINE's own: MAGAZINE's G and A closer, the G's open side and the A's slope reading wider than the rest at
// the drawing's even 62.3 — "the space between G and A is off in the last magazine", 2026-10-14; keyed as the
// drawing's words, critic = MAGAZINE, by the gap's place)
const TLM_KERN = { critic: { 3: 46 } };
function spacedWord(word, k, words) {
  const svg = (words || WORDMARK_WORDS)[word];
  const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const subs = svg.match(/ d="([^"]+)"/)[1].match(/M[^M]*/g).map((sp) => {
    const n = sp.match(/-?\d*\.?\d+/g).map(Number);
    let lo = Infinity, hi = -Infinity;
    for (let t = 0; t < n.length; t += 2) { lo = Math.min(lo, n[t]); hi = Math.max(hi, n[t]); }
    return { sp, lo, hi };
  }).sort((a, b) => a.lo - b.lo);
  const L = [];
  subs.forEach((q) => { const z = L[L.length - 1]; if (z && q.lo < z.hi) { z.d += q.sp; z.hi = Math.max(z.hi, q.hi); } else L.push({ d: q.sp, lo: q.lo, hi: q.hi }); });
  const kern = !words ? WM_KERN[word] : words === TLM_WORDS ? TLM_KERN[word] : null;
  // (a letter grown about its own middle where WM_GROW says, its gaps to its neighbours kept as its grown edges stand)
  const grow = !words ? WM_GROW[word] : null;
  const sOf = (i) => (grow && grow[i]) || 1, mid = (l) => (l.lo + l.hi) / 2;
  const loOf = (i) => mid(L[i]) - (mid(L[i]) - L[i].lo) * sOf(i), hiOf = (i) => mid(L[i]) + (L[i].hi - mid(L[i])) * sOf(i);
  const cy = vb[1] + vb[3] / 2;
  let dx = L.length ? L[0].lo - loOf(0) : 0;
  const paths = L.map((l, i) => {
    if (i) dx += (kern && kern[i] != null ? kern[i] : l.lo - L[i - 1].hi) * k - (loOf(i) - hiOf(i - 1));
    const sc = sOf(i), c = mid(l);
    const tf = `translate(${dx.toFixed(2)} 0)` + (sc !== 1 ? ` translate(${c.toFixed(2)} ${cy}) scale(${sc}) translate(${(-c).toFixed(2)} ${-cy})` : '');
    return `<path fill="currentColor" transform="${tf}" d="${l.d}"/>`;
  });
  const w = vb[2] + dx + (L.length ? hiOf(L.length - 1) - L[L.length - 1].hi : 0);
  return { ar: w / vb[3], svg: `<svg class="band-logo__line" aria-hidden="true" focusable="false" viewBox="${vb[0]} ${vb[1]} ${w.toFixed(2)} ${vb[3]}" overflow="visible" style="width:${(w / vb[3]).toFixed(4)}em;height:1em">${paths.join('')}</svg>` };
}
// (the stamp's words, the column's and the content's alike: THE NEW CRITIC on one line, every word's letters spaced as
// NEW's are when THE, NEW, CRI and TIC are each spaced to the widest of them — "Make the spacing the same as in NEW";
// a bar under THE NEW and one over CRITIC for a while, the letters three quarters tall between them — "Add a Bar under
// THE NEW and a bar above CRITIC", 2026-10-14 — gone since, "Remove the bars"; the words half as far apart again as
// the drawing's word space — "increase the space between the words by 50%"; style.css THE STAMP'S WORDS ON ONE LINE)
const STAMP_SPAN = () => Math.max(...['the', 'new', 'cri', 'tic'].map((w) => spacedWord(w, LETTER_K).ar));
// (the stamp's line's width in its capitals: the letters and the two word gaps)
const stampLineW = () => ['the', 'new', 'critic'].reduce((t, x) => t + spacedWord(x, 1, HAND_WORDS).ar, 0) + 2 * 1.5 * HAND_SPACE;
// (THE LAST MAGAZINE as the stamp's words are set: its words the drawing's, the same word space between them)
const tlmLineW = () => ['the', 'new', 'critic'].reduce((t, x) => t + spacedWord(x, 1, TLM_WORDS).ar, 0) + 2 * 1.5 * HAND_SPACE;
function tlmWords() {
  const w = (x) => spacedWord(x, 1, TLM_WORDS).svg;
  return `<span class="tnc-words" style="--tw-space: ${(1.5 * HAND_SPACE).toFixed(4)}">`
    + `<span class="tnc-words__grp"><span class="tnc-words__row">${w('the')}${w('new')}</span></span>`
    + `<span class="tnc-words__grp"><span class="tnc-words__row">${w('critic')}</span></span></span>`;
}
// (the band's THE NEW CRITIC in the LODÉHO block letters since — "make the new critic the block letters", 2026-10-14:
// the name's drawing, assets/wordmark.svg, its letters as the name over the content last spaced them, LETTER_K, the
// words half as far apart again as its word space, as the column's stamp had them; bandBlockWords)
// (the words SP word spaces apart, half as far again by default; the opening's name a fifth further than the drawing's
// since — NAME_SPACE, THE BIRD BETWEEN NEW AND CRITIC)
// THE BIRD IN THE NAME (2026-12-01 — "Move the bird into the top wordmark", "Make it the same height", "As the letters", "Also
// add it proportionally beside the top band too"): the column's swallow (assets/bird-column.svg, whose ink touches its box
// on every side) drawn as a word of the name between NEW and CRITIC (after CRITIC for a moment, "I want it on the other
// side of Critic"), as tall as the capitals, half a word space either side ("Revert to previous positioning but cut space
// in half on either side of bird"); in
// the opening's name and the band's small one alike, and counted in the line's width so each fits as before.
const NAME_BIRD = (() => {
  const f = path.join(__dirname, 'assets', 'bird-column.svg');
  const own = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  const vb = (own.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) || []).slice(1).map(Number);
  if (vb.length !== 2) return null;
  const paths = (own.match(/<path\b[^>]*\/>/g) || []).map((pa) => pa.replace(/\sfill="[^"]*"/, '')).join('');
  return { ar: vb[0] / vb[1], svg: `<svg class="tnc-bird" viewBox="0 0 ${vb[0]} ${vb[1]}" aria-hidden="true" focusable="false">${paths}</svg>` };
})();
// (the words and the bird a fifth closer than they stood, 1.2 of the drawing's word space where they had 1.5 — "decrease
// spacing between the words and bird in the wordmark by 20%", 2026-12-02; the line's width counted at the same, so each
// copy of the name refits its room)
const NAME_SP = 1.2;
// (the bird 5% taller than the capitals, then another 5% (1.05²), centred on them, its width counted at the same — "Make bird 5% bigger", "Another 5%", 2026-12-02)
// The party's registration link, the bottom banner's "Register for our party" and the flyer over the front page alike
// ("Should direct you to the same link as registering for the party", 2026-12-14): the event's own Luma page
const PARTY_URL = 'https://luma.com/flzq340j'; // (the party's Luma page — "update luma link with this", 2026-12-15)
const BIRD_K = 0.928; // (0.9 of the letters as they print, their ink 1.03 of the em — "Increase to 90%"; 85% before, "Actually make it 85%"; three quarters at first — "Make the medallion in the top and footer wordmark 75% the size of the
// letters. Don't do this in top band", 2026-12-14; the band's medallion keeps its 1.1025, src/tri-fit.js; style.css)
// (the bird's room a circle as wide as the bird stood tall, BIRD_K of a capital, since "make the bird a teal bird in a
// charcoal circle", 2026-12-12; it was the bird's own width, BIRD_K * NAME_BIRD.ar)
// (bird false: the name without its ringed bird, as the opening's and the band's read since — "Remove medallion from the
// top band too", "Sorry I mean top", 2026-12-13; the foot's keeps it)
// (NEW to CRITIC three quarters of a word space — "Reduce space between New and Critic by 25%", 2026-12-13; style.css
// NEW TO CRITIC A QUARTER CLOSER)
const bandBlockLineW = (sp = NAME_SP, bird = true) => ['the', 'new', 'critic'].reduce((t, x) => t + spacedWord(x, LETTER_K).ar, 0) + 1.75 * sp * WM_SPACE
  + (NAME_BIRD && bird ? BIRD_K + 0.75 * sp * WM_SPACE : 0); // (three quarters of a word space from CRITIC to the ring, nothing after it — "Reduce space by 25%", "25% should be between critic and medallion", 2026-12-13; a whole space before, "Have the standard word spacing from critic to mdeallion"; half a space at first, "Move medallion to the end of CRITIC"); before: (half a space from NEW to the ring, two thirds on to CRITIC — "half on one side and 2/3 on others", 2026-12-13; before: (the bird's ring as wide as the bird stood tall and a whole space — "Put the bird in a .5px charcoal circle", 2026-12-13; before: (the bird's own width and a whole space, the disc gone — "Remove the medallion. Have bird to the right of Critic", 2026-12-13; before: (two thirds of a space from the medallion to the C — "Actually I want C gap to be 2/3", 2026-12-13; three quarters before — "only reduce the gap between the C and medallion by 25% not 50", 2026-12-13; (half a space either side of the medallion, between NEW and CRITIC — "Halve the gaps between the w and medallion and C and medallion", 2026-12-13; before that: (a whole space NEW to CRITIC and a whole one on to the bird — "Make the sapce between C and bird same as between words", 2026-12-09; half a one at first — after CRITIC since "Move the bird to the right of Critic", 2026-12-09; it stood between NEW and CRITIC, half a space either side))
function bandBlockWords(sp = NAME_SP, bird = true) {
  const w = (x) => spacedWord(x, LETTER_K).svg;
  return `<span class="tnc-words" style="--tw-space: ${(sp * WM_SPACE).toFixed(4)}">`
    // (the medallion between NEW and CRITIC, a word space either side — "move medallion between the new and critic",
    // 2026-12-13; it stood after CRITIC. It keeps the class it took there, tnc-bird--after, which the medallion's
    // rules in style.css are written on.)
    // (the bird alone after CRITIC again, a word space on, no disc — "Remove the medallion. Have bird to the right of
    // Critic", 2026-12-13)
    // (and between NEW and CRITIC, a whole word space either side — "Move bird between new and critic with proper
    // spacing", 2026-12-13)
    // (and after CRITIC once more, a whole word space on — "Move medallion to the end of CRITIC", "Have the standard
    // word spacing from critic to mdeallion", 2026-12-13;
    // tnc-bird--end, style.css THE MEDALLION AT CRITIC'S END)
    + `<span class="tnc-words__grp"><span class="tnc-words__row">${w('the')}${w('new')}</span></span>`
    + `<span class="tnc-words__grp"><span class="tnc-words__row">${w('critic')}${NAME_BIRD && bird ? NAME_BIRD.svg.replace('class="tnc-bird"', 'class="tnc-bird tnc-bird--after tnc-bird--end"') : ''}</span></span></span>`;
}
// (the name with its bird after CRITIC, half a word space on, in place of between NEW and CRITIC — "Move critic to
// the other side of bird in the top band", "Then move Critic over in the top band too", 2026-12-02)
function birdAfterCritic(words) {
  if (!NAME_BIRD) return words;
  const after = NAME_BIRD.svg.replace('class="tnc-bird"', 'class="tnc-bird tnc-bird--after"');
  return words.replace(NAME_BIRD.svg, '').replace(/(<span class="tnc-words__grp[^"]*"><span class="tnc-words__row">)((?:(?!<span class="tnc-words__grp)[\s\S])*?<\/svg>)((?:(?!<span class="tnc-words__grp)[\s\S])*)$/, (m, a1, a2, a3) => a1 + a2 + after + a3);
}
function stampWords() {
  // (the hand-drawn letters as their drawing spaces them, NEW's gaps every word's; the words half as far apart again
  // as the drawing's own word space — "increase the space between the words by 50%", kept when the bars went — "But
  // keep spacing between words")
  const w = (x) => spacedWord(x, 1, HAND_WORDS).svg;
  return `<span class="tnc-words" style="--tw-space: ${(1.5 * HAND_SPACE).toFixed(4)}">`
    + `<span class="tnc-words__grp tnc-words__grp--under"><span class="tnc-words__row">${w('the')}${w('new')}</span></span>`
    + `<span class="tnc-words__grp tnc-words__grp--over"><span class="tnc-words__row">${w('critic')}</span></span></span>`;
}
// (the name over the content again since, in the block letters across the content column 54 in from its every side,
// over the first post — "I want that THE NEW CRITIC to sit in the content column on top of the first post, edge to
// edge. 54px above and below and on the sides", 2026-10-14: the stamp's line kept in the name, unseen, for
// latest-rail.js, which seats off it; style.css THE NAME OVER THE FIRST POST)
// (the socials beside the name since, on the middle of the room right of it, their capitals as far under the page's
// top as the nav's under the window's, scrolling away with it — "Center the socials on the other side of the wordmark
// have them sit the same inset as the top. but socials should scroll away with the wordmark", "Make socials garamond
// 22pt without italics", 2026-10-14; latest-rail.js seats them, style.css THE NAV AND THE SOCIALS BESIDE THE NAME)
function contentSocials() {
  return `<div class="content-socials">${[
    ['https://www.thenewcritic.com', 'Substack'],
    ['https://www.instagram.com/the_newcritic/', 'Instagram'],
    ['mailto:editors@thenewcritic.com', 'Email'],
  ].map(([href, label]) => `<a class="content-socials__a" href="${href}"${href.startsWith('http') ? ' rel="noopener"' : ''}>${label}</a>`).join('<span class="content-socials__sep">, </span>')}</div>`;
}
// THE BAND UNDER THE NAME (2026-10-15 — "Rather than having the pull-up. Have the wordmark scroll away and the 54px under
// the wordmark pin to the top of the site", "Remove the rule under the wordmark. Move nav into the 54px under THE and
// move socials into the 54px under CRITIC. Move THE LAST MAGAZINE into the 54px under NEW"): the 54 under the opening's
// THE NEW CRITIC, pinned to the window's top once it gets there, the nav under THE, THE LAST MAGAZINE under NEW and the
// socials under CRITIC (style.css THE BAND UNDER THE NAME; latest-rail.js seats it)
// (the page the reader is on marked in its nav, its word in the page's highlight at rest — "On archive and about pages,
// make the archive or about in the nav bar black resting or highlight", 2026-10-22: aria-current; style.css THE PAGE
// IN THE NAV)
// THE SUBSCRIBE BANNER (2026-10-28 — "Remove subscribe from top band. Place in a banner at the bottom of the site. 54px
// tall, charcoal background, white text. Subscribe in italics on the left, with the old subscribe message featured in
// previous Subscribe bands"): pinned to the window's foot, the whole bar one link to the subscribe page, Subscribe in the
// nav's Garamond italic at the band's left margin and the old Subscribe band's line (SUBSCRIBE_BELOW) out to its right
// margin (style.css THE SUBSCRIBE BANNER; latest-rail.js bandRule sets the margins)
function subBanner() {
  return `<a class="nc-sub-banner" href="${SITE_URL}/subscribe" rel="noopener" aria-label="Subscribe to The New Critic">`
    + `<span class="nc-sub-banner__word">Subscribe</span>`
    // (the price in the line since — "or become a paid subscriber for $30 a year", 2026-10-28)
    + `<span class="nc-sub-banner__line">${escapeHtml(SUBSCRIBE_BELOW[0].replace(/\.$/, ` for ${SUBSCRIBE_PITCH_PARTS[1]}.`))}</span></a>`;
    // (the word again on the line's other side 2026-10-28, gone again the same day — "Remove the right subscribe")
}
function opBand(currentKey = '', { asFront = !currentKey } = {}) {
  const ar = SITE_LINKS.find((l) => l.key === 'archive'), ab = SITE_LINKS.find((l) => l.key === 'about');
  const cur = (k) => (k === currentKey ? ' aria-current="page"' : '');
  // (Subscribe out of the band since, to the banner pinned to the window's foot — "Remove subscribe from top band. Place
  // in a banner at the bottom of the site", 2026-10-28: subBanner)
  // (and back in it since, before Store, the banner gone — "Remove subscribe banner, add back next to Store", 2026-10-28)
  // (and Store out of it since — "Remove the store from nav", 2026-12-01; the nav's box kept as wide as it stood with it,
  // style.css THE NAV WITHOUT STORE)
  // (the band's copy, op-secs, sets Subscribe letter by letter, teal and ink blue by turns — "I want the letters of
  // subscribe to alternate between teal and ink blue", 2026-12-14; style.css .op-secs__l)
  const nav = [`<a class="rail-top__a" href="${SITE_URL}/subscribe" rel="noopener">Subscribe</a>`]
    .concat(ar ? [`<a class="rail-top__a" href="${escapeHtml(ar.href)}"${cur('archive')}>Archive</a>`] : [])
    // (the tagline in About's place for a moment — "Replace about with the tagline" — and About back since, "add back about, keep tagline in italics", 2026-12-02)
    .concat(ab ? [`<a class="rail-top__a" href="${escapeHtml(ab.href)}"${cur('about')}>About</a>`] : [])
    .join('<span class="rail-top__sep">, </span>');
  const soc = contentSocials().replace('class="content-socials"', 'class="rail-socials"').replace(/content-socials__/g, 'rail-socials__');
  return `<div class="op-track"><div class="op-band">`
    // (THE BAND REARRANGED — "Remove sections. Move tagline to the left. Move nav to the right. Add back the date in
    // neue", 2026-12-02: the tagline in the left slot, the one that slides out past the name; the nav in the right one,
    // the five's, which slides out to the bird; the date, in the metas' Neue, on the middle in the tagline's old slot,
    // the reader's own day set on load, tri-fit.js)
    // (the front page only; the Archive and About keep the nav in the left slot, currentKey set there)
    // (the band's tagline The Young American Magazine, as the foot has it — "Switch to \"The Young American Magazine\"", 2026-12-13)
    + (!asFront ? `<div class="rail-top"><div class="rail-top__nav">${nav}</div></div>` : `<div class="rail-top"><div class="rail-top__nav rail-top__nav--tag"><span class="rail-top__tag"><a class="rail-top__a" href="${escapeHtml((ab && ab.href) || 'about.html')}">The Young American Magazine</a></span><span class="rail-top__phone">${nav}</span></div></div>`)
    // (today's date at the band's left — "add a Tuesday, November 2, 2026 date Garamond to the left side of the top band",
    // 2026-11-03: the build's day here, the reader's own set on load, latest-rail.js; style.css THE DATE IN THE BAND)
    // (the date gone since, the sections in its place, in the metas' Neue, each to its first post on the front page —
    // "Remove the date. Replace with Latest, Essays, Postscript, Contra, Editors' Picks in Neue", 2026-12-01; build.js
    // triHtml's ids, style.css THE SECTIONS IN THE BAND; "Latest, Essays, Postscript, Contra, Classics" since, the
    // editors' picks called Classics)
    // (the date back for a minute, between the nav and the five — "Bring back date, centered between the nav and the
    // sections" — and gone again, "Remove date", 2026-12-01)
    + `<nav class="op-secs" aria-label="${!asFront ? 'Sections' : 'Site'}">${!asFront ? [['latest', 'Latest'], ['essays', 'Essays'], ['postscript', 'Postscript'], ['contra', 'Contra'], ['picks', 'Classics']].map(([k, w]) => `<a class="op-secs__a" href="./#tri-${k === 'essays' ? 'latest' : k}">${w}</a>`).join('<span class="op-secs__sep">, </span>') : nav.replace(/rail-top__a/g, 'op-secs__a').replace(/rail-top__sep/g, 'op-secs__sep').replace('rel="noopener">Subscribe</a>', `rel="noopener" aria-label="Subscribe">${[...'Subscribe'].map((ch, j) => `<span class="op-secs__l op-secs__l--${j % 2 ? 'b' : 't'}" data-l="${ch}" aria-hidden="true">${ch}</span>`).join('')}</a>`)}${NAME_BIRD ? `<a class="op-secs__med" href="#top" aria-label="The New Critic — to the top of the front page" tabindex="-1">${NAME_BIRD.svg.replace('class="tnc-bird"', 'class="tnc-bird tnc-bird--tlm"')}</a>` : ''}${NAME_BIRD ? `<span class="op-secs__bird"><a class="op-secs__bird-a" href="#top" aria-label="The New Critic — to the top of the front page" tabindex="-1">${NAME_BIRD.svg}</a></span>` : ''}</nav>`
    // (the date back, the medallion that stood in its place moved to the nav's right — "Move medallion to right of nav.
    // add back date", 2026-12-13; it replaced the date first — "Replace the date with the medallion in the top band")
    // (the date back, the medallion in the name since, after NEW, as the foot's name has it — "Bring date back, move
    // medallion into wordmark like the footer", 2026-12-13; the medallion stood in the date's place three times before)
    + `<a class="rail-tlm rail-tlm--date" href="#top" tabindex="-1"><span class="rail-tlm__g">${new Date().toLocaleDateString('en-US', { year: '2-digit', month: 'numeric', day: 'numeric', timeZone: 'America/New_York' }).replace(/\//g, '.')}</span></a>`
    // (THE NEW CRITIC in THE LAST MAGAZINE's place since, as tall, coming in as it goes over the last fifth of the
    // opening name's climb out of the window — "Over the last 20% of the new critic disappearing, have the last magazine
    // fade out in the nav band and be replaced by THE NEW CRITIC, same height", 2026-10-15; style.css THE NAME INTO THE
    // BAND)
    // (the bird after CRITIC here too, the bird at the band's right gone — "Then move Critic over in the top band too", 2026-12-02;
    // the bird back between NEW and CRITIC since — "Move bird between NEW and Critic", 2026-12-02)
    // (the band's name without its medallion, which stands at the nav's right — "have medallion sit right of nav in band", 2026-12-13)
    + `<a class="op-tnc" href="#top" aria-hidden="true" tabindex="-1">${bandBlockWords(NAME_SP, false)}</a>`
    // (the name's bird at the band's top right once the band pins, the name at its left without it — "When band hits, move the
    // bird to the top right of the band, leaving just The New Critic in the top left", 2026-12-01; style.css THE BIRD AT THE
    // BAND'S RIGHT)
    + (NAME_BIRD ? `<a class="op-bird" href="#top" aria-hidden="true" tabindex="-1">${NAME_BIRD.svg}</a>` : '')
    // (the bird in it in miniature, as the opening name has it — "Keep bird in miniature in nav wordmark", 2026-10-16: a
    // box as wide as that name on its middle, the bird over its CRITIC; style.css THE BIRD BETWEEN NEW AND CRITIC)
    + ''
    + soc + `</div></div>`;
}
// (the bird in the window's bottom right corner since, 27 over its foot and 27 in from either side of the right gutter
// the rows leave — "Have sidebar closed as default. Have the bird in the bottom right corner with 27px spacing below
// and on sides", 2026-10-15: the swallow's body and its two cuts, the drawing's box its ink's; outside main, so nothing
// carries it; style.css THE BIRD IN THE CORNER)
// THE FOOTER (2026-11-02 — "Add a full footer that mimics the top band with the colophon on the left and the socials on the
// right", "include the wordmark"): the top banner again at the page's end, after main: THE NEW CRITIC at the name's size and
// margins, on the charcoal, and under it a band as tall as the top's, on the same stems (the socials at the left, the
// copyright in the middle and Est. at the right since — "In colophon move socials to left. Make copyright the center in inter. Move est to the right", 2026-11-05); the inline script reads the name's size and the band's margins off the page's head
// (style.css THE FOOTER)
function siteFooter() {
  const socials = [
    ['https://www.thenewcritic.com', 'Substack'],
    ['https://www.instagram.com/the_newcritic/', 'Instagram'],
    // (X after Instagram — "https://x.com/the_newcritic add this as an X link in the colophon", 2026-12-17)
    ['https://x.com/the_newcritic', 'X'],
    ['mailto:editors@thenewcritic.com', 'Email'],
  ].map(([href, label]) => `<a class="nc-foot__a" href="${href}"${href.startsWith('http') ? ' rel="noopener"' : ''}>${label}</a>`).join(', ');
  return `<i class="nc-vr" aria-hidden="true"></i><i class="nc-vr nc-vr--2" aria-hidden="true"></i><footer class="nc-foot" aria-label="Colophon">`
    // (the name out of the colophon, the line of socials, copyright and Est. alone under its rule — "Remove the wordmark from the footer", 2026-11-05)
    + `<div class="nc-foot__band"><p class="nc-foot__soc">${socials}</p><p class="nc-foot__copy"><span class="nc-foot__a nc-foot__date">Est. May 2025</span><span class="nc-foot__a nc-foot__tag">The Young American Magazine</span></p><p class="nc-foot__est"><span class="nc-foot__a">© The New Critic, Inc.</span></p></div>`
    // (the middle Est. May 2025 since — "swap out the tagline in the colophon for EST. MAY 2025", 2026-12-02)
    // (and at tablet width The Young American Magazine in its place, centred between the socials and the copyright —
    // "replace the est. with The Young American Magazine", 2026-12-21; style.css shows one or the other)
    // (the copyright at the right since, where Est. stood, and the middle The Young American's Magazine — "Replace EST
    // with the copyright, replace copyright with The Young American's Magazine", 2026-12-01)
    // (the name back, under the line and mirrored top to bottom — "Add the wordmark back to the footer under the colophon but mirror it vertically", 2026-11-06)
    + `<a class="nc-foot__name nc-foot__name--under" href="#top" aria-label="${escapeHtml(SITE_NAME)}" style="--nf-lwb: ${bandBlockLineW().toFixed(4)}">${bandBlockWords()}</a>`
    + `</footer><script>(function(){var f=document.querySelector('.nc-foot');if(!f)return;[].slice.call(document.querySelectorAll('body > .nc-vr')).reverse().forEach(function(v){document.body.insertBefore(v,document.body.firstChild);});var seat=function(){`
    + `var w=document.querySelector('a.content-name .content-name__block > .tnc-words'),b=document.querySelector('main .op-band');`
    + `if(w){var fs=parseFloat(getComputedStyle(w).fontSize);if(fs>0)f.style.setProperty('--nf-fs',fs+'px');}`
    // (the foot's name at the opening's size again, the opening's name with its bird again too — "Bring date back, move
    // medallion into wordmark like the footer", 2026-12-13; scaled by the two lines' widths while the opening's had none)
    + `if(b){var q=getComputedStyle(b),r=b.getBoundingClientRect();if(r.height){f.style.setProperty('--nf-h',r.height+'px');var H=innerHeight-r.height-54,op=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--op-s'))||0,s0=H>0?Math.max(0,(H-op)/H):1;[].forEach.call(document.querySelectorAll('body > .nc-vr'),function(v){v.style.setProperty('--nv-t',(r.height+27)+'px');v.style.setProperty('--nv-s',s0.toFixed(5));});}var l=q.getPropertyValue('--opb-navl'),e=q.getPropertyValue('--opb-soc-r');if(l)f.style.setProperty('--nf-l',l);if(e)f.style.setProperty('--nf-r',e);}`
    + `};seat();addEventListener('resize',function(){setTimeout(seat,250);});addEventListener('load',function(){setTimeout(seat,500);setTimeout(seat,1700);});document.addEventListener('newcritic:fit',function(){setTimeout(seat,0);});addEventListener('newcritic:fitdone',seat);var mb=document.querySelector('main .op-band');if(mb&&window.MutationObserver)new MutationObserver(seat).observe(mb,{attributes:true,attributeFilter:['style']});})();</script>`;
}
function cornerBird() {
  const birdSrc = (contentName().match(/<span class="content-name__bird"[\s\S]*?<\/svg><\/span>/) || [])[0] || '';
  const vb = (birdSrc.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) || []).slice(1).map(Number);
  const body = (birdSrc.match(/<path fill-rule="evenodd" d="[^"]+"/) || [])[0];
  const beak = (birdSrc.match(/<path class="beak-hole" d="[^"]+"/) || [])[0];
  const cut = (birdSrc.match(/<path d="[^"]+"(?=[^>]*\/><\/svg>)/) || [])[0];
  if (vb.length !== 2 || !body) return '';
  return `<a class="corner-bird" href="#top" aria-label="The New Critic — to the top of the front page" style="--cbd-ar: ${(vb[0] / vb[1]).toFixed(5)}"><svg viewBox="0 0 ${vb[0]} ${vb[1]}" focusable="false" aria-hidden="true">`
    + `${body} class="corner-bird__body"/>${beak ? `${beak.replace('class="beak-hole"', 'class="corner-bird__cut"')}/>` : ''}${cut ? `${cut} class="corner-bird__cut"/>` : ''}</svg></a>`;
}
// THE BIRD BETWEEN THE NAV AND THE LATEST (2026-10-16 — "Move the bird between the nav and the latest. Mirror it so it
// points to the right, Make it 40% smaller than current size"; out of the name, the name's words spaced as before it went
// in, "Leave, reset spacing"; facing left again since, "Have the bird face the other way again"): in the column's hold, its height six tenths of what the
// name's bird stood at — the name's C's foot plus the name's top, at the name's capital before its spacing was reset
// (data-k0, the capital's growth then, data-cbot, the C's foot in capitals); latest-rail.js sizes and seats it, style.css
// THE BIRD OVER THE LATEST
function railSwallow() {
  const src = (contentName().match(/<span class="content-name__bird"[\s\S]*?<\/svg><\/span>/) || [])[0] || '';
  const body = (src.match(/<path fill-rule="evenodd" d="([^"]+)"/) || [])[1];
  const beak = (src.match(/<path class="beak-hole" d="([^"]+)"/) || [])[1];
  const cut = (src.match(/<path d="([^"]+)"(?=[^>]*\/><\/svg>)/) || [])[1];
  const vb = (src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) || []).slice(1).map(Number);
  if (!body || !vb.length) return '';
  const cr = spacedWord('critic', LETTER_K), cap = +cr.svg.match(/viewBox="[^"]+ ([\d.]+)"/)[1];
  const c = cr.svg.match(/<path fill="currentColor" transform="([^"]+)" d="([^"]+)"\/>/);
  const ys = c[2].match(/-?\d*\.?\d+/g).map(Number).filter((_, i) => i % 2 === 1);
  const cBot = cap / 2 + (Math.max(...ys) - cap / 2) * ((WM_GROW.critic || {})[0] || 1);
  const [w, h] = vb;
  // (the user's own drawing since, assets/bird-column.svg, its paths in the ink as they stand — "Use this for the bird",
  // 2026-10-19; the name's bird's drawing only where that file is missing)
  const own = fs.existsSync(path.join(__dirname, 'assets', 'bird-column.svg')) ? fs.readFileSync(path.join(__dirname, 'assets', 'bird-column.svg'), 'utf8') : '';
  const ovb = (own.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) || []).slice(1).map(Number);
  if (own && ovb.length === 2) {
    const paths = (own.match(/<path\b[^>]*\/>/g) || []).map((pa) => pa.replace(/\sfill="[^"]*"/, '').replace('<path', '<path class="rail-swallow__body"')).join('');
    return `<span class="rail-swallow" aria-hidden="true" data-k0="${(bandBlockLineW() / bandBlockLineW(1.2)).toFixed(5)}" data-cbot="${(cBot / cap).toFixed(5)}" style="--sw-ar: ${(ovb[0] / ovb[1]).toFixed(5)}">`
      + `<svg viewBox="0 0 ${ovb[0]} ${ovb[1]}" overflow="visible" focusable="false">${paths}</svg></span>`;
  }
  return `<span class="rail-swallow" aria-hidden="true" data-k0="${(bandBlockLineW() / bandBlockLineW(1.2)).toFixed(5)}" data-cbot="${(cBot / cap).toFixed(5)}" style="--sw-ar: ${(w / h).toFixed(5)}">`
    + `<svg viewBox="0 0 ${w} ${h}" overflow="visible" focusable="false">`
    + (cut ? `<defs><mask id="rs-swallow-gap" maskUnits="userSpaceOnUse" x="-100" y="-100" width="${w + 200}" height="${h + 200}"><rect x="-100" y="-100" width="${w + 200}" height="${h + 200}" fill="#fff"/><path d="${cut}" fill="#000"/></mask></defs>` : '')
    + `<g><path class="rail-swallow__body" fill-rule="evenodd" d="${body}"${cut ? ' mask="url(#rs-swallow-gap)"' : ''}/>`
    + (beak ? `<path class="rail-swallow__beak" d="${beak}"/>` : '') + `</g></svg></span>`;
}
// THE BIRD BETWEEN NEW AND CRITIC (2026-10-16 — "The bird 10% bigger than the text of the The NEW CRITIC wordmark, with
// 20% more spacing between the words. The bird should be between THE NEW and CRITIC, the bird's beak overlapping with
// the W and the tail should pass under the left side of C but over the right side. I want to see the bird in Highlight
// color", then "Make bird 15% bigger, have the wing overlap the top of the W. keep the current angle of the bird", "Make
// bird centered vertically in the letters", "Move the bird so that the little bit of black at the top of the W is
// hidden", "That bird beak notch should be charcoal tho and the wing gap should be clear", "Show this on the site",
// "Make bird 10% smaller", "I want the wing gap to be clean"): the swallow as the mock (exports/mocks/
// make-bird-weave.js) set it — 1.1 × 1.15 × 0.9 the capitals tall, upright as the site draws it, on the letters'
// middle, its wings on the middle of the space between W and C, the opening name's
// words a fifth further apart than the drawing's word space (NAME_SPACE). Drawn over CRITIC in CRITIC's own units, its
// body in the ink (in the highlight till "Make bird Black and add a 1px outlin in white to letters where the bird
// overlaps"; the letters red for a while, "Turn bird to black and wordmark to red", "Revert to black wordmark red
// bird") with the wing gap masked clean through it, the beak's notch in white, edged in white where it crosses the
// letters, and hidden
// where the C's left half stands, so the tail runs under that side and over the right. The band's name carries it in
// miniature ("Keep bird in miniature in nav wordmark"); ID keeps each copy's masks its own. style.css THE BIRD BETWEEN
// NEW AND CRITIC.
const NAME_SPACE = 1.2;
function nameSwallow(id = 'cn') {
  const src = (contentName().match(/<span class="content-name__bird"[\s\S]*?<\/svg><\/span>/) || [])[0] || '';
  const body = (src.match(/<path fill-rule="evenodd" d="([^"]+)"/) || [])[1];
  const beak = (src.match(/<path class="beak-hole" d="([^"]+)"/) || [])[1];
  const cut = (src.match(/<path d="([^"]+)"(?=[^>]*\/><\/svg>)/) || [])[1];
  if (!body) return '';
  const cr = spacedWord('critic', LETTER_K), cap = +cr.svg.match(/viewBox="[^"]+ ([\d.]+)"/)[1];
  const c = cr.svg.match(/<path fill="currentColor" transform="([^"]+)" d="([^"]+)"\/>/);
  const xs = c[2].match(/-?\d*\.?\d+/g).map(Number).filter((_, i) => i % 2 === 0);
  const cLo = Math.min(...xs), cHi = Math.max(...xs);
  // (the mock's measure: capitals 600 tall, the drawing's C from 2675.2, the words 1.2 × 216 apart, the bird's drawing
  // 732.23 tall in its file's box from (-1.82, -1.86) and 728.84 tall in ink, its upper wing's tip 242 in)
  const u = cap / 600, k = 600 * 1.1 * 1.15 * 0.9 / 732.23, cMock = 2675.2 + 2 * 0.2 * 216;
  // (its wings on the middle of the space between W and C since — "I want to see the bird with wings halfway between W
  // and C", 2026-10-16: the line from wing tip to wing tip, the drawing's (235.88, 0.14) to (362.56, 728.37), its middle
  // 299.22 across, on the gap's middle; a little left for a while before, "Move the bird slightly left", "like 3%")
  // (as far over W's top as under C's foot since — "have the space between the top wing and the top of W be the same as
  // the space between the bottom wing and the bottom of the C", 2026-10-16: the C 3% grown about the capitals' middle,
  // so its foot a little under the baseline; cBot, data-c-bot, for latest-rail.js swallowTlm too)
  const ys = c[2].match(/-?\d*\.?\d+/g).map(Number).filter((_, i) => i % 2 === 1);
  const cBot = cap / 2 + (Math.max(...ys) - cap / 2) * ((WM_GROW.critic || {})[0] || 1);
  // (38 of the mock's units right of the gap's middle since — "move bird 5 mock units right", "Move another 5 units
  // right", "Move another 8 units", "Move 5 units right", "Move another 5 units right", "Move the bird 5 units right",
  // "move another 5 units", 2026-10-16)
  const axisX = cLo - NAME_SPACE * WM_SPACE * cap / 2 + 38 * u, ks = k * u;
  const bx = axisX - 299.22 * ks, by = -(728.23 * ks - cBot) / 2 - 0.14 * ks;
  const tf = `translate(${bx.toFixed(2)} ${by.toFixed(2)}) scale(${ks.toFixed(5)})`;
  const half = (cLo + cHi) / 2 - 20 * u;
  // (the wing gap's width in the drawing's units, twice its area over its outline's length, ~5.9; the body's outer edge,
  // its first subpath — the second is the beak's notch)
  const GAP_W = 6, outer = (body.match(/M[^M]*/) || [body])[0];
  const big = `x="-${cap * 4}" y="-${cap}" width="${cap * 8}" height="${cap * 3}"`;
  return `<span class="cn-swallow" aria-hidden="true" style="width: ${cr.ar.toFixed(4)}em"><svg viewBox="0 0 ${(cr.ar * cap).toFixed(2)} ${cap}" overflow="visible" focusable="false">`
    + `<defs><mask id="${id}-swallow-under" maskUnits="userSpaceOnUse" ${big}><rect ${big} fill="#fff"/>`
    // (and a wing gap's width either side of it, so the tail stops short of the C's left half and starts again past it
    // — "Have that gap on either side of the C intersection too", 2026-10-16: GAP_W, the drawing's wing gap)
    + `<path transform="${c[1]}" d="${c[2]}" fill="#000" stroke="#000" stroke-width="${(2 * GAP_W * ks).toFixed(2)}" stroke-linejoin="round" clip-path="url(#${id}-swallow-cl)"/></mask>`
    + `<clipPath id="${id}-swallow-cl"><rect x="-${cap * 4}" y="-${cap}" width="${(half + cap * 4).toFixed(2)}" height="${cap * 3}"/></clipPath>`
    + (cut ? `<mask id="${id}-swallow-gap" maskUnits="userSpaceOnUse" x="-100" y="-100" width="900" height="930"><rect x="-100" y="-100" width="900" height="930" fill="#fff"/><path d="${cut}" fill="#000"/></mask>` : '')
    + `<clipPath id="${id}-swallow-ink"><path class="cn-swallow__fly" transform="${tf}" clip-rule="evenodd" d="${body}"/></clipPath></defs>`
    // (the bird black since, edged a pixel in white where it crosses the letters — "Make bird Black and add a 1px outlin
    // in white to letters where the bird overlaps", "Should trace the outline of the beak and the tail", 2026-10-16: the
    // bird's own outline, clipped to the W's and the C's ink, where it runs over them (under the mask, so not under the
    // C's left half; the C's own outline where the tail runs under it gone since, "Remove outline on C except tail"). As
    // wide as the wing gap since, the bird's outer edge alone, not the beak's notch — "Have the outline be as wide as the
    // wing gap", "don't do this for the beak notch, just the beak": GAP_W, in the drawing's units, so it grows with it;
    // drawn under the bird twice that wide since, so all of it stands outside the bird — "Outline shouldn't cut into
    // bird itslef")
    // (round the whole bird since, not clipped to the letters — clipped there, the letters' own soft edge showed as a
    // hairline along it, and on the white page it is unseen — "Make sure that the outline around the bird covers any
    // harilines"; pointed at the beak's and the tail's tips for a while, then halfway — "I'd like the outlines to mimic
    // the points of the beak and tails", "Make outlines somewhere between their pointiness now and the last round" —
    // and round again since, "Revert to pre-pointy outlines", 2026-10-16)
    + `<g mask="url(#${id}-swallow-under)"><g class="cn-swallow__edge" fill="none">`
    + `<path class="cn-swallow__fly" transform="${tf}" d="${outer}" stroke-width="${2 * GAP_W}" stroke-linejoin="round"/></g></g>`
    + `<g mask="url(#${id}-swallow-under)"><g class="cn-swallow__fly" transform="${tf}" data-axis-x="${axisX.toFixed(2)}" data-c-bot="${cBot.toFixed(2)}">`
    + `<path class="cn-swallow__body" fill-rule="evenodd" d="${body}"${cut ? ` mask="url(#${id}-swallow-gap)"` : ''}/>`
    + (beak ? `<path class="cn-swallow__beak" d="${beak}"/>` : '')
    + `</g></g>`
    + `<g class="cn-swallow__tlm" clip-path="url(#${id}-swallow-ink)"></g></svg></span>`;
}
function contentNameBlock() {
  const cn = contentName();
  if (!cn) return '';
  // (THE LAST MAGAZINE under CRITIC since, as wide as CRITIC, a fifth of a capital under it — "Move the last magazine
  // below Critic", 2026-10-14: --cn-tlmk its capital in the name's; style.css THE LAST MAGAZINE UNDER CRITIC)
  const tlmK = TLM_WORDS ? spacedWord('critic', LETTER_K).ar / tlmLineW() : 0;
  const words = !TLM_WORDS ? bandBlockWords() : bandBlockWords().replace(/(<span class="tnc-words__grp)("><span class="tnc-words__row">)((?:(?!<span class="tnc-words__grp)[\s\S])*)$/,
    (m, a1, a2, rest) => `${a1} tnc-words__grp--critic${a2}${rest.replace(/<\/span><\/span>$/, `</span><span class="content-name__tlm" aria-label="${escapeHtml(SITE_TAGLINE)}">${tlmWords()}</span></span>`)}`);
  // (the bird back between NEW and CRITIC since — "Move bird between NEW and Critic", 2026-12-02; the lines below
  // unused, kept for the record)
  // (THE BIRD AFTER CRITIC — "Move critic to the other side of bird in the top band", 2026-12-02: the opening name
  // reads THE NEW CRITIC and then the bird, half a word space after CRITIC, NEW to CRITIC a whole one; its line half a
  // space longer for it, so it refits its room. The band's and the foot's names keep the bird between NEW and CRITIC)
  const after = NAME_BIRD ? NAME_BIRD.svg.replace('class="tnc-bird"', 'class="tnc-bird tnc-bird--after"') : '';
  const words2 = !NAME_BIRD ? words : words.replace(NAME_BIRD.svg, '')
    .replace(/(tnc-words__grp--critic"><span class="tnc-words__row">[\s\S]*?<\/svg>)/, (m) => m + after);
  const lw = bandBlockLineW() + (NAME_BIRD ? 0.5 * NAME_SP * WM_SPACE : 0);
  return cn.replace('<a class="content-name content-name--stamp"', '<a class="content-name content-name--stamp content-name--block"')
    .replace(/<\/a>$/, `<span class="content-name__block" style="--cn-lwb: ${bandBlockLineW().toFixed(4)}; --cn-lwbn: ${bandBlockLineW(NAME_SP, false).toFixed(4)}; --cn-lwb0: ${bandBlockLineW().toFixed(4)}; --cn-tlmk: ${tlmK.toFixed(5)}">${words}</span></a>`);
}
function contentName() {
  const TNC_MARK = TNC_BOX;
  if (!TNC_MARK) return '';
  const caps = (w) => spacedWord(w, LETTER_K).ar;
  // (THE NEW tapering to the bird and CRITIC growing from it for a while, 15% then 8% — "Have THE NEW grow smaller
  // ... Then the opposite for CRITIC", "Reduce this effect to 8%" — and level again since, 2026-10-14: "Revert the
  // steps in the letters")
  const ar = TNC_MARK.w / TNC_MARK.h; // (the bird three quarters taller than the letters, then a quarter bigger again — "I want bird to be 75% bigger than letters", "Make the bird 25% bigger")
  // (the box, its outline's outer edge, half as tall again as the letters since 2026-10-14 — "Make the bird box only
  // 50% bigger than letters": the drawing's height the box's over the box's share of it, read off #box)
  const boxM = fs.readFileSync(path.join(__dirname, 'assets', 'mark-bird-box.svg'), 'utf8').match(/<path id="box"[^>]*stroke-width="([\d.]+)"[^>]*d="M[\d.]+ ([\d.]+)H[\d.]+V([\d.]+)/);
  const BOX_K = boxM ? 1.5 * TNC_MARK.h / (+boxM[3] - +boxM[2] + +boxM[1]) : 1.75 * 1.25;
  // (the bird a tenth smaller since 2026-10-14 — "Make bird 10% smaller": the band as tall as it stood, BOX_K, the
  // gaps either side of the bird as they were, the letters a little bigger for the room it gives back)
  const BIRD_K = BOX_K * 0.9;
  // (THE half the size of NEW and CRITIC since, with a line under the whole word — "Make The 50% of the size of NEW
  // and CRITIC. Add a line underneath it, like in older repo with the blockier wordmark": as the LODÉHO name had it,
  // 2026-10-08, a gap of a stroke and a line a stroke deep under the letters; THE_K; style.css, THE HALF SIZE)
  // (three quarters since — "make THE 75% of the height of NEW"; half again since, a line over it as well as under,
  // the letters between at the same gap from each — "I want THE to have a overline as well as an underline, reduce
  // size accordingly")
  // (THE_K 0.75 * 0.8 till 2026-10-14: and back to three quarters, the line under it alone — "Revert overline on THE"; a fifth smaller since, "Make THE 20% smaller")
  const THE_K = 1; // (as tall as NEW since 2026-10-14 — "Make THE the same size as NEW")
  // (the gaps either side of the bird a quarter less than THE's to NEW's since — "reduce the gaps between W and C and
  // bird by 25%": the line still the column's width, the letters a little bigger for it; BIRD_GAP, --cn-gap)
  const BIRD_GAP = 1; // (and the gaps either side of the bird THE's to NEW's again since 2026-10-14 — "Have the space on either side of the bird match the space between the and new")
  // (one red block behind THE NEW and the bird's head since 2026-10-14 — "Have the red only stretch to to the left edge
  // of the wings, including the wing gap. Have the right edge include THE and NEW in one red box": half as tall again
  // as the letters, a quarter of a capital clear of THE on its left as above and below, its right edge on the upper
  // wing's leftmost ink, 159.43 of the drawing's units, so the wings and the tail fly out of it over the ground;
  // --cn-red-w its width in capitals, style.css THE RED BLOCK; CRITIC as far from the column's right edge as THE from
  // its left since — "Have the margin of critic match the margin of THE": RED_PAD on both ends of the span)
  // (and a tenth more room round the words and the bird since 2026-10-14 — "Add 10% more space around the words and bird
  // between the words": AIR_K on the band's ends, its air over and under the letters (--cn-band, the band's height in
  // capitals) and every gap between the words and the bird)
  const AIR_K = 1.1, GAP = WM_SPACE * AIR_K;
  // (the band a tenth taller than the bird since, so the bird has air over and under it too — "Also on top and below
  // bird too": a twentieth of its height each way, the letters on the band's middle with it)
  const RED_PAD = 0.25 * AIR_K, WING_L = 159.43, BAND_H = BOX_K * AIR_K;
  // (the disc under the bird through the beak's tip and both wing tips since 2026-10-14 — "Make the Circle touch Wing
  // tips and beak": the circle through (0.19, 414.34), (235.88, 0.14) and (362.56, 728.37), the drawing's three tips;
  // it runs a little past the beak and well past the tail's tip, so the bird's place in the line is widened by what
  // it overhangs either side (--cn-ring-l, --cn-ring-r, in capitals) and the gaps still meet ink)
  // (an upright ellipse through the tail's tip too for a while — "Make it oblong so that it also touches the tail" —
  // then the circle again, 2026-10-14: "Revert the oblong circle back to perfect circle"; and straight since, the
  // crescent's border two lines, from the upper wing's tip to the beak's and on to the lower wing's — "Draw a straight
  // line from the wing tip to the beak", "As the border of the crescent": nothing past the drawing's sides, so no
  // overhang to widen the bird's place by)
  const TIPS = { up: [235.88, 0.14], beak: [0.19, 414.34], low: [362.56, 728.37] };
  const ringL = 0, ringR = 0;
  // (the wedge's point on the middle of T's stem since — "Extend the lines from the wing tips to the center of the stem
  // of T", "Rather than the beak", 2026-10-14: the stem's middle across, read off the T's ink below two thirds of its
  // height, and halfway down it from under the bar (the T's lowest ink at its bar's ends) to the baseline; carried
  // into the bird's drawing units by the line's own measure — THE from RED_PAD, then NEW and the bird a GAP apart, the
  // bird BIRD_K capitals tall on the letters' middle)
  // (the stem's middle of a word's letter, as spacedWord sets it: across, the middle of its ink below two thirds of
  // its height; down, halfway from under its bar (its lowest ink at the bar's ends) to the baseline; in capitals from
  // the word's left and top)
  const stemMid = (word, idx, side) => {
    const svgW = WORDMARK_WORDS[word], vbW = svgW.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    const subs = svgW.match(/ d="([^"]+)"/)[1].match(/M[^M]*/g).map((sp) => {
      const n = sp.match(/-?\d*\.?\d+/g).map(Number), pts = [];
      for (let t = 0; t < n.length; t += 2) pts.push([n[t], n[t + 1]]);
      return { pts, lo: Math.min(...pts.map((q) => q[0])), hi: Math.max(...pts.map((q) => q[0])) };
    }).sort((a, b) => a.lo - b.lo);
    const L = [];
    subs.forEach((q) => { const z = L[L.length - 1]; if (z && q.lo < z.hi) { z.pts = z.pts.concat(q.pts); z.hi = Math.max(z.hi, q.hi); } else L.push({ pts: q.pts, lo: q.lo, hi: q.hi }); });
    let dx = 0;
    for (let i = 1; i <= idx; i++) dx += (LETTER_K - 1) * (L[i].lo - L[i - 1].hi);
    const T = L[idx].pts, ys = T.map((q) => q[1]), top = Math.min(...ys), bot = Math.max(...ys), w = L[idx].hi - L[idx].lo;
    const stem = T.filter((q) => q[1] > top + 0.6 * (bot - top));
    const sx = (side === 'right' ? Math.max(...stem.map((q) => q[0])) : (Math.min(...stem.map((q) => q[0])) + Math.max(...stem.map((q) => q[0]))) / 2) + dx;
    const bar = Math.max(...T.filter((q) => q[0] < L[idx].lo + 0.15 * w || q[0] > L[idx].hi - 0.15 * w).map((q) => q[1]));
    return [(sx - vbW[0]) / vbW[3], ((bar + bot) / 2 - vbW[1]) / vbW[3]];
  };
  // (carried into the bird's drawing units by the line's own measure — THE from RED_PAD, then NEW, the bird and
  // CRITIC a GAP apart, the bird BIRD_K capitals tall on the letters' middle)
  const birdL = RED_PAD + THE_K * caps('the') + GAP + caps('new') + BIRD_GAP * GAP + ringL;
  const toBird = ([ex, ey]) => [+((ex - birdL) * TNC_MARK.h / BIRD_K).toFixed(2), +((ey - (0.5 - BIRD_K / 2)) * TNC_MARK.h / BIRD_K).toFixed(2)];
  // (the left wedge's point on the stem's near side since, the side toward the bird, as the right one's on the outer
  // C's — "point should look the same on either side of T and C")
  const tThe = stemMid('the', 0, 'right'), tCritic = stemMid('critic', 3);
  // (each point run the same hair into its letter, an eightieth of the cap, so both meet the ink alike — "point should
  // look the same on either side of T and C")
  const TIP_IN = 0.0125;
  const TEE = toBird([RED_PAD + THE_K * tThe[0] - TIP_IN, tThe[1]]);
  // (and the same on the bird's other side since — "do the same on the other side of the T": the wedge from the wing
  // tips to the middle of the stem of CRITIC's T, over everything right of the bird between its two lines)
  // (its point at the outer C's edge since, at the T's stem's height — "Should go the Edge of C" — first its far side,
  // then its near one, the side the rest of the word stands by: "Should connect to the other side of C the near side")
  const cEdge = (() => {
    // (the letter's ink sampled along its curves, so a curve's handles, which stand out past the ink, are not taken
    // for its edge)
    const svgW = WORDMARK_WORDS.critic, vbW = svgW.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    const subs = svgW.match(/ d="([^"]+)"/)[1].match(/M[^M]*/g).map((sp) => {
      const toks = sp.match(/[MLCZ]|-?\d*\.?\d+/gi); let cmd = 'M', q = 0, cur = null, lo = Infinity, hi = -Infinity;
      const see = (x) => { lo = Math.min(lo, x); hi = Math.max(hi, x); };
      while (q < toks.length) {
        if (/[MLCZ]/i.test(toks[q])) { cmd = toks[q++].toUpperCase(); if (cmd === 'Z') continue; }
        if (cmd === 'C') {
          const [x1, , x2, , x3, y3] = toks.slice(q, q + 6).map(Number); q += 6;
          for (let t = 0; t <= 1; t += 0.05) { const u = 1 - t; see(u * u * u * cur[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3); }
          cur = [x3, y3];
        } else { cur = [+toks[q], +toks[q + 1]]; q += 2; see(cur[0]); if (cmd === 'M') cmd = 'L'; }
      }
      // (rlo, rhi: every number of the subpath, handles and all, as spacedWord groups and spaces the letters by)
      const nums = sp.match(/-?\d*\.?\d+/g).map(Number).filter((v, k) => k % 2 === 0);
      return { lo, hi, rlo: Math.min(...nums), rhi: Math.max(...nums) };
    }).sort((a, b) => a.rlo - b.rlo);
    const L = []; subs.forEach((q) => { const z = L[L.length - 1]; if (z && q.rlo < z.rhi) { z.rhi = Math.max(z.rhi, q.rhi); z.lo = Math.min(z.lo, q.lo); } else L.push({ ...q }); });
    let dx = 0; for (let q = 1; q < L.length; q++) dx += (LETTER_K - 1) * (L[q].rlo - L[q - 1].rhi);
    return (L[L.length - 1].lo + dx - vbW[0]) / vbW[3];
  })();
  const TEE_R = toBird([birdL + BIRD_K * ar + ringR + BIRD_GAP * GAP + cEdge + TIP_IN, tCritic[1]]);
  const span = 2 * RED_PAD + THE_K * caps('the') + caps('new') + caps('critic') + BIRD_K * ar + ringL + ringR + (1 + 2 * BIRD_GAP) * GAP;
  const redW = RED_PAD + THE_K * caps('the') + GAP + caps('new') + BIRD_GAP * GAP + BIRD_K * WING_L / TNC_MARK.h;
  // (the breaks in the box's outline cut out of it rather than painted over it in the ground, which left the outline's
  // edges showing through as hairlines — "Seeing hairlines around gaps": the cuts a mask on the outline)
  let markBody = TNC_MARK.body;
  const boxSrc = TNC_MARK === TNC_BOX ? fs.readFileSync(path.join(__dirname, 'assets', 'mark-bird-box.svg'), 'utf8') : '';
  const cutsD = (boxSrc.match(/<path id="cuts"[^>]*\sd="([^"]+)"/) || [])[1];
  if (cutsD) {
    markBody = `<defs><mask id="cuts-out" maskUnits="userSpaceOnUse" x="-50" y="-50" width="${TNC_MARK.w + 100}" height="${TNC_MARK.h + 100}"><rect x="-50" y="-50" width="${TNC_MARK.w + 100}" height="${TNC_MARK.h + 100}" fill="#fff"/><path d="${cutsD}" fill="#000"/></mask></defs>`
      + markBody.replace(/(<path[^>]*style="[^"]*stroke: currentColor[^"]*")\/>/, '$1 mask="url(#cuts-out)"/>')
        .replace(`<path d="${cutsD}" style="fill: var(--nc-stamp-ground, #FDFDFB)"/>`, '');
  }
  // (the hole in the beak filled in the box's charcoal — "Make this hole in the beak charcoal fill", 2026-10-13: the
  // bird's outline's one inner subpath laid under the bird, .beak-hole)
  const birdD = (boxSrc.match(/<path id="bird"[^>]*\sd="([^"]+)"/) || [])[1] || '';
  const holeD = (birdD.match(/M[^M]*/g) || []).slice(1).join('');
  if (holeD) markBody = markBody.replace(/<path[^>]*fill-rule="evenodd"/, (m) => `<path class="beak-hole" d="${holeD}" style="fill: currentColor"/>` + m);
  // (the red block's edge round the wings' left side — "The block should wrap and fill the edges of the wings", "just on
  // the left side tho", 2026-10-14: assets/mark-bird-wrap.svg, under the bird, .red-wrap)
  const wrapFile = path.join(__dirname, 'assets', 'mark-bird-wrap.svg');
  const wrapD = fs.existsSync(wrapFile) ? (fs.readFileSync(wrapFile, 'utf8').match(/<path id="wrap"[^>]*\sd="([^"]+)"/) || [])[1] : '';
  if (wrapD) markBody = markBody.replace(/<path class="beak-hole"|<path[^>]*fill-rule="evenodd"/, (m) => `<path class="red-wrap" d="${wrapD}" style="fill: var(--nc-mark, #FDFDFB)"/>` + m);
  // (its middle on the middle of the bird's height since, 364.26, halfway between the wing tips — "Make red circle
  // centered in height of bird")
  // (a ring under the bird — "Add a circle like this under the bird ... Circle should be highlight color", 2026-10-14,
  // from the user's drawing of the swallow over a thin circle: its middle a little behind the head, on the beak's
  // height, its edge just past the beak on the left, under the tail's root on the right, a fifth of the bird's height
  // in from its top and a tenth from its foot; a thin line, 5 of the drawing's units; .bird-ring, under the bird)
  // (only the disc's part left of the bird since, a crescent — "Only have the left part of the bird be red, so the
  // crescent", 2026-10-14: the disc clipped to the ground left of the wings, the wrap's outline (mark-bird-wrap.svg)
  // run out past the disc's left edge)
  // (its ends run on past the drawing's top and foot, so the disc's own edge, not the clip, rounds the crescent's tips)
  const ringClip = wrapD ? wrapD.replace(/^M100 0L([\d.]+) 0/, 'M-9000 -40L$1 -40L$1 0').replace(/L([\d.]+) 728\.84L100 728\.84Z$/, 'L$1 728.84L$1 770L-9000 770Z') : '';
  markBody = markBody.replace(/<path class="red-wrap"|<path class="beak-hole"|<path[^>]*fill-rule="evenodd"/, (m) => (ringClip ? `<clipPath id="ring-clip"><path d="${ringClip}"/></clipPath>` : '') + (ringClip ? `<clipPath id="ring-clip-r"><path clip-rule="evenodd" d="M-9000 -40H9000V770H-9000Z${ringClip}"/></clipPath><path class="bird-ring" d="M${TIPS.up.join(' ')}L${TEE_R.join(' ')}L${TIPS.low.join(' ')}L100 ${TIPS.low[1]}L100 ${TIPS.up[1]}Z" clip-path="url(#ring-clip-r)" style="fill: var(--nc-mark, #FDFDFB)"/>` : '') + `<path class="bird-ring" d="M${TIPS.up.join(' ')}L${TEE.join(' ')}L${TIPS.low.join(' ')}L800 ${TIPS.low[1]}L800 ${TIPS.up[1]}Z" fill="none"${ringClip ? ' clip-path="url(#ring-clip)"' : ''} style="stroke: var(--nc-mark, #FDFDFB)" stroke-width="0"/>` + m);
  const bird = `<span class="content-name__bird" aria-hidden="true"><svg viewBox="0 0 ${TNC_MARK.w} ${TNC_MARK.h}" preserveAspectRatio="xMidYMid meet" focusable="false" overflow="visible">${markBody.replace(/\bid="([^"]+)"/g, 'id="$1-cn"').replace(/url\(#([^)]+)\)/g, 'url(#$1-cn)').replace(/ class="band-logo__shield band-logo__frame"/g, '')}</svg></span>`;
  // (the box's outline in caps of the name, for THE's line — "I want the underline of THE to match width of outline")
  const boxStroke = +((boxSrc.match(/<path id="box"[^>]*stroke-width="([\d.]+)"/) || [])[1] || 0);
  // (the column's stamp over the content too since — "Make that side wordmark/logo the center wordmark logo too",
  // 2026-10-14: the bird over THE NEW CRITIC, as the column has it, the bird as tall as it stood in the line (BIRD_K
  // of the line's capital, --cns-k the stamp's capital in the line's), the stamp on the column's middle; style.css THE
  // STAMP OVER THE CONTENT)
  return `<a class="content-name content-name--stamp" href="#top" aria-label="The New Critic — to the top of the front page" style="--cn-line: ${boxStroke ? (boxStroke / TNC_MARK.h * BIRD_K).toFixed(5) : 0.0625}; --cn-span: ${span.toFixed(4)}; --cn-red-w: ${redW.toFixed(4)}; --cn-red-pad: ${RED_PAD}; --cn-gap: ${GAP.toFixed(4)}; --cn-ring-l: ${ringL.toFixed(4)}; --cn-ring-r: ${ringR.toFixed(4)}; --cn-band: ${BAND_H.toFixed(4)}; --cn-bgap: ${BIRD_GAP}; --cn-bird: ${BIRD_K}; --bird-ar: ${ar.toFixed(4)}"><span class="content-name__line"><span class="content-name__stamp" style="--cns-k: ${(BIRD_K / 2.6022).toFixed(5)}">${bird}${stampWords()}</span></span></a>`;
}
function bandWord(word) {
  const svg = WORDMARK_WORDS[word];
  const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1].split(/\s+/).map(Number);
  return svg.replace(/ data-dip="[\d.]+"/, '').replace(/^<svg xmlns="[^"]*"/,
    `<svg class="band-logo__line" aria-hidden="true" focusable="false" style="width:${(vb[2] / vb[3]).toFixed(4)}em;height:1em"`);
}
// THE COLOPHON'S NAME ACROSS (2026-10-06 — "Why is Critic in the Colophon
// smaller than THE NEW?"): the colophon sets the whole name — the bird
// (1.66 caps tall at the shield's width to its height — 4.5:5, so 1.494
// across, till 2026-10-07), THE, NEW and CRITIC, 0.6226
// of a cap apart — to the window's width, so its size is the width over
// how many caps wide the name is. That count was written into style.css
// (14.378) and went stale when the drawing widened: the row overran, the
// grid squeezed CRITIC's column and its drawing shrank to fit. It is now
// read off the drawing and stated on :root as --colo-span.
const COLO_SPAN = (() => {
  const capsAcross = (w) => {
    const vb = WORDMARK_WORDS[w].match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    return vb[2] / vb[3];
  };
  // (the bird 1 cap tall in the colophon since 2026-10-07 — "Stamp in colophon should be the same height as the words" — where it was 1.66)
  // (and 1.03 of a cap since 2026-10-09 — "Make bird 3% bigger, keeping margins the same": the row a thirtieth of
  // the bird's width wider, its gaps as they were; style.css, THE BIRD BETWEEN THE NEW AND CRITIC IN THE COLOPHON TOO)
  return (1.03 * (TNC_MARK ? TNC_MARK.w / TNC_MARK.h : SHIELD.ar) + 3 * 0.6226 + 3 * Math.max(0, WM_SPACE - 0.6226) - 0 /* the diamond's point on its box's edge: no ink inset, 2026-10-07 */ + capsAcross('the') + capsAcross('new') + capsAcross('critic')).toFixed(4);
})();
// The band's name, THE, NEW and CRITIC, in caps across: the words, the two
// spaces between them (27 at the 54.21 cap, or the drawing's own where that
// is wider) and the 0.248 of slack the band's old 10.89 carried over the
// traced drawing's 9.646 and its two 0.498s. Under the width where the cap
// reaches 54.21, the name takes the band less its 655 of air, words and bird.
const BAND_SPAN = (() => {
  const capsAcross = (w) => {
    const vb = WORDMARK_WORDS[w].match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    return vb[2] / vb[3];
  };
  return (capsAcross('the') + capsAcross('new') + capsAcross('critic') + 2 * Math.max(27 / 54.21, WM_SPACE) + 0.248).toFixed(4);
})();
const WM_ROOT_VARS = `--colo-span:${COLO_SPAN};--band-span:${BAND_SPAN};--wm-space:${WM_SPACE.toFixed(4)};--bird-ar:${(STAMP_FRAME || SHIELD).ar.toFixed(4)}`;
// The band's bird in a 4.5:5 outline ("put bird in 4.5:5 outline matching
// the roughness of the bird"): a rectangle drawn inside the bird's own
// filter group, so the same turbulence roughens its edges. In the bird's
// units: its box is 323.28 × 340.76 about (224.99, 250); the outline's
// stroke is 12, 30 clear of the bird at the sides, and its outer edge
// stands 4.5 wide to 5 tall.
const BAND_FRAME = (() => {
  const cx = 63.35 + 323.28 / 2, cy = 79.62 + 340.76 / 2, sw = 12;
  // (as tall as it stood at 4.5:5, and the shield's width to that height
  // since 2026-10-07 — THE BIRD IN A SHIELD)
  const ho = (323.28 + 2 * (30 + sw)) * 5 / 4.5, wo = ho * SHIELD.ar;
  const r = n => +n.toFixed(2);
  return { sw, wo: r(wo), ho: r(ho), x: r(cx - wo / 2), y: r(cy - ho / 2), cx, cy };
})();
// THE BIRD IN A SHIELD (2026-10-07, at the user's word — "Use this as the
// shape. Keep the bird as is", with a drawing of the swallow on a shield):
// the shield (THE SHIELD, above) fills the bird's box, in the ink, with the
// bird cut out of it by a mask so the ground shows through as the bird —
// white in charcoal on the light page — set where the drawing sets it: its
// middle 0.525 across and 0.464 down the shield, 0.796 of its width. Inside
// the bird's filter group, so the stamp's turbulence roughens both.
// latest-rail.js seats the shield where it seated the seal.
// (Before it the same day: a diamond — "Put the bird in a diamond shaped
// background", "wider than it is tall", "30% bigger" — then a seal traced
// from a carved one — "give the bird a background/outline like this", its
// outline "exactly", gaps in its ring, "slightly taller", "slightly wider",
// then filled, the bird reversed, its divots softened. assets/
// seal-outline.svg keeps that seal.)
const BAND_SHIELD = (() => {
  const F = BAND_FRAME, k = F.wo / SHIELD.w, r = n => +n.toFixed(4);
  // (in the box the bird stands in the middle, 0.796 of the box's width as
  // it was of the shield's; in the shield it stood 0.525 across and 0.464
  // down, where the drawing set it)
  const bx = F.x + 0.5 * F.wo, by = F.y + 0.5 * F.ho, s = 0.796 * F.wo / 323.28;
  return {
    d: SHIELD.d,
    T: `translate(${r(F.x)} ${r(F.y)}) scale(${r(k)})`,
    birdT: `translate(${r(bx)} ${r(by)}) scale(${r(s)}) translate(-224.99 -250)`,
  };
})();
function bandLogoHtml(id = 'band', cls = '') {
  if (STAMP_FRAME && STAMP_FRAME.bird) {
    // THE BIRD IN THE DRAWN BOX (2026-10-08, "I want the bird to be in a box
    // of this shape. The bird and border should be in the highlight color,
    // with black below the wings filled in and white above the wings filled
    // in"): the box, its bird and the fills all traced from the user's
    // picture (assets/stamp-frame.svg); the white and the charcoal fixed, the
    // same on the page's light side and its dark one, the border in the
    // highlight; the bird charcoal for a few minutes ("Fill in the whole
    // bird with the charcoal"), then — "Keep bird highlight color/make stamp
    // fill all charcoal, invert on dark theme" — the bird the highlight
    // again and the whole inside of the box in the ink, charcoal on the
    // light side and light on the dark (#below kept in the file, unused)
    const FR = STAMP_FRAME;
    // (the colours flipped since — "Flip the colors so that bird is highlight color, and outline right half color
    // is the opposite of theme background": the bird in the highlight, the border and the right of the box in the
    // ink, charcoal on the light side and white on the dark, the left of the box in the page's own ground,
    // --nc-stamp-ground in style.css)
    const boxed = `<svg class="band-logo__bird" aria-hidden="true" focusable="false" viewBox="0 0 ${FR.w} ${FR.h}" overflow="visible">`
      // (the fill to the border's midline, so its edge lies under the border: traced on its own, the counter's
      // edge and the border's inner one left a hairline between them — "Make sure there are no hairlines")
      + `<path class="band-logo__counter" d="${FR.under || FR.counter}" style="fill: var(--nc-stamp-ground, #FDFDFB)"/>`
      // (the bird clipped to the fill's edge, halfway under the border)
      + `<clipPath id="band-box-${id}">${FR.under || FR.outer ? `<path d="${FR.under || FR.outer}"/>` : `<rect x="0" y="0" width="${FR.w}" height="${FR.h}"/>`}</clipPath>`
      // (the right of the box behind the bird — "Set the right half of the image, behind the bird's wings to
      // highlight color", "highlight should reach all the way to wings": #half, everything right of a line up the
      // wings' middle, so the gaps between the feathers on their right are filled, "only to the right" — clipped
      // to the fill's edge like the bird)
      + (FR.half ? `<path class="band-logo__half" d="${FR.half}" fill="currentColor" clip-path="url(#band-box-${id})"/>`
        : `<rect class="band-logo__half" x="${FR.w / 2}" y="0" width="${FR.w / 2}" height="${FR.h}" fill="currentColor" clip-path="url(#band-box-${id})"/>`)
      // (the bird's pinholes in the right half's colour — "I want this speck to be the color of the right half" —
      // stroked 4 wide so a hole smaller than a pixel still comes out the ink, not grey; the bird hides the overlap)
      + (FR.holes ? `<path class="band-logo__holes" d="${FR.holes}" fill="currentColor" stroke="currentColor" stroke-width="4" clip-path="url(#band-box-${id})"/>` : '')
      // (the slit in the beak in the ground it sits on, the box's left: charcoal on the dark side — "this should be
      // dark too" — and white on the light, "Should be white on white background tho")
      + (FR.beak ? `<path class="band-logo__beak" d="${FR.beak}" style="fill: var(--nc-stamp-ground, #FDFDFB); stroke: var(--nc-stamp-ground, #FDFDFB)" stroke-width="4" clip-path="url(#band-box-${id})"/>` : '')
      + `<path class="wm-bird-only" d="${FR.bird}" style="fill: var(--nc-mark, #FDFDFB)" fill-rule="evenodd" clip-path="url(#band-box-${id})"/>`
      // (the border drawn last, over the bird's wing tips, so it runs unbroken round the box)
      + `<path class="band-logo__shield band-logo__frame" d="${FR.d}" fill="currentColor" fill-rule="evenodd"/></svg>`;
    // (the TNC monogram in the stamp's place, the band's and the colophon's - THE TNC MONOGRAM IN THE BAND)
    const mark = TNC_MARK
      ? `<svg class="band-logo__bird band-logo__bird--tnc" aria-hidden="true" focusable="false" viewBox="0 0 ${TNC_MARK.w} ${TNC_MARK.h}" style="--bird-ar: ${(TNC_MARK.w / TNC_MARK.h).toFixed(4)}" overflow="visible">${TNC_MARK.body.replace(/\bid="([^"]+)"/g, `id="$1-${id}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-${id})`)}</svg>`
      : boxed;
    return `<a class="band-logo${cls ? ' ' + cls : ''}" href="#top" aria-label="The New Critic — to the top of the front page"><span class="band-logo__top">${bandWord('the')}</span><span class="band-logo__mid">${bandWord('new')}</span>${mark}<span class="band-logo__low">${bandWord('critic')}</span></a>`;
  }
  if (STAMP_FRAME) {
    const FR = STAMP_FRAME;
    // (the bird over the frame — "Make the bird bigger, and have it cut
    // into the sides": the frame with the bird cut out of it, the cut the
    // bird as drawn, its ink roughening and all; the bird in the highlight
    // and whole since — "Make it bigger still. Make the bird the highlight
    // color" — where for a few minutes it was flipped to the ground over
    // the frame, "do this by flipping the color where it cuts in"; the
    // colours swapped since — "Make the outline highlight color and the
    // bird black": the frame in the highlight, the bird in the ink, the
    // page's charcoal, light on the dark side)
    // (the wings and the tail under the frame for a few minutes — "Tuck
    // wings and tail under the outline" — in the highlight, then "Remove
    // highlight color from outline and go back to color flip on overflow":
    // the frame and the bird both in the ink again, the frame with the bird
    // cut out of it and the bird with the frame cut out of it, both cuts the
    // bird as drawn, its ink roughening and all, so where the two cross the
    // colour flips to the ground; the border the red seal's since, in the
    // highlight — "Replace the outline of the bird with the red here" —
    // then in the ink, "Make the border charcoal")
    const birdD = BIRD_STAMP.match(/class="wm-bird-only"[^>]*\sd="([^"]+)"/)[1];
    const fx = `band-frame-${id}`, box = `x="-50" y="-50" width="${FR.w + 100}" height="${FR.h + 100}"`;
    const masks = `<mask id="${fx}-f" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/><g transform="${FR.birdT}"><g filter="url(#wm-stamp-ink-${id})"><path d="${birdD}" fill="#000" fill-rule="evenodd"/></g></g></mask>`
      + `<mask id="${fx}-b" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/><path d="${FR.d}" fill="#000"/></mask>`;
    const framed = BIRD_STAMP.replace(/wm-stamp-ink/g, `wm-stamp-ink-${id}`).replace('class="wm-bird"', 'class="band-logo__bird"')
      .replace(/viewBox="[^"]*"/, `viewBox="0 0 ${FR.w} ${FR.h}"`)
      .replace(new RegExp(`(<g filter="url\\(#wm-stamp-ink-${id}\\)">)`), `<path class="band-logo__shield band-logo__frame" d="${FR.d}" fill="currentColor" mask="url(#${fx}-f)"/><g mask="url(#${fx}-b)"><g transform="${FR.birdT}">$1`)
      .replace(/<\/svg>\s*$/, '</g></g></svg>')
      // (the masks in after the bird is wrapped, so the wrap finds the bird and not its copy in a mask)
      .replace('</defs>', `${masks}</defs>`);
    if (!framed.includes('band-logo__frame') || !framed.includes(`<g transform="${FR.birdT}">`) || !framed.includes(`id="${fx}-b"`)) throw new Error('band stamp: bird SVG did not take the frame');
    return `<a class="band-logo${cls ? ' ' + cls : ''}" href="#top" aria-label="The New Critic — to the top of the front page"><span class="band-logo__top">${bandWord('the')}</span><span class="band-logo__mid">${bandWord('new')}</span>${framed}<span class="band-logo__low">${bandWord('critic')}</span></a>`;
  }
  const F = BAND_FRAME, Se = BAND_SHIELD;
  const birdD = BIRD_STAMP.match(/class="wm-bird-only"[^>]*\sd="([^"]+)"/)[1];
  const cut = `band-bird-cut-${id}`;
  const r2 = n => +n.toFixed(2);
  const mask = `<mask id="${cut}" maskUnits="userSpaceOnUse" x="${F.x - 10}" y="${F.y - 10}" width="${F.wo + 20}" height="${F.ho + 20}"><rect x="${F.x - 10}" y="${F.y - 10}" width="${F.wo + 20}" height="${F.ho + 20}" fill="#fff"/><path d="${birdD}" fill="#000" fill-rule="evenodd" transform="${Se.birdT}"/></mask>`;
  // THE BIRD IN AN OUTLINE (2026-10-07, at the user's word — "Have the bird
  // sit an outline, not solid background"): the box drawn as a line, 2 on
  // the page whatever the stamp's size (4 about the box's edge, the half
  // outside it clipped by the box's own shape), and the bird in the ink in
  // it; the cut (mask) stays defined, unused
  // (clipped to the box itself, so the line's outer half never reaches
  // past the box into the band's 18s: 2 seen, all inside — "Make border
  // 2px"; the clip in the shield's own units, the path's transform
  // carrying both)
  // (straight since later that day — "make border straight": a plain
  // rectangle on the box, outside the stamp's roughening filter, where it
  // was the roughened shield; the clip keeps the line's 2 inside it)
  // THE WINGS' FIELD (2026-10-07, at the user's words — "Turn the part to
  // the right of the wings of the bird in the stamp to charcoal background.
  // leaving an outline around the bird"): the box right of the wings
  // filled in the ink (the straight line through the two wing tips for a
  // few minutes; their curves since, below) — with
  // the bird cut out of it and 2 on the page round it (a 4 line about its
  // edge, non-scaling), so the bird and its tail stand outlined in the
  // ground where they cross it. The cut is the bird's main silhouette
  // alone, its first subpath: its holes stay as drawn, and the two loose
  // specks of the drawing (one right of the body, one by the upper wing)
  // take no ring and go under the field ("Remove outline from speck").
  // The cut goes through the bird's own roughening filter, its joins
  // sharp, so the outline is as ragged as the bird's edge ("Make outline
  // as detailed as bird is")
  // THE CRESCENT AND THE TRAIL (2026-10-07, at the user's word — "I want
  // smth like this", with a drawing of the stamp): the field is no longer
  // cut to the bird. It is a crescent of the ink down the box's left, its
  // inner edge one smooth arc bowing left round the whole bird — from
  // 0.165 of the box across its top, out to 0.127 at a quarter down, in
  // round the head and the lower wing to 0.725 across its foot — and a
  // trail of the ground from the beak to the box's left edge parts it in
  // two, 0.61 to 0.696 down at the edge, narrowing to the beak. The bird
  // stands wholly on the ground, clear of the field. Read off the drawing,
  // which sets the bird where the stamp does (its wing tips and beak at
  // the same places in the box). The edge is torn lightly, as before.
  // (Before it the same day the field's edge followed the bird's own
  // contour: the wings, the head and the beak, outlined.)
  const fp = (fx, fy) => [r2(F.x + fx * F.wo), r2(F.y + fy * F.ho)];
  // a smooth run through points: Catmull-Rom as cubic Béziers
  const smoothRun = (P) => {
    let d = '';
    for (let k = 0; k < P.length - 1; k++) {
      const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(P.length - 1, k + 2)];
      const c1 = [r2(p1[0] + (p2[0] - p0[0]) / 6), r2(p1[1] + (p2[1] - p0[1]) / 6)];
      const c2 = [r2(p2[0] - (p3[0] - p1[0]) / 6), r2(p2[1] - (p3[1] - p1[1]) / 6)];
      d += `C${c1.join(' ')} ${c2.join(' ')} ${p2.join(' ')}`;
    }
    return d;
  };
  // (the trail on the bird's line since — "Should also follow curve of
  // bird": out from the beak along its flight, 0.312 of the box's height
  // down per width leftward, the beak's own slope, its edges turning out
  // of the crescent in one smooth run, 0.623 to 0.716 down at the edge)
  // (redrawn from a third drawing — "These are the curves I want, but
  // straigthened": the upper part's edge leaves the box's top 0.362 across
  // and turns down to a straight run 0.188 across from a fifth of the way
  // down to a half; it turns again into the trail's top, a straight line
  // to 0.61 down at the box's left edge; the trail's foot runs level at
  // 0.66, turns down past the head and runs straight along the lower wing
  // from 0.338, 0.703 to 0.6, 0.92, then eases out to the box's foot at
  // its right. Straight runs are collinear points, so the smoothing keeps
  // them straight and rounds only the turns. The drawing sets the bird
  // where the stamp does, its upper wing tip at 0.255, 0.126. Before it:
  // a second drawing, then an even 18 off the bird. The trail since on the
  // beak's own path — "This area should better follow the bath of the
  // beak": both its edges at the beak's slope, 0.312 of the box's height
  // per width leftward, centred on the beak's line, 0.648 to 0.698 down at
  // the box's edge, bending round the head's top and underside with about
  // 12 of the box's units of air). Its foot since as its head is — "have
  // the bottom curve better match the top curve": the straight run along
  // the lower wing ends at 0.512, 0.847 and rounds out to meet the box's
  // foot about 0.8 across, at the shallow angle the top curve leaves the
  // box's top by (24 degrees), where it trailed along the foot to the
  // corner). Its head since smaller — "Reduce the top part of the top
  // curve in the bird outline": it leaves the box's top about 0.29
  // across, where it was 0.36, and is straight by 0.22 down, where it
  // was 0.3)
  const upper = [[0.31, -0.03], [0.29, 0.006], [0.24, 0.035], [0.208, 0.08], [0.192, 0.145], [0.188, 0.22], [0.188, 0.3], [0.188, 0.4], [0.188, 0.5], [0.178, 0.545], [0.15, 0.572], [0.115, 0.598], [0.07, 0.626], [0, 0.648], [-0.05, 0.664]].map(q => fp(...q));
  const lower = [[-0.05, 0.714], [0, 0.698], [0.05, 0.682], [0.1, 0.668], [0.17, 0.662], [0.24, 0.664], [0.3, 0.677], [0.338, 0.703], [0.425, 0.775], [0.512, 0.847], [0.57, 0.893], [0.63, 0.934], [0.69, 0.965], [0.75, 0.99], [0.8, 1.01], [0.9, 1.05]].map(q => fp(...q));
  const far = (fx, fy) => fp(fx, fy).join(' ');
  const fieldD = `M${far(-0.05, -0.05)}L${upper[0].join(' ')}${smoothRun(upper)}Z`
    + `M${lower[0].join(' ')}${smoothRun(lower)}L${far(-0.05, 1.05)}Z`;
  // THE OUTLINE SHARP AND JAGGED (later that day — "I want outline to be
  // sharp. and jagged like the bird"): not a stroke round the smooth path
  // but the bird's own roughened shape grown by 4.5 of its units (about
  // 0.8 on the page at 1440 — 7.5 for a moment, then 4.5, "Make the
  // outline around the bird thinner and more detailed", then 3, "Make
  // outline of bird thinner still and smoother"), its outer edge torn by
  // a fine noise, lightly, and cut hard at
  // half its cover, so the outline's edge is as ragged as the bird's and
  // has no soft rim; the box's line takes the bird's roughness lighter
  // ("I also what the outline of the box itself to share some of the
  // birds roughness"); roughened first and clipped to the box after, so
  // its outer edge is the box's own straight one and only its inner edge
  // is rough ("smooth outer edge of box")
  const jag = `<filter id="${cut}-jag" filterUnits="userSpaceOnUse" x="${F.x - 20}" y="${F.y - 20}" width="${F.wo + 40}" height="${F.ho + 40}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="4" result="warp"/><feDisplacementMap in="SourceGraphic" in2="warp" scale="3" xChannelSelector="R" yChannelSelector="G" result="rough"/><feMorphology in="rough" operator="dilate" radius="3" result="grown"/><feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="9" result="tear"/><feDisplacementMap in="grown" in2="tear" scale="2" xChannelSelector="R" yChannelSelector="G" result="torn"/><feComponentTransfer in="torn"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer></filter>`
    // (the field's edge along the wings torn too, lighter than the outline
    // — "Also roughen the curve around wings"; the outline itself a little
    // less torn since, "make it slightly less rough": 3.5 where it was 5)
    + `<filter id="${cut}-edge" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1200" height="1000" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="3" seed="11" result="tear"/><feDisplacementMap in="SourceGraphic" in2="tear" scale="5" xChannelSelector="R" yChannelSelector="G" result="torn"/><feComponentTransfer in="torn"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer></filter>`
    + `<filter id="${cut}-boxr" filterUnits="userSpaceOnUse" x="${F.x - 10}" y="${F.y - 10}" width="${F.wo + 20}" height="${F.ho + 20}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="2" seed="5" result="warp"/><feDisplacementMap in="SourceGraphic" in2="warp" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  // (the outline at the beak drawn to a point, unroughened — "make tip of
  // the beak outline very pointy": a wedge along the beak's line, from the
  // tip at 63.36, 313.72 out 14 of its units to 50.1, 318.3, its base 10
  // back and 6.5 either side, so the grown outline's square end becomes a
  // spike)
  const field = jag + `<mask id="${cut}-halo" maskUnits="userSpaceOnUse" x="${F.x - 10}" y="${F.y - 10}" width="${F.wo + 20}" height="${F.ho + 20}"><rect x="${F.x - 10}" y="${F.y - 10}" width="${F.wo + 20}" height="${F.ho + 20}" fill="#fff"/><g filter="url(#${cut}-jag)"><path d="${birdD.split(/(?=M)/)[0]}" transform="${Se.birdT}" fill="#000"/></g><path d="M50.1 318.3L74.9 316.6L70.7 304.3Z" transform="${Se.birdT}" fill="#000"/></mask><g clip-path="url(#${cut}-in)" mask="url(#${cut}-halo)"><path class="band-logo__field" d="${fieldD}" fill="currentColor" filter="url(#${cut}-edge)"/></g>`;
  const seal = field + `<clipPath id="${cut}-in" clipPathUnits="userSpaceOnUse"><rect x="${F.x}" y="${F.y}" width="${F.wo}" height="${F.ho}"/></clipPath><mask id="${cut}-gap" maskUnits="userSpaceOnUse" x="${F.x - 10}" y="${F.y - 10}" width="${F.wo + 20}" height="${F.ho + 20}"><rect x="${F.x - 10}" y="${F.y - 10}" width="${F.wo + 20}" height="${F.ho + 20}" fill="#fff"/><rect x="${F.x - 10}" y="${r2(F.y + 0.648 * F.ho)}" width="30" height="${r2(0.05 * F.ho)}" fill="#000"/></mask><g clip-path="url(#${cut}-in)" mask="url(#${cut}-gap)"><g filter="url(#${cut}-boxr)"><rect class="band-logo__shield" x="${F.x}" y="${F.y}" width="${F.wo}" height="${F.ho}" fill="none" stroke="currentColor" stroke-width="4" vector-effect="non-scaling-stroke"/></g></g>`;
  const bird = BIRD_STAMP.replace(/wm-stamp-ink/g, `wm-stamp-ink-${id}`).replace('class="wm-bird"', 'class="band-logo__bird"')
    .replace(/viewBox="[^"]*"/, `viewBox="${F.x} ${F.y} ${F.wo} ${F.ho}"`)
    .replace(new RegExp(`(<filter id="wm-stamp-ink-${id}" filterUnits="userSpaceOnUse") x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"`), `$1 x="${F.x - 10}" y="${F.y - 10}" width="${F.wo + 20}" height="${F.ho + 20}"`)
    .replace('</defs>', `${mask}</defs>`)
    .replace(new RegExp(`(<g filter="url\\(#wm-stamp-ink-${id}\\)">)`), `${seal}$1`)
    // (the bird's own path stays, unpainted, where it stands in the box:
    // the ground shows through the cut — in the mark's colour for a few
    // minutes on 2026-10-07, "fill bird in stamp with Highlight color",
    // then "Remove highlight color from the bird")
    .replace(/class="wm-bird-only" fill="currentColor"/, `class="wm-bird-only" fill="currentColor" transform="${Se.birdT}"`);
  if (!bird.includes('band-logo__shield') || !bird.includes(`mask id="${cut}"`) || !bird.includes(`fill="currentColor" transform="${Se.birdT}"`) || !bird.includes(`x="${F.x - 10}"`)) throw new Error('band shield: bird SVG did not take the shield');
  return `<a class="band-logo${cls ? ' ' + cls : ''}" href="#top" aria-label="The New Critic — to the top of the front page"><span class="band-logo__top">${bandWord('the')}</span><span class="band-logo__mid">${bandWord('new')}</span>${bird}<span class="band-logo__low">${bandWord('critic')}</span></a>`;
}
function renderStampDefs() {
  return `<svg class="nc-stamp-defs" aria-hidden="true" focusable="false" width="0" height="0"><symbol id="nc-stamp" viewBox="${STAMP.viewBox}">${STAMP.inner}</symbol></svg>`;
}
function stampHtml(cls) {
  return `<svg class="nc-stamp ${cls}" viewBox="${STAMP.viewBox}" aria-hidden="true" focusable="false"><use href="#nc-stamp"/></svg>`;
}
// PICTURE SIZES SET BY HAND (2026-09-24): the edit mode (?edit on the
// front page, src/edit-mode.js) drags a picture's corner and saves the
// size here through the dev server (serve.js, PUT /__layout), keyed by
// post slug: w, the picture's width as a share of the window's, r, its
// height over its width, x (when a left corner was moved), its left
// edge as a share of the window's width, and dy (when it was dragged
// down or up), an offset from its seat as a share of the window's width. From 1024 up they override the kinds'
// sizes (style.css, SIZES SET BY HAND); the phone keeps its own.
let LAYOUT_OVERRIDES = {};
try { LAYOUT_OVERRIDES = JSON.parse(fs.readFileSync(path.join(__dirname, 'layout-overrides.json'), 'utf8')) || {}; } catch (e) {}

// Stamped into the stylesheet link — browsers cache the un-versioned
// style.css hard, and every design pass was needing a manual hard
// refresh to show. THE STAMP IS THE STYLESHEET'S OWN HASH (2026-09-17),
// not the clock: a build that changes nothing writes the same pages,
// so a rebuild leaves no diff and a ship carries only real change,
// and browsers refetch exactly when the CSS is new.
const crypto = require('crypto');
// css-fast.js goes into it too: it rewrites the built sheet, so a change
// there is new CSS even when style.css is the same.
const BUILD_STAMP = crypto.createHash('sha1')
  .update(fs.readFileSync(path.join(__dirname, 'style.css')))
  .update(fs.readFileSync(path.join(__dirname, 'css-fast.js')))
  .digest('hex').slice(0, 8);
const FEED_URL = 'https://www.thenewcritic.com/feed';
const SITE_NAME = 'The New Critic';
const SITE_TAGLINE = 'The Young American Magazine';
// THE COLUMN'S SIDE (2026-10-09): every section's column on this side of the
// page, 'l' or 'r' — the root carries it as rail-side-l / rail-side-r for the
// rules that differ by side (style.css). On the right again since "Move The
// Latest column back to the right", after an afternoon on the left.
// (on the left again since 2026-10-13 — "Move the latest column to the left side")
// (the shut column's hold under the nav at the left, 'l', or under the socials at the right, 'r' — the root carries it
// as rail-col-l / rail-col-r for latest-rail.js; on the left since 2026-10-16, the posts flipped with it — "Move the
// latest to the left and flip the posts")
// (on the right again since — "Flip bird and the latest back to the right side of the page", 2026-10-16)
const COLUMN_AT = 'r';
const RAIL_SIDE = 'l'; // (on the left again since 2026-10-15 — "Move the column to the left and filp the posts accordingly"; on the right again since 2026-10-13 — "Move the latest column to the right"; on the left since 2026-10-14 — "Move the latest column to the left"; on the right again since, the same day — "move the latest column to the right"; and on the left again with the band at the foot — "bring back the bottom nav band/left side column format")
const SITE_URL = 'https://www.thenewcritic.com';
// Where THIS build is served: the apex domain, routed to the gh-pages
// deploy by cloudflare/worker.js. Social cards need absolute URLs, and
// the in-page relative paths (which keep the GitHub Pages subpath
// working) can't provide them — so og:url resolves against this.
const CANONICAL_ORIGIN = 'https://thenewcritic.com';
const FEATURED_COUNT = 1;
const LIST_COUNT = 14;
const OUT_DIR = path.join(__dirname, 'dist');

// Cloudflare Web Analytics (cookieless). The token is the site tag from the
// dashboard: Analytics & Logs -> Web Analytics -> thenewcritic.com -> Manage
// site -> JS snippet's "token". It is public (it sits in every page), so it
// lives here. Empty = no beacon. The beacon only loads on the real domain,
// so the github.io preview and localhost aren't counted.
const CF_WEB_ANALYTICS_TOKEN = '';
// CLEAN ADDRESSES ("Should just say /about and /archive not .html", 2026-12-21):
// every link the pages make to about.html / archive.html, in markup or in an
// inlined script's string, is written as about / archive. thenewcritic.com
// (cloudflare/worker.js), GitHub Pages and serve.js all answer the bare name
// with the .html file, and the old .html addresses still work (the Worker
// 301s them to the bare name on the live domain).
// The Worker sends Substack's homepage (and its logo clicks) here as
// /?from=www, a different address from the one browsers may still have
// cached as a 301 to www (see cloudflare/worker.js). Once the page is here
// the tag has done its job, so it comes off the address bar.
const FROM_WWW_SCRIPT = `<script>(function(){try{var u=new URL(location.href);if(u.searchParams.get('from')!=='www')return;u.searchParams.delete('from');history.replaceState(history.state,'',u.pathname+(u.searchParams.toString()?'?'+u.searchParams:'')+u.hash);}catch(e){}})();</script>`;
function withFromWwwStrip(html, filename) {
  if (!['index.html', 'about.html', 'archive.html'].includes(filename)) return html;
  return html.replace(/<meta charset=[^>]*>/i, (m) => m + FROM_WWW_SCRIPT);
}
function cleanPageLinks(html) {
  return html
    .replace(/(["'=(])(about|archive)\.html(?=[#"'?)])/g, '$1$2')
    .replace(/(thenewcritic\.com\/)(about|archive)\.html\b/g, '$1$2');
}
const ANALYTICS_PAGES = new Set(['index.html', 'about.html', 'archive.html']);
function withAnalytics(html, filename) {
  if (!CF_WEB_ANALYTICS_TOKEN || !ANALYTICS_PAGES.has(filename)) return html;
  const cfg = JSON.stringify(JSON.stringify({ token: CF_WEB_ANALYTICS_TOKEN }));
  const tag = `<script>(function(){if(location.hostname!=='thenewcritic.com')return;var b=document.createElement('script');b.defer=true;b.src='https://static.cloudflareinsights.com/beacon.min.js';b.setAttribute('data-cf-beacon',${cfg});document.body.appendChild(b);})();</script>`;
  const i = html.lastIndexOf('</body>');
  return i < 0 ? html + tag : html.slice(0, i) + tag + html.slice(i);
}

const SECTIONS = [
  { slug: 'essays', label: 'Essays', cardCount: 6 },
  { slug: 'postscript', label: 'Postscript', cardCount: 3 },
  { slug: 'contra', label: 'Contra', cardCount: 3 },
];

// Repeating 6-card rhythm used to size cards across the essays/postscript/
// contra grids (and the archive/list-page grids that reuse the same
// component): a 2-across "lg" card plus two 4-across "sm" cards fill one
// row (6+3+3=12), followed by three 3-across "md" cards (4+4+4=12) — both
// rows tile the 12-column grid exactly, with no leftover space. "lg" cards
// get the box-style hover treatment (room enough for an always-visible
// text box); "md"/"sm" cards keep the existing image-first hover-overlay
// treatment used everywhere else on the site.
const CARD_LAYOUT_PATTERN = [
  { span: 'lg', variant: 'box' },
  { span: 'sm', variant: '' },
  { span: 'sm', variant: '' },
  { span: 'md', variant: '' },
  { span: 'md', variant: '' },
  { span: 'md', variant: '' },
];
function cardLayoutAt(i) {
  return CARD_LAYOUT_PATTERN[i % CARD_LAYOUT_PATTERN.length];
}

// Manual first-paragraph overrides for Contra posts — hand-picked opening
// text that wins over whatever the auto-extractor pulls (historically it
// pulled nothing for Contra, whose preserved-text credits block swallowed
// the opening paragraph; that's fixed in extractParagraphs, but these
// hand edits still take precedence where present).
// Keyed by URL slug (the part after /p/) — more stable than title matching.
const CONTRA_MANUAL_PREVIEWS = new Map([
  [`contra`, `The critic has two roles: to worship excellence and to wage war on its behalf.`],
  [`young-mann-in-a-hurry`, `Nelio Biedermann is the rarest of young men: a mainstream literary wunderkind and recipient of the New York Times imprimatur. His Instagram shows him signing books with Patti Smith and modeling for a Warby Parker ad campaign. The jacket blurb from novelist Daniel Kehlmann on Lázár, Biedermann's recently translated novel, reads like stage directions: “A truly great writer steps onto the stage, in full possession of his powers.” Biedermann, a 22-year-old writer from Zurich, has been called the next Thomas Mann, the next Joseph Roth, and the next Gabriel García Márquez. He is very handsome, and his novel—a multi-generational story told in a distinctly European idiom—has been selling.`],
  [`now-the-story-please`, `I'm running late to catch the tail end of the thrice-extended, off-broadway run of Dad Don't Read This, a surprise NYT Critic's Pick by 20-something playwright Eliya Smith and director Chloe Claudel. St. Luke's Theatre is not quite a basement, but it's not far from it. Once I settle on a metal stool the producer sets down for me on the periphery, I clock Jesse Eisenberg with his parents in the back. Next to me, a girl with a tooth gap tells me she's working with a director who's worked with Nicole Kidman. So it's a hot show.`],
  [`ugly-fleshy-flap`, `Perhaps the most important quality in a young musician is their ability to make beautiful that which their parents would find hideous. As a teenager, you want to listen to music that makes you feel free, music to play fucking loud, the kind of music your parents would demand you turn off. In short, you're after awful-sounding music that, once illicit, becomes mystical and possessive, all yours, just yours.`],
  [`snug-as-a-gun`, `It is hard to imagine a reporter having more success out of the gate than (the then 17-year-old) Theo Baker. By the time he returned home after the autumn quarter of his first year at Stanford in 2022, the Stanford Daily journalist had already broken three major stories: the university's heavy-handed suppression of parties in the post-Covid years; its failure to act against a con man who had lived illegally in student dorms for the better part of a year and allegedly harassed a female student; and the revelation that a series of papers published by then‑university president Marc Tessier‑Lavigne (almost always referred to by his initials, MTL) showed a clear pattern of research misconduct through the use of doctored images.`],
  [`terms-of-service`, `When the average film directors are a decade south of receiving an AARP subscription, it's a breath of fresh air to see young faces. Kane Parsons, the director of A24's new movie Backrooms, is the youngest we've seen in a while. What started in 2019 as an anonymous 4chan creepypasta (a horror related short story) turned into Parsons's directorial debut at the sober age of 20.`],
  [`seem-pretty`, `Singer-songwriter phenom Olivia Rodrigo's revamped website features a collaged e-bedroom setting, replete with pink guitar, pink laptop computer, and diary with pink key and lock. There is a bookshelf which, once clicked, allows one to purchase Rodrigo's CDs. If you press the red bra spilling out of the hand-drawn dresser drawer, the website takes you straight to Rodrigo's online store. In honor of her new album, Instagram released a custom Rodrigo-designed typeface to every one of its 3 billion monthly active users. YouTube provides a custom pink yarn ball cursor anytime you watch one of her music videos. It's a veritable fangirl's wonderland. It seems the entire internet has conspired to promote you seem pretty sad for a girl so in love.`],
]);

// Posts kept off this site entirely (homepage, archive, every list) though
// they stay on Substack — announcements and the like. Keyed by slug.
// "I just sent out the announcement email. Don't add this one to the site.",
// 2026-12-21.
const OFF_SITE_SLUGS = new Set([
  'new-year-new-critic',
]);

// Extract the slug from a canonical post URL (/p/<slug>).
function slugOf(link) {
  return (link || '').replace(/^.*\/p\//, '').replace(/[?#].*$/, '');
}

function lookupContraPreview(link) {
  const text = CONTRA_MANUAL_PREVIEWS.get(slugOf(link));
  return text ? truncateWords(text, 100) : '';
}

// Apply the hand-edited text overrides from content-overrides.js to every
// post object whose slug has an entry. Runs last in main(), after all the
// automatic preview fetching, so a manual value always wins. Posts can be
// duplicated across collections (same link, different objects), so this is
// called on the raw concatenation, not a deduped list.
// The covers with no colour in them, inverted at rest (style.css, THE PICTURE
// GRAY AT REST): measured in the browser (the 95th percentile of each pixel's
// channel spread, 15 or under of 255), 2026-11-03. A new black-and-white cover joins by hand.
const MONO_COVERS = new Set(['coxon-day', 'the-blackpill', 'high-school-or-claude', 'jasmine-suns-project-of-self-transformation', 'present-at-the-creation', 'the-new-statesman', 'change-my-mind', 'the-commodification-of-freya-india', 'behaving-badly', 'curtis-yarvin-jr']);
function applyContentOverrides(posts) {
  for (const p of posts) {
    if (MONO_COVERS.has(slugOf(p.link))) p.mono = true;
    const o = CONTENT_OVERRIDES[slugOf(p.link)];
    if (!o) continue;
    if (o.title) p.title = o.title;
    if (o.dek) p.subtitle = o.dek;
    if (o.author) p.author = curlyApos(o.author);
    if (o.date) p.metaDate = o.date;
    if (o.kicker) p.kicker = o.kicker;
    if (o.focal) p.focal = o.focal;
    if (o.head) p.head = o.head;
    if (o.zoom) p.zoom = o.zoom;
    if (o.mat) p.mat = o.mat;
    if (o.boxZoom) p.boxZoom = o.boxZoom;
    if (o.boxPos) p.boxPos = o.boxPos;
    // The interview subject's display name — locked, so the dek
    // parser (applyDekBylines, which runs after) can't overwrite it
    // with whatever alias the feed's dek used.
    if (o.psName) { p.psName = o.psName; p.psNameLocked = true; }
    // byline: the name the CARD shows, locked against applyDekBylines —
    // which runs after this and would otherwise take the byline from
    // the dek's subject as written there ("14-year-old Eli Goldfine on
    // …" gave the card "14-YEAR-OLD ELI GOLDFINE"; 2026-10-01)
    if (o.byline) { p.displayAuthor = o.byline; p.bylineLocked = true; }
    if (o.preview) {
      const paras = Array.isArray(o.preview) ? o.preview : [o.preview];
      p.preview = paras[0];
      // Only meaningful on the hero card, harmless elsewhere.
      p.previewParagraphs = paras;
    }
  }
}

// Postscript and Contra deks carry a name the byline should be showing
// instead of repeating: an interview's dek names the SUBJECT ("Postscript
// No. 21 | George Monaghan on literary London") while its author field
// holds the interviewer, and a review's dek opens with the reviewer's own
// name, which the byline is already printing a line above.
//
// Both are rewritten here, once, on the post objects — so every renderer
// (hover panels, section pages, the archive ledger) reads the same text
// rather than each parsing the dek for itself.
// Soft hyphens for title words too long to set whole in a narrow card
// column. hyphens:auto can't help: engines skip capitalized words by
// design (so proper nouns don't hyphenate), and a title-case word that
// overflows falls through to overflow-wrap's bare mid-letter snap. A
// baked \u00AD breaks with a real painted hyphen in every engine and is
// invisible wherever the word fits. Points are hand-chosen syllable
// breaks; add a word here the day another over-long title appears.
const TITLE_HYPHENATION = new Map([
  ['Commodification', 'Commod\u00ADification'],
  // Lets the contra square keep the full 60px: unbroken, the word out-
  // measures the 313px column and the fitter would shrink the title to
  // 51px rather than let the engine snap it mid-letter (browsers refuse
  // to auto-hyphenate capitalised words \u2014 see CAN_HYPHENATE in
  // duo-panel-fit.js \u2014 so licensed breaks are injected here by hand).
  ['Unstageable', 'Unstage\u00ADable'],
]);
function applyTitleHyphenation(posts) {
  for (const p of posts) {
    if (!p || !p.title) continue;
    for (const [word, broken] of TITLE_HYPHENATION) {
      p.title = p.title.split(word).join(broken);
    }
  }
}

const POSTSCRIPT_DEK = /^(Postscript No\.\s*\d+\s*\|\s*)(.+?)\s+on\s+(.+)$/;
// The issue number on its own, for deks that don't split into the
// name/subject shape above but still carry the prefix.
const POSTSCRIPT_DEK_PREFIX = /^Postscript No\.\s*\d+\s*\|\s*/i;

// "A and B", "A, B, and C" — the dek's own list style. Split on the
// commas and the conjunction; the byline shows the first name and lets
// "et al." stand for the rest.
function splitNames(text) {
  return text
    .split(/\s*,\s*and\s+|\s*,\s*|\s+and\s+/)
    .map(s => s.trim())
    .filter(Boolean);
}

// One to four capitalised words — enough to tell a byline apart from a
// sentence, which is all the "contra" rewrite below needs it for.
function looksLikeName(text) {
  const words = text.trim().split(/\s+/);
  if (!words.length || words.length > 4) return false;
  return words.every(w => /^[A-Z][\p{L}'’.-]*$/u.test(w));
}

// The deks' house voice: every card dek opens on a function word —
// "On …" for the interviews, "contra …" for the reviews — so the two
// sections read in one register instead of as two headline styles.
// Reviews keep their opening lowercase; names and work titles keep
// their capitals regardless ("contra Freya India's GIRLS®").
function applyDekBylines(posts) {
  for (const p of posts) {
    if (!p.subtitle) continue;

    const ps = p.subtitle.match(POSTSCRIPT_DEK);
    if (ps) {
      // THE ISSUE NUMBER IS KEPT on the post: the postscript's card
      // prints it in the courier over the title ("No. 21 · Jul 21").
      const psNoMatch = ps[1].match(/\d+/);
      if (psNoMatch) p.psNo = Number(psNoMatch[0]);
      const names = splitNames(ps[2]);
      if (names.length) {
        // displayAuthor, not author: the author field still holds the
        // interviewer, which is the true byline of the piece and what any
        // non-panel use of the post should keep seeing.
        if (!p.bylineLocked) p.displayAuthor = names.length > 1 ? `${names[0]} et al.` : names[0];
        // The full subject name(s), unabbreviated — the postscript
        // page's index scroll lists every interviewee by name (see
        // renderPostscriptPage). Serial style: commas between the
        // early names, the ampersand only before the last ("A, B & C").
        if (!p.psNameLocked) {
          p.psName = names.length > 2
            ? `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`
            : names.join(' & ');
        }
        // The issue number goes with the names: the dek is "on <subject>"
        // and nothing more. The number belongs to the post's own page,
        // and repeating it here spent a third of the dek's measure
        // before the subject even started.
        p.subtitle = `On ${ps[3]}`;
      } else {
        // The dek didn't split into name/subject — keep whatever it says
        // and just drop the issue number off the front (keeping it).
        const pre = p.subtitle.match(POSTSCRIPT_DEK_PREFIX);
        const preNo = pre && pre[0].match(/\d+/);
        if (preNo) p.psNo = Number(preNo[0]);
        p.subtitle = p.subtitle.replace(POSTSCRIPT_DEK_PREFIX, '');
      }
      continue;
    }

    // "<Reviewer> contra <Work>" → "Contra <Work>" (with its capital
    // since 2026-09-24; lowered before). Gated on the prefix
    // reading as a NAME rather than on the word "contra" alone, so an
    // essay dek that happens to use it in a sentence is left be. Matching
    // the prefix against post.author is too strict on its own — one
    // review's author field is "Nadav" where its dek says "Nadav Asal".
    const con = p.subtitle.match(/^(.+?)\s+contra\s+(.+)$/i);
    // (and no "Contra" since — the work alone: "Remove the contras from the deks of contras", 2026-12-18)
    if (con && looksLikeName(con[1])) {
      p.subtitle = con[2];
      continue;
    }

    // Deks that already arrive in the target shape — a hand-written
    // override, or a review whose dek opens on "Contra" with no reviewer
    // in front of it for the branch above to strip.
    p.subtitle = p.subtitle
      .replace(POSTSCRIPT_DEK_PREFIX, '')
      .replace(/^contra\s+/i, '');
  }
}

// Small courier kicker above the hero title. Static, set by hand per
// current top post — not derived from feed data.
const HERO_KICKER = 'To Phone or Not';

// The homepage's From the Archive rows, hand-picked by slug, in cell
// order: [first essay square, second essay square, the split row's
// extra-wide cell, the split row's postscript third] — see
// renderHomepage's archive foot rows.
const ARCHIVE_ROW_SLUGS = ['end-times', 'freak-show', 'pdoom', 'curtis-yarvin-jr'];

// The arrow glyph in every "Read on →" link renders in the display face
// (Fraunces) rather than inheriting the mono/courier font around it — see
// .cta-arrow in style.css. Shared so every call site (and preview-card.js,
// which builds its own copy) stays in sync.
const ARROW_HTML = '<span class="cta-arrow">&#8594;</span>';

// Shared link set for both nav and footer (item 3: same structure, two looks).
// Essays/Postscript/Contra/About point at our own generated pages; Give and
// Contact go straight out to the live site since we don't have local pages for them.
const SITE_LINKS = [
  { key: 'home', label: 'Home', href: './' },
  // dek: the section page's own title/dek pair (see renderListPage /
  // renderPostscriptPage) — the sidebar no longer prints it (see
  // navLink in renderNav; the sidebar's own permanent gloss replaced About's
  // copy of it there). A newline is a HARD break where it's rendered —
  // these are set to specific line shapes, not left to wrap.
  { key: 'essays', label: 'Essays', href: 'archive.html#section=essays' },
  { key: 'postscript', label: 'Postscript', href: 'archive.html#section=postscript', dek: 'Interviews w/\nextraordinary gen zers' },
  { key: 'contra', label: 'Contra', href: 'archive.html#section=contra', dek: 'New Critics take on\nsignificant gen z works' },
  { key: 'archive', label: 'Archive', href: 'archive.html' },
  { key: 'about', label: 'About', href: 'about.html', dek: 'The Young\nAmerican Magazine' },
];

async function fetchFeed(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch feed: ${res.status} ${res.statusText}`);
  }
  return res.text();
}

// Courtesy retries: Substack rate-limits bursts (429 Too Many Requests),
// and a build that shrugs those off silently publishes a degraded site —
// cards without excerpts or artist credits (exactly what happened when
// several full builds ran back to back). Waits out Retry-After, or a
// growing pause, before each of two more attempts; still returns null
// when the response stays bad (callers count those — see
// failedPageFetches below).
async function fetchHtml(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (res.ok) return res.text();
    // Retrying only helps transient statuses; a plain 404/403 is final.
    if (res.status !== 429 && res.status < 500) { console.warn(`fetch ${res.status} ${url}`); return null; }
    if (attempt === 2) console.warn(`fetch ${res.status} ${url}`);
    const retryAfter = Number(res.headers.get('retry-after')) * 1000;
    const wait = Math.min(retryAfter || (attempt + 1) * 5000, 30000);
    await new Promise((r) => setTimeout(r, wait));
  }
  return null;
}

// Post pages that never came back despite the retries — checked after the
// preview pass in main(): a few just lose their excerpt/credit (warned),
// but past a quarter of the posts the build aborts nonzero instead, so a
// scheduled deploy keeps the previous complete site rather than shipping
// a gutted one.
let failedPageFetches = 0;

function extractPreloads(html) {
  // (Substack's pages carry the preloads as a JSON script block since
  // 2026-10 — <script type="application/json" id="preloads-json"> —
  // where they were a JSON.parse("…") string; both are read)
  const j = /<script\b[^>]*\bid="preloads-json"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (j) {
    try { return JSON.parse(j[1]); } catch { /* the older form below */ }
  }
  const m = /window\._preloads\s*=\s*JSON\.parse\("([\s\S]*?)"\)<\/script>/.exec(html);
  if (!m) return null;
  try {
    const jsonString = JSON.parse(`"${m[1]}"`);
    return JSON.parse(jsonString);
  } catch {
    return null;
  }
}

function normalizeTagPost(p) {
  const byline = p.publishedBylines && p.publishedBylines[0];
  const subtitle = unescapeNumericEntities(unescapeXml(p.subtitle || ''));
  return {
    title: p.title || '',
    subtitle,
    preview: looksLikeProse(subtitle) ? subtitle : '',
    link: p.canonical_url || '',
    image: p.cover_image || '',
    date: new Date(p.post_date),
    author: renameAuthors(curlyApos((byline && byline.name) || SITE_NAME)),
    // Likes only (item 4) — restacks excluded so "Most Popular" reflects reactions, not shares.
    reactionCount: Object.values(p.reactions || {}).reduce((a, b) => a + b, 0),
  };
}

// The /t/<slug> tag pages only embed their first 12 posts in initial HTML
// (older ones load via a "load more" click we can't trigger from a static
// build), so they undercount any section with more than 12 posts. Instead,
// we page through Substack's archive API — which returns the *entire*
// publication regardless of any `tag` query param — and bucket each post
// ourselves using its real `postTags`. This gets every post, not just the
// first page.
// PAGE SIZE 12, AND THE OFFSET ADVANCES BY WHAT CAME BACK. Asked for 24
// (or anything larger) the API answers the first page one short — 23
// posts — and a fixed-stride offset of 24 then skipped the 24th-newest
// post outright (Voluntary Oasis went missing this way, 2026-09-16).
// Pages of 12 come back full, and stepping the offset by the count
// actually received means a short page can never open a gap.
const ARCHIVE_API_PAGE_SIZE = 12;
// THE ARCHIVE API STOPPED PAGING (2026-11-04): /api/v1/archive answers its
// first page and then nothing at any offset, and the build went on happily
// with 20 posts of 98 ("Why are the other contras and the editors picks not
// on the homepage?"). /api/v1/posts answers the same posts, postTags and all,
// as { posts, nextCursor }, and walks by the cursor; offset is an error there.
const POSTS_API_PAGE_SIZE = 50;
// Fewer posts than this and the fetch went wrong, not the magazine: the build
// fails, and rebuild.yml publishes nothing (98 posts on the day it was set).
const POSTS_FLOOR = 90;

async function fetchFullArchive() {
  const all = [];
  const seen = new Set();
  const MAX_PAGES = 100;
  let cursor = '';
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = `${SITE_URL}/api/v1/posts?limit=${POSTS_API_PAGE_SIZE}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
    const json = await fetchHtml(url);
    if (!json) break;
    let body;
    try { body = JSON.parse(json); } catch { break; }
    const items = body && body.posts;
    if (!Array.isArray(items) || items.length === 0) break;
    for (const p of items) {
      const key = p.canonical_url || p.slug || p.id;
      if (seen.has(key) || p.is_published === false) continue;
      seen.add(key);
      all.push(p);
    }
    cursor = body.nextCursor;
    if (!cursor) break;
  }
  return all;
}

// THE ARCHIVE LAGS A NEW POST. Substack's archive API took ~25 minutes to
// list The City of Magnificent Intentions after it went out (2026-10-28),
// while the latest-posts API, the post's own API and the RSS feed had it
// at once. So a build run right after publishing would miss the post. Any
// post those fresher sources know and the archive doesn't yet is added to
// it (the same archive-shaped object, real postTags and all), newest first.
// ("hidden" on a post is Substack's freewall, not a reason to leave it out.)
async function addPostsTheArchiveLags(archive, feedItems) {
  const have = new Set(archive.map((p) => p.slug));
  const added = [];
  let latest = [];
  try { latest = JSON.parse((await fetchHtml(`${SITE_URL}/api/v1/posts?limit=${ARCHIVE_API_PAGE_SIZE}`)) || '{}').posts; } catch {}
  for (const p of Array.isArray(latest) ? latest : []) {
    if (p && p.slug && p.is_published !== false && !have.has(p.slug)) { have.add(p.slug); added.push(p); }
  }
  // (the posts API leaves out a restack, Asterisk's "Is Gen Z afraid of risk, or just more aware?", 2026-11-04: the sitemap
  // lists it, so what the sitemap has and the list hasn't is asked for by its slug too)
  let sitemap = '';
  try { sitemap = (await fetchHtml(`${SITE_URL}/sitemap.xml`)) || ''; } catch {}
  const links = [...feedItems.map((i) => i.link || ''), ...(sitemap.match(/\/p\/[a-z0-9-]+/g) || [])];
  for (const link of links) {
    const m = /\/p\/([^/?#]+)/.exec(link);
    if (!m || have.has(m[1])) continue;
    have.add(m[1]);
    let p = null;
    try { p = JSON.parse((await fetchHtml(`${SITE_URL}/api/v1/posts/${m[1]}`)) || 'null'); } catch {}
    if (p && p.slug) added.push(p);
  }
  if (!added.length) return archive;
  console.log(`Added ${added.length} post(s) the posts API hasn't listed: ${added.map((p) => p.slug).join(', ')}`);
  return [...added, ...archive].sort((a, b) => new Date(b.post_date) - new Date(a.post_date));
}

function fetchTagPostsFrom(archive, slug) {
  return archive
    .filter((p) => (p.postTags || []).some((t) => t.slug === slug))
    .map(normalizeTagPost)
    .filter((p) => p.title && p.link);
}

// A RESTACK'S PAGE CAN REFUSE THE BUILD. A post restacked from another
// publication links to that publication's page (Asterisk's /cp/197596620),
// and Asterisk answers GitHub's servers 403 — the Rebuild workflow failed
// on it every run (2026-10-28) though it loads fine from a desk. When a
// page won't come, the same post (body_html, cover_image) is asked of our
// own posts API by its slug in our archive, which answers from anywhere.
// Filled in main() once the archive is in.
const SLUG_BY_LINK = new Map();

async function fetchPostData(url) {
  const html = await fetchHtml(url);
  const preloads = html && extractPreloads(html);
  if (preloads && preloads.post) return preloads.post;
  const slug = SLUG_BY_LINK.get(url) || (url.startsWith(SITE_URL) && (/\/p\/([^/?#]+)/.exec(url) || [])[1]);
  if (slug) {
    let p = null;
    try { p = JSON.parse((await fetchHtml(`${SITE_URL}/api/v1/posts/${slug}`)) || 'null'); } catch {}
    if (p && p.body_html) { if (!html) console.warn(`  (${url} answered from ${SITE_URL}/api/v1/posts/${slug})`); return p; }
  }
  return html ? {} : null;
}

async function fetchFirstParagraph(url) {
  const post = await fetchPostData(url);
  if (!post) { failedPageFetches++; return ''; }
  return firstParagraph(post.body_html || '');
}

// The artist credit lives in the post body: the cover image appears there
// as a <figure> whose <figcaption> is the artist's name ("Kit Knuppel").
// Every CDN variant of the same upload shares its S3 image uuid, so the
// cover's figure is found by that uuid rather than by URL equality (the
// body's srcset variants and the cover_image field are all different
// URLs). When no figure carries the cover's uuid — some posts' cover is a
// separate re-upload of the same art — the body's FIRST figure stands in:
// the lede art always opens the piece here. Posts with no figures at all
// (cover set only as metadata) have no caption to pull — empty string.
function extractCoverArtist(bodyHtml, coverUrl) {
  const id = /images(?:%2F|\/)([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/i.exec(coverUrl || '');
  if (!id || !bodyHtml) return '';
  const figures = bodyHtml.match(/<figure[\s\S]*?<\/figure>/gi) || [];
  const fig = figures.find((f) => f.toLowerCase().includes(id[1].toLowerCase())) || figures[0];
  if (!fig) return '';
  const cap = /<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i.exec(fig);
  return cap ? artistFromCaption(unescapeNumericEntities(stripHtml(cap[1]))) : '';
}

// Captions run "Title, Artist" — portraits title with the sitter's own
// name ("Isabel Mehta, Kit Knuppel"), quoted titles can hold commas of
// their own ("“Sketch of Yarvin by his assistant, Stevie Miller,” Werner
// Zagrebbi"), some add a medium ("Untitled, oil on canvas, Sarah
// Alshreef") — or the caption is the bare artist. Strip the quoted spans
// and the artist is whatever follows the last comma.
function artistFromCaption(caption) {
  const parts = caption.replace(/[“"][^“”"]*[”"]/g, '').split(',');
  return parts[parts.length - 1].trim();
}

// Multi-paragraph preview for the hero (2 paragraphs) and the duo/trio row
// cards (3 — see the row-posts fetch in main()) — one extra fetch of the
// post's own page, keeping the paragraphs separate (rather than flattened
// into one block) so the card can render actual paragraph breaks between
// them. Returns full, untruncated paragraph text: cutting each paragraph
// off at the right line — with a real ellipsis flush at that line's end —
// is a line-clamp job (duo-panel-fit.js, which fits the hero panel and the
// row panels alike), not a build-time word-count guess. The same fetch
// also carries out the cover artist credit (see extractCoverArtist).
async function fetchExtendedPreview(url, max) {
  const post = await fetchPostData(url);
  if (!post) { failedPageFetches++; return { paragraphs: [], artist: '' }; }
  const bodyHtml = post.body_html || '';
  return {
    paragraphs: extractParagraphs(bodyHtml, max),
    artist: extractCoverArtist(bodyHtml, post.cover_image || ''),
  };
}

// Like Promise.all(items.map(fn)) but `size` at a time — the section pages
// pull previews for every post in every section, and firing ~75 requests
// at Substack in one burst is the kind of thing that gets throttled.
async function mapBatched(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  }
  return out;
}

function dedupeByLink(posts) {
  const seen = new Set();
  return posts.filter((p) => {
    if (seen.has(p.link)) return false;
    seen.add(p.link);
    return true;
  });
}

function stripCdata(str) {
  if (!str) return '';
  const m = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(str.trim());
  return (m ? m[1] : str).trim();
}

function unescapeXml(str) {
  return (str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function escapeHtml(str) {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Crops default to a centered object-position, which cuts off faces sitting
// off-center (common in tall 1:2 portrait crops). A post's `focal` override
// (see content-overrides.js) sets object-position directly, e.g. 'center 20%'
// to keep a face nearer the top of the frame.
function focalStyle(post, frame) {
  if (post.focal) return ` style="object-position: ${escapeHtml(post.focal)}"`;
  if (!post.head) return '';
  const c = headCrop(post, frame, { transform: true });
  if (!c) return ` style="object-position: ${(post.head[0] * 100).toFixed(1)}% ${(post.head[1] * 100).toFixed(1)}%"`;
  // The zoom is a transform, pivoting on the point that lands the head
  // in the middle. The cover lets its overflow show (the title column
  // reaches past it), so the picture clips itself: the clip is drawn
  // before the transform and scaled with it, so it is cut short by the
  // zoom and grows back to exactly the frame's edges.
  if (c.zoom === 1) return ` style="object-position: ${c.x}% 50%"`;
  const k = (1 - 1 / c.zoom) * 100;
  const cut = (v) => +v.toFixed(2) + '%';
  const clip = `inset(${cut(c.y / 100 * k)} ${cut((1 - c.ox / 100) * k)} ${cut((1 - c.y / 100) * k)} ${cut(c.ox / 100 * k)})`;
  return ` style="object-position: ${c.x}% 50%; --cover-zoom: ${c.zoom}; --cover-zoom-o: ${c.ox}% ${c.y}%; --cover-zoom-clip: ${clip}"`;
}

// THE HEAD IN THE MIDDLE (2026-09-23): a postscript cover's `head`
// override is where the sitter's head is centred in the drawing, as
// fractions of its width and height ([x, y]; see content-overrides.js).
// A postscript frame is always narrower than its drawing, so the
// drawing fills the frame's height and only slides sideways; a head
// that stands high or low is brought to the middle by zooming in just
// far enough that the drawing's top (or bottom) edge can meet the
// frame's. The sideways slide is worked out for the frame's shape —
// width over height, measured at 1440 (it ranges about ±0.06 from 1280
// to 1920, which moves a head by a few pixels at most):
//   the box at rest (the title's ::before, painted with --swap-img) —
//     0.70 in the latest row, a column (384) on the card's height
//     (551), and 0.49 in a pair, a column of the pairs' four (270),
//     since the postscripts turned portrait (2026-09-23);
//   the <img> shown when a preview opens — 0.71 and 0.53.
const PS_FRAMES = {
  latest: { box: 0.70, img: 0.71 },
  pair: { box: 0.49, img: 0.53 },
};
// The box at rest zooms by sizing its background, so its slide is taken
// on the zoomed drawing; the <img> zooms by a transform AFTER
// object-fit has cropped it (`transform`), so its slide is taken on the
// drawing as fitted and the transform pivots (ox, as a fraction of the
// frame's width) on the point that carries the head to the middle.
function headCrop(post, frame, { transform = false } = {}) {
  const m = frame && post.head && /_(\d+)x(\d+)\.\w+$/.exec(decodeURIComponent(post.image || ''));
  if (!m) return null;
  const aspect = m[1] / m[2];
  const [hx, hy] = post.head;
  // A post's own `zoom` overrides the one that just brings the head to
  // the middle: over 1 it crops in, under 1 it stands the drawing back
  // from the frame's edges on a mat (`mat`, the box's ground) to give
  // the head air — the <img> stops at 1 (it would show the cover behind
  // it), which costs nothing: it stays hidden while the box is shown.
  let zoom = post.zoom || (hy < 0.5 ? 0.5 / hy : 0.5 / (1 - hy));
  if (!post.zoom && zoom < 1.05) zoom = 1;
  if (transform) zoom = Math.max(1, zoom);
  const clamp = (v) => Math.min(1, Math.max(0, v));
  // where along its slack the drawing stands for the head to sit in the
  // middle, the slack being overhang (drawing bigger) or mat (smaller)
  const slide = (size, box, at) => (size === box ? 0.5 : clamp((size * at - box / 2) / (size - box)));
  const w = transform ? aspect : aspect * zoom; // the drawing's width, in frame heights
  const x = slide(w, frame, hx);
  const y = transform || zoom === 1 ? 0.5 : slide(zoom, 1, hy);
  const f = w > frame ? (w * hx - x * (w - frame)) / frame : 0.5; // the head across the frame, before the transform
  const ox = zoom === 1 ? 0.5 : clamp((zoom * f - 0.5) / (zoom - 1));
  return {
    x: +(x * 100).toFixed(1),
    y: transform && zoom > 1 ? (hy < 0.5 ? 0 : 100) : +(y * 100).toFixed(1),
    ox: +(ox * 100).toFixed(1),
    zoom: +zoom.toFixed(3),
  };
}
// The box at rest reads its crop off the title (the ::before inherits
// it), which beats the --swap-pos the fitter copies onto the card from
// the <img>, whose frame is a different shape.
function headBoxStyle(post, frame) {
  const c = headCrop(post, frame);
  if (!c) return '';
  const size = c.zoom !== 1 ? `; --swap-size: auto ${+(c.zoom * 100).toFixed(1)}%` : '';
  const mat = c.zoom < 1 && post.mat ? `; --swap-mat: ${escapeHtml(post.mat)}` : '';
  return ` style="--swap-pos: ${c.x}% ${c.y}%${size}${mat}"`;
}

// Every feed cover routes through substackcdn.com/image/fetch/<params>/<src>,
// and the CDN honors extra Cloudinary-style transform params spliced into
// that segment — so width variants cost a string edit at build time, no
// image processing. w_ caps the width, c_limit forbids upscaling past the
// original. The splice lands after Substack's own $s_!..! named-variable
// segment when one leads (the tested-working position; a w_400 variant of
// a 218KB cover came back at 25KB).
function cdnVariant(url, w) {
  const m = /^(https:\/\/substackcdn\.com\/image\/fetch\/)([^/]+)(\/.+)$/.exec(url);
  if (!m) {
    // A cover the API hands over as the raw S3 upload (four posts as of
    // 2026-09-16; one is the 3839px original at 5.5MB) goes through the
    // same CDN fetch route, which takes the S3 URL as its source and
    // serves the sized, progressive variant like every other cover.
    if (/^https:\/\/substack-post-media\.s3\.amazonaws\.com\//.test(url)) {
      return `https://substackcdn.com/image/fetch/w_${w},c_limit,f_auto,q_auto:good,fl_progressive:steep/${encodeURIComponent(url)}`;
    }
    return null;
  }
  const params = m[2].split(',');
  params.splice(params[0].startsWith('$') ? 1 : 0, 0, `w_${w}`, 'c_limit');
  return `${m[1]}${params.join(',')}${m[3]}`;
}

// The src/srcset/sizes attribute set for a cover <img> — or the
// href/imagesrcset/imagesizes set when preload:true, kept identical so the
// homepage lead's <link rel=preload> warms the exact URL the <img> will
// pick. Covers that don't route through the CDN fall back to the bare
// original with no srcset.
const COVER_SIZES = {
  // A wide split-row cell runs about two thirds of the row; everything
  // else (duo squares, trios, quads, archive fold-outs) sits between a
  // quarter and a half — 40vw overshoots the small cells a step, which
  // beats threading exact row geometry down into renderDuoHalf.
  wide: '(max-width: 720px) 100vw, 60vw',
  cell: '(max-width: 720px) 100vw, 40vw',
  // MEASURED, NOT ESTIMATED (2026-09-21). Every latest cell said 40vw
  // and none of them is: read off the rendered page at 1280, 1440 and
  // 1920, a postscript or review cell in a latest row stands at 27.1 to
  // 29.8vw, a review in a trio at 25.8 to 28.3, and a postscript in a
  // pair at 20.8 to 22.2. A browser believes what it is told, so on a
  // retina laptop (1440 at 2x) 40vw asked for 1152 device pixels and
  // took the 1200 candidate for a picture drawn 412 wide — where 30vw
  // asks for 864 and the pair's 23vw for 662, which is the 800. Fourteen
  // of the front page's twenty-three covers came down at 1200 for it.
  // The wide cell's 60vw is right (56 to 59.6 measured) and stands.
  third: '(max-width: 720px) 100vw, 30vw',
  pair: '(max-width: 720px) 100vw, 23vw',
};
// THE COVER IS CROPPED TO ITS BOX, AND THE CROP NEEDS PIXELS (2026-09-22).
// A postscript's box is tall — 412 by 577 at 1440, a pair's 306 by 577 —
// and the artwork is object-fit: cover, so a landscape original is
// scaled to the box's HEIGHT and most of its width is cut away. The
// browser sizes its pick by the width `sizes` states, which was the
// box's: a 1456x1092 original in a pair cell took the 800 candidate
// (800x600) for a box 1154 device pixels tall, and came up soft. The
// original's own proportions are in its file name (_WxH); where they
// are wider than the box's, the width asked for grows by the ratio.
const COVER_BOX_ASPECT = { wide: 1.43, cell: 1.0, third: 0.714, pair: 0.53 };
function cropAwareSizes(url, sizes) {
  const key = Object.keys(COVER_SIZES).find((k) => COVER_SIZES[k] === sizes);
  const box = key && COVER_BOX_ASPECT[key];
  const m = /_(\d+)x(\d+)\.[a-z]+/i.exec(url || '');
  const vw = /,\s*(\d+)vw$/.exec(sizes);
  if (!box || !m || !vw) return sizes;
  const img = +m[1] / +m[2];
  if (!(img > box)) return sizes;
  const need = Math.min(100, Math.ceil(+vw[1] * (img / box)));
  return sizes.replace(/,\s*\d+vw$/, `, ${need}vw`);
}
function coverSrcAttrs(url, sizes, { preload = false } = {}) {
  sizes = cropAwareSizes(url, sizes);
  const variants = [480, 800, 1200, 1600].map((w) => ({ v: cdnVariant(url, w), w }));
  if (variants.some(({ v }) => !v)) {
    return preload ? `href="${escapeHtml(url)}"` : `src="${escapeHtml(url)}"`;
  }
  const srcset = variants.map(({ v, w }) => `${v} ${w}w`).join(', ');
  return preload
    ? `href="${escapeHtml(variants[1].v)}" imagesrcset="${escapeHtml(srcset)}" imagesizes="${escapeHtml(sizes)}"`
    : `src="${escapeHtml(variants[1].v)}" srcset="${escapeHtml(srcset)}" sizes="${escapeHtml(sizes)}"`;
}

// Wraps the paragraph's first letter in a span so CSS can render it as a
// two-line drop cap (see .card-preview-dropcap) — a magazine-style flourish
// on the feature card's opening paragraph. If the paragraph opens with a
// quotation mark, it drops along with the letter, as is conventional.
// Substack italics survive extraction as control-char markers (see
// extractParagraphs), inert everywhere plain text goes and swapped back
// for real <em> tags only here, after HTML-escaping the text around them.
const EM_OPEN = '\u0001';
const EM_CLOSE = '\u0002';

function stripEmMarkers(text) {
  return (text || '').replace(/[\u0001\u0002]/g, '');
}

// A writer's name with the typewriter apostrophe turned to the curly one — "I want Bentham's to feature a curly
// apostrophe", 2026-10-24 (Bentham’s Bulldog); a name has no quotation marks, so every straight one is an apostrophe
function curlyApos(name) {
  return String(name).replace(/'/g, '\u2019');
}

// The first three words of a card's body preview in capitals, a magazine's lead-in — "For body previews capitalize the
// first three words", 2026-12-13; the first word alone since — "Only all caps the first word in the body previews",
// 2026-12-18. Upper-cased in the text itself (italic markers pass through toUpperCase untouched)
// and wrapped in span.tri-lead; an italic left open across the span's end is closed inside it and reopened after.
function triLeadCaps(text) {
  const m = /^(\s*\S+)([\s\S]*)$/.exec(text || '');
  if (!m) return emHtml(text);
  let lead = m[1].toUpperCase();
  let rest = m[2];
  const open = (lead.match(/\u0001/g) || []).length - (lead.match(/\u0002/g) || []).length;
  if (open > 0) { lead += EM_CLOSE; rest = EM_OPEN + rest; }
  return `<span class="tri-lead">${emHtml(lead)}</span>${emHtml(rest)}`;
}

function emHtml(text) {
  let html = escapeHtml(text).replace(/\u0001/g, '<em>').replace(/\u0002/g, '</em>');
  // A truncation (truncateWords) can cut a paragraph off mid-italic,
  // leaving an unclosed <em> — balance it rather than leaning on the
  // browser's auto-close.
  const opens = (html.match(/<em>/g) || []).length;
  const closes = (html.match(/<\/em>/g) || []).length;
  if (opens > closes) html += '</em>'.repeat(opens - closes);
  return html;
}

// A contra's dek bills the work under review — "Contra <artist>'s
// <work>" — so the work's title sets in italics: everything after the
// first possessive. A dek that doesn't fit the pattern passes through
// plain. (The first "'s" is the artist's — a later apostrophe inside the
// title itself, like "Dad Don't Read This", stays inside the italics.)
// (the O of On and the C of Contra capitals at a dek's head — "Capitalize the O in On and the C of Contra on the deks on the homepage", 2026-11-05)
function capDek(s) {
  return String(s || '').replace(/^(on|contra)(?=\s)/, (w) => w[0].toUpperCase() + w.slice(1));
}
function contraWorkDek(subtitle) {
  const m = /^([\s\S]*?[’']s\s+)(\S[\s\S]*)$/.exec(subtitle || '');
  if (!m) return escapeHtml(subtitle || '');
  return `${escapeHtml(m[1])}<em>${escapeHtml(m[2])}</em>`;
}

// The chip-only sibling of contraWorkDek: the corner chip has no room
// for the reviewed artist's name, so it drops everything between
// "contra" and the possessive, keeping just the work in italics.
function contraWorkChipHtml(subtitle) {
  const m = /^(\S+)[\s\S]*?[’']s\s+(\S[\s\S]*)$/.exec(subtitle || '');
  if (!m) return escapeHtml(subtitle || '');
  return `${escapeHtml(m[1])} <em>${escapeHtml(m[2])}</em>`;
}


// Just the reviewed work, italic — no reviewer, no "contra". The contra
// head's category columns list their reviews this way (see
// renderListPage): the column's heading already says what kind of thing
// these are, and the reviewer's name is on the cover a click below, so
// the shelf reads as a shelf — a list of works.
function contraWorkTitle(post) {
  const work = (post.subtitle || '').replace(/^contra\s+/i, '');
  const m = /[’']s\s+(\S[\s\S]*)$/.exec(work);
  return m ? m[1] : work;
}

// The resting chip's billing, by section — the label printed over the
// middle of the cover while the card is closed (see the .rest-title-chip
// rules in style.css). Essays bill the title and author, postscript the
// topic and its subject, contra the reviewer and the work under review
// (italic).
//
// Two lines, and the CONNECTOR leads the second: "Manifest Man / by Alex
// Bronzini-Vender", not "Manifest Man by / Alex Bronzini-Vender". The
// break is where the sense breaks, so the chip reads as a billing —
// the thing, then who it's by — rather than as one long line that ran
// out of room. It's set here rather than left to wrap for the same reason
// the sidebar's tagline is: a wrap would put the break wherever the
// cover's width happened to land it.
function chipLines(first, connector, second) {
  const line1 = `<span class="rest-chip-line">${first}</span>`;
  if (!second) return line1;
  return `${line1}<span class="rest-chip-line">${connector} ${second}</span>`;
}
function composedChipHtml(post, section) {
  if (section === 'postscript') {
    return chipLines(escapeHtml(post.kicker || ''), 'w/', post.psName ? escapeHtml(post.psName) : '');
  }
  if (section === 'contra') {
    // The manifesto is the one contra post that isn't a review — it has
    // no reviewer and no work to be contra, so it names itself.
    if (slugOf(post.link) === 'contra') return chipLines('The Contra Manifesto');
    // subtitle is "contra <artist>'s <Work>" (or just "contra <Work>");
    // keep the reviewer + "contra" + the work alone, italicized.
    return chipLines(escapeHtml(bylineName(post)), 'contra', `<em>${escapeHtml(contraWorkTitle(post))}</em>`);
  }
  return chipLines(escapeHtml(post.title), 'by', escapeHtml(bylineName(post)));
}

function stripHtml(html) {
  // Every tag (opening or closing) is replaced with a space so adjacent
  // block/paragraph boundaries stay word-separated — but that also inserts
  // a stray space wherever an inline tag like <em>/<strong> hugs the word
  // before it or a punctuation mark after it (e.g. "the <em>Free Press</em>."
  // -> "the  Free Press ." before cleanup) — see tidyInlineSpaces below.
  return tidyInlineSpaces(
    unescapeXml((html || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ')
  ).trim();
}

// Collapse the stray spaces left where an inline tag hugged punctuation —
// before .,!?;: and closing quotes/brackets, after opening ones. Called at
// the end of stripHtml, and AGAIN after unescapeNumericEntities in
// extractParagraphs: in RSS bodies the curly quotes arrive as numeric
// entities (&#8220;), invisible to these patterns until unescaped.
// ’ is excluded because it legitimately opens elided words ("love ’em",
// "’90s"); straight quotes because they don't distinguish opening from
// closing.
function tidyInlineSpaces(text) {
  return text
    .replace(/ +([.,!?;:”)\]])/g, '$1')
    .replace(/([“‘(\[]) +/g, '$1');
}

// Unescape numeric HTML entities that survive after stripHtml (e.g. &#8220; &#x2014;).
// Also handles the &amp;#NN; double-encoded form that appears in Substack body_html.
function unescapeNumericEntities(text) {
  return text
    .replace(/&amp;#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&amp;#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

// Patterns that identify non-essay paragraphs: author bios, Postscript
// framing boilerplate, interview-transcript lines. Every pattern is
// anchored to the paragraph's opening shape — an unanchored keyword
// (the old /\d+-year-old/, /studied|attended/, /writes (at|for)/) also
// matched real prose that merely mentions an age, a school, or another
// writer mid-sentence, silently skipping the piece's actual opening
// paragraph so a later one showed up on cards as if it were the first.
const BIO_PATTERNS = [
  // The bio's copula, in the first sentence: "Clare Ashcraft is a proud,
  // 22-year-old Ohioan…" / "Theodore Gary is a 22-year-old graduate…" /
  // "John Coleman is the 22-year-old president…" / "Grace Caplan is
  // 21-year-old senior…" (sic, no article) / "Daniel Sandoval is the
  // pseudonym of a 21-year-old undergraduate…". [^.!?] bounds keep both
  // sides inside that sentence, so prose whose LATER clauses mention
  // someone's age isn't touched.
  /^[^.!?]{0,60}\bis (?:an? |the )?[^.!?]{0,24}\d+-year-old\b/i,
  // Same copula shape for age-less bios: "Josie Barboriak is a writer…".
  /^\S+(?: \S+){0,5} is (?:an?|the) (writer|editor|journalist|poet|critic|essayist|contributor)\b/i,
  // Interview-subject placement bios: "Charlotte is from New York City and
  // the editor-in-chief of The Dartmouth…". A short name-shaped opener
  // bounds it — real prose opening on a place ("Mecosta, Michigan is
  // almost inaccessible…") doesn't fit the "is from" shape.
  /^\S+(?: \S+){0,3} is from\b/i,
  // Postscript editorial framing before the interview proper.
  /^What follows is a conversation\b/i,
  /^In the following conversation\b/i,
  // "Our conversation — on the unwritten rules of…, is below." /
  // "Our conversation has been edited for length and clarity." /
  // "This conversation has been edited…" / "This interview has been edited…"
  /^(Our|This) (conversation|interview)\b/i,
  // The two paragraphs of Postscript's paid-subscription appeal. They sit
  // mid-run inside the starred intro (whose opener is real framing, not
  // ASIDE_JUNK), so the run flows through this filter paragraph by
  // paragraph and these two need their own anchored shapes:
  // "Our essays are always online and always free, but we rely on
  // individual donors to support the magazine." and "Postscript, our
  // interview series, can be accessed with a paid subscription. The $30
  // annual rate…".
  /^Our essays are always online\b/i,
  /^[^.!?]{0,60}\bcan be accessed with a paid subscription\b/i,
  // Contra posts carry the same appeal UNstarred, as a lone paragraph
  // between the byline bio and the review's opening line — so no run
  // filter sees it: "New Critic paid subscribers get access to Postscript,
  // our interview series, Contra, our criticism section, and exclusive New
  // Critic parties for only $30 a year." (and without "access", on the
  // essays since 2026-09: "New Critic paid subscribers get Postscript,
  // our interview series, … for $30 a year.")
  /^[^.!?]{0,60}\bpaid subscribers get\b/i,
  // "If you read The New Critic and take delight or solace in our project,
  // please consider a paid subscription to this flesh-and-blood gen z
  // magazine." — the plea's closing paragraph, phrased sentence-first.
  /^[^.!?]{0,80}\bplease consider a paid subscription\b/i,
  // Event-post housekeeping (Change My Mind's live-debate announcement) —
  // unstarred, so the ASIDE_JUNK run filter never sees it and each
  // paragraph needs its own anchored opener: "A ticket is required to
  // guarantee entry, and a paid subscription to The New Critic is
  // necessary to register." and "If you’re not yet a paid subscriber,
  // you can become one below. For $30 a year…".
  /^A ticket is required\b/i,
  /^If you(?:’|')re not yet a paid subscriber\b/i,
  // Interview-transcript lines: an all-caps speaker name opening the
  // paragraph ("ELAN How did you find out…" / "TESSA Your career is…").
  /^[A-Z]{3,} [A-Z“”"‘’']/,
  // Substack "preserved spacing" block placeholder text
  /\bText within this block will maintain/i,
];

function looksLikeProse(text) {
  // A sentence ends in terminal punctuation (with closing quotes/brackets
  // allowed after it). This is what rejects labels ("CONTRA"), signature
  // lines ("Rufus Knuppel, founding editor"), bare links ("Read more"),
  // and quote attributions ("Jonathan Haidt:") — by shape, not length.
  // There used to be a minimum-length floor here doing that job, but it
  // was a proxy with false positives: it nearly rejected the 79-char
  // Contra manifesto opener, and it silently dropped short real
  // paragraphs ("Fellow mass cultural critics have been quick to anoint
  // her.") out of multi-paragraph previews.
  // A long paragraph ending in ':' is prose introducing a quote (e.g. "...a
  // portrait that Stevie told me forms a pretty accurate picture of
  // Yarvin's psychology):" ahead of a New Yorker blockquote in the Curtis
  // Yarvin Jr. postscript) rather than a short label/attribution — the
  // length cutoff is generous enough to clear any real attribution line
  // ("Jonathan Haidt:") while still catching genuine intro paragraphs.
  const endsWithColon = /:['"”’)\]]*$/.test(text);
  if (!/[.!?…]['"”’)\]]*$/.test(text) && !(endsWithColon && text.length > 80)) return false;
  // Editorial notices often start with * or contain embedded * announcement markers.
  if (text.startsWith('*') || /\s\*[A-Z]/.test(text)) return false;
  // Paragraphs opening with a run of all-caps words are mastheads or section headers.
  if (/^[A-Z][A-Z\s—\-]{7,}/.test(text)) return false;
  if (BIO_PATTERNS.some((re) => re.test(text))) return false;
  return true;
}

// Returns up to `max` real prose paragraphs (raw, untruncated text), in
// order, skipping the same non-prose noise firstParagraph always has:
// asides, bios, mastheads, etc.
function extractParagraphs(html, max) {
  // Remove non-prose block elements so their inner <p> tags don't count.
  // <pre> is in the list for Contra posts' preserved-text credits block
  // ("REVIEWED / Obsession / directed by…") — and it must not reach the
  // <p> regex below at all: <p[^>]*> would match "<pre class=…>" too, and
  // since </pre> is not </p>, the lazy body would swallow everything up to
  // the NEXT real </p> — the review's opening paragraph included — leaving
  // one merged blob that starts "REVIEWED…" and fails the all-caps check.
  // That's what made every Contra post extract as nothing.
  const cleaned = (html || '').replace(
    /<(figure|blockquote|h[1-6]|ul|ol|li|aside|pre)[^>]*>[\s\S]*?<\/\1>/gi,
    ' '
  );
  // (?=[\s>]) so only a real <p> tag matches — not <pre>, <picture>, <path>.
  // The tag's own attributes are captured too: Substack marks button
  // paragraphs ("Subscribe", "Register now!") with class="button-wrapper",
  // and "Register now!" ends in real sentence punctuation, so markup is
  // the only reliable tell for those.
  const re = /<p(?=[\s>])([^>]*)>([\s\S]*?)<\/p>/gi;
  let m;
  // Substack posts bracket runs of paragraphs in *…* (leading "*" on the
  // first, trailing "*" on the last) for two very different things:
  // housekeeping asides (party invites, paid-subscriber appeals, contest
  // reminders) — junk — and, on Postscript posts, the piece's real
  // essayistic intro, which is simply italicized. Treating every starred
  // run as junk skipped whole intros and made cards open on a transcript
  // line ("ELAN How did you find out…") several paragraphs in. So a run is
  // skipped only when its opening paragraph reads like housekeeping
  // (ASIDE_JUNK); otherwise the stars are treated as italics and the run's
  // paragraphs flow through the normal prose filter with the markers
  // stripped. A run that opens AND closes in one paragraph is a
  // self-contained editorial note ("*The quoted interviews in this essay
  // are paraphrased…*") — always skipped.
  // Keyed to the housekeeping phrases the openers actually use — not bare
  // /subscri/ or /register/, which also live in real prose ("she has over
  // 54,000 subscribers on Substack", a singer's vocal register).
  const ASIDE_JUNK = /paid subscri|\bcontest\b|celebrate our readers|you can access|individual donors/i;
  let insideJunkAside = false;
  const out = [];
  // Interview-transcript lines ("ELAN KLUGER Let's begin…") are filtered
  // out of prose previews (see BIO_PATTERNS), but some Postscript posts
  // are transcript all the way down — no essayistic intro, no "Below we
  // discuss" line — and a card with no excerpt at all is worse than one
  // that opens on the conversation itself. Collect the transcript lines
  // that would otherwise pass the prose check, as a fallback used only
  // when no real prose survives.
  const TRANSCRIPT_LINE = /^[A-Z]{3,} [A-Z“”"‘’']/;
  const transcript = [];
  // A post's section masthead ("CONTRA", "POSTSCRIPT", "THE NEW CRITIC")
  // marks where the piece itself begins. Anything above it is front
  // matter — e.g. an unstarred, centered party invite ("This Saturday,
  // October 24th… The New Critic will be hosting a party in SF's Mission
  // district!") that reads as prose by every shape test. So the first
  // masthead discards whatever was collected before it. Only the first:
  // later all-caps labels ("A LETTER TO NEW CRITIC READERS") sit after
  // real prose that must be kept. And only near the top: the scan keeps
  // going past `max` for the first MASTHEAD_WINDOW paragraphs so a full
  // invite can't end it before the masthead turns up, but a stray label
  // deep in a body can't wipe out an opening already found.
  const SECTION_MASTHEAD = /^(?:CONTRA|POSTSCRIPT|THE NEW CRITIC)$/;
  const MASTHEAD_WINDOW = 12;
  let sawMasthead = false;
  let seen = 0;
  while ((m = re.exec(cleaned)) !== null) {
    if (/button-wrapper/.test(m[1])) continue;
    // The post's own <em>/<i> italics ride through the tag-stripping as
    // control-char markers (emHtml swaps them back for real <em> at
    // render time). Replaced with markers — not spaces, like every other
    // tag — so an italic hugging its neighbors ("the <em>Free Press</em>.")
    // doesn't grow stray spaces either.
    const marked = m[2].replace(/<(\/?)(?:em|i)\b[^>]*>/gi, (_, close) =>
      close ? EM_CLOSE : EM_OPEN
    );
    // tidyInlineSpaces runs a second time here because unescaping can
    // surface punctuation (curly quotes as &#8220;) that stripHtml's own
    // pass couldn't see yet.
    let text = tidyInlineSpaces(unescapeNumericEntities(stripHtml(marked).trim()));
    // Clean up marker noise. Substack nests spans inside its italics
    // (<em><span>Obsession</span></em>) and stripHtml turns those inner
    // tags into spaces, leaving them INSIDE the markers ("\u0001 Obsession
    // \u0002.") — where a trailing one is a break opportunity that lets
    // the period after the italic wrap to a line of its own, and where
    // tidyInlineSpaces can't see the " ." it would normally collapse.
    // Hoist boundary whitespace out of the markers first; then an
    // "italic" wrapping only whitespace becomes that whitespace, and
    // back-to-back runs ("</em> <em>") merge — both would otherwise
    // render as empty or fragmented <em> tags. Then re-tidy, which also
    // recollapses the doubled spaces hoisting leaves behind.
    text = text
      .replace(/\u0001\s+/g, ' \u0001')
      .replace(/\s+\u0002/g, '\u0002 ')
      .replace(/\u0001(\s*)\u0002/g, '$1')
      .replace(/\u0002(\s*)\u0001/g, '$1');
    text = tidyInlineSpaces(text.replace(/\s{2,}/g, ' ')).trim();
    if (!text) continue;
    // Every shape test below runs against the marker-free copy — a
    // paragraph that opens or closes inside an italic would otherwise
    // slip every ^- and $-anchored pattern.
    let plain = stripEmMarkers(text);
    if (!plain) continue;
    // (a print reprint's note — "This article originally appeared in Issue 14: Risk. Subscribe to the print magazine…" —
    // is no part of the piece: "Remove this paragraph from the Is gen z afraid of risk preview", 2026-10-24)
    if (/originally appeared in/i.test(plain) && /subscribe/i.test(plain)) continue;
    seen++;
    if (!sawMasthead && seen <= MASTHEAD_WINDOW && SECTION_MASTHEAD.test(plain)) {
      sawMasthead = true;
      out.length = 0;
      transcript.length = 0;
      insideJunkAside = false;
      continue;
    }
    if (insideJunkAside) {
      if (plain.endsWith('*')) insideJunkAside = false;
      continue;
    }
    if (plain.startsWith('*')) {
      if (plain.endsWith('*') && plain.length > 1) continue;
      if (ASIDE_JUNK.test(plain)) {
        insideJunkAside = true;
        continue;
      }
      // Italicized intro run — fall through to the prose filter.
    }
    // Strip the run's star markers from the kept text too — they can sit
    // just inside an italics marker ("<em>*What follows…"), so the marker
    // itself survives while the stars go.
    text = text
      .replace(/^([\u0001\u0002]*)\*+/, '$1')
      .replace(/\*+([\u0001\u0002]*)$/, '$1')
      .trim();
    plain = plain.replace(/^\*+/, '').replace(/\*+$/, '').trim();
    if (looksLikeProse(plain)) {
      out.push(text);
      if (out.length >= max && (sawMasthead || seen >= MASTHEAD_WINDOW)) break;
    } else if (
      !out.length &&
      transcript.length < max &&
      TRANSCRIPT_LINE.test(plain) &&
      /[.!?…]['"”’)\]]*$/.test(plain)
    ) {
      transcript.push(text);
    }
  }
  return out.length ? out.slice(0, max) : transcript.slice(0, max);
}

function firstParagraph(html) {
  const [p] = extractParagraphs(html, 1);
  return p ? truncateWords(p, 100) : '';
}

function truncateWords(text, maxWords) {
  const words = text.split(/\s+/);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(' ') + '…';
}

function truncate(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trim() + '\u2026';
}

function tag(xml, name) {
  const re = new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i');
  const m = re.exec(xml);
  return m ? m[1] : '';
}

function attr(xml, tagName, attrName) {
  const re = new RegExp(`<${tagName}[^>]*\\b${attrName}="([^"]*)"`, 'i');
  const m = re.exec(xml);
  return m ? m[1] : '';
}

function parseItems(xml) {
  const blocks = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];
  return blocks.map((block) => {
    const title = unescapeXml(stripCdata(tag(block, 'title')));
    const link = unescapeXml(stripCdata(tag(block, 'link'))).trim();
    const pubDate = stripCdata(tag(block, 'pubDate')).trim();
    const description = stripCdata(tag(block, 'description'));
    const encoded = stripCdata(tag(block, 'content:encoded'));
    const creator = unescapeXml(stripCdata(tag(block, 'dc:creator'))).trim();

    let image = attr(block, 'enclosure', 'url') || attr(block, 'media:content', 'url');
    if (!image) {
      const body = encoded || description;
      const imgMatch = /<img[^>]+src="([^">]+)"/i.exec(body);
      if (imgMatch) image = imgMatch[1];
    }

    const excerptSource = encoded || description;
    const excerpt = truncate(stripHtml(excerptSource), 180);
    const preview = firstParagraph(excerptSource);

    let dateDisplay = '';
    const d = new Date(pubDate);
    if (!isNaN(d.getTime())) {
      dateDisplay = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    }

    // bodyHtml is the raw post body from the feed (content:encoded, or the
    // description when that's absent) — kept so main() can re-extract
    // paragraphs from the feed as a fallback when the post-page fetch
    // yields none (see the hero preview fallback there).
    return { title, link, pubDate, dateObj: d, dateDisplay, excerpt, preview, image, creator, bodyHtml: excerptSource };
  });
}

function normalizeRssItem(item) {
  const preview = [item.preview, item.excerpt]
    .map((t) => unescapeNumericEntities(t || ''))
    .find(looksLikeProse) || '';
  return {
    title: item.title,
    subtitle: item.excerpt,
    preview,
    link: item.link,
    image: item.image,
    date: item.dateObj,
    author: renameAuthors(curlyApos(item.creator || SITE_NAME)),
    reactionCount: 0,
  };
}

// Shortened byline for authors whose full name doesn't fit the courier
// meta voice as comfortably. Shared by metaLine's author span and the
// essay row/hero's tagline-as-author substitution (see renderCard/
// renderDuoHalf) so both read the same shortened, uppercased form.
// A WRITER'S NAME AS THE MAGAZINE PRINTS IT, whatever Substack has (2026-12-18 — "Make Ben Samuels, Benjamin Samuels"):
// each name here replaced wherever it stands in a post's byline
const AUTHOR_RENAME = { 'Ben Samuels': 'Benjamin Samuels' };
const renameAuthors = (a) => Object.keys(AUTHOR_RENAME).reduce((s, k) => s.split(k).join(AUTHOR_RENAME[k]), a || '');
const AUTHOR_SHORT = { 'Josie Barboriak': 'Barboriak' };
// caps:false leaves the name in its natural case — the hover panels' byline
// runs in Newsreader roman, not the courier caps of the band corners.
// displayAuthor is the byline the CARD should show where it differs from
// the piece's author field — set by applyDekBylines for the interviews,
// whose subject is named in the dek and whose author is the interviewer.
function bylineName(post) {
  return post.displayAuthor || post.author || '';
}

function authorDisplay(post, caps = true) {
  const raw = bylineName(post);
  if (!raw) return '';
  const name = AUTHOR_SHORT[raw] || raw;
  return caps ? name.toUpperCase() : name;
}

// A card's author/kicker/date each deep-link into the archive ledger:
// sorted by that column, folded open at this post's row, so the reader
// lands among its neighbors (the author's other pieces, the tag's other
// posts, the date's contemporaries). src/archive.js reads the hash.
// A KICKER OF TWO TOPICS ("Arts & Letters") LINKED A TOPIC A WORD (2026-12-18 — "Arts & Letters, Arts and Letters should
// hover separately"): each topic its own link into the archive narrowed to it (src/archive.js reads a kicker's topics
// split at the &), the & between them plain; a kicker of one topic is the one link it was.
// (a kicker written as a phrase of topics — "The Culture of Sex" — linked a topic a word the same way, the words between
// them plain: "The Culture of Sex should hover "Culture" and "Sex" indepdently", 2026-12-21; build.js KICKER_TOPIC_RE)
function kickerLinks(post) {
  const k = post.kicker || '';
  const hits = [...k.matchAll(KICKER_TOPIC_RE)];
  if (!hits.length || (hits.length === 1 && hits[0][0].length === k.trim().length)) return `<a href="${escapeHtml(archiveHref(post, 'kicker'))}">${escapeHtml(k)}</a>`;
  let out = '', at = 0;
  for (const m of hits) {
    if (m.index > at) out += `<span class="kick-amp">${escapeHtml(k.slice(at, m.index))}</span>`;
    out += `<a href="archive.html#topic=${encodeURIComponent(topicOfWord(m[1]))}">${escapeHtml(m[0])}</a>`;
    at = m.index + m[0].length;
  }
  if (at < k.length) out += `<span class="kick-amp">${escapeHtml(k.slice(at))}</span>`;
  return out;
}

function archiveHref(post, key) {
  // A KICKER OR AN AUTHOR FILTERS THE LEDGER (2026-09-17), as the OPS
  // words do by section: the archive opens on the column head with
  // that kind's rows alone under it (src/archive.js reads #topic= and
  // #author=). A date still sorts the ledger by date and lands on the
  // post itself.
  if (key === 'kicker' && post.kicker) return `archive.html#topic=${encodeURIComponent(post.kicker.toLowerCase())}`;
  // (the name as written, so the archive's field reads it so — "When someone clicks the name of the author on the
  // homepage, should be capitalized properly in the search", 2026-10-24)
  if (key === 'author' && post.author) return `archive.html#author=${encodeURIComponent(post.author)}`;
  return `archive.html#sort=${key}&post=${slugOf(post.link)}`;
}

// include picks which of date/author/likes render, AND the order they
// render in — the hover panels run one byline (author · date · likes)
// under the title rule, while the box/grid cards keep the default
// date · author · likes. Ordering by the caller's array is what lets the
// same builder serve both without a second function. caps:false drops the
// uppercasing for the panels' byline, which reads in Newsreader roman.
// archiveLinks:true renders the author and date as archive deep links
// (see archiveHref) instead of inert spans — same classes, so the byline
// boxes keep their ruling either way.
// metaDate is the manual override from content-overrides.js — a display
// string used verbatim, skipping the formatting below.
// This year's posts are dated to the day — "Jul 13" — and older ones to
// the month and year — "Dec 2025". The month is abbreviated in both, so
// the two shapes read as one format at two precisions rather than as
// two different formats sitting side by side.
function metaDateText(post) {
  const d = post.date;
  const thisYear = new Date().getFullYear();
  return post.metaDate
    || (d && !isNaN(d.getTime())
      ? d.toLocaleDateString('en-US', d.getFullYear() < thisYear
          ? { month: 'short', year: 'numeric' }
          : { month: 'short', day: 'numeric' })
      : '');
}
function metaLine(post, { include = ['date', 'author', 'likes'], caps = true, archiveLinks = false, authorPrefix = '' } = {}) {
  const raw = metaDateText(post);
  const md = caps ? raw.toUpperCase() : raw;
  const parts = [];
  for (const field of include) {
    if (field === 'date' && md) {
      parts.push(archiveLinks
        ? `<a class="meta-date" href="${escapeHtml(archiveHref(post, 'date'))}">${escapeHtml(md)}</a>`
        : `<span class="meta-date">${escapeHtml(md)}</span>`);
    } else if (field === 'author' && bylineName(post)) {
      const authorText = escapeHtml(`${authorPrefix}${authorDisplay(post, caps)}`);
      parts.push(archiveLinks
        ? `<a class="meta-author" href="${escapeHtml(archiveHref(post, 'author'))}">${authorText}</a>`
        : `<span class="meta-author">${authorText}</span>`);
    } else if (field === 'likes') {
      const likes = typeof post.reactionCount === 'number' ? post.reactionCount : 0;
      // The heart is a door, not a control: liking lives on Substack (it
      // needs the reader's session there), so the heart links to the post
      // itself, where the real button is. Same classes either way, so the
      // styling doesn't care whether a post is missing its link.
      const likesInner = `<svg class="likes-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span class="likes-count">${likes}</span>`;
      parts.push(post.link
        ? `<a class="likes" href="${escapeHtml(post.link)}" rel="noopener" title="Like this on Substack">${likesInner}</a>`
        : `<span class="likes">${likesInner}</span>`);
    }
  }

  return parts.join(' <span class="meta-dot">&middot;</span> ');
}

// The copy-link corner button — a chain icon and the word "Share" that put the post's
// Substack URL on the clipboard (src/copy-link.js does the copying and
// flips .copied for the check-mark beat). Rides the top-right corner of
// every hover panel: outermost box of the duo byline strip, last band
// box of the hero's header band. Both icons ship in the one button and
// CSS swaps them on .copied.
function copyLinkBtnHtml(post, cls) {
  if (!post.link) return '';
  // The visible word is "Share", so the accessible name has to CONTAIN it
  // (a name that says only "Copy link" leaves voice control with no way to
  // say what's on screen) — hence "Share" first, the mechanism after.
  return `<button type="button" class="${cls}" data-copy-link="${escapeHtml(post.link)}" title="Share" aria-label="Share — copy link to this post"><svg class="copylink-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg><svg class="copylink-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg><span class="copylink-label">Share</span></button>`;
}

// Which of essay/postscript/contra a tagline belongs to, read off the
// tagline text itself (post.previewTagline for the hero/archive-mosaic
// posts — set per-post in main() from their real section; the row's own
// `tag` param for the essay/postscript/contra rows, where every post in
// one row shares a section). 'other' covers untagged posts (editors'
// notes), which keep the plain byline instead of either treatment below.
function taglineSection(taglineText) {
  if (/essay/i.test(taglineText)) return 'essay';
  if (/interview/i.test(taglineText)) return 'postscript';
  if (/review/i.test(taglineText)) return 'contra';
  return 'other';
}

// Escape first, THEN turn the newlines into breaks — the other way round
// would escape the tags we just inserted.
function dekHtml(text) {
  return escapeHtml(text).replace(/\n/g, '<br>');
}

// The rail's link list, extracted from renderNav so the LEFT rail
// (the homepage's reprinted sidebar) can set the identical list.
function railLinks(currentKey = 'home') {
  // The sidebar no longer prints each item's gloss (l.dek stays set on
  // SITE_LINKS — the section pages' own title/dek pair still reads it,
  // see renderListPage/renderPostscriptPage) — every item is now just
  // its title, so the column condenses to one even rhythm instead of
  // reserving a hidden gloss line under Postscript/Contra/About alone.
  function navLink(l) {
    return `<li class="nav-item--${escapeHtml(l.key)}"><a href="${escapeHtml(l.href)}"${l.key === currentKey ? ' aria-current="page"' : ''}${l.href.startsWith('http') || l.href.startsWith('mailto:') ? ' rel="noopener"' : ''}>${escapeHtml(l.label)}</a></li>`;
  }
  // The three SECTIONS are out of the rail (they head the page's own
  // movements now) — the list opens on the archive.
  const sectionKeys = ['archive'];
  const links = SITE_LINKS.filter(l => sectionKeys.includes(l.key)).map(navLink).join('\n      ')
    // (The courier tagline that rode between the two Garamond groups is
    // retired from the rail — it heads the MEGA HERO's masthead row now,
    // see renderMegaHero.)
    + '\n      ' + SITE_LINKS.filter(l => l.key === 'about').map(navLink).join('')
    // Store and Events stand in the list but go nowhere yet — plain
    // spans, no href, no hover; they take the list's cut by inheritance
    // and turn into navLink entries the day they have destinations.
    + `\n      <li><span>Store (Coming Soon)</span></li>`
    + '\n      <li><span class="nav-links-dead">Events</span></li>'
    // Subscribe rides in the list now — the one item that keeps a place
    // in the collapsed bar (see the ≤720px rules in style.css).
    + `\n      <li class="nav-item--subscribe"><a href="${SITE_URL}/subscribe" rel="noopener">Subscribe</a></li>`;
  return links;
}

function renderNav(currentKey = 'home') {
  const links = railLinks(currentKey);
  // (The masthead's wordmark no longer carries this: it is not a link
   // any more, and aria-current on a thing that goes nowhere says
   // nothing. Kept declared against its return.)
  const homeCurrent = currentKey === 'home' ? ' aria-current="page"' : '';
  void homeCurrent;
  // The masthead IS the brand — the framed-bird mark that used to sit
  // above it is gone, so the name carries the home link itself. It sets
  // on ONE line in the rail's small courier now, which is why it's a
  // plain string again: it spent a while broken one word per line, each
  // word its own block so the three could be set to alternating margins,
  // and none of that structure survives a single line.
  // The tagline closes the column under Subscribe, across two lines and
  // off a blank one — the break is spelled out rather than left to wrap,
  // because "The Young / American Magazine" is the reading and "The Young
  // American / Magazine" is what the rail's measure would otherwise give.
  // It points home like the name and the mark above it, and lights with
  // them (see THE MASTHEAD in style.css): the three are one brand said
  // three ways — in words, in the mark, and in the set's own gloss — so
  // they answer a hover as one thing however far apart they sit in the
  // column.
  //
  // The rail reads name → sections → socials → tagline. The bird that
  // used to stand under the name is gone; the name and the tagline are
  // the brand now, and they light together on hover (see THE MASTHEAD in
  // style.css) since both point home.
  // (The "The Young American Magazine" tagline is retired from the
  // rail — the masthead stands alone.)
  // The name SPLITS across the rail: THE/NEW at the head, CRI/TIC at
  // the foot, the section list floating between them.
  // THE TOP HEADER (experiment): the rail turned horizontal — the name
  // on ONE line across the top, then the section list spread between
  // two rules (see THE TOP HEADER in style.css).
  return `<nav class="site-nav site-nav--top">
  <a class="wordmark topbar-wordmark" href="${currentKey === 'home' ? '#top' : './#top'}" aria-label="The New Critic — to the top of the front page">
    <span class="topbar-name tn-stacked"><span class="tn-col tn-col--l"><span class="tn-the">${wordmarkWord('the')}</span><span class="tn-new">${wordmarkWord('new')}</span></span><span class="tn-gap0" aria-hidden="true"></span><span class="tn-gap" aria-hidden="true"></span><span class="tn-col tn-col--r tn-critic"><span class="tn-cri">${wordmarkWord('cri')}</span><span class="tn-tic">${wordmarkWord('tic')}</span></span></span>
  </a>
  ${currentKey === 'home'
    // MOVEMENT ONE'S RAIL IS A TRACK LIKE THE REST. It used to be the
    // one sidebar with no document box of its own — sticky straight
    // into the header, seated by a vw-sloped margin and carried off
    // the page by a scroll-timeline ride, where every other movement
    // simply holds inside a track that opens on one banner and closes
    // on the next. Given the same box it needs none of that: the hold
    // and the release are the browser's, the charcoal is the track's,
    // and all four sidebars are now one mechanism.
    // THE SIDEBAR IS RETIRED on the front page: each movement opens on
    // a SECTION BAND instead (renderSectionBand), pinned to the top of
    // the viewport while its movement scrolls and pushed off by the
    // banner that opens the next.
    ? ''

    // Every other page keeps the header rail it always had: they have
    // no subscribe band to close a first movement against.
    : `<div class="topbar-rail">
    ${railInner(links, {})}
  </div>`}
</nav>`;
}

// THE PAGE RAILS: each movement carries its own sidebar — a
// document-anchored TRACK (rail-fix seats it from the two banners
// named here: the mark's cap ink 48 under the one above, the foot 48
// above the one below) holding a STICKY column, so the hold and the
// release are the browser's own. Movement one's rail is the header's;
// these are its reprints, reading the section's name over the
// categories.
// THE SECTION BANDS: the sidebar turned horizontal — a charcoal band
// at the head of each movement, the section's name in Trajan pinned
// to the left edge and its list, comma-separated in the dek's voice,
// pinned to the right. Sticky inside its movement (see the assembly
// in renderHomepage): it rides to the viewport's top, holds there
// while the movement scrolls under it, and is pushed off by the
// banner that opens the next, whose own band then takes the seat.
const SECTION_BANDS = {
  latest: { word: 'The Latest', href: './' },
  // The words go to the ledger, filtered to their kind (2026-09-17;
  // src/archive.js reads #section=), not to the section pages.
  essays: { word: 'Essays', href: 'archive.html#section=essays' },
  postscript: { word: 'Postscript', href: 'archive.html#section=postscript' },
  contra: { word: 'Contra', href: 'archive.html#section=contra' },
};
// THE COMMAS ARE ELEMENTS NOW (2026-09-19). A run of band links was
// joined with a bare ', ', which makes every comma a TEXT NODE — and a
// text node cannot be reached by a selector. It had to be, because a
// link carrying a highlight block carries the comma beside it onto
// that block (the block clears the word by --hl-pad either side, which
// at this size is more than the space before the comma), and a
// charcoal comma on a charcoal block reads as a nick out of the mark.
// Each separator is its own span, so the ones beside a marked word can
// take the block's own ink. The character and the space are unchanged.
// (dots for the commas in the band and the colophon for a minute — "Remove commas, replace with dots in top band and
// colophon" — a space alone for another, "Remove dots" — and commas again since, "Add commas back", 2026-12-01)
const BAND_SEP = '<span class="band-sep">, </span>';
function bandDeks(m) {
  if (m === 'latest') {
    const by = (key) => SITE_LINKS.find((l) => l.key === key);
    const a = (l) => l ? `<a href="${escapeHtml(l.href)}"${l.href.startsWith('http') ? ' rel="noopener"' : ''}>${escapeHtml(l.label)}</a>` : '';
    // (SUBSCRIBE is struck from the band, 2026-09-25, at the user's
    // word: the ticker under the band carries it)
    // THE LAST MAGAZINE, ARCHIVE, EVENTS, STORE (2026-09-30, at the
    // user's word): the magazine's line is the About link now, first,
    // and the list stands centred in the band (style.css)
    const about = by('about');
    const tlm = about ? a({ ...about, label: 'The Young American Magazine' }) : '';
    return [tlm, a(by('archive')), '<span class="nav-links-dead">Events</span>', `<span class="nav-links-dead">Store (Coming Soon)</span>`].filter(Boolean).join(BAND_SEP);
  }
  const list = m === 'contra' ? CONTRA_CATEGORIES : RAIL_CATEGORIES;
  return list.map((c) => `<a href="archive.html#topic=${encodeURIComponent(c.toLowerCase())}">${escapeHtml(c)}</a>`).join(BAND_SEP);
}
// THE MASTHEAD LINE RIDES IN THE BAND'S MIDDLE — the magazine line and
// the date, centred between the mark and the list. The fixed line under
// the wordmark is seated on this same box (fitMastheadPickup), so as the
// band rises it takes the two lines up with it: the band simply arrives
// where they already stand.
function bandDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}
// (THE DATE STOOD IN A SEAM for a day, 2026-09-22: a 36 band of
// charcoal of its own under the head band. It is back in the band's
// middle, 2026-09-23, and the seam is struck — renderSectionBand.)
function mastheadLine() {
  return `<a href="./">The Young American Magazine</a>
      <span>${bandDate()}</span>`;
}
// EVERY BAND READS IN THREE SLOTS, and the same three everywhere:
//   LEFT    the magazine's name in Garamond (EST. MAY 2025 on the
//           colophon's band, the one line the footer owns).
//   MIDDLE  one courier line — the date on the masthead's band, the
//           section's own line on the sections', the copyright on the
//           colophon's — centred BETWEEN THE TWO INKS (seatBandMid in
//           duo-panel-fit.js: the Garamond on the left and the list on
//           the right seldom measure alike, so the band's own centre
//           is not the centre of the space between them).
//   RIGHT   a Garamond list — the site's links on the masthead's band,
//           ALL <what the section holds> on the sections', the socials
//           on the colophon's.
// (The bird that stood in the middle of every band is struck: the
// middle prints a word now.)
function bandName(html) {
  return `<p class="band-deks band-name">${html}</p>`;
}
// THE NAME IS NOT A WAY ANYWHERE, EXCEPT IN THE BAND (2026-09-19).
// The masthead's wordmark and the reprint at the foot gave up both
// their link and their answer to the hand: they are the magazine's
// name over and under its pages, not an offer, and the reader holding
// them is already here. They keep the <a> so every rule and every
// measurement that names one still finds it — an anchor with no href
// is not a link: no pointer, no click, and out of the tab order too,
// which `pointer-events: none` alone would not have managed.
// THE BAND'S NAMES DO LINK, and to the TOP of the front page (#top is
// the id on .page-rows), since the band is the one place the name is
// furniture a reader steers by rather than a masthead.
const TYAM_LINK = '<a href="./#top">The Young American Magazine</a>';
// The section's own line, in the courier at the right.
const BAND_LINES = {
  essays: 'The Greatest Writing on Gen Z',
  postscript: 'TNC Editors Interview Extraordinary Gen Zers',
  contra: 'New Critics Take On Significant Gen Z Works',
};
// ALL … at the right, in the list's italic, to the section's page.
// (SEE is struck: the line is a destination, not an instruction.)
const SEE_ALL = { essays: 'All Essays', postscript: 'All Interviews', contra: 'All Criticism' };
// The word pages (the old Archive and About, gone since 2026-10-22) took the masthead's band too, with
// their own line in the middle slot in place of the date (mid) and
// their own link among the right slot's marked current (currentKey).
// THE SOCIAL STACK IS STRUCK FROM THE MARGIN (2026-09-18). Substack,
// Instagram, X and Email stood as four 13px marks in the LEFT margin,
// the toggle's mirror, fixed at the viewport's centre. The margin is
// bare now — the toggle keeps the right on its own — and the four
// names read in words in the colophon at the foot instead, where the
// X has joined them. renderSocialStack and its marks are kept below,
// unused, against a return. The dashes that stood between them are struck
// (later on 2026-09-17): the marks stand a dash's line apart, 13, on
// the stack's own gap. Each mark is its own link and takes the
// highlight under the pointer.
// THE MARGINALIA (2026-09-17): the toggle and its field in the right
// margin, the social marks in the left — fixed to the viewport, and
// standing as a direct child of <main> rather than inside the band:
// inside the band they stood in ITS stacking context, at the band's
// own level, and the reprint and the archive's column head, a level
// or two over the band, covered them as they rose (and the browser's
// rubber-band past the foot brought the reprint over them). Here they
// stand over every row of the page.
function renderMarginalia() {
  return `<div class="marginalia">
  <button type="button" class="theme-toggle" aria-label="Light or dark, and a highlight colour of your own"><span class="theme-toggle-light">Light</span><span class="theme-toggle-sep" aria-hidden="true">·</span><span class="theme-toggle-dark">Dark</span><span class="theme-toggle-sep" aria-hidden="true">·</span><span class="theme-toggle-hex">Hex</span></button><input class="theme-hex" type="text" maxlength="7" placeholder="#" aria-label="Highlight colour, as a hex code" autocomplete="off" autocapitalize="off" spellcheck="false" hidden>
  </div>`;
}
function renderSocialStack() {
  const substack = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><path d="M2 2.5h20M2 7.5h20M2 12.5h20v9l-10-5.5L2 21.5v-9z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  const instagram = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><rect x="2" y="2" width="20" height="20" rx="5.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="17.6" cy="6.4" r="1.4" fill="currentColor"/></svg>';
  // X (2026-09-18): the mark's own silhouette, filled in the ink rather
  // than drawn in strokes like the three beside it — the letter is the
  // logo, and two crossed strokes would read as a close button. Its
  // bars run about 2.6 of the 24 wide against the others' 2.2, so it
  // stands with them at 13 without a rule of its own.
  const email = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><rect x="1.5" y="4" width="21" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M2.5 6.5 12 13.5l9.5-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  const sep = '';
  return `<span class="social-stack"><a href="https://www.thenewcritic.com" rel="noopener" aria-label="Substack">${substack}</a>${sep}<a href="https://www.instagram.com/the_newcritic/" rel="noopener" aria-label="Instagram">${instagram}</a>${sep}<a href="mailto:editors@thenewcritic.com" aria-label="Email">${email}</a></span>`;
}
// THE MIDDLE SLOT IS EMPTY ON THE WORD PAGES (2026-09-19). The
// magazine's name stood a second time in the band's middle there —
// THE NEW CRITIC in miniature between The Last Magazine (the Young American Magazine till 2026-09-30) and
// the list of links, sized off the reprint's fit — and it was never
// optically centred in the band it stood in: 31.8 of air over its
// caps against 15.4 under its baseline, the band's own box centred
// rather than the ink inside it. It is struck rather than seated. The
// name is already on the page in full at the head and again at the
// foot; a third setting of it, in the one place it could not be made
// to sit straight, was the one the page could spare. (bareMid: the
// slot is rendered and left blank, so the three columns keep their
// stations — the date does NOT come back in its place, which would be
// a substitution rather than a removal.)
// THE SUBSCRIBE TICKER (2026-09-23): a 36 strip of the mark's blue under
// the head band at the page's head — scrolling up under the band once
// it pins — and again over the colophon at the foot, running SUBSCRIBE and a
// line of the pitch, SUBSCRIBE and the other line, round and round —
// the whole strip one link to the subscribe page. The run is two equal
// halves so it can loop by sliding one half's width (style.css, THE
// SUBSCRIBE TICKER). Neither first nor last in the band: the sheet
// seats the band's slots by :first-child and :last-child.
// (as HTML: the price is set bold in the ticker as in the corner box —
// style.css, THE TICKER'S PRICE IS BOLD, 2026-09-24)
function tickerLines() { return [
  escapeHtml('Sign up for our free newsletter, or become a paid subscriber.'),
  `For <strong class="sub-ticker-price">${escapeHtml(SUBSCRIBE_PITCH_PARTS[1])}</strong>${escapeHtml(', hundreds of paid readers get access to Postscript, our interview series; Contra, our criticism section; and exclusive New Critic parties.')}`,
]; }
function subTicker(where = 'head') {
  // ONE SUBSCRIBE, STILL (2026-09-24, at the user's word): the pitch
  // lines are off the strip and it no longer runs — the one word
  // stands at its centre (style.css, ONE SUBSCRIBE IN THE MIDDLE).
  // (tickerLines is left, unused, should the pitch come back.)
  const half = '<span class="sub-ticker-half"><b>Subscribe</b></span>';
  return `<a class="sub-ticker sub-ticker--${where}" href="${SITE_URL}/subscribe" rel="noopener" aria-label="Subscribe to The New Critic"><span class="sub-ticker-run" aria-hidden="true">${half}</span></a>`;
}

// THE SITE'S LINKS RIDE IN THE SUBSCRIBE STRIP (2026-09-30, at the
// user's word): ARCHIVE, ABOUT, SUBSCRIBE, STORE, EVENTS in the strip's
// own capitals, spread evenly across it (style.css, THE LINKS IN THE
// STRIP); STORE and EVENTS lead nowhere yet, as in the band they left
// THE CIRCLE (2026-10-01, at the user's word): one circle, the strip's
// last thing at its right (held in the window's bottom right corner for
// an hour), the ground it turns the page to —
// white on the charcoal page, charcoal on the white — a .theme-toggle
// with no -light or -dark of its own, so the head script turns the page
// over. (It was a chip of three dots, then two, for an hour: LIGHT, DARK
// and HEX's colour; HEX is struck.)
// (THE CIRCLE IN THE NAME'S CORNER, 2026-10-01, at the user's word:
// from 1024 up it stands in the head rail's stack beside THE LAST
// MAGAZINE, 36 from the window's top and right — style.css, THE CIRCLE
// IN THE NAME'S CORNER — and the strip's copy is not shown; under 1024
// the strip's copy stands as before)
// (THE DOT IN THE COLUMN'S CORNER, 2026-10-04, at the user's words —
// "Move the dot to the top right corner of The Latest"; "Inset equally
// from the top as from the side"; then, after a few minutes between
// ARCHIVE and THE LAST MAGAZINE, "Keep in The Latest": from 1024 up the
// light/dark dot stands in the column's sticky hold, its top right corner,
// not in the band; the band's keeps the phone's)
function railDot() {
  return themeChip().replace('chip-dot--flip"', 'chip-dot--flip chip-dot--rail"') + railCarets();
}
// THE COLUMN SHUTS (2026-10-05, at the user's words — "I want to add a
// caret that closes the column, sliding it out of view and pulling the
// content into the center. A caret of a different position should then
// fade in that allows the viewer to expand the latest column again"): in
// the column's top left corner a caret pointing left shuts it; once it has
// slid away, a caret pointing right fades in at the window's left edge and
// opens it again (latest-rail.js, THE COLUMN SHUTS; style.css).
function railCarets() {
  const caret = (d) => `<svg viewBox="0 0 8 14" width="8" height="14" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `<button type="button" class="rail-shut" aria-label="Close the column" aria-expanded="true">${caret('M7 1L1 7L7 13')}</button>`
    + `<button type="button" class="rail-open" aria-label="Open the column" aria-expanded="false" tabindex="-1">${caret('M1 1L7 7L1 13')}</button>`;
}
function themeChip() {
  return `<button type="button" class="theme-toggle chip-dot chip-dot--flip" aria-label="Light or dark"></button>`;
}
// THE LINE UNDER THE NAME (2026-10-10, at the user's words — "Move The Last
// Magazine to Under THE, nave items to under NEW and Socials to under
// CRITIC"): from 1024 up a line under the band's name, each piece centred
// under its word on one baseline (latest-rail.js, seatUnder; style.css, THE
// LINE UNDER THE NAME) — The Last Magazine out of the column's box, the
// nav with it, and the socials out of the colophon's.
function bandUnder() {
  const by = (key) => SITE_LINKS.find((l) => l.key === key);
  const ab = by('about'), ar = by('archive');
  const sep = '<span class="band-under__sep">, </span>';
  const tlm = ab ? `<a class="band-under__a band-under__tlm" href="${escapeHtml(ab.href)}">${escapeHtml(SITE_TAGLINE)}</a>` : `<span class="band-under__tlm">${escapeHtml(SITE_TAGLINE)}</span>`;
  const nav = [`<a class="band-under__a" href="${SITE_URL}/subscribe" rel="noopener">Subscribe</a>`] // (no Store, as the band's: 2026-12-01)
    .concat(ar ? [`<a class="band-under__a" href="${escapeHtml(ar.href)}">Archive</a>`] : [])
    .concat(ab ? [`<a class="band-under__a" href="${escapeHtml(ab.href)}">About</a>`] : []).join(sep);
  const soc = [
    ['https://www.thenewcritic.com', 'Substack'],
    ['https://www.instagram.com/the_newcritic/', 'Instagram'],
    ['mailto:editors@thenewcritic.com', 'Email'],
  ].map(([href, label]) => `<a class="band-under__a" href="${href}"${href.startsWith('http') ? ' rel="noopener"' : ''}>${label}</a>`).join(sep);
  // (each piece from its word's first stroke since — "Left align under each word"; the copyright stood at the
  // line's end under CRITIC's last stroke for a day, then went to the column's foot — railCopy — and back under
  // CRITIC's last C since 2026-10-11, "move copyright into nav band under final C of critic", its end on the C's
  // last stroke; in the column's foot still where it would not clear the socials by 20 — latest-rail.js, seatUnder)
  // (the name and the bird in the band since — "Move the wordmark into the top left, move the bird into the middle",
  // 2026-10-14: the stamp's words and the name's bird, its ids its own; latest-rail.js seats them, THE BAND'S MARKS)
  const bandBird = ((contentName().match(/<span class="content-name__bird"[\s\S]*?<\/svg><\/span>/) || [])[0] || '').replace(/-cn\b/g, '-bm').replace(/^<span[^>]*>/, '').replace(/<\/span>$/, '');
  // (the upper wing in the highlight since, the wing's gap still the ground — "make the top wing of the bird the
  // highlight color, excluding wing gap", 2026-10-14: the bird again over itself, clipped to the wing above the gap's
  // middle, .bird-upper; style.css THE UPPER WING)
  const UPPER = 'M100 -10H312V326L301 336L290 337L270 335.5L250 335L230 336.5L210 339L187 344L150 352L100 352Z';
  const bandBirdUp = bandBird.replace(/<path[^>]*fill-rule="evenodd"[^>]*\/>/, (m) => m + `<clipPath id="upper-wing-bm"><path d="${UPPER}"/></clipPath>` + m.replace('<path ', '<path class="bird-upper" clip-path="url(#upper-wing-bm)" '));
  const marks = `<a class="band-mark band-mark--words" href="#top" aria-label="The New Critic — to the top of the front page" style="--bm-lw: ${bandBlockLineW().toFixed(4)}">${bandBlockWords()}</a>`
    + (bandBird ? `<a class="band-mark band-mark--bird" href="#top" aria-hidden="true" tabindex="-1">${bandBirdUp}</a>` : '')
    // (and THE LAST MAGAZINE at the band's right, as the name stands at its left — "Add The Last Magazine I created in a
    // different session", "Add it to the right of the band", 2026-10-14; to the About page, as the line's was)
    + (TLM_WORDS ? `<a class="band-mark band-mark--tlm" href="${escapeHtml(ab ? ab.href : '#top')}" aria-label="${escapeHtml(SITE_TAGLINE)}" style="--bm-lw: ${tlmLineW().toFixed(4)}">${tlmWords()}</a>` : '');
  return marks + `<span class="band-under band-under--the">${tlm}</span><span class="band-under band-under--new">${nav}</span><span class="band-under band-under--critic">${soc}</span><span class="band-under band-under--copy">© The New Critic, Inc.</span>`;
}
function navStrip() {
  const by = (key) => SITE_LINKS.find((l) => l.key === key);
  const link = (l, word, cls = '') => l ? `<a class="sub-ticker-half${cls ? ' ' + cls : ''}" href="${escapeHtml(l.href)}"><b>${escapeHtml(word)}</b></a>` : '';
  const dead = (word) => `<span class="sub-ticker-half nav-links-dead"><b>${escapeHtml(word)}</b></span>`;
  // (SUBSCRIBE, ARCHIVE, ABOUT, STORE, EVENTS — and LIGHT / DARK / HEX
  // until it became the corner chip: 2026-09-30, at the user's word. THE LAST MAGAZINE, which stood among
  // them for a day, has its own line over the strip again from
  // 2026-10-01 — the head rail, openMovement — and the strip rises over
  // it on the scroll.)
  return `<nav class="sub-ticker sub-ticker--foot sub-ticker--pin sub-ticker--nav" aria-label="The New Critic"><span class="sub-ticker-run">${[
    `<a class="sub-ticker-half sub-ticker-half--sub" href="${SITE_URL}/subscribe" rel="noopener"><b>Subscribe</b></a>`,
    // (STORE and ARCHIVE change places, design/stacked-wordmark, at the
    // user's word — "switch archive and store")
    `<span class="sub-ticker-half"><b>Store (Coming Soon)</b></span>`,
    // (THE LAST MAGAZINE IN ABOUT'S PLACE, 2026-10-01, at the user's word
    // — "Replace about with The Last Magazine in helvetica style": the
    // About link reads THE LAST MAGAZINE in the strip's capitals, black
    // like its neighbours — "Actually the last magazine should also be
    // black" — after a minute in white)
    // (IN THE DEK'S GARAMOND for an hour on 2026-10-02 — "turn The Last
    // Magazine to Garamond dek styling in the band" — then back in the
    // strip's Helvetica capitals at the user's word: "Move the Last
    // Magazine back to helvetica")
    // (in the Garamond italic at 36, then 18, for a while on 2026-10-02 in
    // design/stacked-wordmark; back in the strip's Helvetica capitals at
    // the user's word — "Switch back to helvetica for THe last magazine")
    // (THE LAST and MAGAZINE in two pieces, design/stacked-wordmark, so the
    // bird can come down between them as the strip rises: band-mark.js,
    // THE BIRD ONTO THE BAND)
    // (REMOVED, design/stacked-wordmark, at the user's word — "Remove the
    // last magazine": a gap keeps its place in the middle of the head
    // strip for the bird to settle in, and the bird, settled, goes where it
    // went — data-href; band-mark.js, THE NAME SETTLES IN THE BAND WITH THE
    // BIRD. Unseen everywhere else.)
    by('about') ? `<span class="sub-ticker-half sub-ticker-half--slot" aria-hidden="true" data-href="${escapeHtml(by('about').href)}"></span>` : '',
    link(by('archive'), 'Archive'),
    // (ABOUT in EVENTS' place, design/stacked-wordmark, at the user's word —
    // "Replace events with About")
    // (THE LAST MAGAZINE IN ABOUT'S PLACE, 2026-10-04, at the user's word —
    // "Move The Last Magazine from the left of the homepage to replace the
    // About as Helvetica": the strip's last word, in the strip's face, to
    // About as About went)
    link(by('about'), SITE_TAGLINE, 'sub-ticker-half--tlm'),
    // (LIGHT / DARK / HEX stood here as the strip's last word from
    // 2026-09-30; on 2026-10-01 it left for a chip in the window's corner,
    // became one circle there, and came back as that circle, the strip's
    // last thing — themeChip; THE CIRCLE IS STRUCK, 2026-10-04, at the
    // user's word: "Remove color change dot")
  ].join('')}</span></nav>`;
}

function renderSectionBand(m, { mid = '', currentKey = '', bareMid = false, home = false } = {}) {
  const b = SECTION_BANDS[m] || SECTION_BANDS.latest;
  if (m === 'latest') {
    // The masthead's band: the site's links, the magazine's name, the
    // date. The name no longer rides in the courier beside the date —
    // it has the middle to itself.
    // (on the front page the band holds only THE LAST MAGAZINE, a line
    // and not a link, the links gone down to the strip: 2026-09-30)
    const links = home ? '<span class="band-inert">The Young American Magazine</span>'
      : currentKey
      ? bandDeks(m).replace(`<a href="${currentKey}.html">`, `<a href="${currentKey}.html" aria-current="page">`)
      : bandDeks(m);
    // THE DATE IS BACK IN THE MIDDLE (2026-09-23), on the word pages
    // too (bareMid still keeps their own line out of it): it gives its
    // seat to the band's miniature THE NEW CRITIC as the big name goes
    // under the band (src/band-mark.js).
    return `<nav class="section-band section-band--three section-band--head" aria-label="The Young American Magazine">
    ${bandName('')}
    <p class="band-deks band-dek">${mid && !bareMid ? `<span>${escapeHtml(mid)}</span>` : ''}</p>
    <p class="band-deks">${links}</p>
  </nav>`;
  }
  const line = BAND_LINES[m] || '';
  return `<nav class="section-band section-band--${escapeHtml(String(b.word).toLowerCase().replace(/[^a-z0-9]+/g, '-'))} section-band--three" aria-label="${escapeHtml(b.word)}">
    ${bandName(TYAM_LINK)}
    <p class="band-deks band-dek"><a href="${escapeHtml(b.href)}">${escapeHtml(line)}</a></p>
    <p class="band-deks"><a href="${escapeHtml(b.href)}">${escapeHtml(SEE_ALL[m] || `All ${b.word}`)}</a></p>
  </nav>`;
}
// THE COLOPHON BAND closes the page the way the header's band opens
// it — the same three slots in the footer's voice: the founding date
// in the list's italic at the left, where the magazine's name stands
// above; the copyright line in the courier between; the socials in
// that same italic at the right.
// THE FOOT IS THE HEAD TURNED OVER: the reprint — THE NEW CRITIC
// again at full width — rises in the flow, overtakes the pinned band
// at the screen's top and sticks there; under it the blue field, a
// viewport less the name and the band; and the colophon band closes
// the page on the screen's foot (style.css, THE FOOT IS THE HEAD
// TURNED OVER). The front page and the word pages close alike.
// THE NAME GOES HOME (2026-09-21). Both big wordmarks — the masthead's
// and this one — had no href at all for two days: links in name only.
// They go to the TOP OF THE FRONT PAGE: a bare #top where the reader is
// already on it, so the page scrolls rather than reloads (the rows'
// wrapper carries the id), and ./#top from a word page.
// THE FOOT TAKES THE MARK when the movement over it does (onMark): the
// reprint stands on the mark's colour; the colophon keeps its own
// charcoal (2026-09-23: it took the mark for a night, then the page's
// white for a morning), the copyright in its middle again where a 36
// band of charcoal over it had carried it for a day.
// THE BAND OVER THE NAME (2026-09-23): the head turned over, as the
// head now opens on the name with its band under it — the colophon
// closes the rows and the reprint stands UNDER it, the page's last
// thing, pinned to the window's foot a level under the page until the
// colophon lifts off it (style.css, THE BAND OPENS UNDER THE NAME).
function renderPageFoot(onHome = false, onMark = false) {
  const mk = onMark ? ' on-mark' : '';
  // (the foot's own ticker is struck, 2026-09-24: the head's rides
  // under the band the whole page, style.css, THE TICKER RIDES UNDER THE
  // BAND)
  // THE SUBSCRIBE STRIP PINS TO THE WINDOW'S FOOT UNTIL THE COLOPHON
  // (2026-09-30, at the user's word): on the front page it stands in
  // the rows straight over the colophon, sticky at the window's foot,
  // so it rides the foot the page's whole length and comes to rest on
  // the colophon as it arrives (style.css, THE STRIP PINS TO THE FOOT)
  // (THE REPRINT IS STRUCK, 2026-09-30, at the user's word: the page
  // ends on the colophon. It came back for a morning on 2026-10-01 —
  // the name under the colophon, revealed as the page lifted off it —
  // and was struck again the same day.)
  return `${onHome ? `\n  ${navStrip()}` : ''}
  ${onHome ? renderHomeColophon() : renderColophonBand()}
  <div class="foot-field${mk}" aria-hidden="true"></div>`;
}
// THE FOOT IS THE HEAD TURNED OVER IN ITS SLOTS (2026-09-19): the head
// band opens on its NAME at the left and closes on its links at the
// right; the colophon takes the same pair the other way round — the
// socials at the left, EST. MAY 2025 at the right — so the two bands
// mirror each other across the page rather than repeating each other.
// (It stood this way first to put the Garamond opposite the Helvetica
// capitals the names wore for an hour. The capitals are struck and
// both names are the Garamond again; the turn stays on its own
// account.)
// The order here is the order on the page — the band is a grid of 1fr
// auto 1fr and the sheet ranges the first slot left and the last right
// — so the turn is made by emitting them the other way, not by
// ordering them in CSS where the ranging would then be arguing with
// the markup.
function renderColophonBand(mk = '') {
  return `<nav class="section-band section-band--colophon section-band--three${mk}" aria-label="Colophon">
    <p class="band-deks"><a href="https://www.thenewcritic.com" rel="noopener">Substack</a>${BAND_SEP}<a href="https://www.instagram.com/the_newcritic/" rel="noopener">Instagram</a>${BAND_SEP}<a href="mailto:editors@thenewcritic.com">Email</a></p>
    <p class="band-deks band-dek"><span class="band-copyright">© The New Critic, Inc.</span></p>
    ${bandName('<span>Est. May 2025</span>')}
  </nav>`;
}
// THE COLOPHON IS THE BAND TURNED OVER (2026-10-04, at the user's word:
// "I want to update the colophon to look like the top band with the
// charcoal and the new labeling. And I would like, instead of the top
// band, to have the new critic and the bird stamp be very large and to
// sit beneath the work sans row as a row of its own. When the colophon
// arrives, it should push the top band out of view"): on the front page
// the colophon is the band's charcoal, its links in the band's Work Sans
// capitals across one row, and under them the band's name — the bird,
// THE, NEW, CRITIC — the window's width less its 54s (style.css, THE
// COLOPHON IS THE BAND TURNED OVER). The band's track ends on its top
// (latest-rail.js), so it pushes the band off as it comes up.
function renderHomeColophon() {
  // (the socials stood as one run with commas for a day, 2026-10-05 — "Same
  // with social media at the bottom" — and spread again at the user's word
  // the next: "Remove comma spacing from colophon")
  const links = [
    '<a href="https://www.thenewcritic.com" rel="noopener">Substack</a>',
    '<a href="https://www.instagram.com/the_newcritic/" rel="noopener">Instagram</a>',
    '<a href="mailto:editors@thenewcritic.com">Email</a>',
    '<span>© The New Critic, Inc.</span>',
  ];
  // (EST. MAY 2025 opens the row — "Move Est. to the left of the colophon")
  links.unshift('<span>Est. May 2025</span>');
  return `<nav class="section-band section-band--colophon colo" aria-label="Colophon">
    <p class="colo-run">${links.join('')}</p>
    <div class="colo-name">${bandLogoHtml('colo', 'colo-logo')}</div>
  </nav>`;
}
// THE COLOPHON A BOX AT THE COLUMN'S FOOT (2026-10-09, at the user's words
// — "I would like the Colophon instead to be a stack that's a box in The
// Latest Column, like the last magazine box that scrolls up when the left
// column runs out. Stack Copyright on top, then Est. May 2025 in Metadata
// work sans style, then Socials in italics"): the top line as a section's
// name, the middle as a kicker, the socials as View all, in a box at the foot of
// the front page's column that comes up with the page's end (style.css,
// THE COLOPHON A BOX AT THE COLUMN'S FOOT; latest-rail.js, --rail-colo-h).
// Under 1024 the colophon band stands as before. (Est. over the copyright
// since — "Flip Est. and Copyright lines, keeping styles in order they are
// now": Est. in the name's Garamond, the copyright in the kickers' capitals.)
// (REMOVED 2026-10-10 at the user's word — "remove colophon": Est. went with
// it; The Last Magazine, the nav, the socials and the copyright stand in the
// line under the name — bandUnder. Kept for the record, unused.)
// THE COPYRIGHT AT THE COLUMN'S FOOT (2026-10-10, at the user's words —
// "move the copyright to the bottom of the latest column, put in work sans
// metadata"): the last thing in the column's hold, so it stands at the foot
// of the column as it holds in the window, in the kickers' Work Sans
// capitals (style.css, THE COPYRIGHT AT THE COLUMN'S FOOT).
function railCopy() {
  return '<p class="rail-copy">© The New Critic, Inc.</p>';
}
function railColo() {
  const socials = [
    ['https://www.thenewcritic.com', 'Substack'],
    ['https://www.instagram.com/the_newcritic/', 'Instagram'],
    ['mailto:editors@thenewcritic.com', 'Email'],
  ].map(([href, label]) => `<a class="rail-colo__a" href="${href}"${href.startsWith('http') ? ' rel="noopener"' : ''}>${label}</a>`).join(', ');
  return `<footer class="rail-colo" aria-label="Colophon"><span class="rail-colo__top">Est. May 2025</span><span class="rail-colo__mid">© The New Critic, Inc.</span><span class="rail-colo__soc">${socials}</span></footer>`;
}
function renderPageRail({ side, word, href, after, before, categories }) {
  // THREES, like the masthead's own THE/NEW/CRI/TIC — whatever is
  // left over stands alone on the last line (POS/TSC/RIP/T), centred
  // on the column's axis by the mark's text-align. Three letters is
  // also the widest line the 251.6 column takes at this fixed size.
  const chunks = word.toUpperCase().match(/.{1,3}/g) || [word];
  return `<div class="rail-track rail-track--${side}" data-after="${escapeHtml(after)}" data-before="${escapeHtml(before)}">
    <div class="topbar-rail topbar-rail--page">
      <a class="rail-mark rail-mark--head" href="${escapeHtml(href)}" aria-label="${escapeHtml(word)}">${chunks.map((c) => `<span aria-hidden="true">${escapeHtml(c)}</span>`).join('')}</a>
      <ul class="nav-links topbar-links">
        ${railCategories(categories)}
      </ul>
    </div>
  </div>`;
}

// THE PAGE BANNERS: the header said again mid-page — the chrome
// block full-bleed, one word in the masthead voice tracked to the
// measure (fitSubscribeName in duo-panel-fit.js sets the letter-
// spacing), and one courier line centred under it. SUBSCRIBE closes
// the first movement; EVENTS closes the essays.
// THE SUBSCRIBE BAND'S LINE (2026-09-17): the offer alone, one courier
// line in capitals under the word, seated by ink 32 off its feet
// (fitSubscribeName, duo-panel-fit.js). (The terms and the list stood
// under it in Garamond for a spell; struck.)
const SUBSCRIBE_ABOVE = [];
const SUBSCRIBE_BELOW = ['Sign up for our free newsletter, or become a paid subscriber.'];
// THE PITCH ITSELF, SAID ONCE (2026-09-19). The About page's Subscribe
// card and the corner box (renderSubscribeBox) are the same offer in
// two places, so the words are one constant and the markup around them
// is each site's own.
// THE PRICE CARRIES THE WEIGHT (2026-09-19), in the corner box and
// there alone: the pitch is one sentence and the offer inside it is
// three words, so they are set bold and the rest is not. The About
// card keeps the sentence plain — the emphasis is the box's, where the
// reader is being asked, not the page's, where they are already
// reading. Hence two forms of one string, joined from the same parts
// so the WORDS can never drift apart.
const SUBSCRIBE_PITCH_PARTS = [
  'Sign up for our free newsletter, or become a paid subscriber. For ',
  '$30 a year',
  ', hundreds of paid readers get access to:',
];
const SUBSCRIBE_PITCH = SUBSCRIBE_PITCH_PARTS.join('');
const SUBSCRIBE_PITCH_HTML = SUBSCRIBE_PITCH_PARTS[0]
  + `<strong class="sub-box-price">${SUBSCRIBE_PITCH_PARTS[1]}</strong>`
  + SUBSCRIBE_PITCH_PARTS[2];
const SUBSCRIBE_GETS = [
  'Postscript, our interview series',
  'Contra, our criticism section',
  'Exclusive New Critic parties',
];
// A run of numbered lines (1. 2. 3.) is one LIST: set ragged-left
// inside a block that is itself centred, so the numbers stand in a
// column and the list stands on the page's axis (style.css,
// .banner-list), and stood off the line before it by the same ink
// gap the message stands off the word (fitSubscribeName).
const bannerLines = (lines, where) => {
  if (!lines || !lines.length) return '';
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (/^\d+\.\s/.test(lines[i])) {
      const run = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) run.push(escapeHtml(lines[i++]));
      i--;
      out.push(`<span class="banner-list">${run.join('<br>')}</span>`);
    } else out.push(lines[i] ? escapeHtml(lines[i]) : '&nbsp;');
  }
  return `<p class="banner-line banner-line--${where}">${out.join('<br>')}</p>`;
};

function renderBanner({ word, href, words, line, modifier, spacer = true, above, below }) {
  // A banner may carry no courier line at all — STORE is the word by
  // itself, so the charcoal closes on its baseline ink instead of on
  // a band's 48 box (see .page-banner--bare).
  // A banner may also carry TWO WORDS on the one line (ARCHIVE ABOUT
  // closes the page): each its own link inside the one name box, so
  // the fitter sizes and tracks the pair to the measure as one word.
  const link = (w, h) => `<a href="${escapeHtml(h)}"${h.startsWith('http') ? ' rel="noopener"' : ''}>${escapeHtml(w)}</a>`;
  // THE SECTION'S WORD IS A TITLE, NOT A LINK (2026-09-22): ESSAYS,
  // POSTSCRIPT and CONTRA name what stands under them and go nowhere —
  // the band's links and the margin's names still do. A heading, so it
  // is still read as one; with no link fillNameBand seats no hit patch
  // and the word does not answer the hand (style.css, THE ESSAYS STAND
  // ON THE MARK).
  const name = words
    ? `<span class="banner-name banner-name--pair">${words.map((w) => link(w.word, w.href)).join(' ')}</span>`
    : `<span class="banner-name" role="heading" aria-level="2">${escapeHtml(word)}</span>`;
  // AN EMPTY WHITE BANNER STANDS ABOVE THE SECTION'S WORD — the same
  // box as the word's own banner, with nothing on it (the fitter
  // matches its height to the banner it opens for, fitBlankBanners) —
  // and the viewport-tall spacer that used to stand BELOW the word is
  // gone.
  return `<section class="page-banner ${modifier}${line ? '' : ' page-banner--bare'}">
        ${bannerLines(above, 'above')}${name}${bannerLines(below, 'below')}
        ${line ? `<div class="dek-band dek-band--banner">
          <span>${escapeHtml(line)}</span>
        </div>` : ''}
      </section>`;
}

// THE HOVER META: share and likes on their own line directly under
// the cover's courier, spanning the picture's measure. The cover image
// stands over it at rest; on hover the picture gives way and the row
// reads in the open plate's head air, above the body text. Share leads
// at the left with its link mark AFTER the word; likes close the right
// with the heart BEFORE the count.
// DORMANT. Share and likes are off the front page for now — the two
// courier lines carry kicker, author, date and section and nothing
// else. The builder and its CSS are kept whole against their return.
function hoverMetaHtml(post) {
  return `<p class="hover-meta">${copyLinkBtnHtml(post, 'under-share')}<span class="under-likes">${metaLine(post, { include: ['likes'] })}</span></p>`;
}

// THE COVER HEAD'S PAIR: the post's KICKER at the left of the rule
// and its DATE closing the right — the courier meta idiom, on the
// picture's own top line. (It carried the likes count and a Share
// button before; both are retired from the covers.)
// THE FOUR CORNERS: kicker top-left and DATE top-right on the head
// row; AUTHOR bottom-left and SECTION bottom-right on the billing
// under it. The kicker and the section — the two that name what the
// piece is — print white; the author and the date, the facts, in the
// page's ink.
function coverHeadPair(post) {
  const kicker = post.kicker
    ? `<a href="${escapeHtml(archiveHref(post, 'kicker'))}">${escapeHtml(post.kicker)}</a>`
    : '';
  const dateText = metaDateText(post);
  const date = dateText
    ? `<a href="${escapeHtml(archiveHref(post, 'date'))}">${escapeHtml(dateText)}</a>`
    : '';
  return `<span class="cover-kicker">${kicker}</span><span class="cover-date">${date}</span>`;
}
function coverAuthorHtml(post, authorPrefix = '') {
  // The postscript names its SUBJECT ("w/ Jasmine Sun") where the
  // essay and the review name their writer — psName when the dek
  // carried one, the byline otherwise.
  // SENTENCE CASE, like everything else at the covers' corners: the
  // caps were the courier idiom and the courier is gone from here.
  const authorName = post.psName ? post.psName : authorDisplay(post, false);
  return bylineName(post) || post.psName
    ? `<a href="${escapeHtml(archiveHref(post, 'author'))}">${escapeHtml(`${authorPrefix}${authorName}`)}</a>`
    : '';
}

// THE UNDER ROW: the second half of the one courier format every
// section keeps — the DATE under the kicker at the left, the section's
// own name under the author at the right, on the line below the rule.
// Absolute on the essays and postscripts (see .cover-under in
// style.css): the picture's top edge is the rule's, and nothing may
// push it down. The contras print theirs in flow, under the cover.
function coverUnderPair(post, { authorPrefix = '', cat = '' } = {}) {
  return `<p class="cover-under"><span class="cover-author">${coverAuthorHtml(post, authorPrefix)}</span><span class="cover-cat">${cat}</span></p>`;
}

// THE COURIER IS ONE LINE AGAIN, AND IT HAS LEFT THE PICTURE. No chips
// in the artwork's corners, no rules on its edges: AUTHOR · DATE ·
// KICKER — the byline leads, the kicker closes — a single row in the words' own column, standing 24 under the
// dek (fitMatterInk seats it with the title and the dek as one block).
// The section name goes with the chips — the band overhead already
// says which movement the reader is in, and the line reads shorter
// for losing it.
// `only`: 'author' or 'date' renders that half alone (the author over
// the title, the date under the dek — two lines, each its own
// .cover-meta, the second marked .cover-meta--date).
// THE OPEN CONTROL TAKES THE DATE'S SEAT. The date has gone up to
// stand beside the author on the courier line over the title (one
// line, AUTHOR · DATE), and the line under the dek — the last line of
// every card's words — carries the control that opens the preview,
// underlined, in the same courier voice as the line it replaced. The
// fitters seat it exactly as they seated the date (.cover-meta--peek).
// THE REVIEW'S AUTHOR AND DATE STAND UP THE FRAME'S SIDES (2026-09-22):
// each a vertical stack of its capitals, one to the line — the author
// in the frame's left column, the date in its right — linking where the
// byline's two did. The fitter seats and sizes them (seatMatterMeta);
// the byline row stands invisible in the flow for the review's fit.
// THE BYLINE AND THE KICKER TRADE SEATS (2026-09-23): the author
// stands across the frame's head band now and the kicker up its left
// side, the date up the right as before; a postscript's issue number
// (lead) stands where its author would. The SEATS keep the classes the
// fitter and the sheet know them by — .cover-meta--kick with its
// .cover-kicker for the head band, .side-stack--author for the left
// column — so every seat, size and ink is as it was; what stands in
// each is chosen here.
// THE WORDS IN THE FRAME'S CORNERS (2026-09-23): the date at the head's
// right and the kicker at the foot's right, lines of the frame's own kind
// (the byline's head line, kickLine, at the head's left and Preview at
// the foot's left) — seatMatterMeta ranges all four on the picture's
// edges. They stood up the frame's sides as stacks of capitals before.
function sideStacksHtml(post) {
  // (no date in the corner since — "Remove the date from the site", 2026-10-23; the fitter seats what stands)
  // (a topic a link, as the kicker under the title has it — "The Culture of Sex should be a template for how other
  // kickers should work too", 2026-12-21: kickerLinks)
  return post.kicker ? `<p class="cover-meta cover-meta--kick cover-meta--corner cover-meta--ckick"><span class="cover-kicker">${kickerLinks(post)}</span></p>` : '';
}
// THE FRAME'S HEAD BAND carries the byline at its left (seatMatterMeta
// seats it); the date, the kicker and Preview take the other corners.
function kickLine(post, { lead = '' } = {}) {
  const text = lead || authorDisplay(post, false);
  return text
    ? `<p class="cover-meta cover-meta--kick"><span class="cover-kicker"><a href="${escapeHtml(archiveHref(post, 'author'))}">${escapeHtml(text)}</a></span></p>`
    : '';
}
function peekLine() {
  return '<p class="cover-meta cover-meta--peek">' +
    '<button type="button" class="peek-open">Preview</button></p>';
}
// THE POSTSCRIPT'S DEK NAMES ITS SUBJECT: "Declan Rexer on Deep Springs"
// — the name the courier used to carry over the title (w/ ...), set
// back into the dek before the subtitle, whose own leading "On" is
// lowered to read on from the name. The courier over the title is the
// date alone now.
function psDek(post) {
  const name = post.psName ? post.psName : authorDisplay(post, false);
  const sub = String(post.subtitle || '').trim();
  if (!name && !sub) return '';
  if (!name) return `<p class="latest-dek">${escapeHtml(sub)}</p>`;
  if (!sub) return `<p class="latest-dek">${escapeHtml(name)}</p>`;
  const rest = sub.replace(/^on\s+/i, '');
  return `<p class="latest-dek">${escapeHtml(`${name} on ${rest}`)}</p>`;
}
function coverMetaLine(post, { authorPrefix = '', only = '', cls = '', lead = '', withKicker = false } = {}) {
  // A LEAD PIECE — the postscript's issue number ("No. 21") — stands
  // where the author used to, in the author's own span so the fitters
  // seat the pair as they seated AUTHOR · DATE.
  const leadPiece = lead ? `<span class="cover-author cover-no">${escapeHtml(lead)}</span>` : '';
  const kicker = post.kicker
    ? `<span class="cover-kicker"><a href="${escapeHtml(archiveHref(post, 'kicker'))}">${escapeHtml(post.kicker)}</a></span>`
    : '';
  const authorInner = coverAuthorHtml(post, authorPrefix);
  const author = authorInner ? `<span class="cover-author">${authorInner}</span>` : '';
  const dateText = metaDateText(post);
  const date = dateText
    ? `<span class="cover-date"><a href="${escapeHtml(archiveHref(post, 'date'))}">${escapeHtml(dateText)}</a></span>`
    : '';
  // The kicker is retired from the line: AUTHOR · DATE alone.
  // THE KICKER IS BACK ON THE LINE, IN THE FRAME (2026-09-22): out of
  // the preview, where it opened the plate, and at the head of the
  // frame's own line — withKicker, for the cards whose frame it is.
  const parts = (withKicker ? [kicker] : []).concat(only === 'author' ? [author] : only === 'date' ? [leadPiece, date] : [author, date]).filter(Boolean);
  // THE DOT TRAVELS WITH WHAT FOLLOWS IT. Each part after the first
  // carries its own separator INSIDE its nowrap span, so when the line
  // breaks the dot opens the second line rather than dangling at the
  // end of the first.
  const joined = parts.map((part, i) => i
    ? part.replace(/^<span class="([^"]+)">/, '<span class="$1"><span class="cover-sep" aria-hidden="true">\u00B7</span>')
    : part);
  const tag = cls || only;
  return parts.length ? `<p class="cover-meta${tag ? ` cover-meta--${tag}` : ''}">${joined.join('')}</p>` : '';
}

// The CONTRA shelf's own five, in its fixed order — the contra page
// and the contra rail read the one list.
const CONTRA_CATEGORIES = ['Art', 'Books', 'Movies', 'Music', 'Theater'];

// THE LEFT RAIL'S CATEGORIES: the second movement's sidebar reads
// subjects, not sections. No category page exists yet, so each lands
// on the archive — the markup is ready the day they have their own.
const RAIL_CATEGORIES = ['Arts', 'Culture', 'Education', 'Ideas', 'Politics', 'Religion', 'Technology'];
function railCategories(list = RAIL_CATEGORIES) {
  return list
    .map((c) => `<li><a href="archive.html#topic=${encodeURIComponent(c.toLowerCase())}">${escapeHtml(c)}</a></li>`)
    .join('\n        ');
}

// The rail's inner dress — the section list and the stacked foot
// mark — extracted so the LEFT rail (the sidebar reprinted under
// the subscribe band on the homepage) sets the exact same column.
function railInner(links, { mark = 'The New Critic', markHref = './' } = {}) {
  // THE WORDMARK LEADS the column now, the items reading under it —
  // the left rail's build (ESS/AYS over its categories), so the two
  // sidebars set the same way up.
  const markChunks = mark.replace(/\s+/g, '').toUpperCase().match(/.{1,3}/g) || [mark];
  return `<a class="rail-mark" href="${escapeHtml(markHref)}" aria-label="${escapeHtml(mark)}">${markChunks.map((c) => `<span aria-hidden="true">${escapeHtml(c)}</span>`).join('')}</a>
    <ul class="nav-links topbar-links">
      ${links}
    </ul>`;
}

function renderFooter() {
  // The footer was removed at the user's request.
  return '';
}

function renderHeader(currentKey) {
  return `<div class="site-header" id="site-header">
${renderNav(currentKey)}
</div>`;
}

// The artist credit as a footer-band box ("ART: KIT KNUPPEL"): on the
// hover cards an interior box of the right group, left of Read on
// (duo-panel-fit.js hides it when the band's boxes outgrow a narrow
// panel rather than let it displace Read on); on the archive fold-out a
// left-corner box of its own.
function artBoxHtml(post, side = 'right') {
  return post.coverArtist
    ? `<p class="card-meta pc pc-${side} pc-art">Art by ${escapeHtml(post.coverArtist)}</p>`
    : '';
}

// The hero card (the old renderCard's one surviving variant — the box and
// plain-card variants died with the homepage grid). A 3-column layout:
// cover image across the card, one duo panel over it. previewParagraphs
// (set only on the hero post — see fetchExtendedPreview in main()) is
// full, untruncated paragraph text; the CSS line-clamp on .card-preview
// does the cutting off at the rendered line. post.preview alone is the
// fallback if that fetch didn't run.
function renderCard(post, { dekLength = 110, eager = false, kicker = '' } = {}) {
  const dekHtml = post.subtitle ? `<p class="card-dek">${escapeHtml(truncate(post.subtitle, dekLength))}</p>` : '';
  // Covers always load — never lazily — so a preview never slides open on
  // an empty picture; the ones past the fold go at low priority so the
  // first screen's type and styles come first.
  const imgAttrs = eager ? 'loading="eager" fetchpriority="high"' : 'loading="eager" fetchpriority="low"';

  const previewParas = post.previewParagraphs && post.previewParagraphs.length
    ? post.previewParagraphs
    : (post.preview ? [post.preview] : []);
  const previewHtml = previewParas.length
    ? `<div class="card-preview-block"><div class="card-preview-cols">${previewParas
        .map((p) => `<p class="card-preview">${emHtml(p)}</p>`)
        .join('')}</div></div>`
    : '';
  const readNowHtml = post.preview
    ? `<a class="card-preview-cta duo-readon-btn pc pc-right" href="${escapeHtml(post.link)}" rel="noopener">Read on ${ARROW_HTML}</a>`
    : '';
  // Same band routing as renderDuoHalf: essays put the author in a
  // header-band box; untagged editors' notes keep a byline under the
  // dek; postscript/contra show no author at all.
  const effectiveTag = post.previewTagline || 'from the essay';
  const section = taglineSection(effectiveTag);
  const authorBoxHtml = section === 'essay' && post.author
    ? `<p class="card-meta pc pc-right">${escapeHtml(authorDisplay(post))}</p>`
    : '';
  const authorHtml = post.author && section === 'other'
    ? `<p class="card-meta card-meta--byline">${metaLine(post, { include: ['author'] })}</p>`
    : '';
  // The bands render once and serve twice: live inside the panel, and as
  // the resting strip's inert copy over the cover image (cardStripHtml).
  const bandTopHtml = `<div class="panel-band panel-band--top">
          ${kicker ? `<p class="hero-kicker pc pc-left">${escapeHtml(kicker)}</p>` : ''}
          ${authorBoxHtml}
          ${metaLine(post, { include: ['date'] }) ? `<p class="card-meta pc pc-right">${metaLine(post, { include: ['date'] })}</p>` : ''}
          <p class="card-meta card-meta--stats pc pc-right">${metaLine(post, { include: ['likes'] })}</p>
          ${copyLinkBtnHtml(post, 'card-copylink pc pc-right')}
        </div>`;
  const bandBottomHtml = `<div class="panel-band panel-band--bottom">
          <a class="duo-essays-btn card-category-btn pc pc-left" href="archive.html">The Latest</a>
          ${artBoxHtml(post)}${readNowHtml}
        </div>`;
  const imageHtml = `<span class="card-image-frame"><a class="card-image-link" href="${escapeHtml(post.link)}" data-on="${arcIndexDate(post)}"${tsAttr(post)} data-sec="${escapeHtml(SECTION_BY_LINK.get(post.link) || '')}" rel="noopener">
        ${post.image ? `<img class="card-image" src="${escapeHtml(post.image)}" alt=""${focalStyle(post)} ${imgAttrs}>` : '<span class="card-image card-image--blank"></span>'}
      </a></span>`;

  // The hero wears one duo panel — the exact panel formation of the
  // row cells (header band with kicker/author/date/likes; title, rule,
  // eyebrow dek, quote divider, excerpt; footer band with The Latest
  // and Read on) — as a 1:2 portrait column pinned to the cover image's
  // left edge, the Postscript trio look (see .card--feature .duo-panel
  // in style.css). duo-panel-fit.js fits it like any other panel.
  return `
    <article class="card card--feature">
      <div class="feature-image-cell">
        ${imageHtml}
      </div>
      <div class="duo-panel">
        ${bandTopHtml}
        <div class="duo-panel-top">
          <h3 class="card-title"><a href="${escapeHtml(post.link)}" rel="noopener">${escapeHtml(post.title)}</a></h3>
          ${dekHtml ? '<div class="card-title-divider"></div>' : ''}
          ${dekHtml}
          ${authorHtml}
          ${previewHtml ? '<div class="duo-quote-divider"></div>' : ''}
          ${previewHtml}
        </div>
        ${bandBottomHtml}
      </div>
    </article>`;
}

// One card — not several — holding a row of posts side by side, divider-
// separated (see .card--duo in style.css). Each cell gets the hero card's
// hover-reveal mechanic (image always visible, text panel hidden until
// hover), as a single panel per cell reading straight down: title against
// the panel's top margin, a rule, the credit line (author · date · likes ·
// art), the dek, the quote rule, the excerpt. Only ONE band remains, at
// the foot — topic kicker bottom-left (in flow, not absolute; see
// .hero-kicker in style.css), section link bottom-right. There is no
// header band and no "Read on" corner: the title itself is the link, and
// it goes pink on hover to say so.
// Takes the post's own .kicker (set per-slug in content-overrides.js).
// btnLabel/btnHref point the row at its section (essays by default; the
// postscript row passes its own), and extraClass carries the row's aspect
// modifier (e.g. card--trio for the 1:2 portrait postscript row).
// halfClass carries a placement modifier for the mosaic's shaped cells
// (archive-tall / archive-wide).
function renderDuoHalf(post, { tag, btnLabel, btnHref, sectionBtn = true, showArtInBand = true, showDek = true, restChipArt = false, megaLabel = 'The Latest', megaSwapMeta = false, megaKind = '' }, halfClass = '') {
  // Section accent: essays pink, postscript purple, contra green, carried
  // as a --accent custom property on the cell (see .duo-half--essay etc.
  // in style.css) so every hover effect inside the card — title, glows,
  // band corners, the likes heart — reads off one value. Same section
  // routing the old byline used: the post's own previewTagline (set
  // per-post in main() for the From the Archive rows, whose row-wide tag
  // is a single section) wins over the row's.
  const section = taglineSection(post.previewTagline || tag || '');
  // Full, untruncated subtitle — duo-panel-fit.js clamps it to the lines
  // the panel actually has room for. A build-time character cut here (the
  // old truncate(…, 140)) ellipsized deks short of space the panel had.
  // Contra cards run their "Contra <work>" billing as this ordinary dek
  // now, same as every other cell (it used to ride in the byline as
  // .meta-dek, displacing the date down to the band) — with the work's
  // title in italics (see contraWorkDek).
  const dekHtml = showDek && post.subtitle
    ? `<p class="card-dek">${section === 'contra' || megaKind === 'contra' ? contraWorkDek(capDek(post.subtitle)) : escapeHtml(capDek(post.subtitle))}</p>`
    : '';
  // Full, untruncated paragraphs (several of them where the row-posts
  // fetch in main() ran) — duo-panel-fit.js decides at render time how
  // many lines each panel actually has room for and clamps there, with
  // the line-clamp display's own ellipsis.
  const previewParas = post.previewParagraphs && post.previewParagraphs.length
    ? post.previewParagraphs
    : (post.preview ? [post.preview] : []);
  const previewHtml = previewParas.length
    ? `<div class="card-preview-block"><div class="plate-curtain">${post.kicker ? `<span class="plate-title plate-title--topics">${kickerLinks(post)}</span>` : ''}<div class="card-preview-cols">${previewParas
        .map((p) => `<p class="card-preview">${emHtml(p)}</p>`)
        .join('')}</div><p class="plate-more"><span class="plate-close" role="button" tabindex="0">Close Preview</span></p></div></div>`
    : '';
  // The byline as the panel's HEADER strip: a sibling ABOVE
  // .duo-panel-top rather than a member of its left column, so it runs
  // the panel's whole width on the extra-wide cells too — the two facing
  // columns start beneath it, and the rule between them starts on its
  // foot (see splitTop in duo-panel-fit.js). Flush against the panel's
  // top border, closed underneath by .card-byline-divider (see
  // .card-meta--line in style.css): the author at the left; pushed to
  // the far right, the date closing the corner beside it. No separator
  // between the groups — the line's own width does that job, which is
  // what retired the dots. The copy-link button used to close this
  // corner too; postscript now bills it down in the footer band
  // instead, left of the likes count (see bandBottomHtml below) — every
  // other section keeps it here.
  const isPostscript = section === 'postscript';
  // Postscript names its subject with "w/"; essays and contra reviews print
  // the author's name plain (the "by" is dropped from the hover byline).
  const authorPrefix = isPostscript || megaKind === 'postscript' ? 'w/ ' : '';
  // sectionBtn is true only on the homepage rows (renderListPage and the
  // heroes pass false) — the "this is a homepage cell" signal. On the
  // homepage the copy-link lives in the footer band (left of the likes),
  // so the byline strip drops it there; postscript always bills it down
  // in the band too, on every page.
  const homepage = sectionBtn;
  // On the homepage the byline reads DATE then author (the reverse of the
  // section pages' author-then-date); the .card-meta--line--dateled
  // modifier swaps which box takes the margin-left:auto that pins the
  // right group (see style.css). Off-homepage keeps author left, the
  // copy-link (essay/contra), and the date closing the corner.
  // Essays, postscript and contra all carry their topic/category as a chip
  // of its own at the head of the byline — top-LEFT — boxed by its own
  // vertical rules (see .meta-kicker in style.css); the author (with its
  // "by"/"w/" prefix) takes the top-RIGHT beside it. Essay/postscript chips
  // deep-link into the archive by topic; contra's carries the filtered
  // contra-page link (it used to ride the footer, now dropped from there).
  const kickerHref = section === 'contra' || megaKind === 'contra'
    ? `archive.html#section=contra&topic=${escapeHtml(post.kicker ? post.kicker.toLowerCase() : '')}`
    : escapeHtml(archiveHref(post, 'kicker'));
  const bylineKickerBox = post.kicker
    ? `<a class="meta-kicker" href="${kickerHref}">${escapeHtml(post.kicker)}</a>`
    : '';
  const metaLineHtml = homepage
    ? [
        metaLine(post, { include: ['author'], caps: false, archiveLinks: true, authorPrefix }),
        metaLine(post, { include: ['date'], caps: false, archiveLinks: true }),
      ].filter(Boolean).join('')
    : [
        metaLine(post, { include: ['author'], caps: false, archiveLinks: true, authorPrefix }),
        isPostscript ? '' : copyLinkBtnHtml(post, 'meta-copylink'),
        metaLine(post, { include: ['date'], caps: false, archiveLinks: true }),
        // Postscript's header drops the topic chip: its card stands OPEN
        // on the postscript page, where the same word is already printed
        // in the footer band below it and again as the entry's gloss in
        // the index at the left. The sections whose cards only open on
        // hover keep it — there the header is the one place it appears.
        isPostscript ? '' : bylineKickerBox,
      ].filter(Boolean).join('');
  const metaHtml = metaLineHtml
    ? `<p class="card-meta card-meta--line">${metaLineHtml}</p>`
    : '';
  const isWide = halfClass.includes('duo-half--wide');
  // EVERY cell runs the extrawide anatomy now: a body-only charcoal
  // band (the wide's right column; the stacked cells' bottom region),
  // the credit split into the coloured ground's corners — author +
  // date top-left, likes + Share closing the ground's foot (see THE
  // WIDE CORNERS in style.css) — and the dek under the title. Contra
  // included: it prints no body text, so it simply prints no band —
  // its billing dek and corners ride the coloured ground alone.
  const splitCredit = true;
  const bandHtml = previewHtml
    ? (splitCredit
        ? previewHtml
        : previewHtml
            .replace('<div class="card-preview-block">', `<div class="card-preview-block">${metaHtml || ''}`)
            .replace(/<\/div>\s*$/, `${dekHtml || ''}</div>`))
    : (!splitCredit && (metaHtml || dekHtml) ? `<div class="card-preview-block card-preview-block--metaonly">${metaHtml || ''}${dekHtml || ''}</div>` : '');
  const cornerAuthor = splitCredit ? metaLine(post, { include: ['author'], caps: false, archiveLinks: true, authorPrefix }) : '';
  // The corner date spells its month out in full — "August 12", not the
  // bylines' "Aug 12" — same two precisions as metaDateText otherwise.
  const cornerDateText = splitCredit
    ? (post.date && !isNaN(post.date.getTime())
        ? post.date.toLocaleDateString('en-US', post.date.getFullYear() < new Date().getFullYear()
            ? { month: 'long', year: 'numeric' }
            : { month: 'long', day: 'numeric' })
        : (post.metaDate || ''))
    : '';
  const cornerDate = cornerDateText
    ? `<a class="meta-date" href="${escapeHtml(archiveHref(post, 'date'))}">${escapeHtml(cornerDateText)}</a>`
    : '';
  const isMega = halfClass.includes('duo-half--mega');
  // The credit rides IN THE FLOW now — author leading, the date closing
  // the row (the corner blocks and the likes/Share meta are retired).
  // The MEGA flips the pair: its credit heads the BODY column, and the
  // date leads so it can seat flush on the cover's right edge.
  // Likes and Share (the foot row's pair on the stacked cells; the
  // mega hangs them into its band's middle instead — see below).
  const footLikes = splitCredit ? metaLine(post, { include: ['likes'] }) : '';
  const footShare = splitCredit ? copyLinkBtnHtml(post, 'ground-share') : '';
  // The credit row: AUTHOR at the left, DATE closing the right —
  // every cell, the mega's body-column row included.
  // (megaSwapMeta is spent: the rev hero used to TRADE the pairs
  // between its two courier rows, and there is nothing left in those
  // rows to trade — the cover's own line carries all four items, and
  // the mirror is read off the picture's side in CSS instead.)
  const topicLink = post.kicker
    ? `<a class="ground-kicker-line" href="${escapeHtml(archiveHref(post, 'kicker'))}">${escapeHtml(post.kicker)}</a>`
    : '';
  const creditHtml = splitCredit && (cornerAuthor || cornerDate)
    ? (isMega
        // THE HERO'S HEAD ROWS STAND EMPTY. Kicker, author and date
        // read on the cover's own courier now (the contra idiom), and
        // the category prints under the kicker there — so the title
        // column's two courier rows keep their rule and their rhythm
        // and carry no ink of their own.
        ? '<p class="card-meta ground-credit"></p>'
        : `<p class="card-meta ground-credit">${cornerAuthor}${cornerDate}</p>`)
    : '';
  // The mega's DATE moves UNDER the divider — a second courier row at
  // the body column's head, right-aligned on the body measure.
  // (Swapped mega: the TOPIC rides here instead.)
  // THE UNDER ROWS TRADE with the cover head: the kicker and date
  // moved onto the picture's own line, so LIKES take the kicker's old
  // seat and SHARE the date's — the swap holds through the rev
  // hero's mirroring too, since each side keeps whichever the pair
  // it replaced was standing in.
  const dateUnderHtml = isMega
    ? '<p class="card-meta ground-under ground-under--date"></p>'
    : '';
  const cornersHtml = '';
  // The MEGA HERO's kicker ROW over the title: "The Latest" above the
  // divider, and the post's TOPIC back on a second courier row UNDER
  // it, below the divider, linking into the archive. (Swapped mega:
  // the AUTHOR heads the title column, the DATE under it.)
  const kickerHtml = isMega
    ? '<p class="card-meta ground-kicker"><span class="ground-kicker-line"></span></p>'
    : '';
  const underKickerHtml = isMega
    ? '<p class="card-meta ground-under ground-under--kicker"></p>'
    : '';
  // The FOOT row closes the ground under the dek: likes at the left,
  // Share at the right — the same ruled courier row as the others.
  const footHtml = (footLikes || footShare)
    ? `<p class="card-meta ground-foot">${footLikes ? `<span class="ground-likes">${footLikes}</span>` : ''}${footShare}</p>`
    : '';
  // The footer band: kicker (and, on the homepage's essay/postscript
  // cells, the cover credit) at the left; at the right, the likes box
  // ahead of the corner box — same box the hero's header band gives
  // the likes. The corner is the section link on homepage rows, or —
  // on a section's own page, where the link is dropped (sectionBtn:
  // false, set by renderListPage) because every card there IS the
  // section — the cover credit, slid over from the left group to close
  // the band instead. Homepage contra squares drop the credit
  // outright: the narrow band has no room to seat it. duo-panel-fit.js
  // sheds left boxes right-to-left when a narrow card can't seat them
  // all (see fitBandBoxes). showArtInBand:false drops it from here
  // entirely — the postscript hero card bills its credit as a chip on
  // the cover column instead (see renderPostscriptPage), so the band
  // doesn't repeat it.
  const artBox = (side) => showArtInBand && post.coverArtist
    ? `<p class="card-meta pc pc-${side} pc-art">Art by ${escapeHtml(post.coverArtist)}</p>`
    : '';
  const likesLine = metaLine(post, { include: ['likes'] });
  const kickerBox = post.kicker
    ? `<a class="hero-kicker pc pc-left" href="${escapeHtml(archiveHref(post, 'kicker'))}">${escapeHtml(post.kicker)}</a>`
    : '';
  const likesBox = likesLine
    ? `<p class="card-meta card-meta--stats pc pc-right">${likesLine}</p>`
    : '';
  const copyBox = copyLinkBtnHtml(post, 'card-copylink pc pc-right');
  // The homepage card reads to its four corners and nothing else: author
  // top-left, date top-right, topic bottom-left, share and likes
  // bottom-right. The section chip that used to sit in the band is gone —
  // on the homepage every row is already labelled by the row above it, so
  // the chip only ever repeated what the reader could see.
  const bandBottomHtml = homepage
    ? `<div class="panel-band panel-band--bottom">
            ${kickerBox}
            ${copyBox}
            ${likesBox}
          </div>`
    : `<div class="panel-band panel-band--bottom">
            ${kickerBox}
            ${isPostscript ? copyBox : ''}
            ${likesBox}
            ${isPostscript ? '' : artBox('right')}
          </div>`;
  const sectionClass = (section === 'other' ? '' : ` duo-half--${section}`) + (post.mono ? ' duo-half--mono' : '');
  // The resting kicker: the topic alone, printed over the cover's
  // bottom-left corner while the card is closed — at the exact spot the
  // footer band's kicker box holds it when the panel opens, so the hover
  // reads as the panel materialising AROUND a label that never moves
  // (see .rest-kicker in style.css). aria-hidden: it duplicates the panel
  // band's kicker link, which is the one assistive tech should meet.
  // (a card's own zoom on the box that paints its picture at rest — `boxZoom`, the picture's height over the box's,
  // and `boxPos`, where it stands — "Zoom in on the george mcnally so the top and bottom borders aren't visible in
  // the frame", 2026-10-14)
  const boxStyle = post.boxZoom ? ` style="--swap-size: auto ${+(post.boxZoom * 100).toFixed(1)}%${post.boxPos ? `; --swap-pos: ${escapeHtml(post.boxPos)}` : ''}"` : '';
  const titleHtml = `<h3 class="card-title"${boxStyle}><a href="${escapeHtml(post.link)}" rel="noopener">${escapeHtml(post.title)}</a></h3>`;
  // THE STACK: title then dek in the left column, with the byline as the
  // panel's full-width header strip above .duo-panel-top (see THE STACK
  // in style.css) — every section, postscript included. Postscript's own
  // byline/footer CONTENT still differs (its copy-link bills down in the
  // footer band, not the strip — see metaLineHtml / bandBottomHtml and
  // the isPostscript gates there), but the arrangement matches the rest.
  // (The resting billing chip that sat over the cover is retired — the
  // covers rest bare now, and the panel carries every label.)
  // Every cell reads the stack — title → byline strip → excerpt → dek,
  // 24 of ink at the panel's head and foot, 36 between the interior
  // pairs (see PANEL INK RHYTHM in style.css). The dek CLOSES the
  // stack, under the body preview, stretch-fitted like the title
  // (fitFillDek in duo-panel-fit.js). The footer band is GONE from all
  // of these cells — the byline strip is the panel's one chip row. The
  // extra-wides run the same rhythm down their RIGHT column with the
  // title facing from a centred column on the left (the CSS pins the
  // strip over the right column; the markup is one shared path).
  return `<div class="duo-half${halfClass ? ` ${halfClass}` : ''}${sectionClass}">
        <span class="card-image-frame duo-card-image"><a class="card-image-link" href="${escapeHtml(post.link)}" data-on="${arcIndexDate(post)}"${tsAttr(post)} data-sec="${escapeHtml(SECTION_BY_LINK.get(post.link) || '')}" rel="noopener">
          ${post.image ? `<img class="card-image" ${coverSrcAttrs(post.image, halfClass.includes('duo-half--wide') ? COVER_SIZES.wide : COVER_SIZES.cell)} alt=""${focalStyle(post)} loading="eager" fetchpriority="low" decoding="async">` : '<span class="card-image card-image--blank"></span>'}
        </a></span>
        <div class="duo-panel">
          ${cornersHtml}
          <div class="duo-panel-top">
            <div class="panel-col panel-col--left">
              ${kickerHtml}
              ${underKickerHtml}
              ${isMega ? coverMetaLine(post, { only: 'author', cls: 'author' }) + kickLine(post) : ''}
              ${titleHtml}
              ${isMega ? '' : creditHtml}
              ${splitCredit ? dekHtml : ''}
              ${isMega ? peekLine() + sideStacksHtml(post) : ''}
              ${splitCredit && !isMega ? footHtml : ''}
            </div>
            <div class="panel-col-divider" role="separator"></div>
            <div class="panel-col panel-col--right">
              ${isMega ? creditHtml + dateUnderHtml : ''}
              ${previewParas.length ? '<div class="duo-quote-divider"></div>' : ''}
              ${bandHtml}
            </div>
          </div>
        </div>
        <!-- THE BILLING CHIP IS STRUCK. Kicker, author and date read on
             one courier line in the words' column now, under the dek;
             the picture rests bare, with nothing set into it. -->
      </div>`;
}

const DUO_DIVIDER = '<div class="duo-half-divider" role="separator"></div>';

// A homepage lead row: one essay cell at two thirds of the row beside
// one postscript cell at the remaining third ({ flip: true } mirrors
// them — postscript's third left, essay's two thirds right). The cells
// are ordinary duo halves in a .card--split row sized so every essay
// and postscript cover on the homepage prints at one height (see
// .card--split in style.css). A missing post pads with a ghost cell so
// the survivor keeps its own width. wideOpts/narrowOpts override the
// cells' section tag and footer button (the From the Archive foot rows
// point theirs at the archive).
function renderSplitRow(essayPost, psPost, { flip = false, wideOpts, narrowOpts, showDek = true } = {}) {
  const halves = [
    essayPost
      ? renderDuoHalf(essayPost, wideOpts || { tag: 'From the Essay', btnLabel: 'Essays', btnHref: 'archive.html#section=essays', showDek }, 'duo-half--wide')
      : '<div class="duo-half duo-half--ghost duo-half--wide" aria-hidden="true"></div>',
    psPost
      ? renderDuoHalf(psPost, narrowOpts || { tag: 'From the Interview', btnLabel: 'Postscript', btnHref: 'archive.html#section=postscript', showDek }, 'duo-half--narrow')
      : '<div class="duo-half duo-half--ghost duo-half--narrow" aria-hidden="true"></div>',
  ];
  if (flip) halves.reverse();
  return `
    <article class="card card--duo card--split">
      ${halves.join(`\n      ${DUO_DIVIDER}\n      `)}
    </article>`;
}

function renderDuoCard(posts, opts = {}) {
  const { tag = 'From the Essay', btnLabel = 'Essays', btnHref = 'archive.html#section=essays', extraClass = '', padTo = 0, sectionBtn = true, showDek = true } = opts;
  if (!posts.length) return '';
  const cells = posts.map((post) => renderDuoHalf(post, { tag, btnLabel, btnHref, sectionBtn, showDek }));
  // A short last row (the section pages render every post, so their post
  // count rarely divides by the row width) gets empty filler cells — the
  // real cells keep the same flex width they'd have in a full row instead
  // of stretching across the leftover space.
  for (let i = posts.length; i < padTo; i++) {
    cells.push('<div class="duo-half duo-half--ghost" aria-hidden="true"></div>');
  }
  const halves = cells.join(`\n      ${DUO_DIVIDER}\n      `);
  return `
    <article class="card card--duo${extraClass ? ` ${extraClass}` : ''}">
      ${halves}
    </article>`;
}

// The archive mosaic: four cells that close up into one hero-width block —
// a 1:2 tall card on the left at a third of the width, and the remaining
// two thirds split into a 2:1 landscape on top with two squares beneath
// it. With those ratios the left card's height always equals the right
// stack's exactly (see the .card--archive rules in style.css for the
// arithmetic). Cell order: [tall, wide, square, square].
function renderArchiveMosaic(posts, opts) {
  if (posts.length < 4) return '';
  const half = (p, cls) => renderDuoHalf(p, opts, cls);
  return `
    <article class="card card--duo card--archive">
      ${half(posts[0], 'archive-tall')}
      ${DUO_DIVIDER}
      <div class="archive-right">
        ${half(posts[1], 'archive-wide')}
        <div class="duo-half-divider duo-divider--h" role="separator"></div>
        <div class="archive-pair">
          ${half(posts[2])}
          ${DUO_DIVIDER}
          ${half(posts[3])}
        </div>
      </div>
    </article>`;
}

// Homepage is just the hero now — the below-hero sections (announcement,
// Most Read, Essays/Postscript/Contra grids, From the Archive) were
// scrapped for a from-scratch redesign. renderCard/cardLayoutAt/
// renderListPage/renderArchivePage below are still live — the essays/
// postscript/contra/archive pages are unaffected.

// THE MEGA HERO: the page opens on one essay stretched across the whole
// content column, cut into FIFTHS — the hover card's coloured ground on
// the left two (title, corners, dek), the charcoal body excerpt in the
// middle one, the cover filling the right two. Structurally it IS a wide
// duo cell (same markup path, same fitter), always open, with the panel
// covering the left three fifths and the cover showing beside it; its
// height runs to the bottom of the rail's TIC (see .card--mega in
// style.css).
// THE LATEST, STACKED (2026-09-18): the two words one letter to the
// line, in the name's condensed bold, against the right margin's line
// from the top of the lead card down — a blank line between the words.
// Absolute in the card (style.css, .latest-stack); the fitter seats
// the first cap on the card's top edge (fitLatestStack).
// (Either margin — the front page's THE LATEST at the right, the
// archive's EDITORS' PICKS at the left. An apostrophe rides on the
// line of the letter before it, HUNG off that letter's right: the
// letter centres on the column's axis like every other and the mark
// stands outside it, absolute on the letter's own box — style.css,
// .latest-stack-mark.)
const stackHtml = (text, side = 'right', href = 'archive.html') => `<a class="latest-stack latest-stack--${side}" href="${escapeHtml(href)}" aria-label="${escapeHtml(text)}">${text.match(/ |[^\s'’]['’]?/g).map((ch) => ch === ' ' ? '<span class="latest-stack-gap" aria-hidden="true"></span>' : ch.length > 1 ? `<span aria-hidden="true"><span class="latest-stack-glyph">${escapeHtml(ch[0])}<span class="latest-stack-mark">${escapeHtml(ch.slice(1))}</span></span></span>` : `<span aria-hidden="true">${escapeHtml(ch)}</span>`).join('')}</a>`;
// ONE LINE OF POSTS (2026-09-23): the postscripts and the reviews wear
// the essay's card too — picture, courier line and title under it, the
// preview a dog-ear in its corner — each keeping its own picture
// (a postscript's portrait, a review's square: style.css, ONE LINE OF
// POSTS). `kind` names which; the card is the essay's in every other
// respect, the fitter's essay paths and all.
function renderMegaHero(post, { rev = false, label = 'The Latest', m2 = false, stack = '', stackSide = 'right', stackHref = 'archive.html', kind = '', pair = '', align = '', flip = false, trueHeight = false, trueWidth = false, row = null } = {}) {
  if (!post) return '';
  const half = renderDuoHalf(post, { tag: 'From the Essay', btnLabel: 'Essays', btnHref: 'archive.html#section=essays', megaLabel: label, megaSwapMeta: rev, megaKind: kind }, `duo-half--wide duo-half--mega${kind ? ` duo-half--kind-${kind}` : ''}${row && row.r === 0 ? ' is-in' : ''}`);
  // (The hero's masthead row is retired — the top header carries the
  // brand; the hero opens straight on its courier band.)
  // The REV hero mirrors the composition — cover left, ground right
  // (see THE SECOND HERO in style.css).
  // EVERY PICTURE TURNED OVER (2026-09-22): the heroes' sides are dealt
  // the other way round from the alternation above — the first hero's
  // picture on the left, its title column on the right
  // THE WORDS UNDER THE PICTURE TAKE A SIDE (2026-09-24): the courier
  // line and the title set right on every other essay (align 'r') and
  // on the right-hand card of a pair, left on the rest (style.css and
  // seatMatterMeta, THE WORDS UNDER THE PICTURE TAKE A SIDE)
  // (a FLIPPED pair stands its first card on the right and its second
  // on the left, so the diagonal can step on from the card over it:
  // EVERY CARD STEPS DOWN, 2026-09-24)
  // (THE LATEST'S POSTS STAND TWO TO A ROW, 2026-09-30: courier and
  // title set left on the left-hand card of a row and right on the
  // right-hand one, at the user's word)
  const alignR = row ? (row.alignR != null ? !!row.alignR : row.side === 'b') : flip ? pair === 'a' : (align === 'r' || pair === 'b');
  // THE ESSAY'S PICTURE STANDS AT ITS OWN HEIGHT (2026-09-24): an
  // essay's cover keeps its width and takes its original's proportions
  // down the page, read off the _WxH Substack writes into the file name,
  // so the card is its true height from the first paint, with no
  // waiting on the picture and nothing moving when it lands. Handed to
  // the sheet as --pic-r (height over width), which floors it at the old
  // box and caps it (style.css, THE ESSAY'S PICTURE STANDS AT ITS OWN
  // HEIGHT). Postscripts and reviews keep their shapes; the front page
  // asks for it (trueHeight), the word pages' heroes are left as they were.
  // THE POSTSCRIPT'S PICTURE AT ITS OWN WIDTH (2026-09-24, at the user's
  // word): a postscript keeps its height and takes its original's
  // proportions ACROSS — the same _WxH, the same --pic-r, marked
  // .card--true-w (style.css, THE POSTSCRIPTS STAND AT THEIR OWN WIDTHS).
  const dims = ((trueHeight && !kind) || (trueWidth && kind === 'postscript')) && /_(\d+)x(\d+)\.[a-z]+$/i.exec(decodeURIComponent(post.image || ''));
  const picR = dims && +dims[1] > 0 && +dims[2] > 0 ? +dims[2] / +dims[1] : 0;
  const slug = slugOf(post.link);
  const ov = LAYOUT_OVERRIDES[slug];
  const hasOv = ov && +ov.w > 0 && +ov.r > 0;
  const hasX = hasOv && ov.x != null && +ov.x >= 0 && +ov.x <= 1;
  // THE LATEST'S POSTS STAND TWO TO A ROW (2026-09-30): each card carries
  // its own row's two widths-per-height (--row-ka, --row-kb) and every
  // row's (--k0a …), so the sheet can solve the one picture height every
  // row can hold (style.css, THE LATEST'S POSTS STAND TWO TO A ROW).
  const styles = [row ? `--row-ka: ${row.ka.toFixed(4)}; --row-kb: ${row.kb.toFixed(4)}; ${row.all}${row.fixedAt && row.fixedAt.has(2 * row.r) ? '; --row-fa: 1' : ''}${row.fixedAt && row.fixedAt.has(2 * row.r + 1) ? '; --row-fb: 1' : ''}` : '', picR ? `--pic-r: ${picR.toFixed(4)}` : '', hasOv ? `--ov-w: ${(+ov.w).toFixed(5)}; --ov-r: ${(+ov.r).toFixed(5)}` : '', hasX ? `--ov-x: ${(+ov.x).toFixed(5)}` : '', hasOv && +ov.dy && !Number.isFinite(+ov.y) ? `--ov-dy: ${(+ov.dy).toFixed(5)}` : '', hasOv && ov.y != null && Number.isFinite(+ov.y) ? `--ov-y: ${(+ov.y).toFixed(5)}` : ''].filter(Boolean).join('; ');
  const trueH = `${picR ? ` ${kind ? 'card--true-w' : 'card--true-h'}` : ''}${hasOv ? ' card--ov' : ''}${hasX ? ' card--ovx' : ''}"${styles ? ` style="${styles}"` : ''}${row ? ` data-group="${row.g}" data-row="${row.i}" data-side="${row.side}"` : ''} data-slug="${escapeHtml(slug)}`;
  return `<section class="card card--duo card--split card--mega${!rev ? ' card--mega-rev' : ''}${m2 ? ' card--m2' : ''}${kind ? ` card--kind-${kind}` : ''}${pair ? ` card--pair-${pair}` : ''}${flip ? ' card--pair-flip' : ''}${alignR ? ' card--align-r' : ''}${row ? ` card--row-${row.side}${row.solo ? ' card--row-solo' : ''}${row.big ? ' card--row-big' : ''}${row.sec ? ` card--sec-${row.sec} card--rail-${row.rail}${row.secFirst ? ' card--sec-first' : ''}${row.secLast ? ' card--sec-last' : ''}${row.pairRow ? ' card--sec-pair' : ''}` : ''}${row.slide ? ` card--slide-${row.slide}` : ''}` : ''}${trueH}">
        ${half}${stack ? stackHtml(stack, stackSide, stackHref) : ''}</section>`;
}

// THE SECTION SHELVES: two half-page boxes side by side under the
// hero. The first is INTERVIEWS — the label in the dek's voice at the
// box's left, the latest postscript as a live hover cell taking the
// box's right half. (The second box comes next.)
function renderShelvesRow(psPost) {
  if (!psPost) return '';
  const psHalf = renderDuoHalf(psPost, { tag: 'From the Interview', btnLabel: 'Postscript', btnHref: 'archive.html#section=postscript' });
  return `<section class="card card--duo card--split card--shelves">
        <div class="section-box section-box--interviews">
          <p class="section-box-label">Interviews</p>
          ${psHalf}
        </div>
      </section>`;
}

// THE LATEST ROW: under the hero's long breath, the latest postscript
// (left, the remaining two thirds) beside the latest contra (the right
// third, 48 of air between them) — both in the HERO'S OWN DRESS:
// courier meta on either side of a tailless rule (the section label
// and author above it, the topic and date below), Garamond
// sentence-case titles, the dek's voice underneath. The postscript
// runs its cover PORTRAIT in the left column with the title/dek
// column beside it; the contra stacks a SQUARE cover over its text.
// ONE CONTRA CELL in the latest rows' dress — the square cover under
// its own head, the courier meta, the Garamond title and the dek.
// renderLatestRow builds its own pair inline; this is the same cell
// for rows that carry NOTHING BUT contras (see renderContraTrio).
// `rev` turns the cell over — words first, picture closing the foot
// (see THE MIDDLE REVIEW TURNS OVER in style.css). It rides as a
// CLASS rather than a position: nth-child counts the DOM, and the
// turn is done in flex order, so the two disagree the moment anything
// reads one for the other.
function renderContraCell(post, { rev = false } = {}) {
  if (!post) return '';
  const cell = renderLatestRow(null, post, { cellOnly: true, noLabel: true });
  return cell;
}

// TWO POSTSCRIPTS TO A LINE: each cell keeps its cover-and-text pair,
// so four columns share the measure and every one of them narrows by
// the same amount (the cover column is stated as half its own cell).
// THE PICTURES MEET IN THE MIDDLE: the LEFT postscript of each pair
// reads turned over — words at the rail, picture toward the seam — so
// its cover and the right cell's stand side by side down the centre
// of the row, and the two text columns take the outer edges.
function renderPostscriptPair(a, b, { stacked = false, rev = false } = {}) {
  const cells = [a, b].filter(Boolean)
    .map((p, i) => renderLatestRow(p, null, { cellOnly: 'ps', noLabel: true, psRev: i === 0 }))
    .join('\n        ');
  if (!cells) return '';
  return `<section class="card card--latest card--ps-pair${rev ? ' card--latest-rev' : ''}${stacked ? ' card--stacked' : ''}">
        ${cells}
      </section>`;
}

// THE CONTRA MOVEMENT'S ROW: three of those cells across, the section
// page's own formation in the homepage's dress.
function renderContraTrio(posts, { stacked = false } = {}) {
  const cells = posts.filter(Boolean)
    // The middle review used to turn over (words first, picture at the
    // foot); every review stands the same way up now — picture at the
    // head, as the row's other cells do.
    .map((p) => renderContraCell(p, { rev: false }))
    .join('\n        ');
  if (!cells) return '';
  return `<section class="card card--latest card--contra-trio${stacked ? ' card--stacked' : ''}">
        ${cells}
      </section>`;
}

function renderLatestRow(psPost, contraPost, { rev = false, m2 = false, stacked = false, cellOnly = false, noLabel = false, psRev = false } = {}) {
  if (!psPost && !contraPost) return '';
  // THE TEXT COLUMN'S HEAD stands empty on every cell now — the
  // postscript reads its kicker, subject and date on the cover's own
  // courier, exactly as the contra always has, and its section name
  // prints under the kicker there. What survives here is the RULE and
  // the rhythm: the row and its line. (The under row went with the
  // share/likes pair it was built to seat — empty, it was 12px of
  // dead height the contra columns never carried.)
  const courierHead = () => `<p class="latest-courier"></p>
        <div class="latest-rule"></div>`;
  // The postscript's frame shapes, for its head crop (see headCrop):
  // a pair's when the cell stands in the Postscript section, the
  // latest row's otherwise.
  const psFrame = PS_FRAMES[cellOnly === 'ps' ? 'pair' : 'latest'];
  const coverImg = (post, frame) => post.image
    ? `<img class="card-image" ${coverSrcAttrs(post.image, cellOnly === 'ps' ? COVER_SIZES.pair : COVER_SIZES.third)} alt=""${focalStyle(post, frame)} loading="eager" fetchpriority="low" decoding="async">`
    : '';
  // THE PLATE, the card's covered body text: on hover the artwork
  // slides over the title/dek matter and this stands revealed where
  // the picture was (see THE PICTURE SLIDES in style.css). No flown
  // swap image any more — the artwork makes the journey itself.
  const plate = (post) => {
    // The FULL preview, like the hero's plate — the fitter cuts it to
    // the box with the ellipsis the cut owes (see the latest-plate
    // pass in duo-panel-fit.js); slicing here left short plates
    // ending without their … .
    const paras = post.previewParagraphs && post.previewParagraphs.length
      ? post.previewParagraphs
      : (post.preview ? [post.preview] : []);
    // THE KICKER OPENS THE PLATE and READ MORE closes it, both in the
    // dek's voice, centred (see .plate-title / .plate-more in
    // style.css; the fitter's cuts and seats account for both —
    // titleBlockOf / moreBlockOf in duo-panel-fit.js).
    // The CURTAIN wrapper carries the ground, the padding and the
    // clip (see THE CURTAIN in style.css); the plate itself stays an
    // unclipped hit box, so the hover that holds on it never loses
    // the pointer mid-draw.
    return paras.length
      ? `<a class="latest-plate" href="${escapeHtml(post.link)}" rel="noopener"><span class="plate-curtain">${post.kicker ? `<span class="plate-title" data-href="${escapeHtml(archiveHref(post, 'kicker'))}">${escapeHtml(post.kicker)}</span>` : ''}${paras.map((p) => `<span class="latest-plate-p">${emHtml(p)}</span>`).join('')}<span class="plate-more"><span class="plate-close" role="button" tabindex="0">Close Preview</span></span></span></a>`
      : '';
  };
  // `between` stands between the title and the dek — the review's two
  // courier lines (see THE REVIEW'S COURIER STANDS BETWEEN ITS WORDS
  // in style.css).
  // THE COURIER STANDS OVER THE TITLE (the `before` slot): author and
  // date, then the title, then the dek.
  const matter = (post, dekHtml, { before = '', after = '', titleStyle = '' } = {}) => `<div class="latest-matter">
            ${before}
            <h3 class="latest-title"${titleStyle}><a href="${escapeHtml(post.link)}" rel="noopener">${escapeHtml(post.title)}</a></h3>
            ${dekHtml}
            ${after}
          </div>`;
  // THE COVER HEAD: every cover carries the meta idiom on its own top
  // edge — likes at the left, Share at the right, over a rule ON the
  // image's top line. The row is a .latest-courier, so it inherits
  // the whole rolling-head machinery: it pins at the held seats and
  // the IMAGE scrolls under it like text (see .latest-courier--cover
  // in style.css for the z lift over the covers' 5).
  // `rule: false` for the REVIEWS. Their picture travels DOWN the page
  // and shrinks as it goes, and a separate 1px element cannot keep step
  // with it: the travel is a compositor transform and the shrink is a
  // main-thread height, so mid-slide the foot rule detached from the
  // edge it draws. The picture's own BORDER draws both edges instead —
  // it is part of the box, so it cannot come apart from it. (The
  // postscripts keep their rules: their picture only travels sideways,
  // and the rules travel with it on the same transform.)
  const coverHead = (post, { rule = true, ...opts } = {}) => `<p class="latest-courier latest-courier--cover">${coverHeadPair(post, opts)}</p>${rule ? `
        <div class="latest-rule"></div>` : ''}`;
  // psRev turns the ONE cell over — text left, cover right — without
  // the row modifier (.latest-cell--ps-rev in style.css shares the
  // mirrored row's rules); the pairs use it on their left cell.
  const ps = psPost ? `<div class="latest-cell latest-cell--ps${psRev ? ' latest-cell--ps-rev' : ''}">
        <!-- THE PICTURE RESTS BARE. Nothing is set into it and nothing
             hangs off its edges: the courier reads once, on one line
             under the dek in the column beside it. -->
        <div class="latest-cover-col latest-cover-col--portrait">
          <a class="latest-cover latest-cover--portrait" href="${escapeHtml(psPost.link)}" rel="noopener">${coverImg(psPost, psFrame.img)}</a>
        </div>
        <div class="latest-col">
          ${matter(psPost, psDek(psPost), { titleStyle: headBoxStyle(psPost, psFrame.box), before: (psPost.psNo ? `<p class="cover-meta cover-meta--author"><span class="cover-author cover-no">${escapeHtml(`No. ${psPost.psNo}`)}</span></p>` : coverMetaLine(psPost, { only: 'author', cls: 'author' })) + kickLine(psPost, { lead: psPost.psNo ? `No. ${psPost.psNo}` : '' }), after: peekLine() + sideStacksHtml(psPost) })}
        </div>
        ${plate(psPost)}
      </div>` : '';
  // THE REVIEW'S COURIER READS LIKE THE ESSAY'S: the head pair under
  // a rule at the top of the words' block, the billing hanging up
  // from a rule at its foot, the title and the dek centred between
  // (fitMatterInk seats them; the rows are absolute in the matter —
  // see THE REVIEW'S COURIER STANDS BETWEEN ITS WORDS in style.css).
  // The picture stands alone at the head of the cell, its top on the
  // postscript's.
  // EVERY REVIEW TURNED OVER (2026-09-22): the picture's frame on top,
  // the title column under it (.latest-cell--contra-rev on every cell)
  const contra = contraPost ? `<div class="latest-cell latest-cell--contra latest-cell--contra-rev">
        <div class="latest-cover-col latest-cover-col--square">
          <a class="latest-cover latest-cover--square" href="${escapeHtml(contraPost.link)}" rel="noopener">${coverImg(contraPost)}</a>
        </div>
        <div class="latest-col">
          ${matter(contraPost, contraPost.subtitle ? `<p class="latest-dek">${contraWorkDek(contraPost.subtitle)}</p>` : '', { before: coverMetaLine(contraPost, { cls: 'author' }), after: peekLine() + sideStacksHtml(contraPost) + kickLine(contraPost) })}
        </div>
        ${plate(contraPost)}
      </div>` : '';
  // The REV row mirrors the pair: contra LEFT, postscript RIGHT with
  // its cover/text columns reversed (see .card--latest-rev in
  // style.css — the modifier flips the PS cell's flex and every
  // directional hover reach).
  // rev mirrors the PAIR (contra first, and the postscript's own
  // columns reversed); m2 is the SEAT, the second movement's clear of
  // the left rail. They were welded together while every mirrored row
  // lived on the left — a mirrored row under a RIGHT rail needs the
  // mirror without the seat, or it runs beneath the sidebar.
  if (cellOnly === 'ps') return ps;
  if (cellOnly) return contra;
  return rev
    ? `<section class="card card--latest card--latest-rev${m2 ? ' card--m2' : ''}${stacked ? ' card--stacked' : ''}">
        ${contra}
        ${ps}
      </section>`
    : `<section class="card card--latest${stacked ? ' card--stacked' : ''}">
        ${ps}
        ${contra}
      </section>`;
}

function renderHomepage({ essays = [], postscripts = [], contras = [], archives = [], pool = [] }) {
  // The lead essay (top-left, two thirds wide) is the first cover the
  // visitor sees — preloaded the way the old hero was.
  // (NOT PRELOADED since 2026-09-24: the page opens on the masthead a
  // window tall, and the first covers wait for the faces — see the gate,
  // THE FIRST COVERS WAIT FOR THE FACES. A preload would fetch the lead
  // at the head of the load, which is exactly what that undoes.)
  const lead = essays[0];
  const leadPreload = '';

  // The homepage grid, top to bottom — no separate hero card. Every
  // essay/postscript cover prints at the 1:1 duo squares' height, and
  // every postscript cell at the contra squares' width (see .card--split
  // / .card--trio-flat in style.css):
  //   1. the latest essay's two thirds beside the latest postscript's
  //      third,
  //   2. two essays as 1:1 duo squares,
  //   3. three contras as 1:1 squares, three across (the contra page's
  //      own row formation),
  //   4. two more essays,
  //   5. three postscripts across (the flat trio),
  //   6. two more essays,
  //   7. three more contras,
  //   8. two more essays,
  //   9. row 1 mirrored: the fifth postscript's third on the left, the
  //      tenth essay's two thirds on the right,
  //   10-11. From the Archive (the hand-picked ARCHIVE_ROW_SLUGS, in
  //      order): two archive essays as 1:1 squares, then a split row —
  //      one archive pick extra-wide on the left, one as the postscript
  //      third on the right — every cell's footer button pointing at
  //      the archive.
  // The old archive mosaic stays unrendered (renderArchiveMosaic kept
  // for its return). Every row is its own block, wrapped in its own .wrap —
  // a .row-divider sits between blocks *outside* any .wrap, so every
  // line between rows of cover images stretches the full width of the
  // content column (edge to edge, past the .wrap's own max-width/
  // padding).
  // Deks print in every homepage cell (showDek defaults true) — kicker,
  // title, dek and cover together, matching the section pages and the
  // open hover panel.
  const blocks = [];
  const essayPair = (pair) => {
    if (pair.length) blocks.push(renderDuoCard(pair, { padTo: 2 }));
  };
  const contraRow = (row) => {
    if (row.length) {
      blocks.push(renderDuoCard(row, {
        tag: 'From the Review',
        btnLabel: 'Contra',
        btnHref: 'archive.html#section=contra',
        extraClass: 'card--quad card--quad-open',
        padTo: 3,
      }));
    }
  };
  // The mega hero opens the page on the lead essay. The OLD below-
  // hero assembly (shelves row, split rows, essay pairs, contra
  // rows, the postscript trio, the archive rows) was cleared — it
  // lives in git history at 73f10d7 — and the new composition begins
  // below with the latest row.
  // EVERY ESSAY TURNED (2026-09-18): picture LEFT on the lead, then
  // alternating — each card the mirror of what it was.
  // TEN ROWS, AN ESSAY IN EACH (2026-09-30, at the user's word: remake
  // the page without its section titles — ten rows, each an essay in
  // landscape on the left or the right, alternating, beside a postscript
  // or a review, alternating; every review square, every postscript
  // portrait). The rows run newest first: row i's essay is essays[i],
  // its companion the next postscript on the even rows and the next
  // review on the odd (the other kind where one runs out). The companion
  // holds its shape at the page's one height (--row-fa / --row-fb) and
  // the essay takes the rest of the row (style.css, TEN ROWS). The
  // sections' banners and THE LATEST's name are gone, so every row
  // stands in the first movement.
  // THE LATEST BESIDE THE ROWS (2026-10-03, at the user's word: "On the
  // left ... a Garamond dek that says 'The Last Magazine' ... THE LATEST
  // ON, then ... the kickers for the most recent posts ... On the right,
  // there should be a big essay. Then the next line should have a
  // Postscript and a Contra that sit next to each other. These lines
  // should alternate"): the rows stand in the window's right three
  // quarters, alternating — an essay alone across the whole column, then
  // a postscript and a review side by side — newest first. The left
  // quarter holds THE LATEST's rail (latestRailHtml, below; style.css,
  // THE LATEST BESIDE THE ROWS).
  // FOUR SECTIONS, EACH WITH ITS COLUMN (2026-10-04, at the user's word:
  // "I want the latest to just be the latest six posts ... the essay card
  // being full width, and then if there's a postscript or a contra, they
  // should sit on their own line horizontally centered ... a new section
  // for essays ... exactly like the latest section, except essays, the
  // column would be on the left ... the same format with postscripts and
  // contras ... three rows ... two per row ... in contra, the card should
  // be square"): THE LATEST (the six newest posts of every kind, one to a
  // row), then ESSAYS (the six newest, one to a row), POSTSCRIPT (six,
  // two to a row at their own proportions, one height to a row) and
  // CONTRA (six, two to a row, square), each beside its own blue column
  // listing its posts — right, left, right, left. Every row keeps the one
  // group, numbered down the page, so the fitter seats it as before; the
  // section rides on the card (card--sec-*, card--rail-*, and
  // card--sec-first on a section's first row, which stands 108 under the
  // last section's ink: duo-panel-fit.js, SECTION_GAP). In ESSAYS,
  // POSTSCRIPT and CONTRA the rows alternate their words' side and the
  // way the preview slides ("In essay/contra/postscript sections, preview
  // direction/text alignment should alternate"); in THE LATEST every card
  // sets its words left and slides left, under the far margin
  // (card--slide-l/-r, duo-panel-fit.js, THE SLIDE UNDER THE MARGIN).
  const SEC_N = 6;
  let rowsMade = 0;
  const rowAt = (r, side, extra) => ({ g: 'rows', i: r, r, side, all: '', fixedAt: new Set(), ...extra });
  const dated = (p) => p && p.date && !isNaN(p.date.getTime());
  // (a post the homepage's lists do not hold — an editors' pick from the
  // archive — takes its kind from any copy of it that names its section)
  const labelOf = (p) => [p, ...pool.filter((q) => q && q.link === p.link)].map((q) => q.sectionLabel || '').join(' ');
  const kindOf = (p) => postscripts.includes(p) ? 'postscript' : contras.includes(p) ? 'contra'
    : /postscript/i.test(labelOf(p)) ? 'postscript' : /contra/i.test(labelOf(p)) ? 'contra' : 'essay';
  // (a postscript's own proportions, width over height, read off the _WxH
  // Substack writes into the file name — held between 3:5 and 5:4)
  const ratioOf = (p) => {
    const d = /_(\d+)x(\d+)\.[a-z]+$/i.exec(decodeURIComponent((p && p.image) || ''));
    const k = d && +d[1] > 0 && +d[2] > 0 ? +d[1] / +d[2] : 0.8;
    return Math.min(1.25, Math.max(0.6, k));
  };
  // (no post twice: each section's six are the newest of its kind not
  // already in THE LATEST or among the editors' picks — "Have no repeats
  // between sections")
  // (THE LATEST opening on the three newest essays, then the newest of every kind after them — "I'd like the top three
  // posts to be the latest essays", 2026-12-02)
  // (five since — "Add 2 more essays to the latest essays" — and six, "Add another essay between contra rows" — and seven, "Add an essay between postscript row and contra row")
  const topEssays = essays.filter(dated).sort((a, b) => b.date - a.date).slice(0, 7);
  const latestPosts = [...topEssays, ...[...essays, ...postscripts, ...contras].filter(dated).filter((p) => !topEssays.includes(p)).sort((a, b) => b.date - a.date)].slice(0, SEC_N);
  // EDITORS' PICKS under CONTRA (2026-10-04, at the user's word: "Under
  // contra section, add an Editor's Picks section. Use selections from the
  // Archive Editor's picks"): the archive's own four (LEDGER_FEATURE_SLUGS)
  // in the archive's order — the lead essay, the two postscripts as a
  // pair, the closing essay.
  // (from every post the build holds, the homepage's own objects first)
  const bySlug = (slug) => [...essays, ...postscripts, ...contras, ...archives, ...pool].find((p) => p && slugOf(p.link) === slug) || null;
  const pickRows = [[bySlug(LEDGER_FEATURE_SLUGS.lead)], LEDGER_FEATURE_SLUGS.pair.map(bySlug), [bySlug(LEDGER_FEATURE_SLUGS.close)], LEDGER_FEATURE_SLUGS.more.map(bySlug)]
    .map((r) => r.filter((p) => p && !latestPosts.includes(p))).filter((r) => r.length);
  const taken = new Set([...latestPosts, ...pickRows.flat()]);
  const fresh = (list) => list.filter((p) => p && !taken.has(p)).slice(0, SEC_N);
  const ones = (list) => list.map((p) => [p]);
  const SECTIONS = [
    // (every column on the right since 2026-10-04 — "Switch it so all
    // charcoal columns are on the right"; ESSAYS and CONTRA stood left)
    // (and every column on the left since later that day — "move the latest
    // column to the left")
    // (and on the right again since 2026-10-05 — "Move The Latest to the
    // right, and invert posts accordingly")
    // (and on the left again since 2026-10-09 — "Move The latest column to
    // the left side": style.css, THE LATEST ON THE LEFT)
    // (and on the right again the same evening — "Move The Latest column
    // back to the right": RAIL_SIDE, which the root carries too, rail-side-r)
    { key: 'latest', word: 'The Latest', href: 'archive.html', rail: RAIL_SIDE, rows: ones(latestPosts) },
    { key: 'essays', word: 'Essays', href: 'archive.html#section=essays', rail: RAIL_SIDE, rows: ones(fresh(essays)) },
    // (one to a row in every section now — "In postscript/contra sections,
    // make one a row and editor's")
    { key: 'postscript', word: 'Postscript', href: 'archive.html#section=postscript', rail: RAIL_SIDE, rows: ones(fresh(postscripts)) },
    { key: 'contra', word: 'Contra', href: 'archive.html#section=contra', rail: RAIL_SIDE, rows: ones(fresh(contras)) },
    { key: 'picks', word: 'Editors’ Picks', href: 'archive.html', rail: RAIL_SIDE, rows: ones(pickRows.flat()) },
  ].filter((sec) => sec.rows.length);
  SECTIONS.forEach((sec) => { sec.posts = sec.rows.flat(); });
  const LABEL = { essay: 'Essays', postscript: 'Postscript', contra: 'Contra' };
  // (a picture's widths per height: a postscript at its own, a review
  // square — or a postscript alone, 4:5)
  const kOf = (p, two) => { const k = kindOf(p); return k === 'postscript' ? (two ? ratioOf(p) : 0.8) : 1; };
  SECTIONS.forEach((sec) => {
    sec.rows.forEach((row, j) => {
      const at = (side, extra) => rowAt(rowsMade, side, { sec: sec.key, rail: sec.rail, secFirst: j === 0 && rowsMade > 0, secLast: j === sec.rows.length - 1, ...extra });
      // (a postscript and a review stand as an essay does, the row's width
      // — "Postscript/contras should be aligned like essays", 2026-10-04)
      const card = (p, side, extra) => {
        const kind = kindOf(p);
        const row = at(side, { solo: true, big: true, ka: 1.5, kb: 0.0001, ...extra });
        return kind === 'essay'
          ? renderMegaHero(p, { rev: true, label: 'Essays', trueHeight: true, row })
          : renderMegaHero(p, { rev: true, label: LABEL[kind], kind, trueHeight: true, row });
      };
      if (row.length === 1) {
        // (every section turns about row by row, the first row sliding away
        // from the column, under the far margin)
        // (THE LATEST turns about row by row too since 2026-10-04 — "should
        // alternate side to side in The Latest"; every row the essay's
        // proportions, 1, whatever its kind)
        // (the page opening on a picture at the left, its words on the
        // right, and turning about from there whichever side the column
        // stands — "Start top of page with image on the left and text
        // column on right. Alternate accordingly", 2026-10-04)
        // (the page mirrored with the column on the right again: the picture
        // at the right first, its words on the left — "Move The Latest to
        // the right, and invert posts accordingly", 2026-10-05)
        // (and flipped again with the column on the left, its first picture in
        // the middle of the page, by its words — "Flip top post so image is in
        // the center and alternate others accordingly", 2026-10-09)
        // (with the column on the right the first picture stands at the
        // right, by the column, still in the middle of the page — "Move The
        // Latest column back to the right")
        // (the first picture at the left whichever side the column stands, the rest alternating from it — "Move top
        // post image to the left. Adjust other posts accordingly", 2026-10-13)
        // (the first picture by the column for a day, in the middle of the page — "Flip the top post and others so
        // that top image is in the middle", 2026-10-14 — and at the left again since, its words on the right, the rest
        // alternating from it — "flip the top post the image is on the left and content is on the right", 2026-10-15)
        // (and by the column again since, in the middle of the page — "flip top post so image is in the center", 2026-10-15)
        // (flipped since, the top post's picture toward the page's middle, its words at the nav's margin — "flip top post
        // so image is in the middle", 2026-10-15)
        // (and flipped again with the column under the nav since — "Move the latest to the left and flip the posts",
        // 2026-10-16: the top post's picture by the column still, its words at the socials' margin; COLUMN_AT)
        // (flipped again since, the top post's picture at the left and its words toward the page's middle, the rest
        // alternating from it — "Move the top image to the left and the title column to the center", 2026-10-16)
        // (flipped again since, the top post's words at the left and its picture toward the column, the rest
        // alternating from it — "have the top post have the title column on the left. alternate accordingly", 2026-10-28)
        // (the top post's picture at the left for an hour — "Flip the top post so image is on the left", 2026-11-02 — and its
        // words at the left again since, "Flip the top post so titles is on the left")
        // (the top post's words at the right for an afternoon — "Flip top post so title column is on the right" — and at the left
        // again since, "Flip top post", 2026-11-03)
        // (the top post's picture at the left again since, its words toward the column, the rest alternating from it — "Flip
        // top post so image is on the left", 2026-12-01)
        const toR = !(((j % 2 === 0) !== (RAIL_SIDE === 'r')) !== (COLUMN_AT === 'l'));
        blocks.push(card(row[0], 'a', { solo: true, ka: 1, kb: 0.0001, alignR: toR, slide: toR ? 'r' : 'l' }));
      } else {
        // (a pair's two slide toward one another on its section's first
        // row, over the mate, apart on the next, under the margins, and so
        // on; each card's words on the side it slides away from)
        const inward = j % 2 === 0;
        const ka = kOf(row[0], true), kb = kOf(row[1], true);
        blocks.push(card(row[0], 'a', { ka, kb, pairRow: true, alignR: !inward, slide: inward ? 'r' : 'l' }));
        blocks.push(card(row[1], 'b', { ka, kb, pairRow: true, alignR: inward, slide: inward ? 'l' : 'r' }));
      }
      rowsMade++;
    });
  });
  // EACH SECTION'S COLUMN: its name in the meta's Work Sans, under it the
  // kicker of each of its posts in the order they stand, each to its post,
  // its writer after it in the dek's Garamond italic — the name alone, or
  // "w/" them for a postscript (a conversation) — and VIEW ALL under the
  // list,
  // to the archive (THE LATEST to all of it, the others to their section).
  // The post standing in the window lights its line (latest-rail.js).
  const railWord = (p) => stripEmMarkers(p.kicker || p.title || '');
  // THE SECTION'S NAME DRAWN (2026-10-06, at the user's word — "Create
  // SVGs for THE LATEST, ESSAYS, POSTSCRIPT, CONTRA too and replace the
  // current work sans white title in the Latest Column with those / In the
  // rachmaninoff font"): each word of the name is its drawing in the
  // wordmark's lettering (assets/section-<word>.svg — its ink across, the
  // flat cap 300 to the baseline, the round letters overshooting it), set
  // at the cap of the meta's Work Sans (RAIL_CAP_EM) and sitting on its
  // baseline, the words a space apart so the name still wraps between
  // them (a word's apostrophe is in its drawing; the file is named by its
  // letters — EDITORS’ in section-editors.svg). A name with a word not
  // drawn keeps the text.
  const RAIL_CAP_EM = 0.66;
  const railSvg = (w) => {
    const f = path.join(__dirname, 'assets', `section-${w.toLowerCase().replace(/[^a-z]/g, '')}.svg`);
    if (!fs.existsSync(f)) return null;
    const svg = fs.readFileSync(f, 'utf8').trim();
    const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1].split(/\s+/).map(Number);
    return svg.replace(/ data-dip="[\d.]+"/, '').replace(/^<svg xmlns="[^"]*"/,
      `<svg class="latest-rail__word" aria-hidden="true" focusable="false" style="width:${(RAIL_CAP_EM * vb[2] / vb[3]).toFixed(4)}em;height:${RAIL_CAP_EM}em"`);
  };
  // (THE LATEST BACK IN WORK SANS, 2026-10-06, at the user's word — "Turn
  // the latest back to work sans": its name keeps the text, the other
  // sections their drawings)
  // (ALL THE NAMES BACK IN WORK SANS, 2026-10-06, at the user's word —
  // "Turn the other section names back to Work Sans too": every name keeps
  // its text; the drawings stay in assets/ should RAIL_DRAWN come back on)
  const RAIL_DRAWN = false;
  // (the name a way to the archive, filtered to its section, since
  // 2026-10-06 — "Essays should hover, and send you to the archive with a
  // filter": THE LATEST to the whole archive, the others to their own)
  const railName = (word, href) => {
    const svgs = RAIL_DRAWN ? word.split(/\s+/).map(railSvg) : [null];
    if (svgs.some((s) => !s)) return `<p class="latest-rail__meta"><a class="latest-rail__meta-link" href="${escapeHtml(href || 'archive.html')}">${escapeHtml(word)}</a></p>`;
    return `<p class="latest-rail__meta latest-rail__meta--drawn" role="img" aria-label="${escapeHtml(word)}">${svgs.join(' ')}</p>`;
  };
  // THE LAST MAGAZINE STACK IN THE COLUMN (2026-10-09, at the user's word —
  // "Move THE LAST MAGAZINE stack to the The Latest column"): the band's two
  // lines — The Last Magazine over Subscribe, Store, Archive — at the head
  // of the column's stack, over THE LATEST; the band keeps its own for the
  // phone, hidden from 1024 up (style.css, THE LAST MAGAZINE STACK IN THE
  // COLUMN)
  const railNav = () => {
    const by = (key) => SITE_LINKS.find((l) => l.key === key);
    const ab = by('about'), ar = by('archive');
    const sep = '<span class="rail-nav__sep">, </span>';
    return `<nav class="rail-nav" aria-label="The New Critic">`
      + (ab ? `<a class="rail-nav__tlm" href="${escapeHtml(ab.href)}">${escapeHtml(SITE_TAGLINE)}</a>` : `<span class="rail-nav__tlm">${escapeHtml(SITE_TAGLINE)}</span>`)
      + `<span class="rail-nav__row"><a class="rail-nav__a" href="${SITE_URL}/subscribe" rel="noopener">Subscribe</a>${sep}<span class="rail-nav__a">Store (Coming Soon)</span>`
      + (ar ? `${sep}<a class="rail-nav__a" href="${escapeHtml(ar.href)}">Archive</a>` : '')
      // (and About after it — "Add about after Archive", 2026-10-09)
      + (ab ? `${sep}<a class="rail-nav__a" href="${escapeHtml(ab.href)}">About</a>` : '')
      + `</span></nav>`;
  };
  // THE NAME IN THE COLUMN (2026-10-13, at the user's words — "Move THE NEW above CRITIC in the Latest. Move the bird
  // into the bottom right corner of The Latest", the top band gone): THE NEW over CRITIC at the column's head, the two
  // lines centred, the wider as wide as the column less its 20s (--rn-span, the wider line in caps: THE, the drawing's
  // word space and NEW, or CRITIC); the bird in the column's foot at the right (style.css, THE NAME IN THE COLUMN)
  const railMark = () => {
    const caps = (w) => { const vb = WORDMARK_WORDS[w].match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number); return vb[2] / vb[3]; };
    const l1 = caps('the') + WM_SPACE + caps('new'), l2 = caps('critic');
    // (CRITIC's letters spaced out to THE NEW's width, at their own size — "Make Critic the same width as THENEW",
    // "space critic letters, don't make bigger", 2026-10-13: the drawing's subpaths grouped into letters by where
    // they stand across — a counter inside its letter's span — and the letters set evenly from THE's first stroke's
    // place to NEW's last's)
    // (and THE NEW the same since — "Space THE NEW without a space like the letters of CRITIC": its six letters
    // evenly across the same width, no word's gap among them)
    const spaced = (words) => {
      const W = l1 * 300;
      let off = 0, subs = [], svg0 = null;
      words.forEach((w) => {
        const svg = bandWord(w); svg0 = svg0 || svg;
        const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
        const k = 300 / vb[3];
        svg.match(/ d="([^"]+)"/)[1].match(/M[^M]*/g).forEach((sp) => {
          let q = 0;
          const sp2 = sp.replace(/-?\d*\.?\d+/g, (m) => String(+((q++ % 2 === 0 ? +m * k + off : +m * k)).toFixed(2)));
          const n = sp2.match(/-?\d*\.?\d+/g).map(Number);
          let lo = Infinity, hi = -Infinity;
          for (let t = 0; t < n.length; t += 2) { lo = Math.min(lo, n[t]); hi = Math.max(hi, n[t]); }
          subs.push({ sp: sp2, lo, hi });
        });
        off += vb[2] * k + 1000;
      });
      subs.sort((a, b) => a.lo - b.lo);
      const letters = [];
      subs.forEach((q) => { const L = letters[letters.length - 1]; if (L && q.lo < L.hi) { L.subs.push(q.sp); L.hi = Math.max(L.hi, q.hi); } else letters.push({ subs: [q.sp], lo: q.lo, hi: q.hi }); });
      const ink = letters.reduce((t, L) => t + (L.hi - L.lo), 0);
      const g = letters.length > 1 ? (W - ink) / (letters.length - 1) : 0;
      let x = 0;
      const out = letters.map((L) => {
        const dx = x - L.lo; x += (L.hi - L.lo) + g;
        return L.subs.map((sp) => { let q = 0; return sp.replace(/-?\d*\.?\d+/g, (m) => (q++ % 2 === 0 ? String(+(+m + dx).toFixed(2)) : m)); }).join('');
      }).join('');
      return svg0.replace(/ d="[^"]+"/, ` d="${out}"`).replace(/viewBox="[^"]+"/, `viewBox="0 0 ${W.toFixed(2)} 300"`)
        .replace(/width:[\d.]+em/, `width:${(W / 300).toFixed(4)}em`);
    };
    // (FOUR LINES ON SIX COLUMNS since — "Space the letters over four lines in the wordmark. T H E (1, 3, 5) N E W (2, 4,
    // 6), C R I (1,3,5) T I C(2,4,6)": six columns evenly across the one width, the widest letter's half in from
    // either side, every letter on its column's middle — THE and CRI on the odd columns, NEW and TIC on the even)
    const lettersOf = (w) => {
      const svg = bandWord(w);
      const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
      const k = 300 / vb[3];
      const subs = svg.match(/ d="([^"]+)"/)[1].match(/M[^M]*/g).map((sp) => {
        let q = 0;
        const sp2 = sp.replace(/-?\d*\.?\d+/g, (m) => String(+(+m * k).toFixed(2)));
        const n = sp2.match(/-?\d*\.?\d+/g).map(Number);
        let lo = Infinity, hi = -Infinity;
        for (let t = 0; t < n.length; t += 2) { lo = Math.min(lo, n[t]); hi = Math.max(hi, n[t]); }
        void q;
        return { sp: sp2, lo, hi };
      }).sort((a, b) => a.lo - b.lo);
      const L = [];
      subs.forEach((q) => { const z = L[L.length - 1]; if (z && q.lo < z.hi) { z.subs.push(q.sp); z.hi = Math.max(z.hi, q.hi); } else L.push({ subs: [q.sp], lo: q.lo, hi: q.hi }); });
      return L;
    };
    const svgTpl = bandWord('the');
    const gridW = l1 * 300;
    const lt = lettersOf('the'), ln = lettersOf('new'), lc = lettersOf('critic');
    const wMax = Math.max(...[...lt, ...ln, ...lc].map((L) => L.hi - L.lo));
    const colX = (i) => wMax / 2 + i * (gridW - wMax) / 5;
    // (and the bird in every empty cell since — "Use the bird in every blank space", "in the grid": as tall as the
    // letters and a thirtieth, on its column's middle and the letters' middle)
    let birdN = 0;
    const gridBird = (col) => {
      if (!TNC_MARK) return '';
      const h = 1.03 * 300, w = h * TNC_MARK.w / TNC_MARK.h, n = birdN++;
      return `<svg x="${(colX(col) - w / 2).toFixed(2)}" y="${(150 - h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="0 0 ${TNC_MARK.w} ${TNC_MARK.h}" overflow="visible">`
        + TNC_MARK.body.replace(/\bid="([^"]+)"/g, `id="$1-grid${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-grid${n})`).replace(/ class="band-logo__shield band-logo__frame"/g, '') + '</svg>';
    };
    const gridLine = (letters, cols) => {
      const empty = [0, 1, 2, 3, 4, 5].filter((c) => !cols.includes(c));
      const d = letters.map((L, li) => {
        const dx = colX(cols[li]) - (L.lo + L.hi) / 2;
        return L.subs.map((sp) => { let q = 0; return sp.replace(/-?\d*\.?\d+/g, (m) => (q++ % 2 === 0 ? String(+(+m + dx).toFixed(2)) : m)); }).join('');
      }).join('');
      return svgTpl.replace(/ d="[^"]+"/, ` d="${d}"`).replace(/viewBox="[^"]+"/, `viewBox="0 0 ${gridW.toFixed(2)} 300"`)
        .replace(/width:[\d.]+em/, `width:${(gridW / 300).toFixed(4)}em`);
      // (no birds in the empty cells since — "Remove the birds from between the grid", the same day: gridBird kept, unused)
      void empty; void gridBird;
    };
    // (THE GRID SQUARE since — "Reduce The latest column size, keeping letter heights the same but reducing spacing
    // between letters to form a tighter more square grid", 2026-10-13: each letter its own drawing, set on its
    // column's middle by the stylesheet across whatever width the name has — the six middles evenly from the widest
    // letter's half in from either side — so the column can narrow to the grid's height and the letters keep their
    // size; latest-rail.js sizes both, style.css THE GRID SQUARE)
    const letterSvg = (L) => {
      const w = L.hi - L.lo;
      const d = L.subs.map((sp) => { let q = 0; return sp.replace(/-?\d*\.?\d+/g, (m) => (q++ % 2 === 0 ? String(+(+m - L.lo).toFixed(2)) : m)); }).join('');
      return `<span class="rail-cell" style="--c: COL; --w: ${(w / 300).toFixed(4)}em"><svg class="band-logo__line" aria-hidden="true" focusable="false" style="width:${(w / 300).toFixed(4)}em;height:1em" viewBox="0 0 ${w.toFixed(2)} 300" overflow="visible"><path fill="currentColor" d="${d}"/></svg></span>`;
    };
    // (no narrower than keeps a column's letters clear of the next column's across — "Widen it tho so that letters
    // don't overlap": the columns' middles at least the two widest halves apart, --rn-min the name's least width in
    // letters' heights; latest-rail.js)
    const colsOf = [[lt[0], lc[0]], [ln[0], lc[3]], [lt[1], lc[1]], [ln[1], lc[4]], [lt[2], lc[2]], [ln[2], lc[5]]];
    const half = colsOf.map((c) => Math.max(...c.map((L) => (L.hi - L.lo) / 2)) / 300);
    let sMin = 0;
    for (let c = 0; c < 5; c++) sMin = Math.max(sMin, half[c] + half[c + 1]);
    const rnMin = half[0] + 5 * sMin + half[5];
    const gridRow = (letters, cols) => `<span class="rail-row">${letters.map((L, li) => letterSvg(L).replace('COL', cols[li])).join('')}</span>`;
    void gridLine; void svgTpl;
    // (THREE WORDS since — "Have the wordmark be three words, all left aligned THE/NEW/CRITIC. With bird in the top
    // right", 2026-10-13: THE, NEW and CRITIC each as drawn, flush left, 20 apart; the bird at the top right, as
    // tall as the letters and a thirtieth, in the highlight; the grid's pieces kept, unused)
    void gridRow; void lettersOf;
    // (THE over NEW on the left, CRI over TIC on the right, flush right, the bird between them as tall as the two
    // lines — "Break up CRI TIC and right align on the right of the bird", "The new and critic in line on each side
    // of the bird", 2026-10-13; --rn-l and --rn-r the two sides' widths in ems)
    const rnL = Math.max(caps('the'), caps('new')), rnR = Math.max(caps('cri'), caps('tic'));
    const name = `<a class="rail-name rail-name--words rail-name--pair" href="#top" aria-label="The New Critic — to the top of the front page" style="--rn-span: ${Math.max(l1, l2).toFixed(4)}; --rn-critic: ${l2.toFixed(4)}; --rn-l: ${rnL.toFixed(4)}; --rn-r: ${rnR.toFixed(4)}">`
      + (TNC_MARK ? `<span class="rail-name__bird" aria-hidden="true" style="--bird-ar: ${(TNC_MARK.w / TNC_MARK.h).toFixed(4)}"><svg viewBox="0 0 ${TNC_MARK.w} ${TNC_MARK.h}" preserveAspectRatio="xMidYMid meet" focusable="false" overflow="visible">${TNC_MARK.body.replace(/\bid="([^"]+)"/g, 'id="$1-under"').replace(/url\(#([^)]+)\)/g, 'url(#$1-under)').replace(/ class="band-logo__shield band-logo__frame"/g, '')}</svg></span>` : '')
      + `<span class="rail-word rail-word--the">${bandWord('the')}</span><span class="rail-word rail-word--new">${bandWord('new')}</span><span class="rail-word rail-word--cri">${bandWord('cri')}</span><span class="rail-word rail-word--tic">${bandWord('tic')}</span></a>`;
    // (the bird between the two lines since — "move the bird between THENEW and CRITIC", 2026-10-13)
    // (three lines since, THE, NEW and CRITIC each spaced across the one width at the letters' size — "Space the
    // wordmark over Three lines", "THE spaced, NEW spaced, and CRITIC spaced to fit width"; the bird over CRITIC)
    // (the bird out of the name since — "Move the bird under THE latest kickers": railBird, under each section's list)
    // (and a rule under the name, across the column, 20 under the grid — "Add a rule under the wordmark grid and The
    // Latest", 2026-10-13; style.css)
    // (the name's bird again at the column's foot, 27 over the copyright, shown as the name's own is covered by the
    // band — "Then when the wordmark is fully covered, have the bird appear in the latest column 27px above the
    // copyright", "Fade it in as the last 20% of the bird is scrolled over", 2026-10-13: the name's drawing, its ids
    // its own; latest-rail.js seats and fades it, style.css THE BIRD AT THE COLUMN'S FOOT)
    const cnBird = (contentName().match(/<span class="content-name__bird"[\s\S]*?<\/svg><\/span>/) || [])[0] || '';
    // (THE over NEW at its left and CRI over TIC at its right since, each pair as tall as the box — "For the stamp in
    // the latest column have THE/NEW (on the left) and CRI/TIC (on the right) the height of the box", 2026-10-13:
    // --rm-wl and --rm-wr the two sides' widths in their capitals; style.css THE STAMP'S WORDS)
    const birdSvgRm = cnBird.replace(/-cn\b/g, '-rm').replace(/^<span[^>]*>/, '').replace(/<\/span>$/, '');
    // (each word's letters spaced till it spans as wide as the widest of the four, so THE, NEW, CRI and TIC stand one
    // width — "Space the Letters so that THE and NEW span the same width and CRI and TIC span the same width as THE
    // and NEW", 2026-10-14: a word's width runs on its gaps, k times them, so k is solved for the width)
    const spanAll = STAMP_SPAN();
    // (the words on one line under the bird since, at the size the stamp stood — "Arrange the letters in the sidebar in
    // one line under the bird. Keep it the same size as right now": --rm-wl and --rm-wr kept as they stood so
    // latest-rail.js sizes the capital as before; stampWords)
    const railBirdMark = `<span class="rail-mark rail-mark--line" aria-hidden="true" style="--rm-wl: ${spanAll.toFixed(4)}; --rm-wr: ${spanAll.toFixed(4)}; --rm-lw: ${stampLineW().toFixed(4)}">`
      + `<span class="rail-mark__line">${stampWords()}</span></span>`
      // (the band's names in the column's top since, the band back at the window's foot — "Using the current
      // wordmark/logo, use this as a reference to bring back the bottom nav band/left side column format", 2026-10-14:
      // THE NEW CRITIC in the block letters over a 2px rule over THE LAST MAGAZINE, latest-rail.js sizing them to the
      // column, style.css THE NAMES IN THE COLUMN)
      + `<a class="rail-mark rail-mark--logo" href="#top" aria-label="The New Critic — to the top of the front page" style="--rl-lwb: ${bandBlockLineW().toFixed(4)}; --rl-lwt: ${(TLM_WORDS ? tlmLineW() : 0).toFixed(4)}">`
      // (the bird in THE NEW CRITIC's block since, under the words — "Move the bird under THE NEW CRITIC. Keep margins as
      // they are now around THE NEW CRITIC. Match those margins with the bird", 2026-10-14: 20 under the words and 20
      // over the block's foot, its ids its own)
      // (THE NEW CRITIC in the hand-drawn letters for a few minutes — "Revert the new critic to the hand drawn wordmark"
      // — and the block letters again since, "Make the new critic the block letters", 2026-10-14)
      + `<span class="rail-logo__tnc">${bandBlockWords()}<span class="rail-logo__bird" aria-hidden="true">${birdSvgRm.replace(/-rm\b/g, '-rl')}</span></span><span class="rail-logo__rule" aria-hidden="true"></span>`
      + (TLM_WORDS ? `<span class="rail-logo__tlm">${tlmWords()}</span>` : '') + `</a>`
      // (the bird its own since, over the copyright — "Move THE NEW CRITIC to sit at the top of the latest column and
      // separate the bird to sit above The Copyright", 2026-10-14: style.css THE WORDS AT THE TOP, THE BIRD AT THE FOOT)
      // (a link to the page's top since, with THE LAST MAGAZINE — "Bird and the last magazine should hover together and
      // take you to the top of the site", 2026-10-14; latest-rail.js .is-tlm-hot, style.css THE BIRD AND THE LAST MAGAZINE ONE LINK)
      // (out of the column since, the name's own bird in the highlight standing for it — "Remove bird from side column
      // and re-center the latest", 2026-10-16: latest-rail.js, finding no bird, seats The Latest on the column's middle)
      + '';
    return name.replace('__BIRD__', '') + '<span class="rail-name-rule" aria-hidden="true"></span>' + railBirdMark + railSwallow();
  };
  // THE BIRD UNDER THE KICKERS (2026-10-13 — "Move the bird under THE latest kickers"): under the open section's list,
  // as tall as the name's letters and a thirtieth (--rn-span, the name's span, sizes it as the name is sized)
  const railBird = (si) => {
    if (!TNC_MARK) return '';
    const caps = (w) => { const vb = WORDMARK_WORDS[w].match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number); return vb[2] / vb[3]; };
    const span = Math.max(caps('the') + WM_SPACE + caps('new'), caps('critic'));
    return `<span class="rail-bird" aria-hidden="true" style="--bird-ar: ${(TNC_MARK.w / TNC_MARK.h).toFixed(4)}; --rn-span: ${span.toFixed(4)}"><svg viewBox="0 0 ${TNC_MARK.w} ${TNC_MARK.h}" focusable="false" overflow="visible">${TNC_MARK.body.replace(/\bid="([^"]+)"/g, `id="$1-rail${si}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-rail${si})`).replace(/ class="band-logo__shield band-logo__frame"/g, ' class="rail-bird__frame"')}</svg></span>`;
  };
  // THE LAST MAGAZINE AND THE SOCIALS IN THE COLUMN (2026-10-14 — "Move the last magazine 27px under the bird and 27px
  // from the bottom. Move the socials into the smaller italic font that sits below editor's picks", "Band should
  // disappear"): THE LAST MAGAZINE drawn at the column's foot, the band's socials under the column's stack in the
  // kickers' italic (style.css THE BAND GONE; latest-rail.js sizes THE LAST MAGAZINE to the column, --rl-tlmf)
  // (THE LAST MAGAZINE, the nav and the socials out of the column since, in the band under the opening's THE NEW CRITIC
  // — "Move nav into the 54px under THE and move socials into the 54px under CRITIC. Move THE LAST MAGAZINE into the
  // 54px under NEW", 2026-10-15: opBand)
  const railFoot = () => ''
    + (TLM_WORDS ? `<a class="rail-tnc" href="#top" aria-label="${escapeHtml(SITE_NAME)}" style="--rl-lwb: ${bandBlockLineW().toFixed(4)}; --rl-lwt: ${tlmLineW().toFixed(4)}">${bandBlockWords()}</a>` : '')
    + [1, 2, 3].map((k) => `<span class="rail-dash rail-dash--${k}" aria-hidden="true">\u2014\u2014\u2014</span>`).join('');
  const railHtml = (sec, si) => `\n  <aside class="latest-rail latest-rail--${sec.rail} latest-rail--${sec.key}" data-sec="${sec.key}" aria-label="${escapeHtml(sec.word)}"><div class="latest-rail__hold">${si === 0 ? railDot() + railNav() + railMark() + railFoot() : ''}<div class="latest-rail__in">`
    + railName(sec.word, sec.href)
    + `<ul class="latest-rail__list">${sec.posts.map((p) => {
      // (the writer's name alone since 2026-10-04 — "Remove all 'bys' from
      // latest column. Keep w/"; "No keep authors. Just remove the word
      // 'by'": a conversation's guest still "w/" them)
      // (no credit in the column since 2026-10-04: "Remove the garamond
      // italics from the right column")
      return `<li><a href="${escapeHtml(p.link)}" data-slug="${escapeHtml(slugOf(p.link))}"><span class="latest-rail__kick" data-t="${escapeHtml(railWord(p))}">${escapeHtml(railWord(p))}</span></a></li>`;
    // (the bird no longer under the kickers since — "Remove bird from beneath The Latest", 2026-10-13: railBird kept,
    // unused)
    }).join('')}</ul>` + (void railBird, '')
    + `<a class="latest-rail__all" href="${escapeHtml(sec.href)}">See All</a>`
    + railCues(si)
    + `</div>${si === 0 ? railCopy() : ''}</div></aside>`;
  // THE NEXT SECTION FORETOLD (2026-10-04, at the user's words — "36px from
  // the bottom in The Latest column, I want a work sans that's a
  // premonition of the next section, so Essays. then on a line below a
  // carrot pointing down. When you're in essays, the same should appear
  // above for 'The Latest'"; "Carrot should be 36px from bottom, not
  // label"): each section's words carry the next section's name over a
  // caret pointing down at the column's foot, and the last's name under a
  // caret pointing up at its head — each a way to that section's first
  // card (latest-rail.js, THE COLUMN TAKES YOU TO THE CARD; style.css,
  // THE NEXT SECTION FORETOLD).
  function railCues(si) {
    const caret = (up) => `<svg class="latest-rail__caret" viewBox="0 0 14 8" width="14" height="8" aria-hidden="true"><path d="${up ? 'M1 7L7 1L13 7' : 'M1 1L7 7L13 1'}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const cue = (sec, dir) => {
      const first = sec && sec.posts[0];
      if (!first) return '';
      const word = `<span class="latest-rail__cue-word">${escapeHtml(sec.word)}</span>`;
      // (the word to the archive, filtered to its section, since 2026-10-06
      // — "Essays should hover, and send you to the archive with a
      // filter": the cue's link is the section's own (archive.html
      // #section=…); its caret still brings the section's first card up,
      // latest-rail.js)
      return `<a class="latest-rail__cue latest-rail__cue--${dir}" href="${escapeHtml(sec.href || first.link)}" data-slug="${escapeHtml(slugOf(first.link))}" aria-label="${escapeHtml(sec.word)} in the archive">${dir === 'prev' ? caret(true) + word : word + caret(false)}</a>`;
    };
    // (the last section's foot foretells the colophon, and takes you to the
    // page's end — "add a Colophon arrow in the latest column that takes
    // you to the bottom of the site", 2026-10-05)
    const colo = si === SECTIONS.length - 1
      ? `<a class="latest-rail__cue latest-rail__cue--next" href="#colophon" data-to="colophon" aria-label="Colophon"><span class="latest-rail__cue-word">Colophon</span>${caret(false)}</a>`
      : '';
    return cue(SECTIONS[si - 1], 'prev') + (colo || cue(SECTIONS[si + 1], 'next'));
  }
  const latestRailHtml = SECTIONS.map((sec, si) => railHtml(sec, si)).join('');
  // THE TRIPTYCH (2026-12-01, "Remove the side column. Separate the body
  // text into one column and the title into another column, forming a
  // tryptch around the image. Should be pure white background with 54px
  // padding. Title column should be centered vertically, so should body
  // text"): every post on the front page, in the rows' own order, as three
  // panels — its title, byline and dek; its picture; the opening of its
  // text — each column on its middle. From 1024 up it stands in for the
  // rows and the side column (style.css, THE TRIPTYCH); a phone keeps its
  // one column.
  const TRI_CHARS = 4000;
  // (each picture zoomed and placed as the rows' own were — content-overrides.js boxZoom / boxPos, "zoomed past its paper":
  // a scale about the point that keeps the box's edges where the background's would sit; and where it is cropped, on the
  // post's focal point or its face)
  const triPicStyle = (p) => {
    const v = [];
    if (p.focal) v.push(`object-position: ${escapeHtml(p.focal)}`);
    else if (p.head) v.push(`object-position: ${(p.head[0] * 100).toFixed(1)}% ${(p.head[1] * 100).toFixed(1)}%`);
    if (p.boxZoom) v.push(`--tri-z: ${+p.boxZoom}`, `--tri-o: ${escapeHtml(p.boxPos || '50% 50%')}`);
    return v.length ? ` style="${v.join('; ')}"` : '';
  };
  const triFirst = new Map(SECTIONS.map((sec) => [sec.posts[0], sec.key]));
  // (no charcoal posts — "Remove all charcoal", 2026-12-02: every post cream, title, text and circle; the turns kept
  // behind this switch)
  // (the title's longest unbreakable run in letters, for the CSS's cap on its size so it fits clear of the caret —
  // "Make the title text text rather than display But giger", 2026-12-03; breaks at spaces, hyphens, slashes, soft hyphens)
  // (a title written over lines — a newline in content-overrides.js — set one line to a line, each kept whole, so its
  // longest run is its longest line: "I want the puriteens to be The/Puri-Teens", 2026-12-13)
  const triLongestWord = (t) => String(t).includes('\n') ? Math.max(1, ...String(t).split('\n').map((l) => [...l].length)) : Math.max(1, ...String(t).split(/[\s\u00AD\-\u2010-\u2014/]+/).map((w) => [...w].length));
  const triTitleHtml = (t) => String(t).includes('\n') ? String(t).split('\n').map((l) => `<span class="tri-title__l">${escapeHtml(l)}</span>`).join('<br>') : escapeHtml(t);
  const TRI_DARK = false;
  const triArt = (p, i, firstKey, odd = i % 2 === 0, swap = false, cream = false) => {
    const d = /_(\d+)x(\d+)\.[a-z]+$/i.exec(decodeURIComponent(p.image || ''));
    const ar = d && +d[1] > 0 && +d[2] > 0 ? Math.min(1.6, Math.max(0.6, +d[1] / +d[2])) : 1;
    // (the meta the date alone, the section gone from after it — "Remove section from post meta", 2026-12-13; the kicker
    // a meta line of its own under it, as the date is set — "Add kicker as a meta under the date", tri-when--kick;
    // between the author and the date since — "Move kicker between author and date"; first since, the author and the
    // date on one line under it, a dot between — "Move the author beside the date under the kicker", 2026-12-14: the
    // kicker takes .tri-by so it gets the author line's gap above, style.css .tri-by--kick; the section back under the
    // kicker, as it is written — "Add beneath the sentence case section, like Essays, Postscript, etc", .tri-by--sec;
    // under the author and date since — "Essays should go underneath author date line", 2026-12-14)
    const sec = SECTION_BY_LINK.get(p.link) || '';
    const by = authorDisplay(p, false);
    const on = arcIndexDate(p);
    const kind = /contra/i.test(sec) ? 'contra' : '';
    const dek = p.subtitle ? (kind ? contraWorkDek(capDek(p.subtitle)) : escapeHtml(capDek(p.subtitle))) : '';
    const paras = (p.previewParagraphs && p.previewParagraphs.length ? p.previewParagraphs : (p.preview ? [p.preview] : []));
    // (an essay's two columns hold about twice the text — "Have two columns for the body text")
    const cap = kindOf(p) === 'essay' ? TRI_CHARS * 2 : TRI_CHARS;
    let n = 0; const keep = paras.filter((t) => { if (n >= cap) return false; n += t.length; return true; });
    const href = escapeHtml(p.link);
    // (the kicker out of the head since — "Remove kickers", 2026-12-02)
    // (every postscript's and contra's title column charcoal — "Make all postscripts black title column", "same with
    // contras", 2026-12-02; the essays by turns still)
    // (the head as title, author, date · section, kicker, dek — "Move section beside date separated by a dot. Move kicker
    // below date and section", 2026-12-02)
    // (the picture's shape by its kind, as the rows had it: a review square, a postscript 4:5, an essay its own; its
    // sizes hint two thirds of the window since the pictures grew to it — "fix the image on freakshow", 2026-12-02, a
    // 489-wide file stretched over 732)
    const k = kindOf(p);
    return `<article${firstKey ? ` id="tri-${firstKey}"` : ''} class="tri tri--${k}${/\/p\/freak-show(?:[/?#]|$)/.test(p.link || '') ? ' tri--half' : ''}${odd ? ' tri--odd' : ''}${TRI_DARK && !cream && (k === 'postscript' || k === 'contra' || (i % 2 === 1) !== swap) ? ' tri--dark' : ''}" style="--tri-lw:${triLongestWord(p.title || '')};--tri-ar:${(k === 'contra' ? 1 : k === 'postscript' ? 0.8 : ar).toFixed(4)}">
    <div class="tri-head"><a class="tri-title" href="${href}">${triTitleHtml(p.title || '')}</a>${by ? `<p class="tri-by"><a href="${escapeHtml(archiveHref(p, 'author'))}">${escapeHtml(by)}</a></p>` : ''}${p.kicker ? `<p class="tri-by tri-by--kick">${kickerLinks(p)}</p>` : ''}${sec || on ? `<p class="tri-by tri-by--sec">${sec ? `<a href="archive.html#section=${escapeHtml(sec.toLowerCase())}">${escapeHtml(sec)}</a>` : ''}${sec && on ? '<span class="tri-by__dot" aria-hidden="true"> · </span>' : ''}${on ? `<span class="tri-by__when"><a href="${escapeHtml(archiveHref(p, 'date'))}"${tsAttr(p)}>${escapeHtml(on)}</a></span>` : ''}</p>` : ''}${dek ? `<p class="tri-dek">${dek}</p>` : ''}</div>
    <div class="tri-stage">
    <div class="tri-body" id="tri-body-${i}">${keep.map((t, j) => `<p>${j ? emHtml(t) : triLeadCaps(t)}</p>`).join('')}</div>
    <div class="tri-mover"><a class="tri-pic" href="${href}" tabindex="-1" aria-hidden="true">${p.image ? `<img ${coverSrcAttrs(p.image, '(min-width: 1024px) 66vw, 100vw')} alt="" loading="lazy" decoding="async"${triPicStyle(p)}${kindOf(p) === 'postscript' && p.head ? ` data-face="${(+p.head[0]).toFixed(3)} ${(+p.head[1]).toFixed(3)}"` : ''}>` : ''}</a><button class="tri-arrow" type="button" aria-expanded="false" aria-controls="tri-body-${i}" aria-label="Read the opening"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.25 3.5 5.75 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button></div>
    </div>
  </article>`;
  };
  // THE FOUR SECTIONS (2026-12-02 — "I'd like the top three posts to be the latest essays", "Then Below that I'd like two
  // postscripts on the same row, in two rows. Then below that I'd like a row of three contras. Then below that I'd like
  // the posts from the archive. Over each section, i'd like the date to change to The Latest Essays. Postscript. Contra.
  // Or Editors' Picks"): from 1024 up the list is the three newest essays one to a row, the four newest postscripts two
  // to a row, the three newest contras in one row, then the archive's picks one to a row; a row of more than one a
  // .tri-row; each row carries its section's name for the band (data-band, tri-fit.js); the posts alternate side and
  // title column, cream and charcoal (.tri--dark — "I'd like the posts to alternate too whether the title column has
  // the cream or the charcoal")
  const byDate = (list) => list.filter(dated).sort((a, b) => b.date - a.date);
  const chunk = (list, n) => list.reduce((r, p, j) => (j % n ? r[r.length - 1].push(p) : r.push([p]), r), []);
  // (the fourth and fifth essays between the postscripts' rows, and a third row of postscripts — "Add those last two
  // essays between the postscripts and add a third", 2026-12-02: three postscript rows, an essay between each two, the
  // postscript rows still mirrored by turns; an essay there carries its own section's name to the band)
  const psRows = chunk(byDate(postscripts).slice(0, 6), 2).map((r, j) => ({ posts: r, odd: () => j % 2 === 1, swap: j !== 1 })); // (each row both the same way round, the rows by turns — "Alternate postscripts left right left right then right left right left", 2026-12-02) // (the pictures always in the middle — "And flip the postscripts so their images are always in the middle"; by turns with the outer edges for a while, then "I like postscripts all inner images") // (and the third's — "Also this row") // (the first row's charcoal and cream the other way about — "Switch black/white in this row", 2026-12-02) // (both of a row the same way round, the rows by turns — "Postscripts on same row should be both left/right, left/right")
  // (the first row of contras where the second row of postscripts stood, and that row of postscripts where the contras
  // began — "Swap the first row of the contras with the second row of the postscripts", 2026-12-14: each row keeps its
  // own section's name for the band, and the sections' anchors go with their first rows, wherever they now stand)
  const ctRows = chunk(byDate(contras).slice(0, 6), 3).map((r) => ({ posts: r, band: 'Contra' }));
  psRows.forEach((r) => { r.band = 'Postscript'; });
  // The five row slots down the page (three postscript slots, then two contra slots) now hold, in order:
  // postscript 1, contra 1, postscript 2, contra 2, postscript 3 — the swaps of 2026-12-14 ("Also swap the third row
  // of the postscripts with the second row of the contras", "swap postscript 2 and contra 2") taken together.
  if (psRows.length === 3 && ctRows.length === 2) {
    const [p1, p2, p3] = psRows, [c1, c2] = ctRows;
    const slots = [p1, Object.assign(c1, { anchor: 'contra' }), p2, c2, p3];
    p2.anchor = ''; c2.anchor = ''; p3.anchor = '';
    psRows.splice(0, 3, ...slots.slice(0, 3)); ctRows.splice(0, 2, ...slots.slice(3));
  }
  const midEssays = topEssays.slice(3, 6).map((p) => ({ posts: [p], band: 'Essays' })); // (the third after the last postscript row, before the contras)
  const psMix = psRows.flatMap((r, j) => (midEssays[j] ? [r, midEssays[j]] : [r]));
  // (Curtis Yarvin Jr. and Beyond Pain side by side, a row of two where the first of them stood — "display beyond pain
  // and curtis yarvin jr on the same row in the editors picks section", 2026-12-02; mirrored as the postscripts' first row)
  const pickPairs = (list) => {
    const t = (p) => String(p.title || '').toLowerCase();
    const a = list.find((p) => /curtis yarvin jr/.test(t(p))), b = list.find((p) => /beyond pain/.test(t(p)));
    if (!a || !b) return list.map((p) => ({ posts: [p] }));
    const first = list.indexOf(a) < list.indexOf(b) ? a : b;
    return list.filter((p) => p !== a && p !== b || p === first).map((p) => (p === first ? { posts: [a, b], odd: (m) => m % 2 === 1 } : { posts: [p] }));
  };
  const TRI_GROUPS = [
    // (the band reads The Latest over the first post only, Essays over the other essays — "Only show the latest over the
    // first post", 2026-12-02)
    { key: 'latest', band: 'Essays', rows: topEssays.slice(0, 3).map((p, j) => ({ posts: [p], band: j === 0 ? 'The Latest' : 'Essays' })) },
    { key: 'postscript', band: 'Postscript', rows: psMix },
    // (the sixth essay between the contras' two rows — "Add another essay between contra rows", 2026-12-02)
    { key: 'contra', band: 'Contra', rows: ctRows.flatMap((r, j) => (j === 0 && topEssays[6] ? [r, { posts: [topEssays[6]], band: 'Essays' }] : [r])) }, // (two rows since — "Add a second row of contras")
    { key: 'picks', band: 'Editors’ Picks', rows: pickPairs(pickRows.flat().filter((p) => !topEssays.includes(p))) },
  ].filter((g) => g.rows.length);
  let triI = 0, triSolo = 0;
  // (an essay next to a row of postscripts or contras, above or below it, its title column cream — "Make essays on either
  // side of contra/postscript rows cream title columns", 2026-12-02)
  const triFlat = TRI_GROUPS.flatMap((g) => g.rows.map((r, j) => ({ g, r, j })));
  const triHtml = `<div class="tri-list">${triFlat.map(({ g, r, j }, n) => {
    // (the postscripts' rows mirrored by turns, the pictures meeting where the titles met — "I want postscripts to be
    // staggered/flipped", 2026-12-02)
    const row = r.posts;
    const nextToRow = row.length === 1 && [triFlat[n - 1], triFlat[n + 1]].some((x) => x && x.r.posts.length > 1);
    // (a post alone in its row turns by its own count, picture left then right down the page, whatever rows of two
    // and three stand between — "Why is safe at slutcon not flipped", 2026-12-09: the side came from every post's
    // running number, the rows' posts counted in, so Coxon Day, Safe at SlutCon and p(doom) all stood the same way)
    const arts = row.map((p, m) => triArt(p, triI++, m === 0 ? (r.anchor !== undefined ? r.anchor : (j === 0 ? g.key : '')) : '', r.odd ? r.odd(m) : (row.length === 1 ? triSolo++ % 2 === 0 : undefined), !!r.swap, nextToRow && kindOf(p) === 'essay'));
    const band = ` data-band="${escapeHtml(r.band || g.band)}"`;
    return row.length > 1
      ? `<div class="tri-row tri-row--${row.length}"${band}>${arts.join('\n')}</div>`
      : arts[0].replace('<article', `<article${band}`);
  }).join('\n')}</div>`;
  const railPosts = SECTIONS.flatMap((sec) => sec.posts);
  console.log(`ROWS ${rowsMade} (${SECTIONS.map((sec) => `${sec.key} ${sec.posts.length}`).join(', ')}; columns ${railPosts.length})`);
  void SUBSCRIBE_ABOVE; void SUBSCRIBE_BELOW;
  // THE FOUR GROUNDS. Each movement stands on its own colour, and the
  // three chrome banners are the joins — a banner OPENS the movement
  // it heralds, so the ground changes on its own top edge, under the
  // charcoal, where no seam can show. The class carries --paper into
  // every block of the movement (see THE MOVEMENTS' GROUNDS in
  // style.css), so the held masks, the clones' grounds and the hover
  // plates all take the colour their own section stands on; main
  // paints the visible band as one gradient with hard stops, seated
  // off the banners themselves by rail-fix.js.
  const MOVEMENTS = ['latest', 'essays', 'postscript', 'contra'];
  // THE ESSAYS STAND ON THE MARK (2026-09-22), AND THE REVIEWS: their
  // movements carry .on-mark, and the sheet grounds each in the mark's
  // colour from halfway up its own word's ink to halfway down the next
  // word's — or, for the last movement, on to the page's foot, which
  // takes the mark with it (renderPageFoot's onMark; style.css, THE
  // ESSAYS STAND ON THE MARK). A class of its own rather than
  // .m--essays, which the word pages give every movement after their
  // first.
  // (…ON THE CHARCOAL since THE SECTIONS ARE CHARCOAL, 2026-09-23; the
  // latest and the postscripts stand on the white, and the colophon and
  // the reprint under the reviews are white too.)
  // (THE LATEST STANDS ON THE WHITE again, 2026-09-23: it was marked for
  // an evening; the name's opening screen keeps its charcoal — style.css,
  // THE LATEST STANDS ON THE WHITE.)
  const ON_MARK = ['essays', 'contra'];
  let movement = 0;
  // EACH MOVEMENT IS A CONTAINER, opening on its SECTION BAND: the
  // band is sticky inside it, so it pins to the viewport's top while
  // the movement's rows scroll under it and is pushed off by the
  // container's own end — which is where the next banner arrives. The
  // banners stand OUTSIDE the containers (each closes one movement
  // and opens the next).
  let duoHtml = '';
  let open = false;
  // THE MOVEMENT'S BODY — every row, divider and the closing empty
  // band — stands in ONE opaque box over the stuck banner (see THE
  // BANNERS PLAY THE HEADER'S OPENING in style.css): the page's own
  // gutters are transparent, and a banner pinned beneath them showed
  // through every strip between two cards.
  // THE HEADER TURNED OVER: the first movement opens on its band —
  // pinned to the screen's top from the first pixel — then the blue
  // field, then the wordmark in the flow under both, its foot on the
  // fold. Scrolling, the field shrinks under the pinned band until it
  // is gone, and the wordmark then passes under the band the way every
  // row does (see THE HEADER TURNED OVER in style.css). The wordmark
  // is the site header itself, moved here from the top of the body.
  // ONE BAND FOR THE WHOLE SITE. The masthead's band stands in
  // .page-rows AHEAD of the first movement, so its sticky box is the
  // page itself: pinned to the screen's top from the first pixel to
  // the last screen, where the reprint overtakes it. The sections
  // carry no band of their own any more (and no field): their words
  // pass under this one the way the wordmark does.
  const openMovement = (m) => {
    const head = m === 'latest'
      ? `\n  ${renderSectionBand(m, { home: true })}\n  <div class="head-rail"><div class="rail-stack"><a class="wm-stack" href="#top" aria-label="The New Critic — to the top of the front page">${BIRD_STAMP}</a></div><div class="rail-line" aria-hidden="true"></div>${navStrip().replace('sub-ticker--foot sub-ticker--pin', 'sub-ticker--top').replace('<span class="sub-ticker-run">', `<span class="foot-band" aria-hidden="true"></span><span class="sub-ticker-run">${bandLogoHtml()}${themeChip()}${bandUnder()}`)}</div>\n  <div class="head-field" aria-hidden="true"></div>\n  <div class="movement m--${m}${ON_MARK.includes(m) ? ' on-mark' : ''}">\n${renderHeader()}`
      : `\n  <div class="movement m--${m}${ON_MARK.includes(m) ? ' on-mark' : ''}">`;
    // THE LATEST, over the first row (2026-09-23): the section's name in
    // the body's Garamond, seated by the fitter (seatRowGaps) 36 under the
    // head band, the first row 36 under it
    // (the ticker stands in the rows now, under the band — 2026-09-24)
    // (THE LATEST's name is struck with the sections' titles: TEN ROWS)
    const lead = '';
    railHere = m === 'latest';
    duoHtml += `${head}\n  <div class="movement-body">${lead}`; open = true;
  };
  // EVERY MOVEMENT CLOSES ON AN EMPTY BAND — the section band's own
  // charcoal block, 80 tall, full bleed, with nothing in it: 48 under
  // the movement's last row, flush over the banner (or 48 over the
  // reprint) that follows. The head band opens the section; this one
  // closes it.
  // (The empty foot bands are retired: a movement closes on its body,
  // and the next banner overtakes the head band directly.)
  // (the rail stands last in the latest movement's body, out of the
  // rows' flow — the sheet seats the first row as the body's first child)
  let railHere = false;
  // (and the room the colophon is drawn up over, so the last section's
  // last row can hold at the window's foot while the colophon comes up
  // over it — style.css, THE COLOPHON PULLS UP)
  const closeMovement = () => { if (open) { duoHtml += `${railHere ? `\n  <div class="sec-tail" aria-hidden="true"></div>${latestRailHtml}\n  ${triHtml}` : ''}\n  </div>\n  </div>`; open = false; railHere = false; } };
  blocks.forEach((block, i) => {
    const isBanner = /class="page-banner/.test(block);
    const isWord = /class="ops-word/.test(block);
    const last = i === blocks.length - 1;
    const nextIsWord = !last && /class="ops-word/.test(blocks[i + 1]);
    // AN IN-MOVEMENT WORD (SUBSCRIBE): straight into the body, no wrap,
    // no divider before or after it.
    if (isWord) {
      const mw = MOVEMENTS[Math.min(movement, MOVEMENTS.length - 1)];
      if (!open) openMovement(mw);
      duoHtml += `\n  ${block}`;
      return;
    }
    // A BANNER OPENS THE NEXT MOVEMENT, INSIDE IT — the first thing in
    // the container, ahead of the section band — so it can play the
    // header's own opening: the word band STICKS to the viewport's
    // top and holds for the whole movement (its sticky box is the
    // movement), the charcoal field scrolls up beneath it, and the
    // band and the rows ride up OVER it, exactly as the section band
    // and the page ride over the fixed wordmark. No wrap around it:
    // its sticky box has to be the movement, not a wrap of its own.
    if (isBanner) {
      closeMovement();
      movement += 1;
      const m = MOVEMENTS[Math.min(movement, MOVEMENTS.length - 1)];
      // THE WORD OPENS THE SECTION, THE BAND UNDER IT: the poster word
      // first, then the courier band (the magazine's name, the
      // section's line, its subjects), then the body.
      // A SPACER UNDER THE WORD, before the band: a screen of the
      // word's own ground (fitWordSpacers sizes it to the viewport less
      // the word and the band), so the section's band arrives at the
      // fold's foot as the word pins.
      // (The word's field and the section's own band are struck: the
      // masthead's band holds through the whole site, and the word
      // scrolls under it in the flow, its rows 72 under its feet.)
      duoHtml += `\n  <div class="movement m--${m}${ON_MARK.includes(m) ? ' on-mark' : ''}">\n  ${block}\n  <div class="movement-body">`;
      open = true;
      return;
    }
    const m = MOVEMENTS[Math.min(movement, MOVEMENTS.length - 1)];
    if (!open) openMovement(m);
    const secOf = /card--sec-(latest|essays|postscript|contra|picks)\b/.exec(block);
    duoHtml += `
  <div class="wrap m--${m}${secOf ? ` wrap--sec wrap--sec-${secOf[1]}${/card--sec-last\b/.test(block) ? ' wrap--sec-end' : ''}` : ''}">
    ${block}
  </div>${last || nextIsWord ? '' : `\n  <div class="row-divider m--${m}"></div>`}`;
  });
  closeMovement();
  // THE LAST MOVEMENT IS THE PAGE'S CLOSE: it opens on a banner —
  // ARCHIVE ABOUT, two links on the one line — and its band is the
  // COLOPHON (in place of a section band; never sticky), standing
  // FLUSH UNDER the word with no field between. The word sticks at
  // the top like every banner, and the colophon rides straight up
  // over it, the foot field behind it (inside the movement, raised a
  // level, so it keeps the word covered as it goes) — the header's
  // own opening, then the header in reverse: colophon, field, name.
  // THE CLOSING STACK: five banners, one under another with no field
  // between — ARCHIVE, ABOUT, STORE, EVENTS, SUBSCRIBE — each on its
  // own scheme (style.css, THE CLOSING STACK'S SCHEMES). Every one
  // sticks at the top as it arrives and the next slides up over it,
  // a deck; the colophon then rides up over the last.
  // TWO SCHEMES, ALTERNATING: white on charcoal, charcoal on white,
  // and the word alone turns pink under the pointer (style.css). The
  // pink grounds are struck — five schemes over five banners read as
  // five different ideas rather than one deck.
  const STACK = [
    { word: 'Archive', href: 'archive.html', scheme: 'wb' },
    { word: 'About', href: 'about.html', scheme: 'bw' },
    { word: 'Store', href: `${SITE_URL}/subscribe`, scheme: 'wb' },
    { word: 'Events', href: `${SITE_URL}/subscribe`, scheme: 'bw' },
    // (SUBSCRIBE left the deck for the first movement, under the
    // latest row.)
  ];
  // (THE DECK IS STRUCK: no closing stack — the page goes from the
  // last review row straight to the reprint. STACK stays declared
  // against its return.)
  void STACK;
  duoHtml += renderPageFoot(true, ON_MARK.includes(MOVEMENTS[Math.min(movement, MOVEMENTS.length - 1)]));

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${resizeHushScript()}
<meta name="theme-color" content="#FDFDFB">
<title>${escapeHtml(SITE_NAME)}</title>
<meta name="description" content="${escapeHtml(SITE_TAGLINE)}">
${ogTags({
    title: `${SITE_NAME} \u2014 ${SITE_TAGLINE}`,
    description: SITE_TAGLINE, // (the tagline alone in a link's preview — "Remove the tagline that isn't the tagline from links", 2026-12-15)
    pagePath: '/',
    image: lead?.image,
  })}
<link rel="icon" href="favicon.svg?v=3" type="image/svg+xml">
<link rel="icon" href="favicon.png?v=3" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="favicon.png?v=3">
${leadPreload}
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://substackcdn.com">
<link rel="stylesheet" href="https://use.typekit.net/fnn8swo.css">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="style.css?v=${BUILD_STAMP}">
<style>:root{${WM_ROOT_VARS}}</style>
${renderFontGateScript()}
${renderImgFadeScript()}
</head>
<body>
${renderStampDefs()}
<a class="skip-link" href="#main">Skip to content</a>

<!-- (The site header — the wordmark — stands INSIDE the first
     movement now, under its band and the blue field: see
     openMovement. The head rule and the dek band below stay, empty
     and flat, because the fitters still measure them.) -->

<!-- THE HEAD RULE: a full-measure divider under the masthead — 48
     from the name's ink to the line, 48 from the line to the hero
     courier's cap ink (the hero's own margin pays that side). -->
<div class="head-rule" aria-hidden="true"></div>


<!-- THE DEK BAND: a 48 white ribbon between the header and the
     middle — the section topics in the dek's own voice, evenly
     spread across the full measure. -->
<!-- (The masthead line is carried by the SECTION BAND now — the
     wordmark stands alone above it. The box stays, empty, because the
     fitters and the chrome's fold machinery still measure it.) -->
<nav class="dek-band dek-band--masthead" aria-label="Masthead line"></nav>

${contentNameBlock()}
<main id="main">
${opBand()}

  <!-- THE MARGINS TAKE THE ESSAYS' MARK: the two 72s painted in the
       page from ESSAYS' ink middle to POSTSCRIPT's, over the window's
       fixed margins (style.css, THE ESSAYS STAND ON THE MARK; seated
       by seatMarkGutters). Ahead of the rows, never between two
       movements, where it would part the pair .movement + .movement
       pulls together. -->
  <div class="mark-gutters" aria-hidden="true"></div>

  <div class="page-rows" id="top">
${duoHtml}
  </div>

  <!-- THE MOVEMENTS' RAILS: the header's own ends at SUBSCRIBE;
       ESSAYS takes the LEFT from there to EVENTS, and POSTSCRIPT the
       RIGHT from EVENTS to the reprint. Each rides, pins at the 48
       line and is pushed off by its track's end. -->
  <!-- (The movements' rails are retired: each movement carries its
       section band at its head instead — see renderSectionBand.) -->

  <!-- (The reprint stands inside .page-rows now, at the head of the
       page's closing screen — see the foot above.) -->

  <!-- (The colophon stands in the last section's foot band now —
       renderColophonBand.) -->
${renderMarginalia()}
</main>
${renderLocalDatesScript()}
${siteFooter()}
<!-- THE PARTY BANNER, AT THE PAGE'S END since "Move top banner to the bottom of site" (2026-12-02 — "Add a 54px teal banner to the top of the site that says in Neue: Register for our
     party on January 9th in New York!"): style.css THE PARTY BANNER -->
<!-- (the newsletter, the party and the subscription three links again, the medallion at the band's right end — "Move medallion to the bottom right. Split up sign up and subscribe again", 2026-12-13, and gone from it, back in the top band — "Remove bottom one"; merged and the medallion beside the party's line for a while before) -->
${partyBannerHtml()}
<!-- (the two subscription links to the Substack's subscribe page; the 40% offer's own link still to come) -->
<!-- (the event's own Luma page still to come — the site's for now) -->
${cornerBird()}

${renderFooter()}

${renderCaterpillarScript()}
${renderFoilPourScript()}
${renderDuoPanelFitScript()}
${renderRectClickScript()}
${renderCardOpenScript()}
${renderChromeOpenScript()}
${renderCoverColorScript()}
${renderCopyLinkScript()}
${renderLineDrawScript()}
${renderRailFixScript()}
${renderBandMarkScript()}
${renderLatestRailScript()}
<script>
${slimJs(fs.readFileSync(path.join(__dirname, 'src/tri-fit.js'), 'utf8'))}
</script>
${renderEditModeScript()}
${renderCoverCueScript()}
${renderCardRevealScript()}
<!-- THE PARTY FLYER OVER THE FRONT PAGE ("When the site opens, display the flyer I designed in the middle of the site over
     everything with a charcoal border of 13.5px featuring an x in the top right corner like the carets. Should direct you
     to the same link as registering for the party", 2026-12-14): the flyer (assets/party-flyer.jpg, from the flyer's own
     worktree, flyers/2026-01-09-new-york) centred over everything, a link to the party; the X, the Escape key or a click
     beside it shuts it, and once shut it stays shut for the visit (sessionStorage). style.css THE PARTY FLYER (The place CHINATOWN, NY since, the flyer re-rendered from a copy of its page — "Add CHINATOWN, NY", 2026-12-14.) (No X since, the Escape key or a click beside the flyer shutting it; the frame ink blue — "Remove the x. make the border ink blue not charcoal", 2026-12-14.) (The flyer's wordmark across its whole top since, 952 of 1080, 64 in either side, re-rendered — "Have the wordmark across the whole top of the image", 2026-12-14.) (The duotone a filtered copy of the flyer faded in over it since, no blend — "Sometimes the duotone doesn't show, only the monochrome", 2026-12-14: Chrome sometimes dropped the screen blend over the flyer's own layer, leaving only the grey.) -->
${partyFlyerHtml(true)}
</body>
</html>`;
}

// THE FONT GATE. The page's seats are measured off rendered type, and
// the type arrives late: first paint set the fallbacks, the fitters
// measured THOSE, and when Placard and the Typekit garamond landed the
// fonts.ready refit visibly re-seated every courier line — the
// load-time shuffle. Two moves kill it. The faces are LOADED here, by
// name, from the head — fonts otherwise fetch lazily on first use, so
// by end of body they were still in flight — which puts them in place
// before the parser-blocking fitters measure. And until they land the
// body holds at opacity 0 (opacity, not visibility: layout and every
// fitter guard behave identically, the frame is simply not shown), so
// whatever motion remains happens off stage. The reveal waits two frames
// past fonts.ready so the fitters have seated the wordmark, then fades
// the body up over the charcoal ground. The cap holds the wait at
// 1000ms — a slow or dead font host degrades to the old behaviour, a
// fallback paint and one refit, rather than a blank page.
// (Its commentary comes out at build time like the body scripts' —
// slimJs — since 2026-09-24: half of the head's weight was the notes.)
// `fitted`: the page carries the panel fitter, whose first pass the
// gate waits for (THE FIT, below). About and the archive carry none, and
// waiting for an announcement that never comes held them blank until
// the 8-second cap, every load (2026-10-22).
function renderFontGateScript({ fitted = true } = {}) {
  return slimJs(`<style>html.fonts-loading body{opacity:0}body{transition:opacity .25s ease}</style>
<script>
(function () {
  var root = document.documentElement;
  // LIGHT OR DARK, before first paint: the stored choice, else light.
  // GHOST WHITE (2026-09-18): the one white on the site — the light
  // ground and the dark ink.
  var WHITE = '#FDFDFB', CHARCOAL = '#121417';
  // HEX SETS THE MARK, NOT THE GROUND (2026-09-21). The third word in
  // the margin used to paint the page's ground in a colour of the
  // reader's own, with the ink turned white on it. It names the
  // HIGHLIGHT now: every yellow on the site reads one token, --nc-mark
  // (style.css, THE MARK'S COLOUR IS ONE TOKEN), and a code typed here
  // is written onto the root in its place. The ground is light or dark
  // and nothing else; the mark rides over both and is kept separately,
  // so turning the page over does not lose it.
  // (YELLOW names the DEFAULT mark, whatever colour that is: the banana
  // when this was written, the blue #1182c2 for a day, the banana
  // again on the 22nd, #1184C4 from later that day, and the banana for
  // good from the 25th, and #7886B4 for an hour on 2026-09-30, then the
  // banana again that night, "Use FFE135 for hex", and #458BD7 from
  // 2026-10-01, "Want highlight color to be 458bd7", and the banana again
  // from 2026-10-04, "Change all blues to banana yellow", and #3B2923 later
  // that day, "#3B2923. Use this as highlight color", then forest green,
  // #228B22, "Use a forest green instead", then Dartmouth green, #00693E,
  // "A dartmouth college green", then Pompeian red, #B03A2E, 2026-10-05,
  // "What is a red that matches mediterranean blue?", then a lighter
  // terracotta, #D9654F, "make the red a lighter so black stands out
  // more", then #B03A2E again, "Revert to terracotta red", then
  // Mediterranean blue, #1478A7, 2026-10-06, "change all terracottas to
  // that blue. This should be one token", then hot pink, #FF69B4, "Use hot
  // pink as the highlight color", then navy, #000080, "#000080 use this
  // for highlight color", then the navy lightened, #1A1AB0, "Lighten the
  // highlight blue", then dodger blue, #1E90FF, "I want highlight color
  // to be 1E90FF", then red, #F01E2C, "use f01e2c for hex color", then Yves Klein
  // blue, #002FA7, "use yves blue as the highlight color", then red
  // again, #F01E2C, "Want highlight color to be red", then the lighter
  // navy again, #1A1AB0, "Use that lighter navy as the highlight color",
  // then vermilion, #D52B05, 2026-10-07, "#D52B05 use this as the accent
  // color", then #B3301E, 2026-10-14, "#B3301E Use this for the highlight
  // color".
  // then Mediterranean Blue, #1478A7, the same day, "Use mediterranean blue as
  // highlight color".
  // It must match
  // --nc-mark in style.css. Written in lower case, the form hexOf
  // returns, so a reader typing the default's own code is sent home
  // rather than stored — the banana's capitals never compared equal.)
  var YELLOW = '#FDFDFB';
  var hexOf = function (v) {
    var m = /^\s*#?([0-9a-f]{3}|[0-9a-f]{6})\s*$/i.exec(v || '');
    if (!m) return null;
    var h = m[1].toLowerCase();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return '#' + h;
  };
  // THE INK ON THE BLOCK IS CHOSEN BY CONTRAST. On the yellow it is the
  // charcoal, stated in the sheet; on a reader's colour it is whichever
  // of the charcoal and the white reads better (WCAG relative
  // luminance), so a navy or a black does not swallow the word it was
  // put behind. (A hex GROUND gave this rule up and inked everything
  // white; a block is a few words wide, and those words are the ones
  // the reader is pointing at.)
  var lum = function (hex) {
    var c = [1, 3, 5].map(function (i) {
      var v = parseInt(hex.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var inkOn = function (hex) {
    var l = lum(hex);
    var onWhite = (lum(WHITE) + 0.05) / (l + 0.05);
    var onCharcoal = (l + 0.05) / (lum(CHARCOAL) + 0.05);
    return onWhite > onCharcoal ? WHITE : CHARCOAL;
  };
  var setMeta = function (colour) {
    var meta = document.querySelector('meta[name="theme-color"]');
    // (the red whatever the page's theme since, the browser's own overscroll on some — "Overscroll should be red",
    // 2026-11-03)
    if (meta) meta.content = '#FDFDFB';
  };
  // THE LIGHT PAGE STANDS ON ONE GRAY (2026-09-24): its ground is one
  // token in the sheet, --nc-ground (style.css, THE WHOLE PAGE STANDS ON
  // ONE LIGHT GRAY), read here rather than restated, so the browser's
  // own chrome takes the colour the page loads and rubber-bands in. (The
  // sheet is linked above this script, which waits for it.)
  var ground = function () {
    var g = '';
    try { g = getComputedStyle(root).getPropertyValue('--nc-ground').trim(); } catch (err) {}
    return g || WHITE;
  };
  if (root.getAttribute('data-theme') !== 'dark') setMeta(ground());
  // Paints the ground: light is the page's own, dark is written on the
  // root. (The inline --g and --k a hex ground wrote are cleared for
  // any page still carrying them from a view transition's old state.)
  var paint = function (mode) {
    root.style.removeProperty('--g');
    root.style.removeProperty('--k');
    root.style.removeProperty('--yves');
    if (mode === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    setMeta(mode === 'dark' ? CHARCOAL : ground());
  };
  // Paints the mark: the reader's colour and the ink that stands on it,
  // or — for no colour, or the yellow's own code — nothing at all, and
  // the sheet's yellow and charcoal stand.
  var mark = function (hex) {
    if (hex && hex !== YELLOW) {
      root.style.setProperty('--nc-mark', hex);
      root.style.setProperty('--hl-ink', inkOn(hex));
      // (the bands' words, black on the mark, white under the hand —
      // turned over where the reader's colour is too dark for black)
      var lightInk = inkOn(hex) === WHITE;
      root.style.setProperty('--band-ink', lightInk ? '#FDFDFB' : '#000000');
      root.style.setProperty('--band-hover', lightInk ? '#000000' : '#FDFDFB');
    } else {
      root.style.removeProperty('--nc-mark');
      root.style.removeProperty('--hl-ink');
      root.style.removeProperty('--band-ink');
      root.style.removeProperty('--band-hover');
    }
  };
  var store = function (mode) {
    try { localStorage.setItem('nc-mode', mode); } catch (err) {}
  };
  var storeMark = function (hex) {
    try {
      if (hex && hex !== YELLOW) localStorage.setItem('nc-accent', hex);
      else localStorage.removeItem('nc-accent');
    } catch (err) {}
  };
  var accent = null;
  try {
    var theme = localStorage.getItem('nc-theme');
    // THE READERS WHO STOOD ON A HEX GROUND come back to the light page,
    // which is the default, and their stored ground is NOT carried over
    // as a mark: it was chosen (or handed out — the slate #556677) to be
    // stood on in white ink, and as a highlight it is a colour nobody
    // picked. The old keys are struck so this runs once.
    if (theme === 'hex') {
      theme = 'light';
      try {
        localStorage.setItem('nc-theme', 'light');
        localStorage.removeItem('nc-hex');
        localStorage.removeItem('nc-hex-auto');
      } catch (e2) {}
    }
    // (THE MODE WORDS ARE STRUCK, 2026-09-23: with no toggle left a
    // stored choice was not applied.) DARK IS THE DEFAULT (2026-09-24,
    // at the user's word): the page stands on the charcoal, the words
    // white; the Light · Dark toggle beside the wordmark turns it over,
    // and a reader's stored Light is kept.
    // (A NEW KEY, nc-mode: a Light stored under nc-theme by the old
    // margin words — or written by the hex readers' move home above —
    // predates the dark default and is not a choice made against it.)
    var chosen = null;
    try { chosen = localStorage.getItem('nc-mode'); } catch (e3) {}
    // (LIGHT IS THE DEFAULT on design/stacked-wordmark, at the user's word —
    // "have default site color be white": the page stands on white, a
    // reader's stored Dark kept)
    // (THE CIRCLE IS STRUCK, 2026-10-04 — "Remove color change dot": with
    // no way to turn the page over, a stored Dark is not applied, as when
    // the mode words were struck)
    // (CHARCOAL IS THE DEFAULT AGAIN, and the circle back in the band,
    // 2026-10-04, at the user's words — "Turn the whole site to charcoal";
    // "Add dot back in top band to light/dark toggle": the page stands on
    // the charcoal, a reader's stored Light kept)
    // (LIGHT THE DEFAULT AGAIN, 2026-10-06 — "Dot is inert": the page had
    // stood white on either side, so it opens on the light side, as it has
    // looked, and the dot turns it to the charcoal; a reader's stored Dark
    // kept)
    // (AND A STORED DARK LET GO, 2026-11-04 — "The latest doesn't look right here": the page has no dark side since it went white on 2026-11-03, and a reader
    // who once pressed the dot kept data-theme="dark" under the new colours, the sections' line white on white)
    try { localStorage.removeItem('nc-mode'); } catch (e4) {}
    paint('light');
  } catch (e) {}
  // (THE READER'S COLOUR came back on the next visit from 2026-09-30;
  // HEX IS STRUCK, 2026-10-01, at the user's word, so a colour kept from
  // it is let go rather than painted with no way home)
  try { localStorage.removeItem('nc-accent'); } catch (e) {}
  // A LOOK WITHOUT A CHANGE (2026-09-18): ?hex=888899 in the address
  // paints that mark for this view only — nothing is stored, and the
  // reader's own choice stands on the next plain visit.
  try {
    var qHex = hexOf(new URLSearchParams(location.search).get('hex'));
    if (qHex) mark(qHex);
  } catch (e) {}
  // THE FLIP IS ONE CROSSFADE OF THE WHOLE PAGE (2026-09-17, later):
  // where the browser has view transitions the old page and the new
  // are snapshotted whole and dissolved one into the other over .3s —
  // every colour, ground, rule, picture and the canvas together, with
  // no per-element transition running underneath (html.theme-instant
  // holds every transition off for the change's frame, so the new
  // snapshot is the settled page). Elsewhere the per-element ease
  // above stands in.
  var flipTimer = null;
  var flip = function (mode) {
    store(mode);
    var change = function () { paint(mode); };
    if (document.startViewTransition) {
      root.classList.add('theme-instant');
      var done = function () { root.classList.remove('theme-instant'); };
      var vt;
      try { vt = document.startViewTransition(change); } catch (err) { change(); done(); return; }
      if (vt && vt.finished && vt.finished.then) vt.finished.then(done, done);
      // A skipped transition (a hidden tab, a second flip mid-dissolve)
      // rejects every one of its promises; none is an error here.
      var quiet = function () {};
      if (vt && vt.ready && vt.ready.then) vt.ready.then(quiet, quiet);
      if (vt && vt.updateCallbackDone && vt.updateCallbackDone.then) vt.updateCallbackDone.then(quiet, quiet);
      // A hidden tab may never run the animation; let go regardless.
      setTimeout(done, 800);
      return;
    }
    root.classList.add('theme-flip');
    clearTimeout(flipTimer);
    flipTimer = setTimeout(function () { root.classList.remove('theme-flip'); }, 350);
    change();
  };
  var current = function () {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  };
  // THE HEX FIELD: a courier line under the three words, shown on HEX
  // and hidden on Enter, Escape or leaving it. A valid code paints the
  // mark as it is typed (the transitions are simply held off for the
  // change); an invalid one paints nothing; and a field EMPTIED gives
  // the yellow back, which is the only way home short of typing its
  // code.
  var field = null;
  var openField = function (b) {
    // (the field beside the toggle that was clicked — the strip's on
    // the front page — else the first on the page)
    field = (b && b.parentNode && b.parentNode.querySelector('.theme-hex')) || document.querySelector('.theme-hex');
    if (!field) return;
    field.value = accent || YELLOW;
    field.hidden = false;
    // (no scroll: the strip clips, and a focus scrolling the field into
    // view slid the strip's words up out of it)
    try { field.focus({ preventScroll: true }); } catch (err) { field.focus(); }
    // The caret at the end of the code, nothing highlighted: the
    // field opens to be typed into, not swept.
    try { var n = field.value.length; field.setSelectionRange(n, n); } catch (err) {}
  };
  var closeField = function () {
    if (field) field.hidden = true;
  };
  var typed = function () {
    var bare = /^\s*#?\s*$/.test(field.value);
    var hex = bare ? null : hexOf(field.value);
    if (!hex && !bare) return;
    accent = hex && hex !== YELLOW ? hex : null;
    root.classList.add('theme-instant');
    mark(accent);
    storeMark(accent);
    setTimeout(function () { root.classList.remove('theme-instant'); }, 50);
  };
  // HEX IS NOT A THIRD GROUND: the word opens its field and changes
  // nothing until a code is typed. Light and Dark turn the page over
  // and leave the mark where it is.
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('.theme-toggle');
    if (!b) return;
    var t = e.target.closest('.theme-toggle-light, .theme-toggle-dark, .theme-toggle-hex');
    if (t && t.classList.contains('theme-toggle-hex')) { openField(b); return; }
    var mode = t ? (t.classList.contains('theme-toggle-light') ? 'light' : 'dark')
      : (current() === 'light' ? 'dark' : 'light');
    closeField();
    if (mode !== current()) flip(mode);
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('theme-hex')) typed();
  });
  document.addEventListener('keydown', function (e) {
    if (!(e.target && e.target.classList && e.target.classList.contains('theme-hex'))) return;
    if (e.key === 'Enter') { e.preventDefault(); typed(); closeField(); }
    if (e.key === 'Escape') { e.preventDefault(); closeField(); }
  });
  document.addEventListener('focusout', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('theme-hex')) closeField();
  });
  root.classList.add('fonts-loading');
  // THE PAGE ARRIVES WHOLE (2026-09-17). Every page is held at opacity
  // 0 until its fonts are in AND every cover on it is loaded and
  // decoded, then fades up once, as one — the words in their faces
  // and the pictures beside them together, on a hard refresh as on
  // a warm one. No cover arrives after the words next to it and no
  // fallback face is ever painted. The one exception is a dead font
  // or picture host: after eight seconds the page lifts with what it
  // has rather than never.
  var shown = false;
  var gate = { fonts: 0, covers: 0, fitted: 0, lifted: 0 };
  try { window.__ncGate = gate; } catch (err) {}
  // THE SAME FADE ON A CLICK AS ON A COLD LOAD (2026-09-17, later).
  // Chrome holds the OLD page's pixels on a same-site navigation until
  // the new page's first contentful frame, or half a second. A word
  // page reached by a click has its faces and covers cached and is
  // ready in a fraction of that, so its fade ran under the held
  // homepage and was mostly swallowed: the reader saw a cut where the
  // front page, whose fitters take longer, shows its ground and then
  // fades up. So no page lifts before the hold has expired: the lift
  // waits out the floor (measured from the navigation itself, so a
  // slow load pays nothing), the ground is seen, and the fade is the
  // same everywhere.
  var FLOOR = 600;
  var go = function () {
    if (shown) return;
    shown = true;
    var wait = Math.max(0, FLOOR - performance.now());
    setTimeout(reveal, wait);
  };
  var reveal = function () {
    var lifted = false;
    var lift = function () {
      if (lifted) return;
      lifted = true;
      gate.lifted = performance.now();
      root.classList.remove('fonts-loading');
      // (stage two starts with the fade, not after it, in pieces as it is:
      // the rows back behind their veil before a hand can reach the page's
      // short foot — src/duo-panel-fit.js, STAGE TWO IN PIECES)
      try { window.__ncLifted = true; } catch (err) {}
      try { window.dispatchEvent(new Event('newcritic:lifted')); } catch (err) {}
      setTimeout(function () {
        root.classList.add('page-shown');
        // The fade is over.
        try { window.__ncShown = true; } catch (err) {}
        try { window.dispatchEvent(new Event('newcritic:shown')); } catch (err) {}
      }, 400);
    };
    // Two frames past ready, so the fitters (which run on fonts.ready)
    // have laid the page out before it is seen.
    requestAnimationFrame(function () { requestAnimationFrame(lift); });
    // A hidden tab runs no frames; lift on a timer there so the page
    // is never left held when the tab is shown.
    setTimeout(lift, 250);
  };
  // THE FONTS: the five faces the page sets in, then the whole set.
  var fontsDone = new Promise(function (resolve) {
    var f = document.fonts;
    if (!f || !f.load) { resolve(); return; }
    Promise.all([
      f.load('700 100px helvetica-neue-lt-pro'),
      f.load('400 100px helvetica-neue-lt-pro'),
      f.load('italic 400 100px futura-pt'),
      // The meta's face, self-hosted since 2026-10-01 (was Courier).
      f.load('400 100px "Work Sans"'),
      f.load('400 100px garamond-premier-pro'),
      f.load('italic 400 100px garamond-premier-pro'),
      f.load('700 100px garamond-premier-pro'), // the corner box's price
      f.load('400 100px trajan-pro-3'),
      f.load('700 100px trajan-pro-3')
    ]).then(function () { return f.ready; }).then(resolve, resolve);
  }).then(function () {
    gate.fonts = performance.now();
    // Said out loud for the fitter (src/duo-panel-fit.js), which holds
    // its first pass for the faces and cannot ask this promise itself:
    // a flag for a listener that arrives late, an event for one that
    // is already waiting.
    try { window.__ncFontsIn = true; } catch (err) {}
    try { window.dispatchEvent(new Event('newcritic:fontsin')); } catch (err) {}
  });
  // THE COVERS: the ones the page HOLDS for, loaded (or failed) and then
  // decoded, so the first paint has their pixels ready. That was every
  // cover on the page and is the front page's first three now, marked
  // at build time (build.js, holdFirstCovers); the rest are lazy and
  // fade up as they land. A page that marks none holds for none.
  var HOLD = 'img.card-image[data-hold]';
  // ONLY A COVER THE FIRST SCREEN SHOWS HOLDS IT (2026-09-24). The page
  // opens on the masthead standing a whole window tall (src/chrome-
  // open.js), so the three first covers are all below the fold when the
  // page is shown — and their cards stand unseen until the whole page is
  // fitted and each has its picture decoded (src/card-reveal.js). The
  // lift waited out a megabyte and a half of pictures no reader could
  // see yet, sharing the line with the faces the masthead is set in.
  // The three are still asked for first; the gate holds only for those
  // whose box meets the window when it looks (none, on a fresh visit).
  var held = function () {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    return [].filter.call(document.querySelectorAll(HOLD), function (img) {
      var r = img.getBoundingClientRect();
      return r.bottom > 0 && r.top < vh && r.width > 0;
    });
  };
  // AND THE FIRST COVERS WAIT FOR THE FACES (2026-09-24). Asked for at
  // the head of the load, the three came down beside the faces and took
  // the larger part of the line from them — a megabyte and a half
  // against half a megabyte of type — so on an ordinary phone line the
  // masthead's faces landed a third of a second later than they would
  // alone, and the page with them (measured at 1440 on a 9 Mbps line:
  // faces 1.47s with the covers, 1.14s without). The faces are what the
  // first screen is set in; the covers are not seen until the page is
  // fitted whole, seconds later. So the three are printed lazy (the
  // browser's look-ahead leaves a lazy picture alone), their sources are
  // lifted off here as the parser lays them down — before any layout
  // could ask for them — and handed back the moment the faces are in,
  // asked for at once. Without script they are ordinary lazy pictures.
  var parked = [];
  var park = function (img) {
    if (img.__ncParked || unparked) return;
    img.__ncParked = true;
    ['srcset', 'src'].forEach(function (a) {
      var v = img.getAttribute(a);
      if (v != null) { img.setAttribute('data-nc-' + a, v); img.removeAttribute(a); }
    });
    parked.push(img);
  };
  var unparked = false;
  var unpark = function () {
    if (unparked) return;
    unparked = true;
    if (mo) mo.disconnect();
    parked.forEach(function (img) {
      img.loading = 'eager';
      ['srcset', 'src'].forEach(function (a) {
        var v = img.getAttribute('data-nc-' + a);
        if (v != null) { img.setAttribute(a, v); img.removeAttribute('data-nc-' + a); }
      });
      img.__ncParked = false;
    });
    parked = [];
  };
  var mo = window.MutationObserver ? new MutationObserver(function (recs) {
    for (var i = 0; i < recs.length; i++) {
      var added = recs[i].addedNodes;
      for (var k = 0; k < added.length; k++) {
        var n = added[k];
        if (n.nodeType !== 1) continue;
        if (n.matches(HOLD)) park(n);
        else if (n.firstElementChild) [].forEach.call(n.querySelectorAll(HOLD), park);
      }
    }
  }) : null;
  if (mo) {
    mo.observe(root, { childList: true, subtree: true });
    fontsDone.then(unpark, unpark);
    // never parked for long, whatever the faces do
    setTimeout(unpark, 2500);
  }
  var coversDone = new Promise(function (resolve) {
    var settle = function () {
      // The decode is asked for, not waited on past a beat: a hidden
      // tab decodes nothing until it is shown (its decode() promises
      // simply hang), and a page opened in the background should not
      // stand blank for the cap once it is brought forward.
      var imgs = held();
      if (document.visibilityState === 'hidden') { resolve(); return; }
      var decodes = imgs.map(function (img) {
        return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
      });
      var beat = new Promise(function (r) { setTimeout(r, 600); });
      Promise.race([Promise.all(decodes), beat]).then(resolve, resolve);
    };
    var pending = function () {
      var imgs = held();
      for (var i = 0; i < imgs.length; i++) if (!imgs[i].complete || imgs[i].__ncParked) return true;
      return false;
    };
    var watch = function () {
      if (!pending()) { settle(); return; }
      var onArrive = function (e) {
        if (!(e.target && e.target.tagName === 'IMG')) return;
        if (pending()) return;
        document.removeEventListener('load', onArrive, true);
        document.removeEventListener('error', onArrive, true);
        settle();
      };
      document.addEventListener('load', onArrive, true);
      document.addEventListener('error', onArrive, true);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
    else watch();
  }).then(function () { gate.covers = performance.now(); });
  // THE FIT: the page laid out whole before it is shown. This used to
  // be free — the fitters' first pass ran synchronously during parse,
  // so the parser could not reach the end of the body (and neither
  // promise above could settle) until the page was fitted. That pass
  // is struck (src/duo-panel-fit.js: it measured fallback metrics and
  // was thrown away entire by the pass that followed the fonts), and
  // the guarantee is held here instead: the fitter announces its first
  // completed pass and the gate waits for it. The flag is checked
  // before the listener because this runs in the HEAD, long before the
  // fitter has parsed — but also long before it could have announced,
  // so the listener is what actually answers on every real load.
  // A page without the fitter has no pass to wait for.
  var fitDone = new Promise(function (resolve) {
    if (${fitted ? 'window.__ncFitSeated' : 'true'}) { resolve(); return; }
    addEventListener('newcritic:fitseated', function () { resolve(); }, { once: true });
  }).then(function () { gate.fitted = performance.now(); });
  Promise.all([fontsDone, coversDone, fitDone]).then(go, go);
  setTimeout(go, 8000);
  // Pulled back by the reader (the back/forward cache restores the
  // page whole, with its class already lifted): nothing to do — but a
  // page restored still held is let go at once.
  addEventListener('pageshow', function (e) { if (e.persisted) { shown = true; reveal(); } });
})();
</script>`);
}

// The held head — the mini-rail and the hero's courier line hold at 48
// on scroll while the hero slides under the divider (src/rail-fix.js).
function renderRailFixScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/rail-fix.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// THE WORDMARK'S MINIATURE IN THE BAND — the date goes as the
// wordmark's ink touches the pinned band's rule, and a miniature of
// the name descends into the band as the ink passes under, settling
// centred when the feet have gone (src/band-mark.js).
function renderBandMarkScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/band-mark.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// THE EDIT MODE (?edit): drag a picture's corner to size it, and save
// the sizes into layout-overrides.json through the dev server
// (src/edit-mode.js; inert without ?edit).
function renderEditModeScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/edit-mode.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// READ NOW RIDES WITH THE POINTER over a cover, inside the picture's
// own outline, tucking under the hand where the frame's edge is close
// (src/cover-cue.js). The grey the cover takes under the hand is the
// stylesheet's; this is the errand said out loud beside it.
function renderCoverCueScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/cover-cue.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// EACH CARD ARRIVES WHOLE: a front-page card fades in as one — picture,
// courier and title — as the reader scrolls it into the window, its
// picture fetched and decoded before it is shown (src/card-reveal.js;
// style.css, EACH CARD ARRIVES WHOLE).
// THE LATEST'S RAIL RIDES UP WITH THE ROWS (src/latest-rail.js)
function renderLatestRailScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/latest-rail.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

function renderCardRevealScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/card-reveal.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// A post card opens on its COVER and closes only when the pointer leaves
// the card entirely (src/card-open.js) — a state :has() cannot express,
// having no memory of how it began.
function renderCardOpenScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/card-open.js'), 'utf8'))
    + '\n' + slimJs(fs.readFileSync(path.join(__dirname, 'src/essay-acts.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// THE OPENING: every chrome block stands a viewport tall when the site
// opens and folds to its settled height on the first scroll, one-way
// (src/chrome-open.js).
function renderChromeOpenScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/chrome-open.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// The duo/trio/quad row panels live on the homepage and the essays/
// postscript/contra pages (see renderListPage's extraScripts) — the other
// shell pages (about, give, archive) have none, so this stays out of
// renderPageShell's fixed script set.
function renderDuoPanelFitScript() {
  // (the :has() answers ride ahead of the fitter: src/structure-classes.js)
  const structure = slimJs(fs.readFileSync(path.join(__dirname, 'src/structure-classes.js'), 'utf8'));
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/duo-panel-fit.js'), 'utf8'));
  return `<script>
${structure}
${js}
</script>`;
}

// Paints each open hover card with its cover's primary colour (src/
// cover-color.js). Ships wherever the duo panels do.
function renderCoverColorScript() {
  // RETIRED with the coloured grounds — the panels sit on the page's
  // dark paper now; src/cover-color.js stays for a revival.
  return '';

  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/cover-color.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// The page-ruling line draw — the ledger effect on the page's gray
// dividers — ships with the homepage, the essays/postscript/contra pages
// (renderListPage), and the give/about column pages (their flanking
// rules and section rules join it); archive has the ledger itself. See
// src/line-draw.js.
// Ships wherever the hover-panel cells do (homepage + the essays/
// postscript/contra list pages) — it serves their corner copy-link
// buttons, so it rides alongside renderDuoPanelFitScript.
function renderCopyLinkScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/copy-link.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

function renderLineDrawScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/line-draw.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// The about page's section toggle — see renderAboutPage / src/about-panel.js.
function renderAboutPanelScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/about-panel.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

function renderCaterpillarScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/caterpillar.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// THE POUR: reseeds the masthead's foil plate per visit (src/
// foil-pour.js sets --foil-uri; the stylesheet's baked crumple is the
// no-JS fallback). Ships with every page that carries the masthead —
// all of them.
function renderFoilPourScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/foil-pour.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// THE SUBSCRIBE BOX (2026-09-19): the yellow panel in the bottom right
// corner of every page — the About page's own pitch, SUBSCRIBE in the
// title face's capitals over it, and the archive ledger's X (the same
// 20 viewBox and the same two strokes at 1.6 as .arch-clear-x) in the
// corner opposite. Ships HIDDEN and is dealt by src/subscribe-box.js,
// which also decides what shuts it: a reader with no JavaScript is
// never handed a panel they could not shut.
// (STRUCK FROM THE PAGES, 2026-09-23: the subscribe ticker under the
// head band asks instead — subTicker. Kept for its markup and script.)
function renderSubscribeBox() {
  return `
<aside class="sub-box" aria-label="Subscribe to The New Critic" hidden>
  <p class="sub-box-head">
    <a class="sub-box-word" href="${SITE_URL}/subscribe" rel="noopener">Subscribe</a>
    <button class="sub-box-x" type="button" aria-label="Dismiss">
      <svg viewBox="0 0 20 20" width="12" height="12" aria-hidden="true" focusable="false"><path d="M4 4l12 12M16 4L4 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </p>
  <div class="sub-box-body">
    <p>${SUBSCRIBE_PITCH_HTML}</p>
    <ol class="sub-box-list">
${SUBSCRIBE_GETS.map((g) => `      <li>${g}</li>`).join('\n')}
    </ol>
  </div>
</aside>`;
}

function renderSubscribeBoxScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/subscribe-box.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// THE WHOLE TITLE-AND-DEK RECTANGLE OPENS THE POST (src/rect-click.js).
// It reads the union the fitter writes (--tx-* on the title) and tests
// a click against it, so the half of the mark that is the dek is a way
// in like the half that is the title. Ships after the fitter, which is
// what writes the offsets it reads.
function renderRectClickScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/rect-click.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// Head-inlined, unlike the body scripts above: it must arm the .imgfade
// gate and its capture-phase load listener before the first <img> is
// parsed, or early covers could paint-then-hide (a flash) or load before
// anyone's listening (stuck invisible). See src/img-fade.js.
function renderImgFadeScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/img-fade.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}
// The social-card block every page head carries — og:* plus the Twitter
// card flavor. Without these a shared link renders as a bare URL in
// iMessage/Slack/X. Cover art (Substack's CDN URLs are already absolute)
// gets the large-image card; pages with none (about, archive) fall back
// to a plain summary card, which renders fine without an image.
function ogTags({ title, description, pagePath, image }) {
  return [
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    description ? `<meta property="og:description" content="${escapeHtml(description)}">` : '',
    `<meta property="og:url" content="${CANONICAL_ORIGIN}${pagePath}">`,
    // The address search engines should list for this page (cleanPageLinks
    // turns /about.html into /about). Substack's own www homepage, About and
    // Archive 301 here (cloudflare/worker.js), so these are the only copies.
    `<link rel="canonical" href="${CANONICAL_ORIGIN}${pagePath}">`,
    image ? `<meta property="og:image" content="${escapeHtml(image)}">` : '',
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
  ].filter(Boolean).join('\n');
}

// ---------- WHAT THE PAGE SHIPS IS SLIMMER THAN WHAT IS WRITTEN ----------
// The stylesheet is two-thirds commentary by weight and the fitter is
// nearly half; the reader downloads none of it. Comments come out at
// build time — /* */ blocks from the CSS (it has no other kind, and no
// string on it holds one), and whole-line // comments from the scripts
// (none of them carries a template literal, so no line inside a string
// can begin that way) — and the blank lines they leave go with them.
// The sources stay as they are.
function slimCss(css) {
  return fastCss(css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*\n+/g, '\n'));
}
// THE WINDOW DRAGGED IN ONE MOVE (src/resize-hush.js): first in <head>, so it
// stands ahead of every resize listener and ResizeObserver on the page.
function resizeHushScript() {
  return `<script>${slimJs(fs.readFileSync(path.join(__dirname, 'src/resize-hush.js'), 'utf8'))}</script>`;
}
function slimJs(js) {
  return js.replace(/^[ \t]*\/\/[^\n]*\n/gm, '').replace(/\n\s*\n+/g, '\n');
}
// THE PAGE KNOWS WHETHER IT HAS HERO CARDS. body:has(.card--mega) and
// main:has(.card--mega) were static questions asked of a live selector —
// and a :has() on the whole page is re-checked on every mutation under
// it, which the fitter makes by the hundred. The answer is printed as a
// class on both (style.css reads body.has-mega / main.has-mega, at the
// same weight). The test is a class TOKEN in a class attribute, not the
// bare word: the inlined fitter names .card--mega in its own text on
// every page, and card--mega-rev is not card--mega.
function markMega(html) {
  // A page carrying the front page's cards in a feature block (the
  // archive's, About's) takes the marks too, hero or no hero: the
  // cards' rules and the fitter read them.
  if (!/class="(?:[^"]*\s)?(?:card--mega|ledger-feature|word-page|archive-page|about-page)(?:\s[^"]*)?"/.test(html)) return html;
  // The ROOT carries the mark too: the canvas behind the page — what
  // shows when the reader pulls past the foot — is painted from the
  // root's own background (style.css, html.has-mega).
  return html
    .replace(/<html(\s[^>]*)?>/, (m, attrs) => /class="/.test(attrs || '')
      ? m.replace('class="', `class="has-mega rail-side-${RAIL_SIDE} rail-col-${COLUMN_AT} `)
      : `<html${attrs || ''} class="has-mega rail-side-${RAIL_SIDE} rail-col-${COLUMN_AT}">`)
    .replace(/<body(\s[^>]*)?>/, (m, attrs) => /class="/.test(attrs || '')
      ? m.replace('class="', 'class="has-mega ')
      : `<body${attrs || ''} class="has-mega">`)
    .replace('<main id="main">', '<main id="main" class="has-mega wm-opening wm-banded">');
}

// ---------- THREE COVERS HOLD THE PAGE, NOT TWENTY-THREE (2026-09-21) ----
// Every cover was `loading="eager"` and the gate in the head held the
// page at opacity 0 until ALL of them had loaded and decoded — the six
// reviews five screens down included. Measured on a retina laptop that
// is eight to twelve megabytes standing between the reader and the
// masthead: invisible on a fast line, where the covers beat the fitter
// home, and the whole of the wait on an ordinary one, up to the gate's
// eight-second cap.
//   The front page now holds for its FIRST THREE covers — the hero and
// the pair under it, which is what a reader opens on — and marks them
// (data-hold) for the gate to find; those three are asked for first
// (fetchpriority high). Every other cover is `loading="lazy"`: the
// browser fetches it as the reader comes near, and src/img-fade.js
// already fades a late cover up on arrival, so it lands the way a cover
// always has. It is safe for the fitter, which was the worry: the
// covers' boxes are CSS-sized (not one <img> carries a width or height),
// and the page was measured with every cover BLOCKED against the page
// with them all loaded — seventeen values apart, inside the seventy-
// three that two identical loads differed by. A cover arriving moves
// nothing the fitter reads.
//   Decided here, on the assembled page, because "the first three" is a
// fact about document order and no card renderer knows where it stands.
// The word pages hold for no cover at all: theirs sit below the ledger
// and the mosaic, and holding the page for those was never the intent.
// The ticker's covers are left as they are (see the note at the strip:
// lazy cannot work inside one clipped 26,500px box).
function holdFirstCovers(html, filename) {
  let held = 0;
  const hold = filename === 'index.html' ? 3 : 0;
  return html.replace(/<img class="card-image"([^>]*)>/g, (tag, rest) => {
    if (!/\sloading="eager" fetchpriority="(?:low|high)"/.test(rest)) return tag;
    if (held < hold) {
      held++;
      // (lazy in the markup since 2026-09-24, so the browser's look-
      // ahead leaves them for the gate to ask for once the faces are in:
      // renderFontGateScript, THE FIRST COVERS WAIT FOR THE FACES)
      return `<img class="card-image" data-hold${rest.replace(/\sloading="eager" fetchpriority="(?:low|high)"/, ' loading="lazy" fetchpriority="high"')}>`;
    }
    return `<img class="card-image"${rest.replace(/\sloading="eager" fetchpriority="(?:low|high)"/, ' loading="lazy"')}>`;
  });
}

// THE PARTY BANNER AND ITS FLYER, on the front page and, since 2026-12-14, the Archive and About too ("update archive and
// about to match new homepage styles", "specifically top and bottom bands colophon etc"): the banner pinned to the window's
// foot, and the flyer its Register line peeks; the flyer opens by itself on the front page only (open)
function partyBannerHtml() {
  return `<p class="party-banner"><a class="party-banner__a party-banner__a--free" href="https://www.thenewcritic.com/subscribe"><span class="pb-hi">Sign up</span> for The New Critic <span class="pb-hi">newsletter</span></a><a class="party-banner__a party-banner__a--party" href="${PARTY_URL}" target="_blank" rel="noopener">Register for our <span class="pb-hi">party</span> in <span class="pb-hi">New York</span> on <span class="pb-hi">January 9</span>!</a><a class="party-banner__a party-banner__a--paid" href="https://www.thenewcritic.com/subscribe"><span class="pb-hi pb-hi--sub">Subscribe</span> for $30 / year — <span class="pb-hi">40% off</span> until January 9</a></p>`;
}
function partyFlyerHtml(open = false) {
  return `<svg class="nc-flyer__defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><filter id="nc-flyer-duo" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.1334 0.4488 0.0453 0 0.3725 0.0809 0.2721 0.0275 0 0.6196 0.0792 0.2664 0.0269 0 0.6275 0 0 0 1 0"/></filter></svg>
<div class="nc-flyer" id="nc-flyer" role="dialog" aria-modal="true" aria-label="The New Critic party — January 9, Chinatown, New York" hidden>
<div class="nc-flyer__box"><a class="nc-flyer__a" href="${PARTY_URL}" target="_blank" rel="noopener"><img class="nc-flyer__img" src="party-flyer.jpg" width="1080" height="1627" alt="The New Critic — January 9, Chinatown, NY, 8pm to midnight, featuring Sasha Crush, dancing and an open bar, free for paid subscribers. Register for the party." decoding="async"><img class="nc-flyer__duo" src="party-flyer.jpg" width="1080" height="1627" alt="" aria-hidden="true" decoding="async"><span class="nc-flyer__cta" aria-hidden="true">Register now!</span></a></div>
</div>
<script>
(function () {
  var f = document.getElementById('nc-flyer'); if (!f) return;
  var K = 'nc-flyer-shut';
  var key = function (e) { if (e.key === 'Escape') shut(); };
  // (on open the flyer stays till shut, Escape or a click beside it; from the banner's Register line it only shows while
  // the hand is on the line, a see-through peek the line keeps its own hover under — "Register should hover normally and
  // flyer should show only while register is hovered", "Except on open", 2026-12-14)
  var open = function () {
    f.classList.remove('is-peek'); f.hidden = false;
    document.addEventListener('keydown', key);
  };
  var shut = function () {
    if (f.hidden || f.classList.contains('is-peek')) return;
    f.hidden = true;
    try { sessionStorage.setItem(K, '1'); } catch (e) {}
    document.removeEventListener('keydown', key);
  };
  // (the hand may go from the line to the flyer and light it, the flyer itself taking the pointer in a peek: leaving either
  // gives it 0.4s to reach the other before the flyer goes — "Except on hover, mouse should be able to travel between
  // register and flyer to illuminate it", 2026-12-14)
  var t = 0;
  var hold = function () { clearTimeout(t); };
  var peekKey = function (e) { if (e.key === 'Escape') unpeek(); };
  // (the peek seated over the Register line, centred on it and 27px above the band, kept 27px inside the window's sides —
  // "On register hover in bottom band have the flyer appear center over Register, set 27px above the band", 2026-12-14)
  var seat = function (a) {
    var band = a.closest('.party-banner') || a, br = band.getBoundingClientRect(), ar = a.getBoundingClientRect();
    f.style.setProperty('--nc-peek-b', (window.innerHeight - br.top + 27) + 'px');
    var w = box.getBoundingClientRect().width, vw = document.documentElement.clientWidth;
    var cx = Math.max(27 + w / 2, Math.min(vw - 27 - w / 2, (ar.left + ar.right) / 2));
    f.style.setProperty('--nc-peek-x', cx + 'px');
  };
  var peek = function () { hold(); if (!f.hidden) return; f.classList.add('is-peek'); f.hidden = false; seat(this); document.addEventListener('keydown', peekKey); };
  var unpeek = function () { if (!f.classList.contains('is-peek')) return; f.hidden = true; f.classList.remove('is-peek'); document.removeEventListener('keydown', peekKey); };
  // (from the line the flyer stays up till the hand leaves the flyer itself; a hand that never gets to it lets it go after
  // 1.5s — "when register in the bottom band is hovered and flyer appears, keep the flyer up until mouse leaves flyer",
  // 2026-12-14; the opening flyer as it was, shut only by Escape or a click beside it — "keep flyer as it is on initial open")
  var later = function () { hold(); t = setTimeout(unpeek, 1500); };
  f.addEventListener('click', function (e) { if (e.target === f) shut(); });
  var box = f.querySelector('.nc-flyer__box');
  // (the hand off the flyer, once it has been on it, takes it away: a peek at once, the opening flyer shut as by Escape —
  // "Have flyer disappear after hover when mouse leaves the flyer", 2026-12-14; the 0.4s left only for the way up from the line)
  box.addEventListener('mouseenter', hold);
  box.addEventListener('mouseleave', function () { if (f.classList.contains('is-peek')) { hold(); unpeek(); } });
  [].forEach.call(document.querySelectorAll('.party-banner__a--party'), function (a) {
    a.addEventListener('mouseenter', peek);
    a.addEventListener('mouseleave', later);
  });
  // (a refresh brings it back too, shut or not — "Flyer should reapper on hard refresh", 2026-12-14: a page can't tell a
  // hard refresh from a soft one, so any reload; coming back to the front page from another page in the visit keeps it shut)
  var reload = false;
  try { var nav = performance.getEntriesByType('navigation')[0]; reload = !!nav && nav.type === 'reload'; } catch (e) {}
  if (reload) { try { sessionStorage.removeItem(K); } catch (e) {} }
  var was = false; try { was = !!sessionStorage.getItem(K); } catch (e) {}
  if (!was && ${open ? 'true' : 'false'}) open();
})();
</script>`;
}

// Every page's link-preview description is the tagline alone ("Want all links shared to say only The Young American Magazine in the description", 2026-12-20).
function renderPageShell({ currentKey, title, bodyHtml, extraScripts = '', bodyClass = '', ogImage, bare = false, preMain = '', party = false }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${resizeHushScript()}
<meta name="theme-color" content="#FDFDFB">
<title>${escapeHtml(title)} — ${escapeHtml(SITE_NAME)}</title>
<meta name="description" content="${escapeHtml(SITE_TAGLINE)}">
${ogTags({ title: `${title} — ${SITE_NAME}`, description: SITE_TAGLINE, pagePath: `/${currentKey}.html`, image: ogImage })}
<link rel="icon" href="favicon.svg?v=3" type="image/svg+xml">
<link rel="icon" href="favicon.png?v=3" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="favicon.png?v=3">
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://substackcdn.com">
<link rel="stylesheet" href="https://use.typekit.net/fnn8swo.css">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="style.css?v=${BUILD_STAMP}">
<style>:root{${WM_ROOT_VARS}}</style>
${renderFontGateScript({ fitted: extraScripts.includes("dispatchEvent(new Event('newcritic:fitdone'))") })}
${renderImgFadeScript()}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${renderStampDefs()}
<a class="skip-link" href="#main">Skip to content</a>

${bare ? '' : renderHeader(currentKey)}
${preMain}
<main id="main">
${bodyHtml}
</main>
${renderLocalDatesScript()}
${siteFooter()}
${party ? `${partyBannerHtml()}\n${partyFlyerHtml(false)}` : ''}

${bare ? '' : renderFooter()}

${renderCaterpillarScript()}
${renderFoilPourScript()}
${renderRectClickScript()}${extraScripts ? `\n${extraScripts}` : ''}
</body>
</html>`;
}

// Each section page renders every one of its posts with the same
// hover-panel cells as its homepage row (see renderDuoCard/renderDuoHalf):
// essays as two-across squares, postscript as three-across 1:2 portraits
// (card--trio), contra as three-across small squares (card--quad styling —
// same look as the homepage's quad row, one cell fewer per row).
const LIST_ROWS = {
  essays: { perRow: 2, extraClass: '', tag: 'From the Essay', btnLabel: 'Essays', btnHref: 'archive.html#section=essays' },
  postscript: { perRow: 3, extraClass: 'card--trio', tag: 'From the Interview', btnLabel: 'Postscript', btnHref: 'archive.html#section=postscript' },
  // card--quad-open lifts the homepage quad's hide-the-excerpt rules —
  // these cells are a third wider than the homepage's four-across squares,
  // wide enough to open on the review's first paragraph (see style.css).
  contra: { perRow: 3, extraClass: 'card--quad card--quad-open', tag: 'From the Review', btnLabel: 'Contra', btnHref: 'archive.html#section=contra' },
};

// The Contra! manifesto AS EDITED for the page (hand-tuned copy handed
// over 2026-07 — tenses tightened, one paragraph dropped), not the live
// post at /p/contra, which is why it is baked here rather than fetched.
// Only the opening line prints now — the head's excerpt (see
// renderListPage) — but the whole text stays: it's the canonical page
// copy, and the head may want more of it back.
const CONTRA_LEAD_PARAS = [
  'The critic has two roles: to worship excellence and to wage war on its behalf.',
  'Critics are the torchbearers of taste. For every generation of renegades and dilettantes, a new class of sentries must rise up to defend the gates of excellence.',
  'Now a young fleet of artists takes to the fore. They are our comrades and rivals, our ex-lovers and sworn enemies. Who will challenge them? Who will reward their victories and punish their crimes?',
  'The duty falls on us, the New Critics, to wield the sword of Sontag and Trilling, of Mencken and Kael.',
  'In Contra, our critics impress the nutrients of a healthy culture — the requisite cruelty, suspicion, spite, and congratulation — upon the significant works of generation z.',
  'We, the editors, match our critics and subjects like psychic partners: in exposing something about the other, they reveal something, too, about themselves. The two meet in the arena of our reviews like sumo wrestlers, thwacking their bellyrolls together in eternal, aesthetic combat.',
  'New Critics, excess eats the page away; dispassion begets the languor of indifference. Do not interpret, nor reference, the work to death. Do not fear the almighty I — its lifeforce is the soul of everything. Do not cower below the blanket of your reputation.',
  'At last, rush to the theater! It will not write about itself.',
];

// The essays page's masthead: a ticker tape of the section's essays,
// crawling on its own at a slow constant pace (src/essay-ticker.js deals
// the berths into a random order each visit, clones the strip for a
// seamless wrap, and sets the pace; CSS drives the motion). Each berth
// carries the topic over a 10:8 cover as the cards' resting corner chip,
// with full-height vertical rules between berths and the whole tape
// running edge to edge at ~a third of the viewport. Hovering a cover
// opens a hover card over it — the same .duo-panel the row cells use, so
// it inherits their header strip, footer band, rules and padding
// wholesale (see .essay-ticker / .ticker-item .duo-panel in style.css).
// The berth's panel holds nothing but the title, which duo-panel-fit.js
// fills to the box on one or two lines exactly as it does the cards'.
function renderEssayTicker(posts, { lanes = 2 } = {}) {
  const items = posts.filter((p) => p.image);
  if (!items.length) return '';
  // loading:eager, not lazy. The strip is one 26,500px-wide clipped box,
  // so every berth past the first screen sits outside the viewport and a
  // lazy cover only STARTS loading as the crawl carries it in — each
  // berth then entered dark and resolved through .card-image's 0.45s
  // fade in full view. Eager at low fetchpriority loads them all up
  // front (the 480w variant at a 200px slot, ~25KB each) without
  // competing with the page's own critical images.
  //
  // The berth is a DIV, not the anchor it used to be: the panel carries
  // its own links (title, topic, likes) and an anchor can't nest.
  const itemHtml = (p) => {
    const kicker = p.kicker || 'Essay';
    const bandKicker = `<a class="hero-kicker pc pc-left" href="${escapeHtml(archiveHref(p, 'kicker'))}">${escapeHtml(kicker)}</a>`;
    const likesLine = metaLine(p, { include: ['likes'] });
    const likesBox = likesLine
      ? `<p class="card-meta card-meta--stats pc pc-right">${likesLine}</p>`
      : '';
    return `<div class="ticker-item">
          <span class="ticker-cover-frame">
            <a class="ticker-cover-link" href="${escapeHtml(p.link)}" rel="noopener" aria-label="${escapeHtml(bylineName(p) ? `${p.title} by ${bylineName(p)}` : p.title)}"><img class="card-image ticker-cover" ${coverSrcAttrs(p.image, '200px')} alt=""${focalStyle(p)} loading="eager" fetchpriority="low" decoding="async"></a>
            <span class="ticker-kicker" aria-hidden="true">${escapeHtml(kicker)}</span>
            <div class="duo-panel">
              <p class="card-meta card-meta--line">${metaLine(p, { include: ['author'], caps: false, archiveLinks: true })}${metaLine(p, { include: ['date'], caps: false, archiveLinks: true })}</p>
              <div class="card-byline-divider"></div>
              <div class="duo-panel-top">
                <h3 class="card-title"><a href="${escapeHtml(p.link)}" rel="noopener">${escapeHtml(p.title)}</a></h3>
              </div>
              <div class="panel-band panel-band--bottom">
                ${bandKicker}
                ${likesBox}
              </div>
            </div>
          </span>
        </div><div class="ticker-divider" role="separator"></div>`;
  };
  // The pool dealt into `lanes` contiguous runs, as evenly as they
  // divide. This split is only what ships in the HTML: essay-ticker.js
  // repartitions a freshly shuffled pool across the tapes on every load.
  // It still has to be repeat-free on its own, because without JS this
  // static deal IS the page — and a post on two tapes at once would be
  // the one thing the stacked-tape reading is meant to avoid.
  const per = Math.ceil(items.length / lanes);
  const runs = [];
  for (let i = 0; i < items.length; i += per) runs.push(items.slice(i, i + per));
  return runs
    .map(
      (run, i) => `  <section class="essay-ticker" aria-label="Essays, shuffled — tape ${i + 1} of ${runs.length}">
    <div class="ticker-track">
      <div class="ticker-group">
        ${run.map(itemHtml).join('\n        ')}
      </div>
    </div>
  </section>`
    )
    .join('\n  <div class="row-divider"></div>\n') + '\n';
}

// The essays page IS the tape now — TWO of them stacked, sized so the
// pair fills the viewport exactly (see --tape-h in style.css), each
// scrolled by the reader in either direction, together carrying every
// essay exactly once (no card rows below: each berth's hover card
// already prints the title, byline, date, topic and likes the rows used
// to). Three tapes at a third of the screen each was the earlier cut;
// two at half give the berths — and their covers — half again the size.
// src/essay-ticker.js reshuffles the whole pool across the tapes on every
// load and staggers where each one rests.
// The essays page: the postscript page's reading room. Same row of two
// in the same order — the cover leading at the left, the index beside
// it — same classes, same index script. The cover fills the screen and
// sticks while the list runs past; only its WIDTH differs, taking the
// homepage extra-wide cell's two-thirds and leaving the list the narrow
// third (the row wears .card--split for it; see .essay-hero in
// style.css). An entry reads date / topic / writer, where a
// postscript's reads number / name / topic — an essay is known by its
// subject, a postscript by whose interview it is.
// (This page was three scrolling tapes of covers — renderEssayTicker,
// still here and now unused by any page.)
function renderEssaysPage({ currentKey, label, posts }) {
  const chrono = posts.slice();
  const newestIdx = 0;
  // No masthead over this column — no name, no gloss. The rail already
  // says which section you're in (Essays holds the Klein there), the
  // list under it is unmistakably a list of essays, and the column
  // opens straight onto the newest one. (Postscript keeps its name and
  // gloss: see renderPostscriptPage.)
  // restChipArt, as on the postscript page and for the same reason: the
  // list beside the cover already prints the topic, the writer and the
  // date, so the billing chip would only repeat it — the cover credit
  // is the one thing the column doesn't say.
  // duo-half--wide: the cell is the homepage's extra-wide essay, panel
  // and all — title alone in the left column, centred in its height,
  // with the dek opening the right column over the excerpt. It already
  // has that cell's exact dimensions (see .essay-hero in style.css);
  // this gives it the arrangement that goes with them.
  // sectionBtn TRUE is the same "homepage cell" signal renderListPage
  // passes for the contra squares (renderDuoHalf reads it as
  // `homepage`), and it settles the strip and the band the same way:
  // author and date alone in the byline, topic bottom-left, share and
  // likes bottom-right. False gave this page its own cut — the topic
  // repeated as a chip in the byline, the share up beside it, and the
  // cover credit closing the band.
  const cellHtml = (p, i) => `<div class="ps-hero-cell" data-idx="${i}"${i === newestIdx ? '' : ' hidden'}>${renderDuoHalf(p, { tag: 'From the Essay', btnLabel: label, btnHref: 'archive.html#section=essays', sectionBtn: true, restChipArt: true }, 'duo-half--wide')}</div>`;
  // Date, then topic, then writer. Each span keeps the class that names
  // what it holds — -name is the person, -dek the date — so only the
  // order moves here; which line is italic and which takes the Klein is
  // set in style.css (.ps-index--essays).
  const entryHtml = (p, i) => `<button type="button" class="ps-index-link${i === newestIdx ? ' is-active' : ''}" data-idx="${i}">`
    + `${metaDateText(p) ? `<span class="ps-index-dek">${escapeHtml(metaDateText(p))}</span>` : ''}`
    + `${p.kicker ? `<span class="ps-index-no">${escapeHtml(p.kicker)}</span>` : ''}`
    + `<span class="ps-index-name">${escapeHtml(bylineName(p))}</span>`
    + `</button>`;
  const bodyHtml = `
  <div class="page-rows">
  <div class="wrap">
    <article class="card card--duo card--split ps-hero essay-hero">
      <div class="ps-hero-card">
        ${chrono.map(cellHtml).join('\n        ')}
      </div>
      ${DUO_DIVIDER}
      <div class="ps-hero-names">
        <nav class="ps-index ps-index--essays" aria-label="Every ${escapeHtml(label.toLowerCase())} entry, newest first">
          ${chrono.map(entryHtml).join('\n          ')}
        </nav>
      </div>
    </article>
  </div>
  </div>`;
  return renderPageShell({
    currentKey,
    title: label,
    bodyHtml,
    ogImage: posts.find((p) => p.image)?.image,
    extraScripts: renderDuoPanelFitScript() + renderCoverColorScript() + renderCopyLinkScript() + renderLineDrawScript() + renderCoverCueScript()
      + renderPostscriptIndexScript(),
  });
}

function renderListPage({ currentKey, label, posts, leadParas }) {
  const cfg = LIST_ROWS[currentKey];
  const rows = [];
  for (let i = 0; i < posts.length; i += cfg.perRow) {
    // sectionBtn TRUE: the flag is really the "homepage cell" signal
    // (renderDuoHalf reads it as `homepage`), and the contra page's
    // squares are the homepage's squares exactly — author and date in
    // the byline strip and nothing else, topic bottom-left, share and
    // likes bottom-right. False gave this page its own cut: the topic
    // repeated as a chip in the byline, the share moved up beside it,
    // and the cover credit closed the band.
    rows.push(renderDuoCard(posts.slice(i, i + cfg.perRow), { ...cfg, padTo: cfg.perRow, sectionBtn: true }));
  }
  // The contra page's head (was a lead card over a sticky filter bar):
  // ONE header section cut like the postscript page's name column — all
  // typewriter, all centred, everything reading down a middle axis.
  // The section speaks first, in a block centred over the shelf: the
  // manifesto's opening line as an epigraph over the section's name and
  // its gloss — and the name itself is the way back, clearing whatever
  // filter is on. (The gloss sheds the hard break SITE_LINKS writes
  // into it: that break is cut for the sidebar's measure, and in a
  // column this narrow it only wastes a line.) Under it, the shelf: the
  // five categories in fixed order — Art holds its place before it has
  // any entries — each heading a filter button with its reviews listed
  // under it as the WORKS alone, italic (see contraWorkTitle): under
  // "Books", a list of books. (They carried the covers' full chip
  // billing, "<Reviewer> / contra <Work>", which repeated the
  // reviewer's name down every column and said "contra" five times a
  // shelf.) data-idx ties an entry to its cell in the grid below (cells
  // sit in posts order), and src/contra-filter.js deals the grid to
  // whichever heading or entry is pressed.
  const KICKER_ORDER = CONTRA_CATEGORIES;
  const colHtml = (k) => {
    const entries = posts
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => (p.kicker || '').toLowerCase() === k.toLowerCase());
    const listHtml = entries.length
      ? `\n        <nav class="contra-head-list" aria-label="${escapeHtml(k)} reviews">
          ${entries.map(({ p, i }) => `<button type="button" class="contra-entry-link" data-idx="${i}" aria-pressed="false"><span class="contra-entry-work"><em>${escapeHtml(contraWorkTitle(p))}</em></span></button>`).join('\n          ')}
        </nav>`
      : '';
    return `<div class="contra-head-col">
        <button type="button" class="contra-filter-link" data-kicker="${escapeHtml(k.toLowerCase())}" aria-pressed="false">${escapeHtml(k)}</button>${listHtml}
      </div>`;
  };
  // The manifesto's opening line, in quotes and set as ONE line — it
  // stands above the section's name now, an epigraph the page opens on
  // rather than a paragraph hanging off the gloss, and an epigraph
  // wants to be read in a single breath. (It was broken by hand after
  // the colon and again after "excellence", back when it sat under the
  // gloss and ran three lines deep.) The block is cut wide enough to
  // hold it unbroken — see .contra-head-col--lead in style.css.
  const manifestoQuote = emHtml((leadParas && leadParas[0]) || '');
  // The quote IS the link to the manifesto — not out to Substack, but
  // down into the grid, dealing it to the manifesto's own card the way
  // any other entry in the head does. (It sat under a separate "The
  // Contra Manifesto" line pointing off-site; the card it deals to now
  // carries that title as its chip, see composedChipHtml.) The
  // manifesto's kicker isn't one of the five categories, so no shelf
  // column lists it — this is the only way to it.
  const manifestoIdx = posts.findIndex((p) => slugOf(p.link) === 'contra');
  const headHtml = leadParas && leadParas.length
    ? `  <div class="wrap">
    <header class="card contra-head">
      <div class="contra-head-col contra-head-col--lead">
        ${manifestoIdx >= 0
          ? `<button type="button" class="contra-entry-link contra-head-excerpt" data-idx="${manifestoIdx}" aria-pressed="false">“${manifestoQuote}”</button>`
          : `<p class="contra-head-excerpt">“${manifestoQuote}”</p>`}
        <h2 class="card-title"><button type="button" class="contra-clear-link">${escapeHtml(label)}</button></h2>
        <p class="card-dek">${dekHtml((SITE_LINKS.find((l) => l.key === currentKey) || { dek: '' }).dek || '')}</p>
      </div>
      <div class="contra-head-shelf">
        ${KICKER_ORDER.map(colHtml).join('\n        ')}
      </div>
    </header>
  </div>
  <div class="row-divider"></div>
`
    : '';
  // Same structure as the homepage blocks: one .wrap per row with a
  // full-bleed .row-divider between rows, so every line between cover
  // images runs edge to edge. .page-rows is now the outer sleeve carrying
  // the page's top/bottom insets.
  const bodyHtml = `
  <div class="page-rows">
${headHtml}${rows
    .map(
      (row, i) => `  <div class="wrap">
    ${row}
  </div>${i < rows.length - 1 ? '\n  <div class="row-divider"></div>' : ''}`
    )
    .join('\n')}
  </div>`;
  return renderPageShell({
    currentKey,
    title: label,
    bodyHtml,
    // The section's newest cover becomes its share card.
    ogImage: posts.find((p) => p.image)?.image,
    extraScripts: renderDuoPanelFitScript() + renderCoverColorScript() + renderCopyLinkScript() + renderLineDrawScript() + renderCoverCueScript()
      + (headHtml ? renderContraFilterScript() : ''),
  });
}

function renderContraFilterScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/contra-filter.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

function renderEssayTickerScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/essay-ticker.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

function renderPostscriptIndexScript() {
  const js = slimJs(fs.readFileSync(path.join(__dirname, 'src/postscript-index.js'), 'utf8'));
  return `<script>
${js}
</script>`;
}

// The postscript page: not a grid but a reading room — one row of two.
// Right, a column built like the nav rail: the section's name centred in
// the rail's own typewriter face at the deks' size, its gloss under it,
// then every interviewee's name in reverse-chronological order (today at
// the top, reading back), centred and set on the rail's 1.5 leading.
// Each entry runs three lines: its number, the name, then the piece's
// topic as an all-caps dek. The numbers count UP from the first
// postscript ever published — the list prints newest first, so they run
// backwards down the page and the highest is at the top. They're issue
// numbers, not positions in the scroll: an interview keeps the number it
// was given as later ones publish above it.
// src/postscript-index.js drives the selection.
// The cover LEADS, at the left: the selected postscript as an ordinary
// hover cell — cover standing, card opening over it on hover — and it
// sticks to the top of the screen while the names run past it. (It was
// two columns on the right — a cover beside a card pinned permanently
// open — which printed the same picture's frame twice and left the card
// no rest state at all.)
// Every cell is prerendered and hidden; selection is a display toggle
// plus a refit, no fetches.
function renderPostscriptPage({ currentKey, label, posts }) {
  const chrono = posts.slice();
  const newestIdx = 0;
  const dek = (SITE_LINKS.find((l) => l.key === currentKey) || { dek: '' }).dek || '';
  const nameOf = (p) => p.psName || p.title;
  // ONE cell now, not a cover column beside a standing-open card: the
  // duo half already carries its own cover, and letting it behave like
  // every other duo half — panel shut, opening on hover — merges the two
  // columns into the thing they were always two halves of. The credit
  // goes back to the band with it (showArtInBand defaults true), where
  // every other section page bills it; the cover chip it used to ride
  // went with the column.
  const cellHtml = (p, i) => `<div class="ps-hero-cell" data-idx="${i}"${i === newestIdx ? '' : ' hidden'}>${renderDuoHalf(p, { tag: 'From the Interview', btnLabel: label, btnHref: 'archive.html#section=postscript', sectionBtn: false, restChipArt: true })}</div>`;
  const bodyHtml = `
  <div class="page-rows">
  <div class="wrap">
    <article class="card card--duo ps-hero">
      <div class="ps-hero-card">
        ${chrono.map(cellHtml).join('\n        ')}
      </div>
      ${DUO_DIVIDER}
      <div class="ps-hero-names">
        <h2 class="card-title">${escapeHtml(label)}</h2>
        <p class="card-dek">${dekHtml(dek)}</p>
        <nav class="ps-index" aria-label="Every ${escapeHtml(label)} subject, newest first">
          ${chrono.map((p, i) => `<button type="button" class="ps-index-link${i === newestIdx ? ' is-active' : ''}" data-idx="${i}"><span class="ps-index-no">No. ${chrono.length - i}</span><span class="ps-index-name">${escapeHtml(nameOf(p))}</span>${p.kicker ? `<span class="ps-index-dek">${escapeHtml(p.kicker)}</span>` : ''}</button>`).join('\n          ')}
        </nav>
      </div>
    </article>
  </div>
  </div>`;
  return renderPageShell({
    currentKey,
    title: label,
    bodyHtml,
    ogImage: posts.find((p) => p.image)?.image,
    extraScripts: renderDuoPanelFitScript() + renderCoverColorScript() + renderCopyLinkScript() + renderLineDrawScript() + renderCoverCueScript()
      + renderPostscriptIndexScript(),
  });
}


// The masthead, rendered as medallions on the About page's Masthead card —
// founding editors link out via give.html's signer blocks, the rest via
// ADDITIONAL_PEOPLE_PHOTOS below.
const ABOUT_PEOPLE = [
  { name: 'Tessa Augsberger', role: 'Founding Editor' },
  { name: 'Elan Kluger', role: 'Founding Editor' },
  { name: 'Rufus Knuppel', role: 'Founding Editor' },
  // (the Art Director above the Contributing Editors — "Move art director above contributing editors", 2026-12-17)
  { name: 'Kit Knuppel', role: 'Art Director' },
  // (Contributing Editors, were Assistant Editors, with Overlocked, Julia Byrne and Ben Samuels — "Turn Assistant Editors
  // into Contributing Editors, add Overlocked, Julia Byrne, and Ben Samuels to the list", 2026-12-17; sorted by surname)
  { name: 'Will Diana', role: 'Contributing Editor' },
  { name: 'Theodore Gary', role: 'Contributing Editor' },
  { name: 'Isabel Mehta', role: 'Contributing Editor' },
  { name: 'Owen Yingling', role: 'Contributing Editor' },
  { name: 'Overlocked', role: 'Contributing Editor' },
  { name: 'Julia Byrne', role: 'Contributing Editor' },
  { name: 'Benjamin Samuels', role: 'Contributing Editor' },
  { name: 'Milla Ben-Ezra', role: 'Founder' },
];

// Substack links for the non-founder masthead (the founders' come from
// give.html's signer blocks). The photo paths are kept for reference —
// the ledger-list About page no longer renders headshots.
const ADDITIONAL_PEOPLE_PHOTOS = {
  'Will Diana': {
    src: 'assets/people/will-diana.jpg',
    href: 'https://substack.com/@willdiana',
  },
  'Isabel Mehta': {
    src: 'assets/people/isabel-mehta.jpg',
    href: 'https://substack.com/@isabelmehta',
  },
  'Owen Yingling': {
    src: 'assets/people/owen-yingling.jpeg',
    href: 'https://substack.com/@oyyy',
  },
  'Theodore Gary': {
    src: 'assets/people/theodore-gary.jpg',
    href: 'https://substack.com/@theogary',
  },
  'Milla Ben-Ezra': {
    src: 'assets/people/milla-ben-ezra.jpeg',
    href: 'https://substack.com/@millabenezra',
  },
  'Kit Knuppel': {
    src: 'assets/people/kit-knuppel.jpg',
    href: 'https://substack.com/@kitknuppel1',
  },
  // ("https://substack.com/@julibyrne?utm_source=about-page Here is Julia Byrne", 2026-12-17)
  'Julia Byrne': {
    src: 'assets/people/julia-byrne.jpg',
    href: 'https://substack.com/@julibyrne',
  },
  // ("https://substack.com/@overlocked?utm_source=global-search overlocked", 2026-12-17)
  'Overlocked': {
    src: 'assets/people/overlocked.jpg',
    href: 'https://substack.com/@overlocked',
  },
  // ("https://substack.com/@bensamuels1 Ben Samuels", 2026-12-17)
  'Benjamin Samuels': {
    src: 'assets/people/ben-samuels.jpg',
    href: 'https://substack.com/@bensamuels1',
  },
  // (the founders' Substack photos; their links still come from give.html)
  'Tessa Augsberger': { src: 'assets/people/tessa-augsberger.jpg' },
  'Elan Kluger': { src: 'assets/people/elan-kluger.jpg' },
  'Rufus Knuppel': { src: 'assets/people/rufus-knuppel.jpg' },
};

// The About page: a head cut like the contra page's (same classes, same
// centred typewriter — see .about-head in style.css), the sections
// slotted down ONE centred column — About the Magazine / Subscriptions
// / Give to The New Critic / Masthead / Letter from the Editors /
// Contact — each a button that opens its section's text below the
// head's full-bleed divider, in a centred column one contra card wide
// and tall enough to hold the footer below the fold, all of it in the
// head's own centred sentence-case courier except the letter's serif
// paragraphs (see .about-panel in style.css). One section at a time,
// About open on load (in the markup, so a no-JS reader still gets the
// page's one indispensable paragraph); src/about-panel.js deals the
// rest. (It was a two-column card grid in the hover cards' skin — the
// .mission-* card/band/column rules went with it; the masthead
// medallions and the subscribe list keep their mission-* names.)
// ABOUT ON THE FRONT PAGE'S HEAD (2026-10-22 — "Redesign the about page in the same was as the archive redesign", "have
// white background and keep current features, but update with new homepage"; then "I like the old about style, remove
// the side column. keep line of text but fix breakages"): the front page's name and band over About as it stood — its
// cards down one centred column, a title in the dek's italic over each — the line of its parts kept from the side
// column, pinned under the band, the one being read in red (src/about.js), and the magazine's line over the cards in the
// front page's title Garamond. The masthead one role at a time — the roles in the order written (a masthead ranks), the
// names inside a role by surname, a role held by more than one pluralized — each name its editor's Substack, their face
// beside it under the hand, the sides alternating down the list; the Founder left out, as before. (The Secession that
// closed it is struck — "Remove the manifesto from the About page".) Mended from the old page: no word broken over a
// line, the address kept whole, the centred paragraphs' lines balanced. The founders' faces come from give.html's signer blocks (written out in main), the rest from
// assets/people/ (ADDITIONAL_PEOPLE_PHOTOS).
// THE SUBSCRIBE COLUMN'S MOUNTAINS (2026-12-20 — "Use the what was college for? mountains background for the subscribe
// column"): the cover of the contest's winning address, by its slug, handed to the About page at build time.
const ABOUT_SUBSCRIBE_COVER_SLUGS = ['what-was-college-for-3ce', 'what-was-college-for'];
function renderAboutPage(founders = [], subscribeCover = '') {
  const founderLookup = new Map(founders.map((f) => [f.name, f]));
  const surnameOf = (name) => name.trim().split(/\s+/).pop().toLowerCase();
  const mastheadPeople = ABOUT_PEOPLE
    .filter((p) => p.role !== 'Founder')
    .map((p) => {
      const extra = ADDITIONAL_PEOPLE_PHOTOS[p.name];
      const founder = founderLookup.get(p.name);
      // (Substack profile photos first — "Can you use there substack profile photos?", "Do the same for all the other editor profiles too", 2026-12-17)
      const photo = (extra?.src ? copyPersonPhoto(extra.src) : undefined) || founder?.photo;
      const href = founder?.href || extra?.href;
      return { ...p, photo, href };
    });
  const roleOrder = [];
  const byRole = new Map();
  for (const p of mastheadPeople) {
    if (!byRole.has(p.role)) { byRole.set(p.role, []); roleOrder.push(p.role); }
    byRole.get(p.role).push(p);
  }
  let sideIdx = 0;
  const masthead = roleOrder.map((role) => {
    const people = byRole.get(role).slice().sort((x, y) => surnameOf(x.name).localeCompare(surnameOf(y.name)));
    const names = people.map((p) => {
      const cls = `abo-name abo-name--${sideIdx++ % 2 === 0 ? 'left' : 'right'}`;
      const face = p.photo ? `<img class="abo-face" src="${escapeHtml(p.photo)}" alt="" aria-hidden="true" loading="eager" decoding="async">` : '';
      return p.href
        ? `<a class="${cls}" href="${escapeHtml(p.href)}" rel="noopener" target="_blank">${escapeHtml(p.name)}${face}</a>`
        : `<span class="${cls}">${escapeHtml(p.name)}${face}</span>`;
    }).join('\n          ');
    return `<div class="abo-group">
          <p class="abo-role">${escapeHtml(people.length > 1 ? `${role}s` : role)}</p>
          ${names}
        </div>`;
  }).join('\n        ');

  const card = (key, title, inner) => `<section class="abo-card" id="${key}" aria-labelledby="abo-${key}">
      <h2 class="abo-title" id="abo-${key}">${title}</h2>
      ${inner}
    </section>`;
  // THE ABOUT PAGE'S WORDS (2026-12-20 — "Update about with this text"): what the magazine is after, what it pays its
  // writers, and how to subscribe, in Rufus's words, each a card as the page's others are; a tier, a kind of piece or a
  // list's head a small label (.abo-role, the masthead's), its words under it
  const P = (t) => `<p>${t}</p>`;
  const E = (t) => escapeHtml(t);
  const mail = '<a class="abo-whole" href="mailto:editors@thenewcritic.com">editors@thenewcritic.com</a>';
  const ul = (items) => `<ul class="abo-list abo-list--dots">${items.map((g) => `<li>${E(g)}</li>`).join('')}</ul>`;
  const sub = (label, inner, labelHtml) => `<div class="abo-part"><p class="abo-role">${labelHtml || E(label)}</p>${inner}</div>`;
  const cards = [
    card('mission', 'What is The New Critic?', `<div class="abo-body abo-body--long">
        ${P(E('The New Critic is the young American magazine. We believe that ideas have real power in shaping the nature of the future, the world we will inherit, and the reality that surrounds us. We seek to impress upon these ideas as best we know how, by publishing a magazine of long-form reporting, interviews with our most provocative and beguiling peers, and unsparing criticism of our generation’s cultural output. We aim to do so with care and without ideology; we only require that our pieces exhibit style, struggle, and transformation. We challenge our writers to work themselves out of cynicism and security and into the unknown through conversation, travel, and writing at length; for this reason, we often publish writers who have never written or reported before.'))}
        ${P(E('If all goes well over the next few years, The New Critic will employ a staff, maintain offices around the country, and host parties all over the world. The New Critic essay will be a recognizable and aspirational form. We will pay somewhere between $2 and $10 a word, and we will continue to mint new ideas and fresh talents. We want The New Critic to support a generation of writers in their professional, financial, and creative flourishing. In a time of great upheaval and tumult, we hope a younger generation will look to The New Critic and find in magazine writing a noble career worthy of pursuit.'))}
      </div>`),
    card('support', 'Support The New Critic', `<div class="abo-body abo-body--long">
        ${P(`${E('If you believe in the mission of our magazine and are interested in sponsoring or supporting our work in any capacity, email')} ${mail}.`) + P(E('Current projects in need of funding include:')) + ul(['Launching a print edition of The New Critic', 'Sponsoring in-person events and parties', 'Covering reporting costs for tranches of stories', 'Expanding our staff'])}
      </div>`),
    card('writers', 'For Writers · Rates and Guidelines', `<div class="abo-body abo-body--long">
        ${sub('Reported essays · $2,000', P(E('The crown jewel of our writing. Leave your sanctum and set out into the world. Seek communion with your subject and confrontation with yourself. Speak to others and change your mind. Write yourself out of cynicism and into the unknown. A feature, almost always more than 3,000 words. In special circumstances, The New Critic will cover your travel and expenses — pitch us on any kind of reporting trip!')))}
        ${sub('Other essays · $1,000', P(E('Infrequently, we will publish polemics, commentary, and personal narratives — these essays usually require some extraordinary or unusual voice, style, or point of view.')))}
        ${sub('Criticism · $500', P(E('A rare review of a generationally important work. Only a couple thousand words. Spare no punches and defend the gates of excellence. We look for reviews that stand on their own merits, rather than play off their subject.')))}
      </div>`),
    card('subscribe', `<a href="${SITE_URL}/subscribe" rel="noopener">Subscribe</a>`, `<div class="abo-body abo-body--long">
        ${sub('Annual · $50 / year', ul(['Postscript, our interview series', 'Contra, our criticism section', 'Exclusive New Critic parties and events']) + '<p class="abo-sale"><em>' + E('Sale lasts until Jan\u00a09,\u00a02027!') + '</em></p>', `<a class="abo-tier" href="${SITE_URL}/subscribe" rel="noopener">Annual · <s class="abo-was">$50</s> $30 / year</a>`)}
        ${sub('Patron · $250 / year', `<ul class="abo-list abo-list--dots"><li>${E('All the benefits of our Annual tier')}</li><li>${E('Plus-ones to New Critic parties and events')}</li><li><a href="https://substack.com/chat/group/75d477e7-1ab3-4f99-a08f-e7f8eec2009e" rel="noopener">ChatTNC</a>${E(', patron\u2011only threads with New Critic editors and essayists')}</li></ul>`, `<a class="abo-tier" href="${SITE_URL}/subscribe" rel="noopener">Patron · $250 / year</a>`)}
        ${sub('Benefactor · $1,000+', P(E('Benefactors enable our most vital work, like covering reporting costs and commissions. If they choose, the names of benefactors will be listed on our site.')) + P(`${E('Write to us, at')} ${mail}${E(', if you are interested in becoming a benefactor.')}`), '<a class="abo-tier" href="mailto:editors@thenewcritic.com">Benefactor · $1,000+</a>')}
      </div>`),
    card('masthead', 'Masthead', `<div class="abo-masthead">
        ${masthead}
      </div>`),
    card('contact', 'Contact', `<div class="abo-body">
        <p>To pitch, submit, or place an inquiry, email <a class="abo-whole" href="mailto:editors@thenewcritic.com">editors@thenewcritic.com</a>.</p>
        <p>Subscribe to our <a href="https://substack.com/@thenewcritic" rel="noopener" target="_blank">Substack</a>.<br>Follow us on <a href="https://www.instagram.com/the_newcritic/" rel="noopener" target="_blank">Instagram</a> or <a href="https://x.com/the_newcritic" rel="noopener" target="_blank">X</a>.</p>
      </div>`),
  ];
  // THE ABOUT PAGE IN THREE COLUMNS (2026-12-20 — "Arrange the about page in three columns"): from 1024 up the archive's
  // three boxes over again — the masthead on the left, the opening line, what the magazine is after and the writers' rates in the
  // middle (Contact too, "Move contact to middle column"), Subscribe on the right in a cream column ("Move The New Critic is the Young American magazine above
  // the achieve", then "move masthead to the left column. Make subscribe column cream background too", 2026-12-20); under 1024 one column, in the order the cards always read (style.css
  // THE ABOUT PAGE IN THREE COLUMNS)
  const [cMission, cSupport, cWriters, cSubscribe, cMasthead, cContact] = cards;
  // THE BIRD OVER SUBSCRIBE (2026-11-15 — "Add bird on about page above Subscribe"): the front page's column bird
  // (assets/bird-column.svg), in the page's ink, centred between the magazine's line and the first card
  const birdSvg = fs.existsSync(path.join(__dirname, 'assets', 'bird-column.svg')) ? fs.readFileSync(path.join(__dirname, 'assets', 'bird-column.svg'), 'utf8') : '';
  const birdVb = (birdSvg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) || []).slice(1).map(Number);
  const aboutBird = birdVb.length === 2
    ? `<div class="abo-bird" aria-hidden="true"><svg viewBox="0 0 ${birdVb[0]} ${birdVb[1]}" focusable="false">${(birdSvg.match(/<path\b[^>]*\/>/g) || []).map((pa) => pa.replace(/\sfill="[^"]*"/, '')).join('')}</svg></div>`
    : '';
  // (no line of the page's parts under the band since — "Remove the band under the top band on the about page",
  // 2026-10-25; the parts keep their ids, so about.html#masthead still lands on its part, src/about.js)
  return renderFrontPage({
    currentKey: 'about',
    title: 'About',
    bodyClass: 'about-page',
    bodyHtml: `<section class="abo" aria-label="About The New Critic">
  ${aboutBird}
  <div class="abo-col abo-cols">
    <div class="abo-c abo-c--l">
    ${cMasthead}
    </div>
    <div class="abo-c abo-c--m">
    ${cMission}
    ${cSupport}
    ${cWriters}
    ${cContact}
    </div>
    <div class="abo-c abo-c--r"${subscribeCover ? ` style="--abo-sub-img: url(&quot;${escapeHtml(subscribeCover)}&quot;)"` : ''}>
    ${cSubscribe}
    </div>
  </div>
  </div>
</section>`,
    script: 'src/about.js',
  }).replace('<html lang="en">', '<html lang="en" class="is-about">');
  // (the root marked, as the archive's, for the page's teal ground — "Make the about page teal background", 2026-11-15)
}

// The four posts the archive's Editors' Picks block opened on — the
// block is struck (below), but the front page's EDITORS' PICKS section
// still reads its posts from here.
const LEDGER_FEATURE_SLUGS = {
  lead: 'pdoom',
  pair: ['curtis-yarvin-jr'],
  // (Benjamin Samuels's What Was College For? where Freak Show stood — "Replace freak show with what was college for", "On the
  // homepage", "The Ben Samuels", 2026-12-21)
  close: 'what-was-college-for-3ce',
  // (two more after them — "Add two more entries to the editor's picks: End Times and Notes on Camp", 2026-11-06)
  // (End Times the site's last post — "Make end times the last post on the site", 2026-11-06)
  // (Beyond Pain after Freak Show, ahead of these two — "move beyond pain between freak show and notes on camp", 2026-11-06)
  more: ['beyond-pain-an-interview-with-the', 'notes-on-camp', 'end-times'],
};

// THE ARCHIVE ON THE FRONT PAGE'S HEAD (2026-10-22 — "Redesign the
// archive page. delete the editors pick portion at the bottom. use All
// caps work sans and the thin gray rules from the homepage, with the
// same header system as the homepage"): THE NEW CRITIC across the top
// and the band under it — the nav, THE LAST MAGAZINE, the socials —
// pinning to the window's top, the front page's own markup
// (contentNameBlock, opBand) and its rule; under it the ledger, every
// word in the meta's Work Sans capitals, a light gray rule under each
// row. The Editors' Picks block under the ledger is struck. The
// ledger's classes are its own (arc-*), not the old .ledger-*, so none
// of the old anatomy's rules reach it (style.css, THE ARCHIVE ON THE
// FRONT PAGE'S HEAD); src/archive.js seats the band and sorts, searches
// and filters the rows.
// THE ARCHIVE ON THE FRONT PAGE'S ANATOMY (2026-10-22 — "Redesign the
// archive to match the homepage in whatever way you seem fit. Keep the
// ledger idea"): the front page's two columns — the ledger where the
// posts stand, from the window's left edge to the column's gray rule,
// and the side column under the socials, its hold pinned under the
// band: the column's bird, the sections in the side column's Garamond
// (the one the reader is in red, as THE LATEST is there), the search on
// a gray rule, and an italic line saying what the ledger holds. The
// column head sorts by its words.
// (the Editors' section named Editors' Notes — "Have the editors section say Editors' Notes", 2026-10-24)
// THE CATEGORIES UNDER THE SEARCH (2026-12-17 — "I changed my approach for the kickers. There is a list of categories at
// the top of the document", "I would like on the archive under search, for someone to be able to select from those
// categories"): the kickers doc's list, A to Z. A kicker is one category or two joined by & ("Arts & Letters");
// a category pressed keeps the posts whose kicker names it (src/archive.js, #topic=). Only those some post carries
// are shown, so one joins the list the day a post is given it.
// (A to Z since — "Order themes alphabetically, group like meta on homepage", 2026-12-17)
// (Editors' Notes out of the topics for an hour, into a line of sections over them, and back since that line went — 2026-12-17)
// (the doc's new list, and kickers written as phrases of them — "The Culture of Sex", "Sports on the Internet",
// "Politics & Americana" — each topic its own word in the phrase: "Update post kickers", "And topics/categories",
// "The Culture of Sex should hover "Culture" and "Sex" indepdently", 2026-12-21. Art, in "The Art of the Internet", is Arts.)
const ARC_CATEGORIES = ['AI', 'Americana', 'Arts', 'Culture', 'Editors’ Notes', 'Health', 'Internet', 'Letters', 'Politics', 'Religion', 'School', 'Sex', 'Sports', 'Technology'];
const KICKER_TOPIC_RE = /\b(AI|Americana|Arts?|Culture|Editors[’']?\s+Notes|Health|Internet|Letters|Politics|Religion|School|Sex|Sports|Technology)\b/gi;
const topicOfWord = (w) => { const l = w.toLowerCase().replace(/'/g, '’'); return l === 'art' ? 'arts' : l.replace(/\s+/g, ' '); };
const kickerCategories = (k) => [...new Set([...(k || '').matchAll(KICKER_TOPIC_RE)].map((m) => topicOfWord(m[1])))];
const ARC_SECTIONS = [['essays', 'Essays'], ['postscript', 'Postscript'], ['contra', 'Contra'], ['editors', 'Editors’ Notes']];
// THE FRONT PAGE'S HEAD ON A PAGE OF ITS OWN (2026-10-22 — the archive's first, then About's, "Redesign the about page in
// the same was as the archive redesign", "have white background and keep current features, but update with new
// homepage"): the front page's THE NEW CRITIC and the band under it, the page's nav word marked, and the page's own body
// under them. The names the way back to the front page from here, not to this page's top — "Have the wordmarks and bird
// route back the main page": the front page's #top links to the nav's Home. src/front-head.js seats it all; the page's
// own script after it.
const FRONT_HOME = (SITE_LINKS.find((l) => l.key === 'home') || {}).href || './';
function toFront(html) {
  return html.replace(/href="#top"/g, `href="${FRONT_HOME}"`).replace(/to the top of the front page/g, 'to the front page');
}
function renderFrontPage({ currentKey, title, bodyClass, bodyHtml, script = '' }) {
  // (the band's rule along its foot in the markup — the front page's script draws it there)
  const band = toFront(opBand(currentKey, { asFront: true })).replace(/<\/div><\/div>$/, '<span class="nc-band-dash" aria-hidden="true"></span></div></div>');
  const js = ['src/front-head.js', 'src/band-fit.js'].concat(script ? [script] : [])
    .map((f) => `<script>\n${slimJs(fs.readFileSync(path.join(__dirname, f), 'utf8'))}\n</script>`).join('\n');
  return renderPageShell({ currentKey, title, preMain: toFront(contentNameBlock()), bodyHtml: `${band}\n${bodyHtml}`, bodyClass, bare: true, party: true, extraScripts: js });
}
// THE STORE (2026-10-23 — "I want it to be on thenewcritic.com/store", "I want the store to have a charcoal
// background"): About's page — the front page's name and band over it — on the dark ground whatever the reader's
// choice elsewhere, the shelves and the bag under the band (store.js renders the body, src/store-bag.js runs it,
// style.css THE STORE).
function renderStorePage(store) {
  return renderFrontPage({
    currentKey: 'store',
    title: 'Store',
    bodyClass: 'about-page store-page',
    bodyHtml: renderStoreBody(store),
    script: 'src/store-bag.js',
  }).replace('<body class="about-page store-page">', '<body class="about-page store-page">\n<script>document.documentElement.setAttribute(\'data-theme\', \'dark\');</script>');
}
// THE ARCHIVE AN INDEX (2026-10-23 — "I want the archive to look like this, with three columns though. Essays Postscript
// Contra, and then below it Editors"): a book's index, not a ledger — each section a column of its titles, A to Z under
// italic letters (a leading The, A or An set aside for the order, as an index does), every title its post's link; Editors
// across the foot under the three. The field over it narrows it as before; the sections' tags gone, the columns being
// the sections (src/archive.js; style.css THE ARCHIVE AN INDEX)
function arcIndexKey(title) {
  return String(title || '').replace(/\u00AD/g, '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/^(the|an|a)\s+/i, '').toLowerCase();
}
// (after each title a comma, the writer, a comma and the date in figures, M.D.YY — "Next the essay titles, add a comma,
// then the Author name, then the date in M.D.YY", 2026-10-23; a line of its own under the title since, no comma before it —
// "Put the author and date in an indented row beneath the title")
// (the writer to the title's left and the date to its right since — "I want the author and date to appear on either side of
// the title", 2026-10-23)
function arcIndexDate(p) {
  const d = p.date;
  return d && !isNaN(d.getTime()) ? `${d.getMonth() + 1}.${d.getDate()}.${String(d.getFullYear()).slice(-2)}` : '';
}
// (the post's moment itself beside its date, so the page can write the date in the reader's own time zone — "Actually use
// the dates wherever the time zone the user is in", 2026-12-15; renderLocalDatesScript. The build's M.D.YY, New York's,
// stands till then and for a reader with no script)
function tsAttr(p) {
  const d = p.date;
  return d && !isNaN(d.getTime()) ? ` data-ts="${d.toISOString()}"` : '';
}
function renderLocalDatesScript() {
  return `<script>(function(){var f=function(d){return (d.getMonth()+1)+'.'+d.getDate()+'.'+String(d.getFullYear()).slice(-2);};`
    + `[].forEach.call(document.querySelectorAll('[data-ts]'),function(e){var d=new Date(e.getAttribute('data-ts'));if(isNaN(d.getTime()))return;var t=f(d);`
    + `if(e.hasAttribute('data-on')){if(e.getAttribute('data-on')!==t)e.setAttribute('data-on',t);}else if(e.textContent!==t)e.textContent=t;});})();</script>`;
}
// (the index's section for a post — its own, but the paper's criticism of itself stands with the Editors: "Move The New
// Critic's Criticism to editors", 2026-10-23)
// (the index's tags for the Contras the feed leaves untagged — "Depleted Shells is Art, and McNally the Younger is Food",
// 2026-10-23; here and not in content-overrides.js, where a kicker would stand in the front page's column for the title)
const SECTION_BY_LINK = new Map();
const ARC_TAGS = { 'depleted-shells': 'Art', 'mcnally-the-younger': 'Food' };
function arcIndexSection(p) {
  // (or the kickers doc's Editors’ Notes category — "There is a list of categories at the top of the document", 2026-12-17)
  if (/new critic.s criticism|^editors.?\s*notes$/i.test(p.kicker || '')) return 'editors';
  return (p.sectionLabel || '').toLowerCase();
}
// (what an entry shows at rest where it isn't its title, as markup: a postscript its subject — "In postscript section, use
// subject instead of title for resting" — and a contra the work it answers, the artist's and the work's name, the work's
// in italic — "For contra use the name of the work of art so Olivia Rodgrigo's You seem...", 2026-10-23)
// (a subject the dek gives by its role, named — "Use Jasmine Sun instead of The tech reporter", 2026-10-23; here, not in
// content-overrides.js, so the front page's postscript card stays as it stands)
const ARC_SUBJECTS = { 'jasmine-suns-project-of-self-transformation': 'Jasmine Sun' };
function arcIndexRest(key, p) {
  if (key === 'postscript' && (ARC_SUBJECTS[slugOf(p.link)] || p.psName)) return escapeHtml(ARC_SUBJECTS[slugOf(p.link)] || p.psName);
  // (the work its whole dek since the dek lost its "Contra" — "The work under review", 2026-12-18)
  if (key === 'contra' && (p.subtitle || '').trim()) return contraWorkDek(p.subtitle.trim().replace(/^contra\s+/i, ''));
  return '';
}
// a post's dek as the front page's cards set it, a contra's the work it answers
function arcDek(p) {
  const sub = (p.subtitle || '').trim();
  // (none for a contra since: its title is the work, which its dek only repeated — "The work under review", 2026-12-18)
  return !sub || arcIndexSection(p) === 'contra' ? '' : escapeHtml(capDek(sub));
}
function renderArchiveIndexSection(key, label, posts) {
  // (no letters and no A to Z since — "Remove the alphabetical", 2026-10-23: the titles newest first, as the feed has them)
  const mine = posts.filter((p) => arcIndexSection(p) === key);
  // (Contra by its tag since — Books, Movies, Music, Theater … A to Z, newest first under each, the untagged last under
  // Other: "Arrange contras by Music/Theater/etc. tag", 2026-10-23)
  const groups = key !== 'contra' ? [{ posts: mine }] : (() => {
    const by = new Map();
    mine.forEach((p) => { const t = (p.kicker || ARC_TAGS[slugOf(p.link)] || '').trim(); if (!by.has(t)) by.set(t, []); by.get(t).push(p); });
    return [...by.keys()].sort((x, y) => (!x) - (!y) || x.localeCompare(y)).map((t) => ({ tag: t || 'Other', posts: by.get(t) }));
  })();
  // (a contra by the work it answers at rest, its title under the hand; a postscript by its title, its subject the chip
  // under the hand in the writer's place — "Have the postscripts be the title resting, and the subject as the chip",
  // 2026-10-24; the writer kept for a phone, which shows no chip)
  const item = (p) => {
    const rest = arcIndexRest(key, p);
    const subj = key === 'postscript' && rest;
    // (the meta as the front page prints it under a title: the writer in capitals, the kicker under, then the section and
    // the date, a dot between — "Print the metas in the same way they are printed on the homepage", 2026-12-18; build's
    // .tri-by, .tri-by--kick, .tri-by--sec)
    // (each of its topics pressed narrows the list to it, as the search's topics do — "have topics hover too", 2026-12-18;
    // src/archive.js)
    const kick = (p.kicker || '').trim();
    // (the section out of it since, the date alone on the last line — "Remove section title from meta in Archive", 2026-12-18)
    const on = arcIndexDate(p);
    return `<a class="arc-ix-item" href="${escapeHtml(p.link)}" rel="noopener"`
      + ` data-title="${escapeHtml(arcIndexKey(p.title))}" data-author="${escapeHtml((p.author || '').toLowerCase())}"`
      + ` data-kicker="${escapeHtml((p.kicker || ARC_TAGS[slugOf(p.link)] || '').toLowerCase())}" data-cats="${escapeHtml(kickerCategories(p.kicker).join('|'))}" data-section="${key}" data-slug="${escapeHtml(slugOf(p.link))}">`
      + (subj ? `<span class="arc-ix-by arc-ix-by--subj">${subj}</span>` : '')
      + `<span class="arc-ix-by${subj ? ' arc-ix-by--writer' : ''}">${escapeHtml(p.author || '')}</span>`
      + `<span class="arc-ix-title">${rest && !subj ? `<span class="arc-ix-subj">${rest}</span><span class="arc-ix-ttl">${escapeHtml(p.title)}</span>` : escapeHtml(p.title)}</span>`
      + `<span class="arc-ix-on"${tsAttr(p)}>${arcIndexDate(p)}</span>`
      // (its meta and dek opened under the title under the hand; each writer in it pressed filters to them — "Author should
      // hover so that writer can be selected", 2026-12-17: src/archive.js — "Hovering a post in the archive middle column should
      // expand to show its meta and dek. No dek in body text column", 2026-12-17)
      + `<span class="arc-ix-more" aria-hidden="true"><span class="arc-ix-more__in"><span class="arc-ix-more__slide"><span class="arc-ix-meta">${p.author ? `<span class="arc-ix-meta__l arc-ix-meta__l--by">${p.author.split(/\s*(?:,|&|\band\b)\s*/).filter(Boolean).map((n) => `<span class="arc-ix-meta__by" role="button" tabindex="-1" data-name="${escapeHtml(n)}">${escapeHtml(n)}</span>`).join(' &amp; ')}</span>` : ''}${kick ? `<span class="arc-ix-meta__l arc-ix-meta__l--kick">${kick.split(/\s*&\s*/).filter(Boolean).map((c) => `<span class="arc-ix-meta__topic" role="button" tabindex="-1" data-v="${escapeHtml(c.toLowerCase())}">${escapeHtml(c)}</span>`).join(' &amp; ')}</span>` : ''}<span class="arc-ix-meta__l arc-ix-meta__l--sec"><span class="arc-ix-meta__on"${tsAttr(p)}>${on}</span></span></span>`
      + `${arcDek(p) ? `<span class="arc-ix-dek">${arcDek(p)}</span>` : ''}</span></span></span></a>`;
  };
  return `<section class="arc-ix-sec arc-ix-sec--${key}" data-section="${key}" aria-label="${label}">
      <h2 class="arc-ix-sec__name">${label}</h2>
      <div class="arc-ix-sec__groups">${groups.map((g) => `
        <div class="arc-ix-grp">${g.tag ? `<h3 class="arc-ix-grp__letter arc-ix-grp__tag">${escapeHtml(g.tag)}</h3>` : ''}${g.posts.map(item).join('')}</div>`).join('')}
      </div>
    </section>`;
}
// THE COVERS' MIDDLES PICKED BY HAND (2026-12-18 — "yes hand pick but don't zoom too aggressively"; one middle each since
// the two side boxes show one picture across them, "Have there be continuity between the slivers"): where the edges
// src/archive.js reads off a cover chose a dull or cut part, the middle of the window the two boxes show, [across, down]
// as fractions of the whole cover; the search's box takes the half left of it, the opening's the half right
const COVER_SLIVERS = {
  // (each box its own part since — "One face split across both boxes", 2026-12-18: the centre is the subject's, kept whole in
  // the box on its side; a third 1 keeps the cover's dark ground the border trim would cut, so one box can hold the face)
  'great-and-wonderful-days': [0.34, 0.5], // the church; the tree on the right
  'good-reading-good-thinking-good-writing': [0.18, 0.5], // the woman's face and shoulders
  'the-striver-class': [0.725, 0.5], // the red block whole; the sun on the left
  'the-youth': [0.80, 0.5], // the drawn face, both eyes
  'holy-fool': [0.489, 0.45, 1], // the face in one box
  'strangle-your-idols': [0.567, 0.41, 1], // the same
  'mrbeast-slop-auteur': [0.41, 0.5], // the hooded figure whole
  'jasmine-suns-project-of-self-transformation': [0.34, 0.5], // the face; the hair on the right
  'behaving-badly': [0.72, 0.5], // the mouth, teeth in each box
  'changing-of-the-guard': [0.51, 0.5, 1], // the doorway and the bird
  'a-garish-smile': [0.40, 0.5],
  'present-at-the-creation': [0.565, 0.5, 1], // the face
  'bridge-over-troubled-water': [0.496, 0.5, 1], // the face
  'collegiate-value': [0.39, 0.5],
  'theo-bakers-ruling-class': [0.44, 0.5, 1],
  'veritas': [0.51, 0.5, 1], // the whole head
  'nietzsche-in-friendship': [0.47, 0.5],
  'freak-show': [0.45, 0.5],
  'all-of-russells-men': [0.43, 0.5],
  'in-the-beak-of-the-heron': [0.25, 0.5], // a bird in each box
  'curtis-yarvin-jr': [0.64, 0.5],
  'what-troubled-you-in-2025': [0.3, 0.5],
  'the-puri-teens': [0.32, 0.5],
  'mcnally-the-younger': [0.545, 0.5],
  'worse-than-you-think': [0.80, 0.5], // a figure in each box
};
function archivePeekJson(posts) {
  // THE POST'S OPENING IN THE RIGHT COLUMN (2026-10-24 — "On hover, I want the right column to fill with a body text
  // preview of the post, set 54px from top bottom and sides"; the date out of it since — "Remove the date from the
  // preview column"): each post's opening paragraphs, the front page's preview (previewParagraphs, else the feed's preview),
  // enough to fill the tallest column (about 4000 letters since "have body text fill the side column", 2026-12-16; the paragraph that crosses it kept whole for the clamp to cut),
  // written beside the page as archive-peek.json and fetched by src/archive.js once the page is in, so the page itself
  // stays light
  const peek = {};
  for (const p of posts) {
    const paras = p.previewParagraphs && p.previewParagraphs.length ? p.previewParagraphs : (p.preview ? [p.preview] : []);
    const keep = [];
    let n = 0;
    // (the opening's first three words in capitals, as the front page's body text has them — "Update side column with
    // body text to show like body text on homepage", 2026-12-15: triLeadCaps)
    for (const t of paras) { if (n >= 4000) break; keep.push(keep.length ? emHtml(t) : triLeadCaps(t)); n += t.length; }
    // (and its dek, as the front page's cards set it, under the author and date — "Add the dek under the meta too", 2026-11-06)
    // (no dek since — it opens under the title in the middle column instead: "No dek in body text column", 2026-12-17)
    // (and its cover, sized for the column, for the duotone behind the opening — "Make the background of the body text preview
    // on the archive a duotone version of the cover image", 2026-12-18: src/archive.js duoPeek)
    const cover = p.image ? (cdnVariant(p.image, 900) || p.image) : '';
    const e = cover ? { p: keep, i: cover } : { p: keep };
    if (cover && COVER_SLIVERS[slugOf(p.link)]) e.c = COVER_SLIVERS[slugOf(p.link)];
    peek[slugOf(p.link)] = e;
  }
  return JSON.stringify(peek);
}
function renderArchivePage(posts) {
  const cols = ARC_SECTIONS.filter(([k]) => k !== 'editors').map(([k, w]) => renderArchiveIndexSection(k, w, posts)).join('\n    ');
  const eds = ARC_SECTIONS.filter(([k]) => k === 'editors').map(([k, w]) => renderArchiveIndexSection(k, w, posts)).join('');
  // (no tags under the search since — "Remove tags from the search section", 2026-10-23; the cards' #section= and
  // #topic= links still narrow the index, src/archive.js)
  // THE WRITERS (2026-10-24 — "Add another column next to the body text preview that lists all the essay authors.
  // Right align this section. When someone clicks the name of the author should be a filter on the search function"):
  // every writer of an essay (and a contra, below), a shared byline split into its names, each a button that puts the
  // name in the search (src/archive.js)
  // (the writers of the contras too since, most pieces first — essays and contras counted together — and A to Z by
  // surname among the same count: "order writers alphabetically by the most essays/contras they have authored",
  // 2026-10-24)
  const pieces = new Map();
  posts.filter((p) => ['essays', 'contra'].includes(arcIndexSection(p)))
    .forEach((p) => new Set((p.author || '').split(/\s*(?:&|,|\band\b)\s*/).map((n) => n.trim()).filter(Boolean))
      .forEach((n) => pieces.set(n, (pieces.get(n) || 0) + 1)));
  const writers = [...pieces.keys()];
  const surname = (n) => n.split(/\s+/).pop().toLowerCase();
  writers.sort((x, y) => pieces.get(y) - pieces.get(x) || surname(x).localeCompare(surname(y)) || x.localeCompare(y));
  const writersHtml = `<nav class="arc-who" id="writers" aria-label="The writers"><h2 class="arc-ix-sec__name arc-who__name">Writers</h2>`
    + `<ul class="arc-who__list">${writers.map((n) => `<li><button class="arc-who__w" type="button" data-name="${escapeHtml(n)}">${escapeHtml(n)}</button></li>`).join('')}</ul></nav>`;
  const used = new Set(posts.flatMap((p) => kickerCategories(p.kicker)));
  // (Editors' Notes left out of the search's topics — "Remove editor's notes from the search list", 2026-12-18; its posts
  // stay in their own section)
  // (each topic written in sentence case, AI kept whole, the Internet's capital I kept since ("Keep capital I") — "Make the topics in the search sentence case", 2026-12-18; style.css
  // THE SEARCH'S TOPICS IN SENTENCE CASE lets the letters stand as written)
  const cats = ARC_CATEGORIES.filter((c) => used.has(c.toLowerCase()) && !/^editors/i.test(c));
  const catsHtml = !cats.length ? '' : `<nav class="arc-cats" aria-label="Categories"><ul class="arc-cats__list">${cats.map((c) => /^editors/i.test(c)
    // (Editors' Notes among the topics keeps the whole Editors' Notes section, not only the posts its kicker names — six,
    // not two, 2026-12-17)
    ? `<li><a class="arc-cat" href="#section=editors" data-kind="section" data-v="editors">${escapeHtml(c)}</a></li>`
    : `<li><a class="arc-cat" href="#topic=${encodeURIComponent(c.toLowerCase())}" data-kind="topic" data-v="${escapeHtml(c.toLowerCase())}">${escapeHtml(c.split(' ').map((w, i) => i === 0 || /^[A-Z]+$/.test(w) || /^internet$/i.test(w) ? w : w.toLowerCase()).join(' '))}</a></li>`).join('')}</ul></nav>`;
  // (a line of the sections over the topics for an hour — "Add a line above the topics in search", then "Remove essays,
  // postscript, section from under search", 2026-12-17)
  const peekJson = archivePeekJson(posts);
  const peekV = crypto.createHash('sha1').update(peekJson).digest('hex').slice(0, 10);
  // (the top entry's opening and cover written into the page itself, so they stand there as the page appears rather
  // than coming in once archive-peek.json has — "On archive, page loads and then image backgrounds come in", 2026-12-18:
  // src/archive.js reads it before the rest arrives)
  const firstSlug = (/data-slug="([^"]+)"/.exec(cols) || [])[1];
  const firstData = firstSlug ? JSON.parse(peekJson)[firstSlug] : null;
  const firstPeek = firstData ? `<script type="application/json" class="arc-peek__first" data-slug="${escapeHtml(firstSlug)}">${JSON.stringify(firstData).replace(/</g, '\\u003c')}</script>` : '';
  // (the page turned over, charcoal from the root down, red since — "I want the background of the archive to charcoal and
  // everything to flipped", 2026-10-22: html.is-archive, style.css THE ARCHIVE TURNED OVER; the browser's bar with it)
  return renderFrontPage({
    currentKey: 'archive',
    title: 'Archive',
    bodyClass: 'archive-page',
    script: 'src/archive.js',
    bodyHtml: `<section class="arc arc--whole arc--index" aria-label="Every post">
  <div class="arc-main">
    <div class="arc-find-row">
      <label class="arc-find"><span class="arc-find__label">Search the archive</span><input class="arc-search" type="search" placeholder="Search" autocomplete="off" spellcheck="false"></label>
      <button class="arc-find-close" type="button" aria-label="Close search" aria-expanded="false"><svg viewBox="0 0 14 8" width="14" height="8" aria-hidden="true" focusable="false"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></button>
      <button class="arc-clear" type="button" hidden>Clear</button>
      ${catsHtml}
    </div>
    <p class="arc-count" aria-live="polite">${posts.length} pieces</p>
    <div class="arc-ix">
    ${cols}
    </div>
    <div class="arc-ix arc-ix--foot">${eds}</div>
    ${writersHtml}
    <p class="arc-none" hidden>Nothing matches</p>
    <aside class="arc-peek" aria-hidden="true" data-src="archive-peek.json?v=${peekV}"><div class="arc-peek__body"></div>${firstPeek}</aside>
  </div>
</section>`,
  }).replace('<html lang="en">', '<html lang="en" class="is-archive">');
  // (the browser's bar the page's white again since — "Scrap the highlight color background", 2026-10-23)
}

// Extracts the three founders' name + headshot photo + signature + Substack
// link from give.html's .signer blocks, for reuse as About-page medallions.
// Photo/signature come back as raw base64 data URIs (that's how they're
// embedded in give.html's hand-authored source) — see writeDataUriImage,
// which externalizes them to real files.
function extractFounders(html) {
  const founders = [];
  const marker = 'class="signer"';
  let searchFrom = 0;
  while (true) {
    const markerIdx = html.indexOf(marker, searchFrom);
    if (markerIdx === -1) break;
    const openTagEnd = html.indexOf('>', markerIdx) + 1;

    const divRe = /<\/?div\b[^>]*>/gi;
    divRe.lastIndex = openTagEnd;
    let depth = 1;
    let m;
    let block = null;
    while ((m = divRe.exec(html))) {
      if (m[0].startsWith('</')) {
        depth -= 1;
        if (depth === 0) {
          block = html.slice(openTagEnd, m.index);
          searchFrom = m.index;
          break;
        }
      } else {
        depth += 1;
      }
    }
    if (!block) break;

    const name = (/signer-name">([^<]*)</.exec(block) || [])[1];
    const photoDataUri = (/class="signer-photo"\s+src="([^"]+)"/.exec(block) || [])[1];
    const sigDataUri = (/class="signer-sig[^"]*"\s+src="([^"]+)"/.exec(block) || [])[1];
    const href = (/<a href="([^"]+)"[^>]*>\s*<img class="signer-photo"/.exec(block) || [])[1];
    if (name && photoDataUri) founders.push({ name, photoDataUri, sigDataUri, href });
  }
  return founders;
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// Copies a local asset (the non-founder headshots in assets/people/) into
// OUT_DIR/people, returning its site-relative URL.
function copyPersonPhoto(relPath) {
  const base = path.basename(relPath);
  const destDir = path.join(OUT_DIR, 'people');
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(path.join(__dirname, relPath), path.join(destDir, base));
  return `people/${base}`;
}

// Decodes an inline `data:image/...;base64,...` URI and writes it to a real
// file under OUT_DIR, returning the site-relative URL to reference it by.
function writeDataUriImage(dataUri, destRelPath) {
  const m = /^data:image\/(png|jpe?g);base64,([\s\S]+)$/.exec(dataUri);
  if (!m) throw new Error(`Unrecognized inline image data URI for ${destRelPath}`);
  const destPath = path.join(OUT_DIR, destRelPath);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, Buffer.from(m[2], 'base64'));
  return destRelPath;
}

// give.html — the original hand-built Give page — survives only as an
// asset source: the founders' signature images and Substack links are
// extracted from its .signer blocks in main(). The Give content itself
// lives on the About page's Give card.
const GIVE_SRC_PATH = path.join(__dirname, 'give.html');

// The founders' letter, lifted verbatim from the original hand-authored
// give.html — the About page's letter card.
const GIVE_LETTER = [
  'In this era of investment in technological innovation and big ideas, The New Critic believes the same approach to risk should be applied to the world of letters.',
  'We operate in a different sector than the tech sphere — ours is the bazaar of rhetoric, emotion, and ideas — and our mission is not tied to any bottom line. Rather, our magazine is the product of one long conversation, a lasting friendship between our editors, and a dogged pursuit of excellence in the name of beauty and freedom, that liberty to act according to what activates the mind and invigorates the body.',
  'The New Critic is a venture capital firm for writing. We invest resources in the intrepid thinkers, writers, and ideas of our generation.',
  'Cynics see the internet as a scourge on the intellect, a blight that rots our appetite for reading and mutilates our attention. But we believe in the digital as the accelerant of communication, the medium that will allow our generation of writers to be among the greatest that have ever lived.',
  'With a year of notches on our editorial belt, we now have our ambitions and wits about us. We have built up our arsenal of scouts, sharpened our eye for potential, developed our talent, and expanded our public. We are the foremost experts at identifying the extraordinary among our peers, offering talented writers the range, platform, and connections they need to pursue the writing life.',
  'But our venture firm needs capital. The internet is only as good, as disciplined, as exciting as we make it. By giving to The New Critic, you are investing in young writers before embitteredness, intimidation, and embourgeoisement can overtake their ideals. You are allowing The New Critic to be a patron, to pay our writers more competitive rates, send them on more ambitious assignments, and create the material conditions required for their work.',
  'With our sights set on these ruthless ends, we ask believers in our project to pledge their faith.',
];
const GIVE_LINKS = {
  fracturedAtlas: 'https://fundraising.fracturedatlas.org/the-new-critic',
  stripe: 'https://donate.stripe.com/00w00i0rufwc8KFf9S7AI01',
};

// ---------- THE MANIFESTO ----------
// The About page's Manifesto section is the Secession post, whole: "The
// New Critic Secession — A Manifesto of 42 Theses". It is fetched at
// build time like every other post body and reprinted here rather than
// retyped, so the page can never drift from what was published.
//
// The piece is not written in paragraphs. Substack's preformatted-text
// block is the whole instrument: twelve <pre class="text"> blocks whose
// leading spaces build a staircase down the page ("| No. 19 |" runs nine
// steps deep), italics on every THE NEW CRITIC, links in the dateline,
// and eight photographs cut between the blocks. So this does not go
// through extractParagraphs — that strips <pre> as non-prose and would
// return the piece as nothing. It walks the body's blocks in order and
// keeps what prints:
//   - <pre class="text">      → the theses, spacing intact
//   - <figure>                → the photographs, with their captions
//   - <p class="button-wrapper"> → dropped: Substack's own Subscribe
//     widget, and this page carries a Subscriptions section of its own
// A run of text bracketed in *…* is Substack's italic aside (the
// dateline that opens the piece, the subscription note that closes it) —
// the stars come off and the block is set italic, the same reading
// extractParagraphs gives them.
const MANIFESTO_URL = `${SITE_URL}/p/the-new-critic-secession`;

// Inside a <pre>, only <em> and <a href> survive; everything else is
// escaped so the post's own angle brackets and ampersands print as
// written. (escapeHtml would eat the tags we are keeping, so the two
// kept tags are parked behind control characters first — the same trick
// EM_OPEN/EM_CLOSE play in extractParagraphs.)
const LINK_OPEN = '\u0003';
const LINK_CLOSE = '\u0004';
function manifestoInline(html) {
  const hrefs = [];
  const marked = String(html || '')
    .replace(/<\/?(?:em|i)\b[^>]*>/gi, (t) => (t[1] === '/' ? EM_CLOSE : EM_OPEN))
    .replace(/<a\b[^>]*\shref="([^"]*)"[^>]*>/gi, (_, h) => {
      hrefs.push(h);
      return LINK_OPEN;
    })
    .replace(/<\/a>/gi, LINK_CLOSE);
  let i = 0;
  return escapeHtml(unescapeNumericEntities(marked.replace(/<[^>]+>/g, '')))
    .split(EM_OPEN).join('<em>')
    .split(EM_CLOSE).join('</em>')
    .replace(new RegExp(LINK_OPEN, 'g'), () => {
      const h = hrefs[i++] || SITE_URL;
      return `<a href="${escapeHtml(h)}" rel="noopener" target="_blank">`;
    })
    .split(LINK_CLOSE).join('</a>');
}

// A preformatted line becomes its own block carrying its indent as
// padding, rather than as the leading spaces it was written with. Two
// things follow from that, and both are the point:
//
//   - A line that runs past the column folds under ITS OWN STEP instead
//     of returning to the left edge. The staircase survives wrapping.
//   - The step can be SCALED. The piece's deepest cascade — the list of
//     the tradition, No. 30, some 180 names each indented three spaces
//     past the last — reaches 138 characters of indent. The column
//     holds about 40. Printed at one character per space that list
//     doesn't cascade, it detonates: every name folding three times,
//     the diagonal gone. So each block's step is divided down until its
//     own deepest line fits INDENT_BUDGET_CH, and the cascade is
//     redrawn at whatever step the column can hold — a fine diagonal
//     for the tradition list (about 2.4px a name, ~110px of drift
//     across a run), the natural full step for the theses, which never
//     go deeper than 27.
//
// Scaled per block, not globally: a shallow block shouldn't lose its
// steps because a deep one exists elsewhere in the piece.
// The piece's standing lines are set upstream in italic capitals
// (<em>THE 42 THESES OF SECESSION</em>) — a plate, at the width of a
// post. Printed here they come out of both: the capitals go to title
// case and the italic comes off, so the line reads as a heading in the
// panel's own voice rather than as shouting in the middle of a column.
// The magazine's own name is italicized throughout the piece — a
// masthead's habit of italicizing itself. On a page that IS the
// magazine it reads as emphasis where none is meant, and the name falls
// in nearly every thesis. So an <em> holding nothing but the name is
// unwrapped; every other italic in the piece stands (USA Today, The
// Republic of Letters, the stressed "to" in No. 19). Written to catch
// the several ways the name is marked up upstream — "THE NEW CRITIC",
// bare "NEW CRITIC" after an un-italicized "The", "The New Critic" in
// the dateline, and the plural "THE NEW CRITICs" whose s sits outside
// the tag.
function unitalicizeMastheadName(html) {
  return String(html || '').replace(
    /<(em|i)\b[^>]*>(\s*(?:the\s+)?new\s+critic\s*)<\/\1>/gi,
    '$2'
  );
}

const TITLE_MINOR = /^(a|an|and|at|by|for|from|in|nor|of|on|or|the|to)$/;
function titleCaseLine(line) {
  let first = true;
  return line.replace(/[A-Za-z][A-Za-z’']*/g, (w) => {
    const lower = w.toLowerCase();
    const out = !first && TITLE_MINOR.test(lower)
      ? lower
      : lower.charAt(0).toUpperCase() + lower.slice(1);
    first = false;
    return out;
  });
}

const INDENT_BUDGET_CH = 14;
function manifestoLines(text) {
  const lines = text.split('\n').map((l) => l.replace(/\s+$/, ''));
  const indentOf = (l) => /^ */.exec(l)[0].length;
  const maxIndent = Math.max(0, ...lines.map(indentOf));
  const scale = maxIndent > INDENT_BUDGET_CH ? INDENT_BUDGET_CH / maxIndent : 1;
  return lines
    .map((line) => {
      const n = indentOf(line);
      const body = manifestoInline(line.slice(n));
      if (!body) return '<span class="manifesto-line"></span>';
      const pad = n ? ` style="padding-left:${(n * scale).toFixed(2)}ch"` : '';
      return `<span class="manifesto-line"${pad}>${body}</span>`;
    })
    .join('');
}

// Substack serves one upload at several widths; the <img src> is already
// the widest f_auto variant, which is what the cards hotlink too.
function manifestoFigure(figureHtml) {
  const src = (/<img[^>]*\ssrc="([^"]+)"/i.exec(figureHtml) || [])[1];
  if (!src) return '';
  const capRaw = (/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i.exec(figureHtml) || [])[1];
  const cap = capRaw ? unescapeNumericEntities(stripHtml(capRaw)).trim() : '';
  return `<figure class="manifesto-fig">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(cap || 'From The New Critic Secession')}" loading="lazy">
        ${cap ? `<figcaption>${escapeHtml(cap)}</figcaption>` : ''}
      </figure>`;
}

// The piece as printed here is shorter than the piece as published, and
// deliberately so — three cuts, all made on the piece's own landmarks
// rather than on block numbers, so they survive a re-edit upstream:
//
//   1. It ENDS WHERE IT IS SIGNED. The published post carries a flying
//      bird plate after the signatures, then Substack's subscription
//      note, its Subscribe button and a closing THE YOUNG AMERICANS
//      plate. The bird and everything after it are dropped: the
//      manifesto's last word is the seven editors' names.
//   2. ONE PHOTOGRAPH, the last one standing before that cut, and it is
//      lifted out of the theses to stand under the title instead —
//      where the post's own lede photograph stood. Seven party
//      photographs cut between the theses at the full width of a post;
//      in a column a third this wide they were most of the section's
//      height and none of its argument.
//   3. NO OPENING PLATE. The post opens on a standing THE NEW CRITIC
//      line, which the panel's own title now says.
function renderManifestoHtml(bodyHtml) {
  if (!bodyHtml) return '';
  // Pullquote blocks — the piece's standing lines — are wrapped in
  // <div class="pullquote"> upstream. They centre; the theses range
  // left, because their staircase is measured from the left edge.
  const quoted = new Set();
  for (const q of bodyHtml.match(/<div class="pullquote">[\s\S]*?<\/pre>/gi) || []) {
    const t = (/<pre class="text">([\s\S]*?)<\/pre>$/i.exec(q) || [])[1];
    if (t) quoted.add(t);
  }
  const re = /<pre class="text">([\s\S]*?)<\/pre>|<figure[\s\S]*?<\/figure>/gi;
  const blocks = [];
  let m;
  while ((m = re.exec(bodyHtml)) !== null) {
    if (m[1] === undefined) {
      blocks.push({ fig: true, html: manifestoFigure(m[0]) });
      continue;
    }
    let text = unitalicizeMastheadName(m[1]);
    const aside = /^\s*\*/.test(text) && /\*\s*$/.test(text);
    if (aside) text = text.replace(/^(\s*)\*/, '$1').replace(/\*(\s*)$/, '$1');
    const quote = quoted.has(m[1]);
    // A standing line loses its italic capitals — see titleCaseLine.
    if (quote) text = titleCaseLine(text.replace(/<\/?(?:em|i)\b[^>]*>/gi, ''));
    const cls =
      'manifesto-pre'
      + (quote ? ' manifesto-pre--quote' : '')
      + (aside ? ' manifesto-pre--aside' : '');
    blocks.push({
      fig: false,
      quote,
      signed: /^\s*\|\s*Signed\s*\|/i.test(text),
      html: `<pre class="${cls}">${manifestoLines(text)}</pre>`,
    });
  }
  // (1) Cut after the signatures.
  const signedAt = blocks.findIndex((b) => b.signed);
  const kept = signedAt >= 0 ? blocks.slice(0, signedAt + 1) : blocks;
  // (2) Of the photographs left, only the last one stands — and it is
  // moved to the head of the piece, under the title.
  const lastFig = kept.map((b) => b.fig).lastIndexOf(true);
  // (3) The opening plate goes — a leading standing line, before any of
  // the piece's prose has started.
  const firstProse = kept.findIndex((b) => !b.fig && !b.quote);
  const lede = lastFig >= 0 ? [kept[lastFig].html] : [];
  const text = kept
    .filter((b, i) => !b.fig && !(b.quote && i < firstProse))
    .map((b) => b.html);
  return lede.concat(text).join('\n      ');
}

async function fetchManifesto() {
  const html = await fetchHtml(MANIFESTO_URL);
  if (!html) { failedPageFetches++; return ''; }
  const preloads = extractPreloads(html);
  const body = preloads && preloads.post && preloads.post.body_html;
  if (!body) { console.warn(`no post body in ${MANIFESTO_URL}`); failedPageFetches++; return ''; }
  return renderManifestoHtml(body);
}

// (The founders' written signatures used to close the letter panel —
// renderSignersHtml, the .col-sig* rules and the sig image write-out all
// went when the letter stopped being signed. give.html is still mined
// for the founders' Substack links and headshots, which the masthead
// uses; the signature data URIs in it are simply no longer written out.)

async function main() {
  console.log(`Fetching feed and archive in parallel`);
  const [xml, archiveListed] = await Promise.all([
    fetchFeed(FEED_URL),
    fetchFullArchive(),
  ]);
  const items = parseItems(xml).filter((i) => !OFF_SITE_SLUGS.has(slugOf(i.link)));
  const archive = (await addPostsTheArchiveLags(archiveListed, items))
    .filter((p) => !OFF_SITE_SLUGS.has(p.slug) && !OFF_SITE_SLUGS.has(slugOf(p.canonical_url)));
  for (const p of archive) if (p.canonical_url && p.slug) SLUG_BY_LINK.set(p.canonical_url, p.slug);
  console.log(`Parsed ${items.length} posts from feed.`);
  if (items.length === 0) {
    throw new Error('No posts found in feed — check the feed URL and structure.');
  }
  const rssPosts = items
    .filter((i) => i.title && i.link)
    .map(normalizeRssItem)
    .sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0));
  console.log(`Fetched ${archive.length} total posts from the posts API.`);
  if (archive.length < POSTS_FLOOR) {
    throw new Error(`Only ${archive.length} posts came back, under the floor of ${POSTS_FLOOR} - check the posts API.`);
  }

  const [essaysAll, postscriptAll, contraAll] = SECTIONS.map((s) =>
    fetchTagPostsFrom(archive, s.slug)
  );
  // Apply manual first-paragraph overrides for Contra posts.
  for (const p of contraAll) {
    const manual = lookupContraPreview(p.link);
    if (manual) p.preview = manual;
  }
  console.log(
    `Parsed ${essaysAll.length} essays, ${postscriptAll.length} postscript, ${contraAll.length} contra posts.`
  );

  // Full archive normalized (every post, real likes/author/subtitle) —
  // richer than the RSS-sourced posts (RSS gives no like count and a
  // generic excerpt); feeds the ledger and the archive-mosaic picks.
  const archivePosts = dedupeByLink(
    archive.map(normalizeTagPost).filter((p) => p.title && p.link)
  ).sort((a, b) => b.date - a.date);

  // Build a preview map from RSS posts (they already have body content).
  const previewByLink = new Map(rssPosts.filter((p) => p.preview).map((p) => [p.link, p.preview]));

  // Raw feed bodies, for re-extracting paragraphs when a post-page fetch
  // comes back empty (paywalled posts whose free preview is thin, or a
  // fetch that failed outright) — the feed's content:encoded carries the
  // same free-preview paragraphs and needs no extra request.
  const rssBodyByLink = new Map(
    items.filter((i) => i.link && i.bodyHtml).map((i) => [i.link, i.bodyHtml])
  );

  // The first N posts of each tag list double as their list page's lead
  // cards (the section pages are retired; their rows live in the
  // archive ledger under #section=essays/postscript/contra) — same array
  // references as essaysAll/postscriptAll/contraAll (slice() copies the
  // array, not the post objects), so backfilling their preview text here
  // also seeds it there.
  const essaysSlice = essaysAll.slice(0, SECTIONS[0].cardCount);
  const postscriptSlice = postscriptAll.slice(0, SECTIONS[1].cardCount);
  const contraSlice = contraAll.slice(0, SECTIONS[2].cardCount);

  const leadPosts = dedupeByLink(
    [...essaysSlice, ...postscriptSlice, ...contraSlice].filter(Boolean)
  );

  const toFetch = leadPosts.filter((p) => p.link && !previewByLink.has(p.link));
  if (toFetch.length) {
    console.log(`Fetching first paragraphs for ${toFetch.length} posts`);
    const fetched = await Promise.all(toFetch.map((p) => fetchFirstParagraph(p.link)));
    toFetch.forEach((p, i) => { if (fetched[i]) previewByLink.set(p.link, fetched[i]); });
  }

  // Attach previews to all these post objects in-place.
  for (const p of leadPosts) {
    const preview = previewByLink.get(p.link);
    if (preview) p.preview = preview;
  }

  // The homepage rows (no separate hero card anymore — the latest essay
  // leads row 1 itself): ten most recent essays (the lead row's wide
  // cell, four square pairs, the bottom row's wide cell), five most
  // recent postscripts (the lead row's third, the flat trio, the
  // bottom row's third), and six most recent contras (two three-across
  // rows) — see renderHomepage's row plan. All of essaysAll/
  // postscriptAll/contraAll get extended previews below, so these can
  // slice deeper than the list-page lead slices above.
  const homeEssays = essaysAll.slice(0, 14);
  const homePostscripts = postscriptAll.slice(0, 8);
  // 10 now: four are spent in the rows above (one in the first
  // movement, three in the postscripts'), and the CONTRA movement's
  // two three-across rows want six more.
  const homeContras = contraAll.slice(0, 11);

  // The From the Archive rows' four hand-picked posts (see
  // ARCHIVE_ROW_SLUGS for the cell order).
  const heroArchive = ARCHIVE_ROW_SLUGS
    .map((slug) => archivePosts.find((p) => slugOf(p.link) === slug))
    .filter(Boolean);
  for (const p of heroArchive) {
    // Same section-matched tag logic as the hero's own (the visible text is
    // uppercased by CSS either way). archivePosts objects are distinct from
    // the contraAll ones, so the manual contra previews get re-applied here.
    p.previewTagline =
      postscriptAll.some((q) => q.link === p.link) ? 'From the Interview'
      : contraAll.some((q) => q.link === p.link) ? 'From the Review'
      : essaysAll.some((q) => q.link === p.link) ? 'From the Essay'
      : 'From the Editors';
    const manual = lookupContraPreview(p.link);
    if (manual) p.preview = manual;
  }

  // (and every link's section for the front page's row over the title — "between author and date on homepage, add Contra
  // or Essays or Postscript", 2026-10-24: the cards' own post objects carry no sectionLabel; SECTION_BY_LINK)
  for (const [list, label] of [[essaysAll, 'Essays'], [contraAll, 'Contra'], [postscriptAll, 'Postscript']]) {
    for (const q of list) SECTION_BY_LINK.set(q.link, label);
  }

  // Section column for the archive ledger (see renderArchiveRow) — same
  // membership checks as the tagline logic above, as a bare column label.
  for (const p of archivePosts) {
    p.sectionLabel =
      postscriptAll.some((q) => q.link === p.link) ? 'Postscript'
      : contraAll.some((q) => q.link === p.link) ? 'Contra'
      : essaysAll.some((q) => q.link === p.link) ? 'Essays'
      : 'Editors';
  }

  // The row panels — on the homepage rows AND the essays/postscript/contra
  // pages, which render every section post with the same hover cells (see
  // renderListPage) — show as much of the piece as fits their box
  // (duo-panel-fit.js clamps at the rendered line), so pull several full
  // paragraphs for each, same as the hero. Contra quads hide the preview
  // block itself (see .card--quad in style.css) but still need a preview
  // for the "Read on" button to render; CONTRA_MANUAL_PREVIEWS entries
  // remain as hand edits that win where present. archivePosts rides along
  // for the ledger's fold-out cards (every post, including untagged ones).
  const rowPostGroups = [homeEssays, homePostscripts, heroArchive, essaysAll, postscriptAll, contraAll, archivePosts];
  const rowPosts = dedupeByLink(rowPostGroups.flat());
  if (rowPosts.length) {
    console.log(`Fetching extended previews for ${rowPosts.length} row posts`);
    // 10 paragraphs, not 6: the plate fills two columns bottom-flush,
    // and six was enough only for posts that write long ones. A post
    // of short paragraphs (The Blackpill's run ~200 chars each) came
    // to barely a third of the text the box wants, and the fitter's
    // too-short path collapsed it to a single line. The fitter cuts
    // whatever it is given down to the box, so the extra costs
    // nothing but a little markup.
    const extended = await mapBatched(rowPosts, 10, (p) => fetchExtendedPreview(p.link, 10));
    const parasByLink = new Map();
    const artistByLink = new Map();
    rowPosts.forEach((p, i) => {
      let paras = extended[i].paragraphs;
      if (extended[i].artist) artistByLink.set(p.link, extended[i].artist);
      if ((!paras || !paras.length) && rssBodyByLink.has(p.link)) {
        // Same fallback as the hero's — recent posts still in the feed can
        // recover their free-preview paragraphs from content:encoded.
        paras = extractParagraphs(rssBodyByLink.get(p.link), 6);
      }
      if (paras && paras.length) parasByLink.set(p.link, paras);
    });
    console.log(`Cover artist credit found for ${artistByLink.size} of ${rowPosts.length} row posts`);
    // The same post appears as distinct objects across collections (the
    // archive mosaic's picks come from archivePosts; the section pages
    // render the essaysAll/postscriptAll/contraAll objects) — dedupeByLink
    // fetched each link once, so attach the result to every copy by link
    // rather than only to the object that survived the dedupe.
    for (const p of rowPostGroups.flat()) {
      const paras = parasByLink.get(p.link);
      if (paras) p.previewParagraphs = paras;
      const artist = artistByLink.get(p.link);
      if (artist) p.coverArtist = artist;
    }
  }


  // Every failure here already survived fetchHtml's retries. A few are
  // tolerable (those cards fall back to feed excerpts or lose their
  // credit); past a quarter of the posts the site would be visibly
  // gutted — abort nonzero so a scheduled deploy keeps the previous
  // complete build instead.
  if (failedPageFetches) {
    console.warn(`WARNING: ${failedPageFetches} post pages failed to fetch after retries — their cards lose excerpts/credits`);
    if (failedPageFetches > rowPosts.length / 4) {
      console.error('Too many failed post fetches (rate limit?) — aborting build');
      process.exit(1);
    }
  }


  // Hand-edited text overrides win over everything fetched above. Applied
  // to every collection that reaches a page — the same post can appear as
  // different objects in several of them, so no deduping here.
  const allPosts = [...rssPosts, ...essaysAll, ...postscriptAll, ...contraAll, ...archivePosts].filter(Boolean);
  applyContentOverrides(allPosts);
  // After the overrides, so a hand-written dek gets the same treatment as
  // a fetched one (and so an override can opt out by not matching).
  applyDekBylines(allPosts);
  // (a dek written as it must read, set after the dek parser so a postscript keeps its number and its byline from the
  // feed's dek while the card says what's written here — content-overrides.js dekAsIs)
  for (const p of allPosts) { const o = CONTENT_OVERRIDES[slugOf(p.link)]; if (o && o.dekAsIs) p.subtitle = o.dekAsIs; }
  applyTitleHyphenation(allPosts);

  const html = renderHomepage({ essays: homeEssays, postscripts: homePostscripts, contras: homeContras, archives: heroArchive, pool: allPosts });

  // give.html is only mined for assets now (see GIVE_SRC_PATH): the
  // founders' Substack links and signature images, the latter written out
  // from their inline base64 to real cacheable files.
  console.log('Reading give.html');
  const giveSrc = fs.readFileSync(GIVE_SRC_PATH, 'utf8');
  const founders = extractFounders(giveSrc);
  for (const f of founders) {
    // Founder headshots (for the About page's masthead panel): inline
    // base64 in give.html → real cacheable files here.
    if (f.photoDataUri) {
      const ext = f.photoDataUri.startsWith('data:image/png') ? 'png' : 'jpg';
      f.photo = writeDataUriImage(f.photoDataUri, `people/${slugify(f.name)}.${ext}`);
    }
  }

  const archivePool = archivePosts;

  const pages = {
    // (the deks' opening On and Contra in lower case on the front page — "lowercase on and contra on homepage", "the
    // deks only", 2026-10-24; the cards' deks are the copies the overlays and the hidden twins are made from)
    'index.html': html,
    'about.html': renderAboutPage(founders, (() => {
      for (const slug of ABOUT_SUBSCRIBE_COVER_SLUGS) {
        const p = allPosts.find((q) => q && q.image && slugOf(q.link) === slug);
        if (p) return cdnVariant(p.image, 1200) || p.image;
      }
      return '';
    })()),
    'archive.html': renderArchivePage(archivePool),
    // (the store shut for now, its address sent home — "Make the store not reachable, write (Coming Soon) next to it", 2026-11-05;
    // renderStorePage(await loadStore()) here again, and the nav's links back, to open it)
    'store.html': '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=index.html"><title>The New Critic</title></head><body><a href="index.html">The New Critic</a></body></html>',
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const [filename, content] of Object.entries(pages)) {
    fs.writeFileSync(path.join(OUT_DIR, filename), withFromWwwStrip(cleanPageLinks(withAnalytics(markMega(holdFirstCovers(content, filename)), filename)), filename), 'utf8');
    console.log(`Wrote ${path.join(OUT_DIR, filename)}`);
  }
  fs.writeFileSync(path.join(OUT_DIR, 'archive-peek.json'), archivePeekJson(archivePool), 'utf8');
  // For search engines on thenewcritic.com: this build's three pages. The
  // posts live on www.thenewcritic.com, which has Substack's own robots.txt
  // and sitemap; both are named here so a crawler finds everything.
  fs.writeFileSync(path.join(OUT_DIR, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: https://thenewcritic.com/sitemap.xml\nSitemap: https://www.thenewcritic.com/sitemap.xml\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ['/', '/about', '/archive'].map((p) => `  <url><loc>${CANONICAL_ORIGIN}${p}</loc></url>\n`).join('') + '</urlset>\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'style.css'), slimCss(fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8')), 'utf8');
  // The site runs on system faces now, so there may be no fonts/ to copy.
  // Guarded because this loop sits BEFORE the asset copies below — an
  // unguarded ENOENT here aborted main() after the pages were written,
  // leaving the mark, the favicon and the panel fitter stale in dist/.
  const fontsDir = path.join(__dirname, 'fonts');
  if (fs.existsSync(fontsDir)) {
    fs.mkdirSync(path.join(OUT_DIR, 'fonts'), { recursive: true });
    for (const f of fs.readdirSync(fontsDir)) {
      fs.copyFileSync(path.join(fontsDir, f), path.join(OUT_DIR, 'fonts', f));
    }
  }
  // The nav wordmark: the hand-drawn framed bird (white ink on
  // transparency, extracted from "Bird logo.png" in the repo root — see
  // assets/bird-mark.png).
  // (bird-mark.png and bird-logo.png are no longer copied: nothing on any page references them.)
  // The bird that closes the sidebar (see renderNav / .nav-bird). Kept in
  // assets/ under a clean name rather than read from the root "Bird
  // logo.png" it was drawn as — the build shouldn't depend on a filename
  // with a space in it, and the root copy is deliberately untracked.

  // (the tab's icon the bird alone in charcoal, as an SVG and a PNG for the browsers that want one — "Have this show just
  // the charcoal svg of the bird and The New Critic", 2026-11-07: assets/favicon.svg, the column's bird squared, and its
  // 64px rendering; the old white bird on black, FAVICON_B64, kept for nothing)
  fs.copyFileSync(path.join(__dirname, 'assets', 'favicon.png'), path.join(OUT_DIR, 'favicon.png'));
  fs.copyFileSync(path.join(__dirname, 'assets', 'party-flyer.jpg'), path.join(OUT_DIR, 'party-flyer.jpg')); // (the party flyer over the front page)
  fs.copyFileSync(path.join(__dirname, 'assets', 'about-blue.jpg'), path.join(OUT_DIR, 'about-blue.jpg')); // (the flyer's painting in About's blue, behind the masthead)
  fs.copyFileSync(path.join(__dirname, 'assets', 'favicon.svg'), path.join(OUT_DIR, 'favicon.svg'));
  // (The band's bird mask and its assets/bird.png copy are retired, 2026-09-17.)
  // ONE LINE SAYS WHETHER THE BUILD IS WHOLE (2026-09-17): the pages
  // are written either way (a card that lost its post page falls back
  // to the feed), but any post page that never came back is reported
  // here in a fixed form and the process exits nonzero, so a single
  // run's exit status is the ship's check — no grepping the log.
  if (failedPageFetches) {
    console.error(`FETCH FAILED ${failedPageFetches}`);
    process.exitCode = 1;
  } else {
    console.log('FETCH OK');
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = {
  parseItems,
  renderHomepage,
  // Extraction pipeline, exported for audit scripts/tests.
  extractParagraphs,
  extractPreloads,
  looksLikeProse,
  stripHtml,
  fetchHtml,
};
