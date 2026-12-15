// THE LATEST'S RAIL RIDES UP WITH THE ROWS (design/latest-rail, 2026-10-04,
// at the user's word — "The Latest column should pull up in same way as
// content on top band transition"): the rail's box begins where the
// strip's foot stands once it has settled — the page's rest (the name's
// block and the air under it, as band-mark.js reads it) plus the settled
// strip's 144 — so through the pull the rail comes up the window with the
// rows, a pixel for a pixel, and its hold pins under the strip just as the
// strip settles. Before, the box began at the body's top, behind the
// opening, and the rail held still on the screen while the rows rose.
// (the side column this much wider than its nav and its two 54s — "Expand the side column by 27px", 2026-10-15; read by
// the column's width and the bird's size below)
var RAIL_MORE = 27;
// (the column on the right since, in the gutter the rows leave there, 274 — the 238 and 36 more — the rows from the nav's
// inset at the left, the T's stem's — "Move the latest under the bird. Expand that column by 36px", "Move the content to
// the left", 2026-10-15: RAIL_COL; ncStemX the stem's left edge off the window's left, on a whole pixel)
var RAIL_COL = 238 + 36;
// (the rows' left edge 54 off the window's side since, their right still the nav's inset short of the column under the
// socials — "have the left margin of the content column be 54px from the side", 2026-10-15)
var NC_ROWL = 54;
// (the old strip over the rows — the head rail's sub-ticker — stands out of sight since the band moved into main (style
// .css: no height, no opacity), its words, logo and colophon with it; what only lays it out is skipped while it is
// gone — "Identify why the site loads so slowly ... lowest risk fixes", 2026-10-15)
var ncStripGone = function (st) { return !!st && st.offsetHeight === 0 && getComputedStyle(st).opacity === '0'; };
var ncStemX = function () {
  var w0 = document.querySelector('a.content-name .content-name__block .tnc-words svg.band-logo__line'), r = w0 && w0.getBoundingClientRect();
  return r && r.height ? Math.round(r.left + r.height * 45.3 / 300) : 53;
};
(function () {
  var rails = [].slice.call(document.querySelectorAll('.latest-rail'));
  var main = document.querySelector('main');
  // (the swallow's ink is its shield's since 2026-10-07 — a diamond, then a
  // seal, then "Use this as the shape": the shield is sized, set on its
  // middle and on the 54 gutter where the bird was; build.js, THE BIRD IN A
  // SHIELD)
  // (the shield alone since the bird went under the frame — "Tuck wings and
  // tail under the outline", 2026-10-07: the bird now comes first in the
  // stamp's drawing, and a list of the two found it, not the frame)
  var BIRD_INK = '.band-logo__bird .band-logo__shield';
  // THE NAV STACKED AT THE RIGHT (2026-10-09, at the user's words — "Right align Subscribe, ... nav items in a vertica
  // stack to the right of the bird, reduce height of Wordmark/logo accordingly"): the list's words one over another,
  // their last ink on the band's 20 from the right, the first's capitals level with the name's and the last's
  // baseline with its foot, no commas; the name smaller, so it, a word's gap and the stack fill the band between its
  // two 20s
  var NAV_STACK = true;
  // (the gaps either side of the bird, between NEW and CRITIC, this much short of the words' gap — seatLogo, bandGeo)
  var BIRD_TUCK = 20;
  // (the gaps between the words and the bird a tenth wider since 2026-10-11 — "Add 10% more space between words in
  // wordmark", "words and logo": the name that much smaller, THE and CRITIC still on the 20s, every gap 1.1 of what
  // it was, the bird's tuck with them)
  // (and a tenth again — "Add another 10% to the gaps": 1.1 of the 1.1)
  // (and 15% on that — "increase gaps between words in wordmarks by 15% to lower height", 2026-10-11: 1.15 of the
  // 1.21, the name and the band lower by what the letters give up)
  // (and 15% again with the bird back between NEW and CRITIC — "expand gaps by 15%")
  // (and 15% again — "increase gaps around wordmark logo by 15%", "I meant gaps between words", the same day)
  var GAP_K = 1.21 * 1.15 * 1.15 * 1.15;
  // (the air round the name — over it, under it and off the window's sides, one: 23 for a few minutes on 2026-10-11,
  // the gaps' 15% taken for the air's, then 20 again)
  var WM_SIDE = 20;
  // (whether the band still shows its stack: from 1024 up it stands in the column since 2026-10-09)
  var NAV_STACK_SHOWN = function (st) { return navStackW(st) > 0; };
  var navRightX = null;
  var navWords = function (st) {
    var run = st && st.querySelector(':scope > .sub-ticker-run');
    return run ? [].filter.call(run.children, function (c) { return !c.classList.contains('band-logo') && c.offsetWidth && c.querySelector('b'); }) : [];
  };
  var navCx = null;
  // (a word's ink across, its own bearings read from the face)
  var navInk = function (c) {
    var b = c.querySelector('b'), cs = getComputedStyle(b), r = b.getBoundingClientRect();
    navCx = navCx || document.createElement('canvas').getContext('2d');
    navCx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    // (the letters' spacing too, since the line under THE LAST MAGAZINE wears the bylines' — 2026-10-09)
    try { navCx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; } catch (e) {}
    var t = cs.textTransform === 'uppercase' ? b.textContent.toUpperCase() : b.textContent;
    var m = navCx.measureText(t);
    return { l: r.left - m.actualBoundingBoxLeft, r: r.left + m.actualBoundingBoxRight };
  };
  // (two lines since — "Have two lines, Subscribe, Store, Archive/The Last Magazine": the words before THE LAST
  // MAGAZINE one line, with their commas, and it the other)
  var navLines = function (st) {
    var w = navWords(st);
    // (THE LAST MAGAZINE the top line — "Put The Last Magazine on top tho")
    if (w.length > 1 && w[w.length - 1].classList.contains('sub-ticker-half--tlm')) return [w.slice(-1), w.slice(0, -1)];
    return w.map(function (c) { return [c]; });
  };
  var navStackW = function (st) {
    var w = 0;
    navLines(st).forEach(function (ln) { w = Math.max(w, navInk(ln[ln.length - 1]).r - navInk(ln[0]).l); });
    return w;
  };
  // THE BAND'S GEOMETRY (2026-10-05): the swallow's ink set on the 54 gutter
  // (--bird-dx, style.css), and read: each word's ink inside its box, the
  // name's first stroke (x0L) and CRITIC's last (x0), the swallow's first
  // ink (x1) and last (x1R). Shared with the column's edge (evenMid).
  // THE NAV OVER THE NAME (2026-10-05, at the user's words — "Move nav band
  // above the wordmark/logo. set bird wings 18px from top and bottm and
  // wordmark 27px from top and bottom"): from 1024 up the 36 strip stands
  // at the band's head (style.css, THE NAV OVER THE NAME) and the name and
  // the swallow under it, in a field the name's ink and 27 over and under
  // it (a whole pixel: --strip-settled, the strip's height); the swallow
  // drawn to the name's ink and 18 more, so its wings stand 18 from the
  // field's top and foot, the two on one middle (--logo-dy, --bird-s,
  // --bird-dy). Read again only when the window's width changes.
  var logoW = -1;
  var wideLogo = window.matchMedia('(min-width: 1024px)');
  // (a tenth smaller again since 2026-10-10 — "Make wordmark 10% smaller": 0.9 of the 0.9)
  // (whole again since 2026-10-11 — "Keep top band always in expanded size": the name at the size it opened at, and
  // THE NAME OPENS BIG, finding nothing to grow, stands down)
  var WM_SCALE = 1;
  var FOOT_BAND = true;
  // (and the band over the name since 2026-10-11 — "Move the bottom band on top of the wordmark": the line's band at
  // the window's top, its rule at its foot, the name's band under it, the two one head — --strip-settled — its
  // height the line's band, the rule, and the name with its air; THE LINE IN THE FOOT BAND, now at the head)
  // (back at the foot the same day — "Revert wordmark on top and nav band on bottom")
  // (true again since 2026-10-13 — "Move bottom band to top of the site": the band at the window's top, its rule
  // under it, the name and the column under that)
  var FOOT_TOP = true;
  // (at the window's foot again since, across the content's column only — "move top band to the bottom in the left
  // column", 2026-10-13: FB_ACROSS off; the line spread as it stood at the top, SPREAD)
  FOOT_TOP = false;
  // (and at the window's top again since, edge to edge, the column's name and bird in it — "Move the nav band into a
  // top band that runs edge to edge. Move the wordmark into the top left, move the bird into the middle", 2026-10-14;
  // THE BAND'S MARKS, seatUnder)
  FOOT_TOP = true;
  // (and at the window's foot again since, edge to edge, its line spread evenly as it stood on 2026-10-11, the names in
  // the column's top and the bird over the band — "Using the current wordmark/logo, use this as a reference to bring
  // back the bottom nav band/left side column format", 2026-10-14: FOOT_TOP off, the line not SPREAD)
  FOOT_TOP = false;
  // (and the name in a band at the window's foot since 2026-10-11 — "Move wordmark to the bottom": the line's band
  // alone the head, --strip-settled; the name in its band at the foot, its air 20 over and under it, the band's rule
  // over it — its ground .foot-band, its height --foot-band; each of the name's and the bird's rises a calc on the
  // window's height, so a window grown taller needs no seating)
  // (and the name back at the head with the line's band at the foot the same day — "Revert wordmark on top and nav
  // band on bottom")
  var NAME_FOOT = false;
  // (and the name out of the head altogether since 2026-10-13 — "Move THE NEW above CRITIC in the Latest", the band
  // gone: the head no height, the band's name still laid out unseen so the column's edge reads it as before;
  // build.js and style.css, THE NAME IN THE COLUMN)
  var NAME_IN_RAIL = true;
  var SPREAD = NAME_IN_RAIL; // (the band's line spread — THE BAND'S LINE SPREAD, seatUnder)
  // (the names apart since 2026-10-14 — THE NEW CRITIC at the column's top, THE LAST MAGAZINE in the band, the bird
  // between: style.css THE NAMES APART)
  main.classList.add('logo-split');
  SPREAD = false; // (the line even from the window's 20 to its 20 again since 2026-10-14, FOOT_TOP's note)
  var ruleW = function () { return parseFloat(getComputedStyle(main).getPropertyValue('--band-rule')) || 2; };
  window.__ncWmScale = WM_SCALE;
  var seatLogo = function (st) {
    if (window.__ncOpenClear) window.__ncOpenClear();
    var vw = document.documentElement.clientWidth;
    if (!st || !main || vw === logoW) return;
    logoW = vw;
    var props = ['--logo-dy', '--bird-s', '--bird-dy'];
    if (!wideLogo.matches || !main.classList.contains('wm-banded')) {
      props.forEach(function (p) { st.style.removeProperty(p); });
      main.style.removeProperty('--strip-settled');
      // (and the list's line under the name let go: THE NAV UNDER THE NAME is from 1024 up)
      [].forEach.call(st.querySelectorAll(':scope > .sub-ticker-run > *'), function (c) { c.style.removeProperty('top'); c.style.removeProperty('position'); c.style.removeProperty('left'); c.classList.remove('nav-stack'); });
      return;
    }
    var bird = st.querySelector(BIRD_INK);
    var paths = st.querySelectorAll('.band-logo svg:not(.band-logo__bird) path');
    if (!bird || !paths.length) return;
    // (the bird held still while it is set back and read: its translate and scale move on a transition, so set back
    // to nothing it was read where it still stood, part way home, and seated from there — its rise came out 0 and
    // it jumped up as the column shut, "Bird moves up on column collapse", 2026-10-09. The transition is let back
    // once the seat is written and drawn, so nothing runs between the two)
    var birdSvg0 = st.querySelector('.band-logo__bird');
    if (birdSvg0) {
      birdSvg0.style.setProperty('transition', 'none', 'important');
      setTimeout(function () { void birdSvg0.getBoundingClientRect(); birdSvg0.style.removeProperty('transition'); }, 0);
    }
    st.style.setProperty('--logo-dy', '0px'); st.style.setProperty('--bird-s', '1'); st.style.setProperty('--bird-dy', '0px');
    var inkY = function () {
      var t = Infinity, b = -Infinity;
      [].forEach.call(paths, function (q) { var r = q.getBoundingClientRect(); if (r.width) { t = Math.min(t, r.top); b = Math.max(b, r.bottom); } });
      return { t: t, b: b };
    };
    var logoEl = st.querySelector('.band-logo');
    // (measured only once the column and the list are laid out: till then
    // the next seating asks again — bandGeo calls this each time)
    var fitMeasured = false;
    if (logoEl) logoEl.style.removeProperty('font-size');
    var k = inkY();
    if (!isFinite(k.t)) return;
    // THE LIST KEEPS ITS 36s (2026-10-07): the name at the sheet's size
    // stands 18 over and under in the band of 155 ("Reduce space above
    // and below stamp/wordmark to 18px") where the list between CRITIC
    // and the swallow keeps 36 clear either side; where it would not, the
    // name comes down just so far. The name's left is the swallow's right
    // margin and the swallow is centred on the column (bandGeo), so the
    // swallow's width falls out: CRITIC may end at 2 x the column's middle
    // less the window, the list and its two 36s.
    var railEl = document.querySelector('.page-rows .latest-rail--latest');
    void railEl;
    var runEl = st.querySelector(':scope > .sub-ticker-run');
    if (logoEl && runEl) {
      var rr = { width: 1 };
      var lk = [].filter.call(runEl.children, function (c) { return !c.classList.contains('band-logo') && c.offsetWidth && c.querySelector('b'); });
      var nl = Infinity, nr = -Infinity, ll = Infinity, lr = -Infinity;
      [].forEach.call(paths, function (q) { var r = q.getBoundingClientRect(); if (r.width) { nl = Math.min(nl, r.left); nr = Math.max(nr, r.right); } });
      lk.forEach(function (c) { var r = c.getBoundingClientRect(); ll = Math.min(ll, r.left); lr = Math.max(lr, r.right); });
      if (rr.width && isFinite(nl) && isFinite(ll)) {
        fitMeasured = true;
        // (the name and the swallow 18 off the window's sides since later
        // that day — "Move stamp and wordmark to sit 18px from the sides":
        // the name's width and the swallow's, as tall as the name's ink at
        // the swallow's own proportion, share the window less the two 18s,
        // the list and its two 36s)
        var bb0 = bird.getBoundingClientRect();
        var bAr = bb0.height ? bb0.width / bb0.height : 0.9;
        var nW = (nr - nl) + bAr * (k.b - k.t);
        // (the bird in the name since 2026-10-09 — "Move the bird betwen THE NEW and Critic": the name's width read
        // word by word, THE and NEW as they stand, then a word's gap, the bird, a gap and CRITIC, whatever shift
        // CRITIC carries from the last seating)
        var inkX0 = function (sel) {
          var l = Infinity, r = -Infinity;
          [].forEach.call(st.querySelectorAll(sel), function (q) { var qr = q.getBoundingClientRect(); if (qr.width) { l = Math.min(l, qr.left); r = Math.max(r, qr.right); } });
          return isFinite(l) ? { l: l, r: r } : null;
        };
        var tX = inkX0('.band-logo__top svg path'), mX = inkX0('.band-logo__mid svg path'), cX = inkX0('.band-logo__low svg path');
        if (tX && mX && cX) nW = (mX.r - tX.l) + 2 * (mX.l - tX.r) + bAr * (k.b - k.t) + (cX.r - cX.l);
        var maxW = vw - 36 - 72 - (lr - ll);
        // (no longer: the name spaced and sized as the colophon's since 2026-10-09, below)
        void maxW; void nW;
      }
    }
    // THE NAME AS THE COLOPHON'S (2026-10-09, at the user's word — "Space the top wordmark like the colophon, with
    // bigger text"): the name at the colophon's size, the window less two 54s, and its words the colophon's 0.6226
    // of a cap apart, ink to ink
    if (logoEl) {
      var coLogo = document.querySelector('.page-rows > .section-band--colophon.colo .colo-logo');
      var coFs = coLogo && parseFloat(getComputedStyle(coLogo).fontSize);
      // (bigger since, to the band's 20 from either side rather than the colophon's 54 — "Make logo wordmark bigger
      // to reduce spacing": THE and CRITIC stand at the 20s, so the name at the colophon's proportions across the
      // window less two 20s brings the gaps between its words back to the colophon's 0.6226 of a cap)
      var coSpan = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--colo-span'));
      // (and bigger still, its gaps the drawing's own word space, as the band had them before it took the colophon's
      // — "Make bigger still to return to old spacing": the colophon's three 0.6226s in its span the name's three
      // --wm-space)
      var wmSp = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--wm-space'));
      if (coSpan > 0 && wmSp > 0) coSpan -= 3 * (0.6226 - wmSp);
      if (coSpan > 0) coFs = (vw - 2 * WM_SIDE) / coSpan;
      // (the bird's gaps 20 short of the words' on either side — "Reduce the gap between W and bird and C and bird by
      // 20 px on either side", 2026-10-09: the 40 they give up goes to the name, THE and CRITIC still at the 20s;
      // bandGeo, BIRD_TUCK)
      if (coSpan > 0 && BIRD_TUCK && !NAV_STACK_SHOWN(st)) coFs = (vw - 2 * WM_SIDE + 2 * BIRD_TUCK) / coSpan;
      // (a tenth smaller since 2026-10-10 — "Increase the spacing between the words and bird in the wordmark to
      // decrease size of wordmark by 10%": THE and CRITIC still on the 20s, the room the letters give up gone to the
      // gaps between the words and the bird — bandGeo spreads them)
      if (coFs) coFs *= WM_SCALE;
      // (and smaller again by the stack and a word's gap before it, the nav stacked at the right)
      if (NAV_STACK && coSpan > 0) {
        navLines(st).forEach(function (ln) { ln.forEach(function (c, i) { c.classList.toggle('nav-before-tlm', i === ln.length - 1); }); });
        var sW = navStackW(st);
        if (sW > 0) coFs = (vw - 2 * WM_SIDE - sW) / (coSpan + (wmSp > 0 ? wmSp : 0.6226));
      }
      if (coFs) logoEl.style.setProperty('font-size', coFs.toFixed(2) + 'px', 'important');
      // (no wider than leaves the bird 24 clear of NEW and of CRITIC, as the opening was held where the window is
      // narrow — "Keep top band always in expanded size", 2026-10-11: the words' gaps the bird's and the tuck, the
      // name's and the bird's widths read at this size, the bird as tall as the name's ink)
      if (coFs && WM_SCALE === 1) {
        var kF = inkY(), bbF = bird.getBoundingClientRect();
        var wF = function (sel) { var l = Infinity, r = -Infinity; [].forEach.call(st.querySelectorAll(sel), function (q) { var qr = q.getBoundingClientRect(); if (qr.width) { l = Math.min(l, qr.left); r = Math.max(r, qr.right); } }); return isFinite(l) ? r - l : 0; };
        var W1 = wF('.band-logo__top svg path') + wF('.band-logo__mid svg path') + wF('.band-logo__low svg path') + (bbF.height ? bbF.width / bbF.height : 0.9) * 1.03 * (kF.b - kF.t);
        var room = (vw - 2 * WM_SIDE) - BIRD_TUCK - 3 * 24;
        var fK = W1 > room && W1 > 0 ? room / W1 : 1;
        // (and the gaps GAP_K of what they come to at that size: the room the name gives up theirs)
        var gS = (vw - 2 * WM_SIDE) - W1 * fK;
        if (W1 > 0 && gS > 0) fK *= (W1 * fK - (GAP_K - 1) * gS) / (W1 * fK);
        if (fK !== 1) { coFs *= fK; logoEl.style.setProperty('font-size', coFs.toFixed(2) + 'px', 'important'); }
      }
      // (the grid's gap the drawing's word space since the name took it — 0.6226, the colophon's, before — and the
      // name at its own width, so no word is squeezed when it runs wide)
      logoEl.style.setProperty('column-gap', (wmSp > 0 ? wmSp : 0.6226) + 'em', 'important');
      logoEl.style.setProperty('width', 'max-content', 'important');
      var midEl = logoEl.querySelector('.band-logo__mid');
      if (midEl) midEl.style.setProperty('margin-left', '0px', 'important');
      k = inkY();
    }
    // (the strip under the name again since later that day — "Set band
    // below wordmark": the field the band's box, from the window's top to
    // the strip, the name 27 from either; THE NAV UNDER THE NAME, style.css)
    // (108 with its rule since later still — "bottom band should be 54px.
    // Top should be 108px": the field 106 over its 2, the name centred in
    // it at its own size, the swallow's wings 18 from either edge)
    // (THE NAV OVER THE NAME, 2026-10-06 — "Move bottom band above the
    // wordmark/logo": the strip's 52 and its 2 rule at the window's top,
    // the name's 106 under them, one head of 160 — everything reckoned off
    // --strip-settled follows; style.css, THE NAV OVER THE NAME)
    // (and under it since the same hour — "Make nav band charcoal with
    // white text, move below wordmark/logo": the name's 106 and its rule at
    // the top, the strip's 52 and its rule under them)
    // (the band 27 taller and the strip gone since 2026-10-06 — "Expand
    // top band by 18px" / "I want it to grow 27px actually"; "Remove the
    // nav band": the name's field 133 over its 2, the nav's words a list
    // in it between the name and the swallow — THE NAV IN THE NAME'S BAND)
    // (9 less over and under since 2026-10-06 — "Reduce band margins by
    // 18px on top and bottom", then "Actually only 9px on both sides": the
    // field 115)
    var wmH = k.b - k.t;
    // (THE DIAMOND A THIRD BIGGER, 2026-10-07 — "Make the diamond 30%
    // bigger, and expand the height of the top band to match": the diamond
    // 1.3 times what it was, 1.375 x 1.3 of the name's ink, and the band
    // taller by just what the diamond gained, in whole pixels, so the air
    // over and under the diamond stands as it was)
    var BIRD_K = 1.375 * 1.3;
    // (THE NAME 27 FROM THE BAND'S TOP AND FOOT, 2026-10-07, at the user's
    // word — "Make wordmark in top band bigger so it has 27px margins on
    // top and bottom": the band stays 137 — the 115 and the 22 the diamond's
    // growth added at the cap of 54.21 — where it was reckoned off the
    // name's ink; the name grows to 27 from its top and foot (style.css,
    // the cap 83, then 110 — "match wordmark margin with the bird margin"), and the swallow keeps its size, 1.7875 of that old cap
    // rather than of the name's ink, 20 from the band's edges)
    // (155 for a few minutes — "Expand the top band by 18px" — but the
    // opening's scroll and the rule under the band are reckoned off the
    // band's height elsewhere, and the rule fell away from it: 137 again)
    // (155 again — "Expand the top band by 18px, find the other height
    // assumptions first": everything else reads the band's height off
    // --strip-settled and the strip's own height, which this writes, and
    // the opening's lift and the first row's seat follow it; checked
    // headless at 1440 x 900, the rule at 155, the first picture 18 lower)
    var F = 155;
    // ("give the bird the same 27px margins", then "Have bird stretch to
    // 13.5px margins on top and bottom": the bird's box the band less 13.5
    // over and under, 110 in the 137)
    // (as tall as the name's cap again — "match stamp height with wordmark height": the name's own ink height, so
    // the two stay matched whatever the band's height)
    var birdH = wmH;
    // (a thirtieth bigger since 2026-10-09 — "Make bird 3% bigger, keeping margins the same": 1.03 of the name's
    // ink, on its middle; the band's air still read off the name's ink)
    birdH = wmH * 1.03;
    // (THE BIRD BETWEEN THE NEW AND CRITIC AGAIN, 2026-10-09 — "Move the bird betwen THE NEW and Critic": as tall as
    // the name's ink, on the same middle — a few minutes 1.07 of it, "make the bird 7% bigger than the text", then
    // "actually make bird same height as letters")
    var H = F;
    // THE NAV UNDER THE NAME (2026-10-09, at the user's words — "Center the wordmark and move the nav into a line
    // beneath the wordmark", "Keep padding the same above top and bottom as above wordmark", "Keep wordmark the
    // current size"): the name where it stood, its air over it as before, and the list a line under it, as far under
    // the name's ink as the name is under the band's top; the band then as much again under the list's baseline
    var navEls = runEl ? [].filter.call(runEl.children, function (c) { return !c.classList.contains('band-logo') && c.offsetWidth && c.querySelector('b'); }) : [];
    var navCap = 0;
    navEls.forEach(function (c) { c.style.setProperty('position', 'relative', 'important'); c.style.setProperty('top', '0px', 'important'); });
    if (navEls.length) { var nc0 = capsOf(navEls[0].querySelector('b')); if (nc0) navCap = nc0.base - nc0.cap; }
    // (the air 20 over the name, between it and the list and under the list, whatever the name's size, since it took
    // the colophon's: "Keep padding the same above top and bottom as above wordmark")
    var AIR = WM_SIDE;
    // (a rule between the name and the list for a few minutes that day — "Add a Line above the nav to separate that
    // from the wordmark", then edge to edge, then "Remove rule")
    H = Math.round(navCap > 0 && !NAV_STACK ? 3 * AIR + wmH + navCap : 2 * AIR + wmH);
    // (and the line under the name — THE LINE UNDER THE NAME, 2026-10-10: The Last Magazine's capitals AIR under the
    // name's ink, the band AIR under the line's baseline; seatUnder sets the line)
    // (the line's capitals read off the list's Garamond since The Last Magazine went to the kickers' Work Sans — "Make
    // the last magazine all caps work sans", 2026-10-13: the band's air stays the list's)
    var undT = (SPREAD && st.querySelector('.band-under--new > *')) || st.querySelector('.band-under--the > *');
    if (undT && undT.offsetWidth && !FOOT_BAND) { var cu0 = capsOf(undT); if (cu0) H = Math.round(3 * AIR + wmH + (cu0.base - cu0.cap)); }
    // (the line gone to the band at the window's foot since — THE LINE IN THE FOOT BAND, seatUnder: the name AIR from
    // the band's top and foot)
    if (FOOT_BAND) H = Math.round(2 * AIR + wmH);
    if (NAME_IN_RAIL) H = 0;
    main.classList.toggle('name-in-rail', NAME_IN_RAIL);
    // (the line's band over the name: its own height, 20 over and under the line's capitals, and its rule)
    var topB = 0;
    if (FOOT_BAND && FOOT_TOP && undT && undT.offsetWidth) {
      var cuT = capsOf(undT);
      // (29 over and under its line, as the foot band was, with the name over the content — "Move bottom band to top of
      // the site")
      // (54 since — "Move the top band margins to 54px")
      // (27 since — "have 27px above and below text in the top band"; FB_AIR, seatUnder)
      // (36 taller since 2026-10-14 — "expand the band size by 36px"; FB_AIR, seatUnder)
      if (cuT) { var fbT = Math.round((NAME_IN_RAIL ? 54 + 36 + 18 + 18 : 40) + (cuT.base - cuT.cap)); main.style.setProperty('--foot-band', fbT + 'px'); topB = fbT + ruleW(); H += topB; }
    }
    var vhN = window.innerHeight, nameB = 0;
    if (NAME_FOOT && topB) {
      nameB = Math.round(2 * AIR + wmH);
      H = topB - ruleW();
      main.style.setProperty('--foot-band', nameB + 'px');
    }
    var vcalc = function (v) { return nameB ? 'calc(100svh + ' + (v - vhN).toFixed(2) + 'px)' : v.toFixed(2) + 'px'; };
    main.style.setProperty('--strip-settled', H + 'px', 'important');
    // (the root too, for the name over the content under the band at the top — "Move bottom band to top of the site")
    document.documentElement.style.setProperty('--strip-settled', H + 'px');
    st.style.setProperty('height', H + 'px', 'important');
    var top = st.getBoundingClientRect().top;
    k = inkY();
    var want = AIR;
    // (THE COLOPHON'S AIR THE BAND'S, 2026-10-06 — "Make sure padding
    // matches top band proprotionally", then "I want padding to match the
    // top band, despite larger sizes": the colophon stands the band's own
    // air over and under its name's ink, in pixels, whatever its name's
    // size; style.css, THE COLOPHON IN THE CHARCOAL)
    var coA = document.querySelector('.page-rows > .section-band--colophon.colo');
    if (coA && wmH > 0) {
      var air = want.toFixed(2) + 'px';
      if (coA.style.getPropertyValue('--band-pad') !== air) coA.style.setProperty('--band-pad', air);
    }
    // (the name under the line's band and its rule)
    // (or at the window's foot, AIR into its band — NAME_FOOT)
    want += topB;
    if (nameB) want = vhN - nameB + AIR;
    st.style.setProperty('--logo-dy', vcalc(want - (k.t - top)));
    if (navCap > 0) {
      var nc1 = capsOf(navEls[0].querySelector('b'));
      if (nc1) {
        if (NAV_STACK) {
          // (stacked: the first word's capitals level with the name's, the last's baseline with its foot, the lines
          // evenly between)
          var lines = navLines(st);
          // (the lines as far apart as the items in THE LATEST's column, the two centred on the name's middle — "have the
          // two be vertically centered on top of each other with the spacing between kickers in the latest column")
          var pitch = 27.5;
          var liA = document.querySelector('.latest-rail__in.is-current .latest-rail__list > li'), liB = liA && liA.nextElementSibling;
          if (liA && liB) { var pA = liB.getBoundingClientRect().top - liA.getBoundingClientRect().top; if (pA > 0) pitch = pA; }
          // (baseline to baseline since the lines are two sizes — "Make it as big as The Latest. make subscribe, store,
          // etc. small as the kickers", 2026-10-09: the stack's ink, the first line's capitals to the last's baseline,
          // centred on the name's middle; each baseline read off the page with a hairline set on it, not reckoned from
          // the font's box, which lands a pixel apart between the sizes)
          var baseOf = function (el) {
            var pr = document.createElement('span');
            pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
            el.appendChild(pr); var y = pr.getBoundingClientRect().top; el.removeChild(pr); return y;
          };
          var c0 = capsOf(lines[0][0].querySelector('b')), cap0 = c0 ? c0.base - c0.cap : navCap;
          var base0 = top + want + wmH / 2 + (cap0 - (lines.length - 1) * pitch) / 2;
          lines.forEach(function (ln, i) {
            var bEl = ln[0].querySelector('b');
            if (!bEl) return;
            var dy = base0 + i * pitch - baseOf(bEl);
            ln.forEach(function (c) { c.style.setProperty('top', ((parseFloat(c.style.getPropertyValue('top')) || 0) + dy).toFixed(2) + 'px', 'important'); });
          });
        } else {
          var dyN = (top + want + wmH + want - nc1.cap).toFixed(2) + 'px';
          navEls.forEach(function (c) { c.style.setProperty('top', dyN, 'important'); });
        }
      }
    }
    var bi = bird.getBoundingClientRect();
    if (!bi.height) return;
    // (a tenth smaller since 2026-10-06 — "Make bird 10% smaller"; then a
    // tenth taller than the name's ink, the same hour — "have the bird be
    // 10% bigger than the wordmark"; then a quarter — "bird should be 25%
    // bigger than wordmark"; and a tenth more — "Make bird another 10%
    // bigger": 1.25 x 1.1)
    st.style.setProperty('--bird-s', (birdH / bi.height).toFixed(4));
    bi = bird.getBoundingClientRect();
    st.style.setProperty('--bird-dy', vcalc((top + want + wmH / 2) - (bi.top + bi.height / 2)));
    seatColo();
    seatUnder(st);
    if (!fitMeasured) logoW = -1;
  };
  // (THE COLOPHON'S AIR THE DEK'S, 2026-10-06 — "Padding in the colophon
  // seems off. Should match the padding above garamond dek in nav bar":
  // the air from the band's top to the dek's capitals stands from the
  // colophon's top to its name's ink, from the name's ink to the row's
  // capitals, and from the row's baseline to the foot. Read from the
  // fonts themselves, so it holds whatever the name's face: each margin
  // moves by what the air it makes is off; style.css, THE COLOPHON IN
  // THE CHARCOAL)
  var capCx = null;
  var capsOf = function (el) {
    var cs = getComputedStyle(el), r = el.getClientRects()[0];
    if (!r) return null;
    capCx = capCx || document.createElement('canvas').getContext('2d');
    capCx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var m = capCx.measureText('H');
    var lead = (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    return { cap: r.top + lead + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent, base: r.top + lead + m.fontBoundingBoxAscent };
  };
  // THE LINE UNDER THE NAME (2026-10-10, at the user's words — "Move The Last Magazine to Under THE, nave items to
  // under NEW and Socials to under CRITIC"): each piece under its word's ink — from its first stroke, the copyright
  // ending on CRITIC's last — all on one baseline — The Last
  // Magazine's capitals 20 under the name's ink (seatLogo makes the band room for it)
  var stemOfT = function (path) {
    if (!path) return null;
    var sp = ((path.getAttribute('d') || '').match(/M[^M]*/) || [])[0];
    var n = sp && sp.match(/-?\d*\.?\d+(?:e-?\d+)?/gi);
    var m = path.getScreenCTM && path.getScreenCTM();
    if (!n || !m) return null;
    var y0 = Infinity, y1 = -Infinity, k;
    for (k = 1; k < n.length; k += 2) { y0 = Math.min(y0, +n[k]); y1 = Math.max(y1, +n[k]); }
    var x = Infinity;
    for (k = 0; k + 1 < n.length; k += 2) if (+n[k + 1] > (y0 + y1) / 2) x = Math.min(x, +n[k]);
    return isFinite(x) ? m.a * x + m.e : null;
  };
  var rr0 = function (el) { return el.getBoundingClientRect().top; };
  var seatUnder = function (st) {
    if (!st) return;
    var items = st.querySelectorAll('.sub-ticker-run > .band-under');
    if (!items.length) return;
    if (!wideLogo.matches || !main.classList.contains('wm-banded')) {
      [].forEach.call(items, function (u) { u.style.removeProperty('left'); u.style.removeProperty('top'); });
      // (and no foot band under 1024 — THE LINE IN THE FOOT BAND)
      main.classList.remove('has-foot-band');
      return;
    }
    var run = st.querySelector(':scope > .sub-ticker-run');
    var inkOf = function (sel) {
      var l = Infinity, r = -Infinity, b = -Infinity;
      [].forEach.call(st.querySelectorAll(sel), function (q) { var qr = q.getBoundingClientRect(); if (qr.width) { l = Math.min(l, qr.left); r = Math.max(r, qr.right); b = Math.max(b, qr.bottom); } });
      return isFinite(l) ? { l: l, r: r, b: b } : null;
    };
    var words = { the: inkOf('.band-logo__top svg path'), new: inkOf('.band-logo__mid svg path'), critic: inkOf('.band-logo__low svg path') };
    var tlm = (SPREAD && st.querySelector('.band-under--new > *')) || st.querySelector('.band-under--the > *');
    var c0 = tlm && capsOf(tlm);
    if (!run || !words.the || !words.new || !words.critic || !c0) return;
    var foot = Math.max(words.the.b, words.new.b, words.critic.b);
    var base = foot + 20 + (c0.base - c0.cap);
    // THE LINE IN THE FOOT BAND (2026-10-11, at the user's words — "Move the nav line to a bottom band that stretches
    // edge to edge with 20px above and below"): the line's capitals 20 under the foot band's top, its baseline 20 over
    // the window's foot, each piece where it stood across the window; the band as tall as that (--foot-band; its
    // ground and rule, .foot-band, style.css THE LINE IN THE FOOT BAND). Held to the window's foot by the strip, which
    // stands at the window's top: each top a calc on the window's height, so a window grown taller needs no seating
    var vh = window.innerHeight, capH = c0.base - c0.cap;
    if (FOOT_BAND) {
      // (36 taller since 2026-10-13 — "expand the height of the nav bar by 36px": 18 more over the line and 18 more
      // under it, 38 each)
      // (9 less over and under since 2026-10-13 — "Reduce bottom band height by 18px")
      var FB_AIR = 20 + 18 - 9;
      // (54 since, the band at the top — "Move the top band margins to 54px", 2026-10-13)
      if (SPREAD) FB_AIR = 54;
      // (27 since — "have 27px above and below text in the top band", 2026-10-13)
      if (SPREAD) FB_AIR = 27;
      // (36 taller since, 18 more over and under — "expand the band size by 36px", 2026-10-14, the band at the top with
      // its name and bird)
      if (SPREAD && FOOT_TOP) FB_AIR = 27 + 18;
      // (and 18 taller again, 9 more over and under — "Increase band height by 18px. Expand bird and wordmarks accordingly")
      if (SPREAD && FOOT_TOP) FB_AIR = 27 + 18 + 9;
      // (and 18 taller again — "Expand the top column by another 18px", the same day)
      if (SPREAD && FOOT_TOP) FB_AIR = 27 + 18 + 9 + 9;
      base = FOOT_TOP ? st.getBoundingClientRect().top + FB_AIR + capH : st.getBoundingClientRect().top + vh - FB_AIR;
      if (!(NAME_FOOT && FOOT_TOP)) main.style.setProperty('--foot-band', Math.round(2 * FB_AIR + capH) + 'px');
      main.classList.add('has-foot-band');
      main.classList.toggle('foot-band-top', FOOT_TOP && !NAME_FOOT);
      [].forEach.call(items, function (u) { u.style.setProperty('top', '0px', 'important'); });
    }
    var rr = run.getBoundingClientRect();
    var probe = function (el) {
      var pr = document.createElement('span');
      pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      el.appendChild(pr); var y = pr.getBoundingClientRect().top; el.removeChild(pr); return y;
    };
    // (across the foot band since — "Align the last magazine with the margin on the copyright, move dot to the center,
    // and space out elements evenly within bottom band", 2026-10-11: The Last Magazine from the window's 20, the
    // copyright to its 20 from the right, the dot on the window's middle, and the list and the socials each evenly
    // between its neighbours, the same air either side)
    var fbX = null;
    if (FOOT_BAND) {
      var vwF = document.documentElement.clientWidth, txw = function (el) { if (!el) return 0; var g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect().width; };
      var dotF = run.querySelector(':scope > .theme-toggle.chip-dot:not(.chip-dot--rail)'), dW = dotF ? dotF.getBoundingClientRect().width : 0;
      var wT = txw(st.querySelector('.sub-ticker-run > .band-under--the')), wN = txw(st.querySelector('.sub-ticker-run > .band-under--new'));
      var wS = txw(st.querySelector('.sub-ticker-run > .band-under--critic')), wC = txw(st.querySelector('.sub-ticker-run > .band-under--copy'));
      // (the dot after the socials since — "Move the theme dot to the other side of socials", 2026-10-11: the five
      // evenly from the 20 to the 20, every gap one)
      // (the content's column alone since 2026-10-13 — "Move the nav band into the content column only": the band and
      // its line from the side column's edge to the window's, the side column running on to the window's foot;
      // --fb-l / --fb-r, style.css)
      var cL = 0, cR = vwF;
      // (across the side column again since, window edge to window edge — "Have the nav bar cut across The latest
      // column", 2026-10-13)
      var FB_ACROSS = !SPREAD || FOOT_TOP;
      // (the content's column alone again since, the side column the window's whole height — "Move the bottom band over
      // so the latest takes up full height of the site", 2026-10-14)
      if (!FOOT_TOP) FB_ACROSS = false;
      // (the name over the content from the side column's edge — THE NAME OVER THE CONTENT, build.js contentName)
      var railN = document.querySelector('.page-rows .latest-rail--latest'), rrN = railN && railN.getBoundingClientRect();
      // (and to the side column's left edge where the column is on the right — "Move the latest column to the right")
      var onL = rrN && rrN.width && railN.classList.contains('latest-rail--l'), onR = rrN && rrN.width && !onL;
      // (the column's own width, not where it stands: slid out as it shuts it stands past the window — "Expansion/
      // collapse breaks wordmark"; the name slides with the rows instead, --rail-shift)
      document.documentElement.style.setProperty('--cn-l', (onL ? railN.offsetWidth : 0) + 'px');
      document.documentElement.style.setProperty('--cn-r', (onR ? railN.offsetWidth : 0) + 'px');
      if (NAME_IN_RAIL && !FB_ACROSS) {
        var railF = document.querySelector('.page-rows .latest-rail--latest');
        var rrF = railF && railF.getBoundingClientRect();
        // (off the column's own width, not where it stands — slid out as it shuts it stands past the window)
        if (rrF && rrF.width) { if (railF.classList.contains('latest-rail--l')) cL = railF.offsetWidth; else cR = vwF - railF.offsetWidth; }
      }
      // (on the foot band, which alone reads them — not main, 2026-10-16)
      [].forEach.call(document.querySelectorAll('.foot-band'), function (fbE) {
        fbE.style.setProperty('--fb-l', cL.toFixed(2) + 'px');
        fbE.style.setProperty('--fb-r', (vwF - cR).toFixed(2) + 'px');
      });
      // (the copyright let go where the five would stand less than 20 apart — the content's column narrow at 1024)
      var cpyF = st.querySelector('.sub-ticker-run > .band-under--copy');
      // (no Last Magazine in the line since — "Get rid of the last magazine in the bottom band", 2026-10-14: kept in
      // its place unseen, the band's capitals still read off it, the list from the window's 20 and the rest evenly
      // between it and the copyright; style.css, NO LAST MAGAZINE IN THE FOOT BAND)
      var NO_TLM = true, nG = NO_TLM ? 3 : 4;
      if (NO_TLM) wT = 0;
      // (THE LAST MAGAZINE back in the line since, drawn — the band's mark, .band-mark--tlm, its capitals the line's,
      // from the band's 20 — "Move the last magazine into the bottom band", 2026-10-14)
      var bmTF = !FOOT_TOP ? st.querySelector('.band-mark--tlm') : null, capTF = capH, lwTF = 0;
      if (bmTF) { lwTF = parseFloat(bmTF.style.getPropertyValue('--bm-lw')) || 18.8; NO_TLM = false; nG = 4; wT = capTF * lwTF; }
      // (no copyright and no dot in it since — "Remove copyright from band", "And dot", 2026-10-14: THE LAST MAGAZINE from
      // the band's 20, the socials to its other 20, the nav midway; style.css, NO COPYRIGHT, NO DOT IN THE BAND)
      var NO_CD = true;
      var wCR = wC;
      if (NO_CD) { wC = 0; dW = 0; nG = NO_TLM ? 1 : 2; }
      var fitAll = (cR - cL - 40 - wT - wN - wS - dW - wC) / nG >= 20;
      if (cpyF) cpyF.style.setProperty('display', fitAll ? '' : 'none', fitAll ? '' : 'important');
      if (!fitAll) wC = 0;
      var gF = (cR - cL - 40 - wT - wN - wS - dW - wC) / (fitAll ? nG : nG - 1);
      // (between the nav's items and the socials since — "move the dot between nav items and socials", the same day)
      var xN = NO_TLM ? cL + 20 : cL + 20 + wT + gF, xD = xN + wN + gF, xS = xD + dW + gF;
      if (NO_CD) xS = xN + wN + gF;
      // (the nav from the band's 20, the socials to its other 20 and THE LAST MAGAZINE midway between them since — "Center
      // the last magazine between the nav and the socials", 2026-10-14)
      var xT = cL + 20;
      if (NO_CD && bmTF) { xN = cL + 20; xS = cR - 20 - wS; xT = (xN + wN + xS) / 2 - wT / 2; }
      fbX = { the: xT, new: xN, critic: xS, copy: cR - 20 - wC, mid: xD + dW / 2 };
      // (the copyright, unseen, still inside the window — its width kept for its place)
      if (NO_CD) fbX.copy = cR - 20 - wCR;
      if (bmTF) {
        var runTF = run.getBoundingClientRect().top;
        bmTF.style.setProperty('font-size', capTF.toFixed(3) + 'px');
        bmTF.style.setProperty('left', fbX.the.toFixed(2) + 'px');
        bmTF.style.setProperty('top', 'calc(100svh + ' + (base - capTF - runTF - vh).toFixed(2) + 'px)');
      }
      if (!fitAll) fbX.critic = cR - 20 - wS;
      // THE BAND'S LINE SPREAD (2026-10-13 — "Move the top band margins to 54px. Move copyright to the bottom THE
      // LATEST column. spaced same distance as top band items are from the rule. Move dot to top right of THE latest
      // column set 27px from side and top. Move THe last Magazine to the center of the top band. socials on right, nav
      // items on left"): the list 54 from the left, The Last Magazine on the window's middle, the socials to 54 from
      // the right; the copyright on the side column's middle, its baseline as far over the window's foot as the line's
      // over the band's rule; the dot 27 in from the column's outer side and 27 under the rule (fbDot)
      var fbDot = null, fbCopyY = null, colY = null;
      if (SPREAD) {
        if (cpyF) cpyF.style.removeProperty('display');
        wC = txw(cpyF);
        var rwF = railN ? railN.offsetWidth : 0, colMid = onL ? rwF / 2 : vwF - rwF / 2;
        // (across the band's own span since it went to the content's column's foot: cL to cR)
        fbX = { the: (cL + cR) / 2 - wT / 2, new: cL + 54, critic: cR - 54 - wS, copy: colMid - wC / 2, mid: 0 };
        // THE BAND'S MARKS (2026-10-14 — "Move the nav band into a top band that runs edge to edge. Move the wordmark
        // into the top left, move the bird into the middle", "Make margins around wordmark 20px", "Add it [The Last
        // Magazine] to the right of the band"): THE NEW CRITIC 20 from the window's left, THE LAST MAGAZINE 20 from its
        // right, as big as lets the two and the bird between them fill the band across ("Make wordmarks bigger to fit
        // the size of the band") — the band's height less two 20s at most — the bird as tall as their capitals ("Make
        // Bird the same height as the letters") and midway between them ("Center bird between the two wordmarks"), a
        // word space either side, all on the band's middle
        var bmW = st.querySelector('.band-mark--words'), bmB = st.querySelector('.band-mark--bird'), bmT = st.querySelector('.band-mark--tlm');
        if (FOOT_TOP && bmW && bmB) {
          var bandH = 2 * FB_AIR + capH, stT = st.getBoundingClientRect().top, runT = rr0(run) - stT;
          var WM_M = 20, AR_B = 0.9676;
          // (54 from the window's sides since, the names and the bird at the size they had — "move the bird and the
          // wordmarks so they start 54px from the sides", 2026-10-14)
          var SIDE_M = 54;
          var lwB = parseFloat(bmW.style.getPropertyValue('--bm-lw')) || 14.9;
          var lwT = bmT ? parseFloat(bmT.style.getPropertyValue('--bm-lw')) || 17.9 : 0;
          var twB = bmW.querySelector('.tnc-words'), gB = twB ? parseFloat(twB.style.getPropertyValue('--tw-space')) || 1.3846 : 1.3846;
          var capB = Math.min(bandH - 2 * WM_M, (cR - cL - 2 * WM_M) / (lwB + lwT + AR_B + 2 * gB));
          // (half that since — "Reduce wordmark size by 50% and expand bird to sit 20px from top and bottom of band",
          // 2026-10-14: the names half as big at their sides, the bird the band's height less two 20s)
          capB *= 0.5;
          // (a fifth bigger again since — "increase wordmarks by 20%", 2026-10-14)
          capB *= 1.2;
          // THE NAMES STACKED (2026-10-14 — "Have The New Critic sit on top of The Last Magazine sat between a 2px
          // rule. The Last Magazine should be shrunk to match the width of THE new Critic", "Move bird to the right"):
          // THE NEW CRITIC 20 from the window's left with its capitals 20 under the band's top, THE LAST MAGAZINE as
          // wide as it under it with its baseline 20 over the band's rule, a 2px rule as wide midway between (style.css
          // THE NAMES STACKED, --bm-gap the air either side of it); the two no taller than leaves 4 either side of the
          // rule; the bird 20 from the window's right
          var capT = 0, stackH = bandH - 2 * WM_M;
          // (grown with the band since, as the bird is — "Increase band height by 18px. Expand bird and wordmarks
          // accordingly": the names' size as it stood with the band 18 shorter, times the stack's growth)
          // (and again with each 18 since: the size it had with the stack 63 tall, times the stack's growth)
          capB *= stackH / 63;
          if (bmT && lwT) {
            capB = Math.min(capB, (stackH - 2 - 8) / (1 + lwB / lwT));
            capT = capB * lwB / lwT;
            // (a fifth smaller since, on THE NEW CRITIC's middle — "make the last magazine 20% smaller and center it under
            // the new critic", 2026-10-14; its baseline still 20 over the band's rule, the rule midway)
            // (and THE NEW CRITIC the bigger for it, the air either side of the rule as it stood, the names still 20 from
            // the band's top and its rule — "The New Critic will have to get bigger too to keep top and bottom margin")
            var gap0 = (stackH - capB - capT - 2) / 2;
            // (and a fifth smaller again, THE NEW CRITIC bigger again for it — "do this again, another 20%": 0.8 of 0.8)
            var TLM_K = 0.8 * 0.8;
            capB = (stackH - 2 - 2 * gap0) / (1 + TLM_K * lwB / lwT);
            capT = TLM_K * capB * lwB / lwT;
          }
          var gapR = bmT ? (stackH - capB - capT - 2) / 2 : 0;
          bmW.style.setProperty('font-size', capB.toFixed(3) + 'px');
          bmW.style.setProperty('left', (cL + SIDE_M).toFixed(2) + 'px');
          bmW.style.setProperty('top', ((bmT ? WM_M : (bandH - capB) / 2) - runT).toFixed(2) + 'px');
          bmW.style.setProperty('--bm-gap', gapR.toFixed(2) + 'px');
          bmW.style.setProperty('--bm-x', (cL + SIDE_M).toFixed(2) + 'px');
          bmW.classList.toggle('band-mark--stacked', !!bmT);
          if (bmT) {
            bmT.style.setProperty('font-size', capT.toFixed(3) + 'px');
            bmT.style.setProperty('left', (cL + SIDE_M + (capB * lwB - capT * lwT) / 2).toFixed(2) + 'px');
            bmT.style.setProperty('top', (WM_M + stackH - capT - runT).toFixed(2) + 'px');
          }
          // (its wing tips 10 from the band's top and its rule since — "Make it 10px for the bird wing tips actually")
          var BIRD_M = 10, birdH = bandH - 2 * BIRD_M, birdW = birdH * AR_B, birdX = cR - SIDE_M - birdW;
          bmB.style.setProperty('height', birdH.toFixed(2) + 'px');
          bmB.style.setProperty('width', birdW.toFixed(2) + 'px');
          bmB.style.setProperty('left', birdX.toFixed(2) + 'px');
          bmB.style.setProperty('top', (BIRD_M - runT).toFixed(2) + 'px');
          // THE LINE IN THE COLUMN (2026-10-14 — "Move nav itmes and socials. Nav to the top of the Latest, set 20px
          // from the top of column and Socials 20px from the bottom of the column"): both on the column's middle, the
          // nav's capitals 20 under the band's rule, the socials' baseline 20 over the window's foot; riding out with
          // the column as it shuts, as the copyright does (style.css, THE LINE IN THE COLUMN)
          var colMidL = onL ? rwF / 2 : vwF - rwF / 2;
          fbX.new = colMidL - wN / 2;
          fbX.critic = colMidL - wS / 2;
          // (the nav on the socials since, a line over them, as far apart as the section names stand — "move the nav bar
          // on top of the socials, spaced like section titles", 2026-10-14: the pitch read off two section names)
          var metas = [].filter.call(document.querySelectorAll('.page-rows .latest-rail--latest .latest-rail__meta-link'), function (m) { return m.offsetWidth; });
          var pitch = 28.5;
          for (var mi = 1; mi < metas.length; mi++) { var dm = metas[mi].getBoundingClientRect().top - metas[mi - 1].getBoundingClientRect().top; if (dm > 10 && dm < 60) { pitch = dm; break; } }
          colY = { new: { y: stT + vh - 20 - pitch, foot: true }, critic: { y: stT + vh - 20, foot: true } };
        }
        var dHt = dotF ? dotF.getBoundingClientRect().height : 0;
        // (at the column's foot since, 27 from its outer side and 27 over the window's foot, its foot on the copyright's
        // baseline — "Move dot to the bottom right of the column", 2026-10-13; the copyright kept 20 clear of it)
        // (across, halfway from the copyright's end to the column's outer side since — "set halfway between copright
        // and side", the copyright on the column's middle again)
        fbDot = { x: onL ? fbX.copy / 2 : (fbX.copy + wC + vwF) / 2, y: st.getBoundingClientRect().top + vh - 27 - dHt / 2 };
        // (54 over the window's foot since — "Increase top and bottom to 54px", the Latest column's, 2026-10-13)
        // (and back to 27 — "have the copyright be only 27px bottom margin", The Latest still 54 under the rule)
        fbCopyY = st.getBoundingClientRect().top + vh - 27;
      }
    }
    [].forEach.call(items, function (u) {
      var key = u.classList.contains('band-under--the') ? 'the' : u.classList.contains('band-under--new') ? 'new' : 'critic';
      var w = words[key], ur = u.getBoundingClientRect();
      // (from the word's first stroke since — "Left align under each word"; the copyright to CRITIC's last — "Move
      // copyright to the right of CRITIC". Read off the text's own run, not the box, which a font's side bearing
      // pads)
      var tr = document.createRange(); tr.selectNodeContents(u); var tb = tr.getBoundingClientRect();
      var right = u.classList.contains('band-under--copy');
      // (The Last Magazine from the T's stem since — "Left align with stem of T": THE's first outline, the T, its
      // leftmost point in its lower half, under the bar)
      var x0 = w.l;
      if (key === 'the') { var sx = stemOfT(st.querySelector('.band-logo__top svg path')); if (sx != null) x0 = sx; }
      var left = (parseFloat(u.style.getPropertyValue('left')) || 0) + (right ? w.r - tb.right : x0 - tb.left);
      // (read where it stands unslid: the copyright rides out with the column as it shuts, on a transform — "Move
      // copyright to the bottom THE LATEST column")
      var uTx = 0; try { uTx = new DOMMatrixReadOnly(getComputedStyle(u).transform).m41 || 0; } catch (e) { uTx = 0; }
      // (and the band's words, which ride with the band as the column shuts on their translate — "bottom band should
      // expand and collapse with side column")
      uTx += parseFloat((getComputedStyle(u).translate || '0').split(' ')[0]) || 0;
      if (fbX) left = (parseFloat(u.style.getPropertyValue('left')) || 0) + ((right ? fbX.copy : fbX[key]) - (tb.left - uTx));
      void ur;
      var colB = colY && !right ? colY[key] : null;
      var atFoot = (right && fbCopyY != null) || !!(colB && colB.foot);
      var top = (parseFloat(u.style.getPropertyValue('top')) || 0) + ((colB ? colB.y : atFoot ? fbCopyY : base) - probe(u));
      u.style.setProperty('left', left.toFixed(2) + 'px', 'important');
      u.style.setProperty('top', (FOOT_BAND && !FOOT_TOP) || atFoot ? 'calc(100svh + ' + (top - vh).toFixed(2) + 'px)' : top.toFixed(2) + 'px', 'important');
    });
    void rr;
    // (THE DOT UNDER CRITIC'S LAST C, 2026-10-11 — "Move the theme dot under the final C in the nav bar vertically
    // centered and centered under C": the dot's middle under the middle of the last C's ink, read off CRITIC's
    // outline — its subpath that starts furthest right — and on the middle of the line's capitals, which is the
    // middle of the air from the name's foot to the band's; style.css, THE DOT UNDER CRITIC'S LAST C)
    // (under THE's E since — "move dot to under e of THE", 2026-10-11: the same, off THE's outline)
    // (its right on the E's right since — "have the dot align with the right of E", 2026-10-11)
    var dot = run && run.querySelector(':scope > .theme-toggle.chip-dot:not(.chip-dot--rail)');
    var lowPath = st.querySelector('.band-logo__top svg path');
    var cm = lowPath && lowPath.getScreenCTM && lowPath.getScreenCTM();
    if (dot && cm) {
      var lastC = null;
      ((lowPath.getAttribute('d') || '').match(/M[^M]*/g) || []).forEach(function (sp) {
        var n = sp.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || [], lo = Infinity, hi = -Infinity;
        for (var k = 0; k < n.length; k += 2) { var x = +n[k]; if (x < lo) lo = x; if (x > hi) hi = x; }
        if (!lastC || lo > lastC[0]) lastC = [lo, hi];
      });
      if (lastC) {
        var cx = cm.a * lastC[1] + cm.e;
        var cy = base - (c0.base - c0.cap) / 2;
        var dr = dot.getBoundingClientRect(), ds = getComputedStyle(dot);
        // (read where it stands unslid: shut, the column's width is on its translate)
        var dTx = parseFloat((ds.translate || '0').split(' ')[0]) || 0;
        var dl = (parseFloat(ds.left) || 0) + (fbDot ? fbDot.x - (dr.left - dTx + dr.width / 2) : fbX ? fbX.mid - (dr.left + dr.width / 2) : cx - dr.right);
        var dt = (parseFloat(ds.top) || 0) + ((fbDot ? fbDot.y : cy) - (dr.top + dr.height / 2));
        st.style.setProperty('--dot-l', dl.toFixed(2) + 'px');
        st.style.setProperty('--dot-t', FOOT_BAND && !FOOT_TOP ? 'calc(100svh + ' + (dt - vh).toFixed(2) + 'px)' : dt.toFixed(2) + 'px');
      }
    }
    // (the copyright under CRITIC only where it clears the socials by 20 — "Copyright to colophon" where it does
    // not: back in the colophon's box under Est.; style.css, main.band-copy-colo)
    var soc = st.querySelector('.sub-ticker-run > .band-under--critic'), cpy = st.querySelector('.sub-ticker-run > .band-under--copy');
    if (soc && cpy) {
      var rg = document.createRange(); rg.selectNodeContents(soc); var sR = rg.getBoundingClientRect().right;
      rg.selectNodeContents(cpy); var cL = rg.getBoundingClientRect().left;
      // (no longer: the copyright stands only in the opening since 2026-10-11, and fades as the band shuts — THE NAME
      // OPENS BIG)
      void cL; void sR; main.classList.remove('band-copy-colo');
      // (in the foot band, standing always, only where it clears the socials by 20 — THE LINE IN THE FOOT BAND)
      if (FOOT_BAND && !SPREAD) cpy.style.setProperty('visibility', cL - sR >= 20 ? 'visible' : 'hidden', 'important');
      else cpy.style.removeProperty('visibility');
    }
  };
  var seatColo = function () {
    var st = document.querySelector('.page-rows > .head-rail > .sub-ticker--top');
    var co = document.querySelector('.page-rows > .section-band--colophon.colo');
    var dek = st && st.querySelector('.sub-ticker-run b');
    var name = co && co.querySelector('.colo-name');
    var ink = name && name.querySelector('.band-logo__line');
    var run = co && co.querySelector('.colo-run');
    var row = run && run.querySelector('span');
    if (!dek || !ink || !row) return;
    var props = ['--colo-name-mt', '--colo-run-mt', '--colo-run-mb'];
    if (!wideLogo.matches || !main.classList.contains('wm-banded')) {
      props.forEach(function (p) { co.style.removeProperty(p); });
      return;
    }
    var d = capsOf(dek), w = capsOf(row);
    if (!d || !w) return;
    var air = d.cap - st.getBoundingClientRect().top;
    var c = co.getBoundingClientRect(), k = ink.getBoundingClientRect();
    var ns = getComputedStyle(name), rs = getComputedStyle(run);
    var set = function (p, v) { v = v.toFixed(2) + 'px'; if (co.style.getPropertyValue(p) !== v) co.style.setProperty(p, v); };
    set(props[0], parseFloat(ns.marginTop) + air - (k.top - c.top));
    set(props[1], parseFloat(rs.marginTop) + air - (w.cap - k.bottom));
    set(props[2], parseFloat(rs.marginBottom) + air - (c.bottom - w.base));
  };
  seatLogo(document.querySelector('.page-rows > .head-rail > .sub-ticker--top'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { logoW = -1; seatColo(); });
  addEventListener('resize', function () { seatLogo(document.querySelector('.page-rows > .head-rail > .sub-ticker--top')); }, { passive: true });
  // (and when the column's width changes, which --cn-l and --fb-l are read off: the band's every seat asked for it
  // while the strip was laid, and a stray resize after the first pass did — neither runs now, and the column widens
  // once its socials have landed, 2026-10-16)
  var railLW = document.querySelector('.page-rows .latest-rail--latest');
  if (railLW && window.ResizeObserver) new ResizeObserver(function () { seatLogo(document.querySelector('.page-rows > .head-rail > .sub-ticker--top')); }).observe(railLW);
  var LIST_NAV = true;
  var bandCtx = null;
  var RAIL_NAME_CAPS = 13.1338;
  var bandGeo = function (st) {
    if (window.__ncOpenClear) window.__ncOpenClear();
    if (!st) return null;
    seatLogo(st);
    var run = st.querySelector(':scope > .sub-ticker-run');
    var low = st.querySelector('.band-logo__low svg path');
    var birdInk = st.querySelector(BIRD_INK);
    if (!run || !low || !birdInk) return null;
    var vw = document.documentElement.clientWidth;
    // (the swallow in the band beside THE LATEST, its ink 54 off the
    // column's rule — the cards' edge — and at the window's 54 when the
    // column is shut, sliding between with it: "bird should move over into
    // band and slide", 2026-10-05; the words of the strip end there too)
    // (at the window's 54 whatever the column does since later that day —
    // "have the latest column only sit next to content column, nav band
    // and wordmark band should stretch all the way": both bands run the
    // window's width over the column, the swallow and the strip's last
    // word 54 off its edge, standing still as the column slides)
    // (27 since 2026-10-07 — "Have the wordmark and the bird sit 27px from
    // the sides in the top band": the swallow's box 27 off the window's edge)
    // (18 since 2026-10-07 — "Move stamp and wordmark to sit 18px from the
    // sides": the swallow's box 18 off the window's right edge, no longer
    // centred on the column, and the name 18 off its left)
    var tgtR = vw - 18;   // (27 for a moment, then "move side margins back to 54px")
    // (THE BIRD BETWEEN THE NEW AND CRITIC, 2026-10-07, at the user's word —
    // "Move the bird between THE NEW and CRITIC": the swallow's box 27
    // after NEW's last stroke, and CRITIC 27 after the box — --low-shift
    // on CRITIC, style.css — the list then centred between CRITIC's last
    // stroke and the window's 27, x1R)
    // (the name centred in the window since 2026-10-09 — "Center the wordmark": its ink, THE's first stroke to
    // CRITIC's last with the bird between, halfway across; read before the bird's seat below, which follows it)
    var lgC = st.querySelector('.band-logo');
    // (THE and CRITIC read where the grid sets them: their carry out to the sides, below, let go first)
    [].forEach.call(st.querySelectorAll('.band-logo__top, .band-logo__mid, .band-logo__low'), function (el) { el.style.removeProperty('translate'); });
    if (lgC) {
      var inkC = function (sel) {
        var l = Infinity, r = -Infinity;
        [].forEach.call(st.querySelectorAll(sel), function (q) { var qr = q.getBoundingClientRect(); if (qr.width) { l = Math.min(l, qr.left); r = Math.max(r, qr.right); } });
        return isFinite(l) ? { l: l, r: r } : null;
      };
      var cT = inkC('.band-logo__top svg path'), cM = inkC('.band-logo__mid svg path'), cL = inkC('.band-logo__low svg path');
      var cB = birdInk.getBoundingClientRect();
      if (cT && cM && cL && cB.width) {
        var wAll = (cM.r - cT.l) + 2 * (cM.l - cT.r) + cB.width + (cL.r - cL.l);
        var left0 = parseFloat(getComputedStyle(lgC).left) || 0;
        lgC.style.setProperty('left', (left0 + (vw - wAll) / 2 - cT.l).toFixed(2) + 'px', 'important');
      }
    }
    var mid = st.querySelector('.band-logo__mid svg path'), mr = mid && mid.getBoundingClientRect();
    // (back at the right the same day — "move bird back to the right": no target inside the name)
    // (and between them again since 2026-10-09 — "Move the bird betwen THE NEW and Critic": the bird's box as far
    // after NEW's last stroke as NEW's first stands after THE's last, and CRITIC as far after the box)
    var inkX = function (sel) {
      var l = Infinity, r = -Infinity;
      [].forEach.call(st.querySelectorAll(sel), function (q) { var qr = q.getBoundingClientRect(); if (qr.width) { l = Math.min(l, qr.left); r = Math.max(r, qr.right); } });
      return isFinite(l) ? { l: l, r: r } : null;
    };
    var theX = inkX('.band-logo__top svg path'), newX = inkX('.band-logo__mid svg path');
    var WORD_GAP = theX && newX ? newX.l - theX.r : 27;
    var tgtL = newX ? newX.r + WORD_GAP : null;
    // (THE BIRD AFTER CRITIC, 2026-10-09 — "Move the bird to the right of Critic": CRITIC straight after NEW, a word's
    // gap, and the bird's box as far after CRITIC's last stroke)
    // (and back between THE NEW and CRITIC the same day, once the stack had gone to the column — "Move the bird
    // between THE NEW and CRITIC": THE and CRITIC at the 20s, NEW and the bird evenly between)
    // (and after CRITIC again since 2026-10-10 — "move bird to the right of CRITIC": THE at the left's 20, the bird's
    // box at the right's, NEW and CRITIC evenly between, the three gaps one)
    // (and back between NEW and CRITIC 2026-10-10 — "Move bird back to between NEW and Critic")
    // (and after CRITIC again 2026-10-11 — "move the bird to the right of Critic"; then back between the same day —
    // "Move bird back to between New and Critic and expand gaps by 15%")
    var BIRD_LAST = false;
    if (BIRD_LAST) {
      var lowE0 = st.querySelector('.band-logo__low');
      if (lowE0) { lowE0.style.setProperty('margin-left', '0px', 'important'); lowE0.style.removeProperty('--low-shift'); }
      var lowX0 = inkX('.band-logo__low svg path');
      tgtL = lowX0 ? lowX0.r + WORD_GAP : null;
    }
    void mr;
    var lowEl = st.querySelector('.band-logo__low');
    // (THE STAMP OVER THE COLUMN, 2026-10-07, at the user's word — "center
    // stamp above the The Latest column": the swallow's box centred on the
    // column's middle rather than its ink on the window's 54; the window's
    // 54 still where there is no column)
    var railEl = document.querySelector('.page-rows .latest-rail--latest'), rrc = railEl && railEl.getBoundingClientRect();
    var railMid = rrc && rrc.width ? (rrc.left + rrc.right) / 2 : null;
    var sliding = main.classList.contains('rail-anim');
    var dxNow = parseFloat(st.style.getPropertyValue('--bird-dx')) || 0;
    var dx, x1u, br0;
    if (sliding) {
      // (mid-slide the swallow is carried from where it stands, so its
      // easing runs from there and is not set back first)
      br0 = birdInk.getBoundingClientRect();
      if (!br0.width) return null;
      dx = dxNow + (tgtL != null ? tgtL - br0.left : tgtR - br0.right);
      x1u = bandGeo.x1u != null ? bandGeo.x1u : br0.left - dxNow;
    } else {
      st.style.setProperty('--bird-dx', '0px');
      // (x1 read at the swallow's old size, so the column's width holds:
      // THE NAV OVER THE NAME draws it smaller)
      var bs = st.style.getPropertyValue('--bird-s');
      if (bs) st.style.setProperty('--bird-s', '1');
      x1u = birdInk.getBoundingClientRect().left;
      bandGeo.x1u = x1u;
      if (bs) st.style.setProperty('--bird-s', bs);
      br0 = birdInk.getBoundingClientRect();
      if (!br0.width) return null;
      dx = tgtL != null ? tgtL - br0.left : tgtR - br0.right;
    }
    // (the name's left the swallow's distance from the window's right —
    // "match wordmark margin with the bird margin" / "I meant side margin")
    var lg = st.querySelector('.band-logo');
    // (no longer: the name is centred above — "Center the wordmark")
    void lg;
    void railMid;
    st.style.setProperty('--bird-dx', dx.toFixed(2) + 'px');
    if (lowEl) {
      // (CRITIC's shift read off where it stands unshifted, so the gap after
      // the box is 27 whatever the grid gives)
      // (written on CRITIC itself, over whatever margin the sheet gives it;
      // nothing written while the bird stands at the right)
      if (BIRD_LAST) {
        lowEl.style.setProperty('margin-left', '0px', 'important');
      } else if (tgtL != null) {
        lowEl.style.setProperty('margin-left', '0px', 'important');
        var lr0 = low.getBoundingClientRect();
        var shift = (lr0.width ? Math.max(0, tgtL + br0.width + WORD_GAP - lr0.left) : 0).toFixed(2) + 'px';
        lowEl.style.setProperty('--low-shift', shift);
        lowEl.style.setProperty('margin-left', shift, 'important');
      } else { lowEl.style.removeProperty('margin-left'); lowEl.style.removeProperty('--low-shift'); }
    }
    // (THE and CRITIC carried out to the sides since 2026-10-09 — "Move THE and CRITIC out to sit the same distance
    // from the top as the sides": THE's first ink and CRITIC's last as far from the window's edges as the name's ink
    // is from the band's top, 20 — seatLogo's air; NEW and the bird stay where the centring set them)
    if (wideLogo.matches) {
      var outX = function (sel) {
        var l = Infinity, r = -Infinity;
        [].forEach.call(st.querySelectorAll(sel), function (q) { var qr = q.getBoundingClientRect(); if (qr.width) { l = Math.min(l, qr.left); r = Math.max(r, qr.right); } });
        return isFinite(l) ? { l: l, r: r } : null;
      };
      var topOut = st.querySelector('.band-logo__top'), oT = outX('.band-logo__top svg path'), oC = outX('.band-logo__low svg path');
      if (topOut && oT) topOut.style.setProperty('translate', (WM_SIDE - oT.l).toFixed(2) + 'px 0px', 'important');
      // (the bird last since — THE BIRD AFTER CRITIC: THE at the left's 20 and the bird's box at the right's, NEW and
      // CRITIC evenly between, the three gaps one, ink to ink)
      var oBl = birdInk.getBoundingClientRect(), midL = st.querySelector('.band-logo__mid'), oTl = outX('.band-logo__top svg path'), oNl = outX('.band-logo__mid svg path');
      if (BIRD_LAST && lowEl && oC && oBl.width && midL && oTl && oNl) {
        var bdxL = parseFloat(st.style.getPropertyValue('--bird-dx')) || 0;
        var bL = vw - WM_SIDE - oBl.width;
        // (the stack and a word's gap at the right since — THE NAV STACKED AT THE RIGHT)
        // (and the bird after the stack since — "Move bird to the right of The last magazine stack": the bird's box at
        // the right's 20, the stack before it, NEW, CRITIC and the stack evenly between THE and the bird, all four
        // gaps one; the stack's right edge left for band() to set the lines on, navRightX)
        var sWL = NAV_STACK ? navStackW(st) : 0;
        // (read from where the bird stands unslid: through the column's slide its translate is on its way, so
        // its box is not where --bird-dx says — "Bird is moving with column collapse")
        var birdSvg = st.querySelector('.band-logo__bird');
        var txNow = birdSvg ? parseFloat((getComputedStyle(birdSvg).translate || '0').split(' ')[0]) || 0 : bdxL;
        st.style.setProperty('--bird-dx', (bL - (oBl.left - txNow)).toFixed(2) + 'px');
        var gL = (bL - oTl.r - (oNl.r - oNl.l) - (oC.r - oC.l) - sWL) / (sWL ? 4 : 3);
        navRightX = sWL ? bL - gL : null;
        midL.style.setProperty('translate', (oTl.r + gL - oNl.l).toFixed(2) + 'px 0px', 'important');
        lowEl.style.setProperty('translate', (oTl.r + gL + (oNl.r - oNl.l) + gL - oC.l).toFixed(2) + 'px 0px', 'important');
      } else
      if (lowEl && oC) lowEl.style.setProperty('translate', (vw - WM_SIDE - oC.r).toFixed(2) + 'px 0px', 'important');
      // (and NEW and the bird evenly between them since — "Space NEW and the bird evenly between THE and CRITIC": the
      // three gaps, THE to NEW, NEW to the bird and the bird to CRITIC, one, ink to ink)
      var midOut = st.querySelector('.band-logo__mid'), oT2 = outX('.band-logo__top svg path'), oC2 = outX('.band-logo__low svg path'), oN = outX('.band-logo__mid svg path'), oB = birdInk.getBoundingClientRect();
      if (!BIRD_LAST && midOut && oT2 && oC2 && oN && oB.width) {
        // (THE to NEW the words' gap, NEW to the bird and the bird to CRITIC BIRD_TUCK short of it)
        var tuck = BIRD_TUCK * (WM_SCALE === 1 ? GAP_K : 1);
        var gW = (oC2.l - oT2.r - (oN.r - oN.l) - oB.width + 2 * tuck) / 3, gB = gW - tuck;
        midOut.style.setProperty('translate', (oT2.r + gW - oN.l).toFixed(2) + 'px 0px', 'important');
        // (read from where the bird stands unslid, as with the bird last: through the column's slide its translate
        // is on its way — "Bird is moving with column collapse")
        var birdSv2 = st.querySelector('.band-logo__bird');
        var txNow2 = birdSv2 ? parseFloat((getComputedStyle(birdSv2).translate || '0').split(' ')[0]) || 0 : (parseFloat(st.style.getPropertyValue('--bird-dx')) || 0);
        st.style.setProperty('--bird-dx', ((oT2.r + gW + (oN.r - oN.l) + gB) - (oB.left - txNow2)).toFixed(2) + 'px');
      }
    }
    var words = [].filter.call(run.children, function (c) {
      return !c.classList.contains('band-logo') && c.offsetWidth && c.querySelector('b');
    });
    bandCtx = bandCtx || document.createElement('canvas').getContext('2d');
    var ink = words.map(function (c) {
      // (a word's ink inside its box: the face's own bearings, and the
      // tracking after its last letter, which the box keeps)
      var b = c.querySelector('b'), r = b.getBoundingClientRect(), cs = getComputedStyle(b);
      bandCtx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var t = cs.textTransform === 'uppercase' ? b.textContent.toUpperCase() : b.textContent;
      var m = bandCtx.measureText(t), n = Array.from(t).length || 1;
      var tr = (r.width - m.width) / n;
      var bx = c.getBoundingClientRect();
      var l = r.left - m.actualBoundingBoxLeft, rr = r.left + m.actualBoundingBoxRight + tr * (n - 1);
      return { l: l, r: rr, inL: l - bx.left, inR: bx.right - rr, w: bx.width, bL: r.left - l, bR: r.right - rr, word: b.textContent.trim() };
    });
    var x0L = Infinity;
    [].forEach.call(st.querySelectorAll('.band-logo svg:not(.band-logo__bird) path'), function (pth) {
      var pr = pth.getBoundingClientRect(); if (pr.width) x0L = Math.min(x0L, pr.left);
    });
    var lr = low.getBoundingClientRect();
    // (THE SWALLOW AT THE FAR RIGHT AGAIN, 2026-10-06 — "Mover bird to far
    // right and nav items to center": its last ink on the window's 54
    // gutter; it stood after the name, then between the name and the list,
    // earlier the same day)
    // (x1 the swallow's first ink where it stood before it was carried to
    // the gutter, so the column's edge stands where it stood)
    // (THE COLUMN'S WIDTH HELD, 2026-10-06 — "Why is the Latest column
    // shrinking?" / "Fix the column's width": the column's edge was read
    // from CRITIC's last stroke, so each widening of the drawing narrowed
    // the column. It is read instead from where CRITIC ended when the
    // column was set — RAIL_NAME_CAPS of the band's cap from the name's
    // first stroke (THE, NEW and CRITIC as they then stood, 11.8886 caps,
    // and the two 0.6226 gaps) — so the column holds whatever the drawing
    // does; the words in the band still spread from CRITIC itself, x0)
    // (and of the cap as it then stood, since 2026-10-06 — "make
    // wordmark/bird larger in top band" / "keep the latest column at its
    // old size": the band's cap grew a quarter, so the column's edge reads
    // the cap the column was set at, min(43.37, (window − 655) × 0.07992),
    // not the band's own)
    var capPx = Math.min(43.37, (document.documentElement.clientWidth - 655) * 0.07992);
    seatUnder(st);
    return { words: words, ink: ink, x0L: x0L, x0: lr.right, x0Rail: x0L + RAIL_NAME_CAPS * capPx, x1: x1u, x1R: tgtR };
  };
  // (where STORE's right and ARCHIVE's left would stand were the words
  // evenly between CRITIC's last stroke and the swallow's first ink, one
  // gap before, between and after them: the column's edge, halfway)
  window.__ncEvenMid = function () {
    var st = document.querySelector('.page-rows > .head-rail > .sub-ticker--top');
    // (the words read in their old face — the strip's capitals — so the
    // column's edge stands where it stood when they became a list in the
    // Garamond: THE NAV IN THE NAME'S BAND, 2026-10-06)
    if (st && LIST_NAV) st.classList.add('nav-measure');
    var geo, bdx0 = st ? st.style.getPropertyValue('--bird-dx') : '';
    try { geo = bandGeo(st); } finally {
      if (st && LIST_NAV) {
        st.classList.remove('nav-measure');
        // (and the swallow back where band() seated it)
        if (bdx0) st.style.setProperty('--bird-dx', bdx0);
      }
    }
    if (!geo || geo.ink.length < 2) return null;
    var ink = geo.ink, inkAll = ink.reduce(function (a, k) { return a + (k.r - k.l); }, 0);
    var G = (geo.x1 - geo.x0Rail - inkAll) / (ink.length + 1);
    var x = geo.x0Rail, pos = ink.map(function (k) { x += G; var L = x; x += (k.r - k.l); return { L: L, R: x, k: k }; });
    var s = pos.filter(function (q) { return /^store,?$/i.test(q.k.word); })[0], a = pos.filter(function (q) { return /^archive,?$/i.test(q.k.word); })[0];
    if (!s || !a) return null;
    return ((s.R + s.k.bR) + (a.L + a.k.bL)) / 2;
  };
  if (!rails.length || !main) return;
  var STRIP_SETTLED = 144;
  // ONE COLUMN, ITS WORDS CHANGING (2026-10-04, at the user's words —
  // "Remove right column section dividers altogether"; "Just fade
  // out/replace content"): the sections' columns are one, the first's,
  // charcoal from the band to the colophon, and every section's words
  // stand in its hold in one place, one at a time — the section of the
  // post across the window's middle (light, below) — the last fading out
  // and then the next in (style.css, ONE COLUMN). The other columns stand
  // empty and unseen.
  var hold0 = rails[0].querySelector('.latest-rail__hold');
  // (each section's list and View all open to their own height, --open-h,
  // so the opening runs smooth: THE OPENING SMOOTHER, style.css)
  var openH = function () {
    if (!hold0) return;
    [].forEach.call(hold0.querySelectorAll(':scope > .latest-rail__in > .latest-rail__list, :scope > .latest-rail__in > .latest-rail__all'), function (el) {
      // (the content's own extent, its first box's top to its last's
      // bottom: scrollHeight ran 6-7 past it, so the opening list reached
      // its height before the shutting one reached 0 and the names settled
      // a pixel back at the end — NO WOBBLE, style.css)
      var kids = el.children, h;
      if (kids.length) {
        var top = el.getBoundingClientRect().top + (parseFloat(getComputedStyle(el).paddingTop) || 0);
        // (to the last item's deepest inline box, not its own: the words
        // stand 20 on an 18 line, so the link's box runs under the item's
        // and the list, overflow hidden, shaved the descenders — "g's
        // getting cut off in the latest column", 2026-10-07)
        var lastK = kids[kids.length - 1], bot = lastK.getBoundingClientRect().bottom;
        [].forEach.call(lastK.querySelectorAll('*'), function (d) { var dr = d.getBoundingClientRect(); if (dr.height) bot = Math.max(bot, dr.bottom); });
        h = Math.ceil(bot - top) + 'px';
      } else h = el.scrollHeight + 'px';
      if (el.style.getPropertyValue('--open-h') !== h) el.style.setProperty('--open-h', h);
    });
  };
  ['load', 'resize', 'newcritic:fit', 'newcritic:fitdone', 'newcritic:settled'].forEach(function (ev) {
    addEventListener(ev, openH, { passive: true });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(openH);
  rails.forEach(function (r, i) {
    var inn = r.querySelector('.latest-rail__in');
    if (!inn) return;
    inn.setAttribute('data-sec', r.getAttribute('data-sec'));
    if (i === 0) { inn.classList.add('is-current'); return; }
    if (hold0) hold0.appendChild(inn);
    r.classList.add('is-merged');
    r.setAttribute('aria-hidden', 'true');
  });
  // THE COLUMN'S WORDS STILL (2026-10-25 — "Fix the kicker section on the latest. It moves around way too much, feels
  // glitchy"): each section's kickers stood in the stack whether open or shut, the shut ones 19 tall apiece, so the open
  // one stood lower the further down the page its section came, and it opened and shut on a 0.45s ease the seat read
  // part way through and then made up for, the bird and the sections' line jumping 13 to 24 with it. Now a shut
  // section's words stand out of the stack, unseen, and the open one's list and See All stand whole, no ease: its words
  // under the sections' line in one place for every section, the new ones fading in. Written on the elements, since the
  // sheet's weighted rules for the column outweigh any it could add.
  var STILL_FADE = '0.25s';
  var still = function (w) {
    var on = w.classList.contains('is-current');
    var set = function (el, prop, v) { if (el.style.getPropertyValue(prop) !== v || el.style.getPropertyPriority(prop) !== 'important') el.style.setProperty(prop, v, 'important'); };
    set(w, 'position', on ? 'relative' : 'absolute');
    set(w, 'left', '0px'); set(w, 'right', '0px');
    set(w, 'visibility', on ? 'visible' : 'hidden');
    set(w, 'opacity', on ? '1' : '0');
    set(w, 'pointer-events', on ? 'auto' : 'none');
    set(w, 'transition', on ? 'opacity ' + STILL_FADE + ' ease' : 'none');
    [].forEach.call(w.querySelectorAll(':scope > .latest-rail__list, :scope > .latest-rail__all'), function (el) {
      set(el, 'max-height', 'none');
      set(el, 'transition', 'none');
    });
  };
  // (and every section's words as tall as the tallest's, so the stack stands as tall for Editors' Picks' four as for the
  // others' six, and nothing over it moves when it opens: read with none held, then held)
  var stillAll = function () {
    if (!hold0) return;
    var ws = [].slice.call(hold0.querySelectorAll(':scope > .latest-rail__in'));
    ws.forEach(still);
    ws.forEach(function (w) { w.style.removeProperty('min-height'); });
    // (every list off the sections' line as far as the open one's is, the gap the sheet gives the open one alone, so the
    // shut ones read their true height and a new one fades in where the last stood)
    var cur = ws.filter(function (w) { return w.classList.contains('is-current'); })[0], cl = cur && cur.querySelector(':scope > .latest-rail__list');
    ws.forEach(function (w) { var l = w.querySelector(':scope > .latest-rail__list'); if (l && w !== cur) l.style.removeProperty('margin-top'); });
    var gap = cl ? getComputedStyle(cl).marginTop : '';
    if (gap) ws.forEach(function (w) { var l = w.querySelector(':scope > .latest-rail__list'); if (l && w !== cur && l.style.getPropertyValue('margin-top') !== gap) l.style.setProperty('margin-top', gap, 'important'); });
    var mh = 0;
    ws.forEach(function (w) { mh = Math.max(mh, w.offsetHeight); });
    var v = mh ? mh + 'px' : '';
    ws.forEach(function (w) { if (v) w.style.setProperty('min-height', v, 'important'); });
  };
  stillAll();
  ['load', 'resize', 'newcritic:fitdone', 'newcritic:settled'].forEach(function (ev) { addEventListener(ev, stillAll, { passive: true }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(stillAll);
  var wordsOf = function (rail) {
    return document.querySelector('.latest-rail__in[data-sec="' + rail.getAttribute('data-sec') + '"]') || rail;
  };
  // FOUR SECTIONS, EACH WITH ITS COLUMN (2026-10-04): a column for each
  // section, held from halfway between its first row and the last
  // section's ink (54 over its first picture: duo-panel-fit.js stands the
  // sections 108 apart) down to halfway to the next — the first from the
  // band's foot, the last to the colophon.
  var picTop = function (card) {
    var t = card.querySelector('.card-title.hl-rect.rx');
    if (!t) return card.getBoundingClientRect().top;
    return t.getBoundingClientRect().top + (parseFloat(getComputedStyle(t, '::before').top) || 0);
  };
  var cardsOf = function (key) {
    return [].slice.call(document.querySelectorAll('.page-rows .movement-body > .wrap > section.card--sec-' + key));
  };
  var setImp = function (el, prop, v) {
    if (el.style.getPropertyValue(prop) !== v) el.style.setProperty(prop, v, 'important');
  };
  var secWraps = function (key) {
    return [].slice.call(rails[0].parentElement.querySelectorAll(':scope > .wrap.wrap--sec-' + key));
  };
  var allWraps = function () { return [].slice.call(rails[0].parentElement.querySelectorAll(':scope > .wrap.wrap--sec')); };
  var seat = function () {
    var first = rails[0];
    if (!first.offsetWidth) {
      allWraps().forEach(function (w) { ['position', 'top', 'z-index'].forEach(function (k) { w.style.removeProperty(k); }); });
      return;
    }
    // (read with the sections unpinned — style.css, SECTIONS PIN AT
    // THEIR END — and pinned again once seated)
    main.classList.add('sec-nopin');
    try { seatNow(); } finally { main.classList.remove('sec-nopin'); }
  };
  var seatNow = function () {
    var first = rails[0];
    var body = first.parentElement;
    var rest = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--masthead-h')) || 0)
      + (parseFloat(main.style.getPropertyValue('--wm-under') || getComputedStyle(main).getPropertyValue('--wm-under')) || 0);
    // (no rest where there is no opening: the page opens on the band, 2026-10-04)
    if (!main.classList.contains('wm-opening') || main.classList.contains('wm-banded')) rest = 0;
    // (the band's own height where the page opens on it: 108, "make whole band 36px shorter")
    var strip = document.querySelector('.sub-ticker--top');
    var settled = main.classList.contains('wm-banded') && strip ? strip.offsetHeight : STRIP_SETTLED;
    // (from the window's top since 2026-10-05, where it opens on the band
    // from 1024 up — "Have the latest column stretch up into top band too";
    // "Recenter what's in the latest column with new size": its hold the
    // window's height, its words centred in it)
    if (main.classList.contains('wm-banded') && window.matchMedia('(min-width: 1024px)').matches) settled = 0;
    var br = body.getBoundingClientRect();
    var bodyTop = br.top + (window.pageYOffset || 0);
    var tops = rails.map(function (rail, i) {
      // (under the opening's THE NEW CRITIC since, the column coming up over it with the rows — "On the initial open,
      // have the wordmark across the whole top", 2026-10-15: window.ncOpenH, below)
      if (i === 0) return Math.max(0, rest + settled + (window.ncOpenH ? window.ncOpenH() : 0) - bodyTop);
      var cs = cardsOf(rail.getAttribute('data-sec'));
      // (the column from its section's first picture's top, its divider
      // over its head on that line — "Section divider should align with
      // the top of the content, so no double spacing between sections",
      // 2026-10-04: the sections 54 apart, as the rows)
      return cs.length ? picTop(cs[0]) - br.top : null;
    });
    // A DIVIDER BETWEEN THE SECTIONS (2026-10-04, at the user's words —
    // "Have a 72px Charcoal Divider between the sections"; then "section
    // dividers should actually be 54px and blue"; then "section dividers
    // should be charcoal actually"; "I want dividers to be 36px"; "Set
    // section dividers to 9px"; "Want dividers to be blue"; "Section
    // divider should only be in the ... right column"; "Section divider
    // should align with the top of the content"): the mark's blue, 9 tall,
    // across the column only (style.css, THE DIVIDERS IN THE COLUMN), its
    // top on the next section's first picture's top, the sections the
    // rows' 54 apart (duo-panel-fit.js, SECTION_GAP); the column before
    // runs to it, the next starts under it. (Stood down the same day —
    // "Remove right column section dividers altogether": ONE COLUMN.)
    // SECTIONS PIN AT THEIR END (2026-10-04, at the user's word — "When
    // sections end, should pin to bottom, and divider should pull over
    // top"): a section's last row holds where it stands once the section's
    // foot (the next divider's top) reaches the window's foot — sticky, its
    // top a window less the row's depth to that foot — and its column holds
    // with it (the column runs on to the rows' end); the next section comes
    // up over both, its divider first, on a sheet of the page's white that
    // runs from the divider to the rows' end. Each section stands a level
    // over the last (z, four to a section: sheet, column, rows, divider).
    // (The rows' pin stood down the same day — "With this new format, don't
    // pin the left column ever": the stacking stands, the pin does not.)
    rails.forEach(function (rail, i) {
      var top = tops[i];
      if (top == null) return;
      var key = rail.getAttribute('data-sec');
      setImp(rail, 'top', top.toFixed(2) + 'px');
      // (on the colophon's top from 1024 up, the colophon under the whole
      // site — style.css, THE COLOPHON UNDER THE WHOLE SITE: --rail-foot)
      setImp(rail, 'bottom', 'var(--rail-foot, 0px)');
      // (the one column that stands, the first, over every section's rows
      // since 2026-10-05, so the rule over a card's dek runs under it —
      // "passing under the image and under the latest")
      setImp(rail, 'z-index', String(i === 0 ? 4 * rails.length + 2 : 4 * i + 2));
      secWraps(key).forEach(function (w) {
        w.__z = 4 * i + 3;
        w.style.setProperty('position', 'relative');
        w.style.setProperty('z-index', String(w.__z + (w.querySelector('.is-open, .is-opening, .is-shutting') ? 1 : 0)));
        // (the rows no longer pin at their section's end — "With this new
        // format, don't pin the left column ever", 2026-10-04, once every
        // column stood on the right: they run on up the window with the
        // page, the next section's divider and sheet following them up)
        w.style.removeProperty('top');
      });
      // (no divider and no sheet between the sections since "Remove right
      // column section dividers altogether": one column, ONE COLUMN above)
    });
    // (THE COLOPHON PUSHED THE BAND OFF twice on 2026-10-04 — "When the
    // colophon arrives, it should push the top band out of view", then
    // "top band should release" — and then "Band shouldn't release": the
    // band holds to the page's end, and its blue rule comes up over it as
    // the colophon comes — THE RULE COMES UP OVER THE BAND, in band())
    var rail0 = document.querySelector('.page-rows > .head-rail');
    if (rail0) rail0.style.removeProperty('bottom');
    measure();
    light();
    band.seatLead = true;
    band();
  };
  // THE POST IN THE WINDOW LIGHTS ITS LINE (2026-10-04, at the user's word
  // — "whichever post is aligned with ... the latest column, the latest
  // should ... show this by highlighting in white that post. And then on
  // hover, it should go back to charcoal"): the row standing across the
  // middle of the window under the band — or, between rows, the nearer —
  // lights its posts' lines in their column (a.is-now; style.css).
  var spans = [];
  var measure = function () {
    var y0 = window.pageYOffset || 0;
    spans = [];
    rails.forEach(function (rail) {
      var links = {};
      [].forEach.call(wordsOf(rail).querySelectorAll('.latest-rail__list a[data-slug]'), function (a) { links[a.getAttribute('data-slug')] = a; });
      cardsOf(rail.getAttribute('data-sec')).forEach(function (card) {
        var r = card.getBoundingClientRect();
        if (!r.height) return;
        var a = links[card.getAttribute('data-slug')];
        if (a) spans.push({ rail: rail, a: a, row: card.getAttribute('data-row'), t: picTop(card) + y0, b: r.bottom + y0 });
      });
    });
  };
  var lit = [];
  // (THE COLUMN STILL ON A FLING, 2026-11-03 — "I want the latest to be smoother on fast scroll": past FLING px a second the lit
  // line and the column's section hold where they are, and it takes up the page as the scroll slows or stops, so a fast scroll
  // doesn't flash through every post and open every section between)
  var FLING = 2500, flingT = 0;
  var light = function () {
    if (!spans.length) return;
    if (speed > FLING && lit.length && !goKey) {
      clearTimeout(flingT);
      flingT = setTimeout(function () { speed = 0; light(); }, 140);
      return;
    }
    var strip = document.querySelector('.sub-ticker--top');
    var band = strip ? Math.max(0, strip.getBoundingClientRect().bottom) : 0;
    // (the window less the foot band too — THE LINE IN THE FOOT BAND)
    var fb = main.classList.contains('foot-band-top') ? 0 : parseFloat(getComputedStyle(main).getPropertyValue('--foot-band')) || 0;
    var y = (window.pageYOffset || 0) + band + (window.innerHeight - fb - band) / 2;
    var best = null, bestD = Infinity;
    spans.forEach(function (sp) {
      var d = y < sp.t ? sp.t - y : y > sp.b ? y - sp.b : 0;
      if (d < bestD) { bestD = d; best = sp; }
    });
    var now = best ? spans.filter(function (sp) { return sp.row === best.row; }).map(function (sp) { return sp.a; }) : [];
    // (THE BRACKETS AS FAST AS THE PAGE, 2026-10-04, at the user's word —
    // "Vary the bracket fade depending on scroll speed": each fade, out and
    // then in, takes 300ms of travel's worth at the speed the page is going
    // — 0.4s at a slow read and no slower ("I like .4 as the max"), down to
    // 0.12s at a fling — read as the change happens; 0.4s before the page
    // has moved. style.css, --bk-t)
    var moved = now.length !== lit.length || now.some(function (a) { return lit.indexOf(a) < 0; });
    if (moved) {
      var bt = speed > 0 ? Math.max(0.12, Math.min(0.4, 300 / speed)) : 0.4;
      var bv = bt.toFixed(3) + 's';
      if (rails[0].style.getPropertyValue('--bk-t') !== bv) rails[0].style.setProperty('--bk-t', bv);
    }
    lit.forEach(function (a) { if (now.indexOf(a) < 0) a.classList.remove('is-now'); });
    now.forEach(function (a) { a.classList.add('is-now'); });
    lit = now;
    // (the column's words the lit post's section's: ONE COLUMN)
    var key = best ? best.rail.getAttribute('data-sec') : null;
    if (key && !goKey) openSec(key);
  };
  var curKey = rails[0].getAttribute('data-sec');
  var openSec = function (key) {
    if (key === curKey || !hold0) return;
    curKey = key;
    [].forEach.call(hold0.querySelectorAll(':scope > .latest-rail__in'), function (w) {
      w.classList.toggle('is-current', w.getAttribute('data-sec') === key);
    });
    stillAll();
  };
  // (ONE SECTION OPENS ON THE WAY, 2026-10-06 — "When you're in the latest,
  // and you click editor's picks, editor's picks opens and closes twice":
  // the smooth scroll to a pressed section passed every section between,
  // and the column opened and shut each in turn. A press now opens its
  // section at once (newcritic:railgo, THE COLUMN TAKES YOU TO THE CARD)
  // and the column holds it while the page travels, taking up the page
  // again once the scroll has been still a moment.)
  var goKey = null, goT = 0;
  var goEnd = function () { goKey = null; light(); };
  addEventListener('newcritic:railgo', function (ev) {
    var k = ev.detail;
    if (!k) return;
    goKey = k;
    openSec(k);
    clearTimeout(goT);
    goT = setTimeout(goEnd, 600);
  });
  addEventListener('scroll', function () {
    if (!goKey) return;
    clearTimeout(goT);
    goT = setTimeout(goEnd, 180);
  }, { passive: true });
  // (a card out on its slide stands a level over its row's other wrap,
  // so it can go over its mate: each pinned wrap is a stacking context)
  var lift = function () {
    allWraps().forEach(function (w) {
      if (w.__z == null) return;
      var z = String(w.__z + (w.querySelector('.is-open, .is-opening, .is-shutting') ? 1 : 0));
      if (w.style.zIndex !== z) w.style.setProperty('z-index', z);
    });
  };
  addEventListener('newcritic:travel', function () {
    lift(); setTimeout(lift, 50); setTimeout(lift, 1000); setTimeout(lift, 1700);
  });
  // THE BAND GIVES UP ITS NAME TO THE COLOPHON'S (2026-10-04, at the
  // user's word — "As colophon appears, fade out top band wordmark and
  // stamp and spread out nav bar items"): from the colophon's top at the
  // window's foot to the page's end, the band's name and bird fade out and
  // give up their room, and the band's words spread across it (--colo-p,
  // 0 to 1, on the band; --band-logo-w, the name's width; style.css, THE
  // BAND GIVES UP ITS NAME).
  var band = function () {
    band.still = false;
    var st = document.querySelector('.page-rows > .head-rail > .sub-ticker--top');
    var co = document.querySelector('.page-rows > .section-band--colophon.colo');
    if (!st || !co || !main.classList.contains('wm-banded')) return;
    // (gone, only what the page outside the strip reads of it is kept: the rule under the head rail seated at its foot,
    // and no cover — the cover has been 0 since THE BAND HOLDS AT THE FOOTER)
    if (ncStripGone(st)) {
      band.seatLead = false;
      var hrG = st.parentElement;
      if (hrG) {
        var sbG = st.getBoundingClientRect().bottom, fvG = Math.max(0, sbG).toFixed(2) + 'px';
        // (its foot above the document's top, the head rail not sticky: 0 at every scroll, so the scroll's frame leaves
        // it be till a seat, a pass or a resize reads it again — band.still, below)
        band.still = sbG + (window.pageYOffset || 0) <= 0;
        if (hrG.style.getPropertyValue('--band-foot') !== fvG) hrG.style.setProperty('--band-foot', fvG);
        if (hrG.style.getPropertyValue('--band-cover') !== '0.00px') hrG.style.setProperty('--band-cover', '0.00px');
      }
      ['--foot-cover', '--fill-top', '--fill-bot'].forEach(function (p) { if (main.style.getPropertyValue(p) !== '0.00px') main.style.setProperty(p, '0.00px'); });
      return;
    }
    // (the band's words at rest stand evenly between the name's ink and
    // the bird's outline — "the nav bar items should be evenly distributed
    // between ink of wordmark and ink of stamp outline": one gap from
    // CRITIC's last stroke to the first word's ink, between each word's
    // ink and the next's, and from the last word's to the frame's outer
    // edge. Read with the row's paddings at the band's sides and the
    // colophon away; --band-lead and --band-trail are the room the row
    // gives the name and the bird at rest, given up as the colophon comes)
    if (band.seatLead) {
      band.seatLead = false;
      var run = st.querySelector(':scope > .sub-ticker-run');
      var low = st.querySelector('.band-logo__low svg path');
      var frame = st.querySelector('.band-logo__frame');
      var p0 = st.style.getPropertyValue('--colo-p');
      st.style.setProperty('--colo-p', '0');
      st.style.setProperty('--band-lead', '0px');
      st.style.setProperty('--band-trail', '0px');
      // SPREAD FROM EDGE TO EDGE (2026-10-05, at the user's words — "Should
      // be spread out between edges of wordmark/bird"; "Realign ink of bird
      // with 54px gutter"): the words stand in the band's strip under the
      // name now, from the name's first stroke to the swallow's last, its
      // ink on the 54 gutter — SUBSCRIBE's ink at the one, THE LAST
      // MAGAZINE's at the other, one gap between each word's ink and the
      // next (bandGeo; the column's edge is still read from where STORE and
      // ARCHIVE stood evenly between CRITIC and the swallow: evenMid).
      // (through the column's slide the words are seated at once and
      // carried from where they stood by a transform, on the column's own
      // easing — not eased by their margins, which ran at the page's pace,
      // not the column's: "band sliding at different pace from column")
      var flip = main.classList.contains('rail-anim');
      var runKids = run ? [].filter.call(run.children, function (c) { return !c.classList.contains('band-logo') && c.offsetWidth && c.querySelector('b'); }) : [];
      var was0 = flip ? runKids.map(function (c) { return c.getBoundingClientRect().left; }) : null;
      var geo = bandGeo(st);
      var words = geo ? geo.words : [], ink = geo ? geo.ink : [];
      words.forEach(function (c) { c.style.removeProperty('margin-left'); });
      // THE NAV IN THE NAME'S BAND (2026-10-06, at the user's words — "Move
      // the nav band elements into a comma separated Garamond italic list
      // between the wordmark and logo. Same size as the deks"): the words
      // stand together as one line, its middle halfway between CRITIC's
      // last stroke and the swallow's first ink (style.css, THE NAV IN THE
      // NAME'S BAND, sets them and their commas)
      if (run && geo && words.length && LIST_NAV) {
        // (at the far right for a while that day — "move nav items to the
        // far right" — and centred between the name and the swallow again
        // since: "Mover bird to far right and nav items to center", the
        // list's ink halfway between CRITIC's last stroke and the swallow's
        // first ink)
        var fb0 = words[0].getBoundingClientRect(), lb0 = words[words.length - 1].getBoundingClientRect();
        var inkL0 = fb0.left + (ink[0] ? ink[0].inL : 0), inkR0 = lb0.right - (ink[ink.length - 1] ? ink[ink.length - 1].inR : 0);
        // (between CRITIC's last stroke and the swallow's first ink again,
        // the swallow back at the right: "move bird back to the right")
        var bi0 = st.querySelector(BIRD_INK).getBoundingClientRect();
        // (the bird in the name since 2026-10-09 — "Move the bird betwen THE NEW and Critic": the list then halfway
        // between CRITIC's last stroke and the window's 18)
        var rightB = bi0.left > geo.x0 ? bi0.left : geo.x1R;
        void rightB;
        // (and centred in the window on its own line under the name since 2026-10-09 — "move the nav into a line
        // beneath the wordmark": seatLogo sets it down)
        var lead0 = Math.round(document.documentElement.clientWidth / 2 - (inkL0 + inkR0) / 2);
        // (then its first ink on the left of the T's stem — "Left align the nav items with the ink of the stem of the
        // T": read off THE's drawing, across from its left 0.7 of the way down, past the crossbar, to the first ink)
        var tPath = st.querySelector('.band-logo__top svg path');
        if (tPath && tPath.isPointInFill && tPath.getScreenCTM) {
          var tb = tPath.getBBox(), ty = tb.y + 0.7 * tb.height, tm = tPath.getScreenCTM(), tx = null;
          for (var sx = tb.x; sx <= tb.x + tb.width; sx += tb.width / 2000) {
            if (tPath.isPointInFill(new DOMPoint(sx, ty))) { tx = sx; break; }
          }
          if (tx != null && tm) lead0 = +((tm.a * tx + tm.c * ty + tm.e) - inkL0).toFixed(2);
        }
        words.forEach(function (c) { c.classList.remove('nav-before-tlm'); });
        if (NAV_STACK) {
          // (stacked at the right: each word's last ink on the band's 20 — THE NAV STACKED AT THE RIGHT)
          var vwS = document.documentElement.clientWidth;
          words.forEach(function (c) { c.style.setProperty('left', '0px', 'important'); });
          // (every line's commas settled first: a comma lost on one line moves the words after it on another)
          navLines(st).forEach(function (ln) { ln.forEach(function (c, i) { c.classList.toggle('nav-before-tlm', i === ln.length - 1); }); });
          navLines(st).forEach(function (ln) {
            var dl = ((navRightX != null ? navRightX : vwS - 20) - navInk(ln[ln.length - 1]).r).toFixed(2) + 'px';
            ln.forEach(function (c) { c.style.setProperty('left', dl, 'important'); });
          });
          // (THE LAST MAGAZINE centred over the line under it, which keeps the 20 — "Center The Last Magazine on top of
          // Subscribe line")
          var nls = navLines(st);
          if (nls.length === 2 && nls[0].length === 1 && nls[0][0].classList.contains('sub-ticker-half--tlm')) {
            var tl = nls[0][0], lo = nls[1], tk = navInk(tl), lk0 = navInk(lo[0]), lk1 = navInk(lo[lo.length - 1]);
            // (and the line under it in by half the difference when THE LAST MAGAZINE is the wider, so the wider line
            // keeps the 20 — the line under it in the bylines' small capitals since 2026-10-09)
            var over = (tk.r - tk.l) - (lk1.r - lk0.l);
            if (over > 0) {
              lo.forEach(function (c) { c.style.setProperty('left', ((parseFloat(c.style.getPropertyValue('left')) || 0) - over / 2).toFixed(2) + 'px', 'important'); });
              lk0 = navInk(lo[0]); lk1 = navInk(lo[lo.length - 1]);
            }
            var tlL = parseFloat(tl.style.getPropertyValue('left')) || 0;
            tl.style.setProperty('left', (tlL + (lk0.l + lk1.r) / 2 - (tk.l + tk.r) / 2).toFixed(2) + 'px', 'important');
          }
        } else
        words[0].style.setProperty('margin-left', lead0 + 'px', 'important');
        // (THE LAST MAGAZINE stood apart at the right for a while that day — under CRITIC's last C, then as far from
        // the window's right as SUBSCRIBE from its left — and back in the list after ARCHIVE since: "Move the last
        // magazine back")
        st.style.setProperty('--band-lead', '0px');
        st.style.setProperty('--band-trail', '0px');
      } else if (run && geo && ink.length > 1) {
        var inkAll = ink.reduce(function (a, k) { return a + (k.r - k.l); }, 0);
        // (the strip at the window's foot across the rows' side alone —
        // "have the band stetch only across left column", 2026-10-05: the
        // words to the cards' edge, 54 off THE LATEST's, the strip under the
        // column; the column shut, the words the window's width — THE NAV
        // AT THE FOOT, style.css)
        var g = (geo.x1R - geo.x0L - inkAll) / (ink.length - 1);
        var rb = run.getBoundingClientRect(), rcs = getComputedStyle(run);
        var padL = parseFloat(rcs.paddingLeft), padR = parseFloat(rcs.paddingRight);
        var lead = (geo.x0L - ink[0].inL) - (rb.left + padL);
        var trail = Math.max(0, (rb.right - padR) - (geo.x1R + ink[ink.length - 1].inR));
        if (g > 0) {
          // (the first word's own margin carries the lead, which may be
          // under nothing: SUBSCRIBE's ink can stand a hair left of the row's
          // padding, where the name's first stroke is)
          words[0].style.setProperty('margin-left', lead.toFixed(2) + 'px', 'important');
          for (var wi = 1; wi < words.length; wi++) {
            words[wi].style.setProperty('margin-left', (g - ink[wi - 1].inR - ink[wi].inL).toFixed(2) + 'px', 'important');
          }
          st.style.setProperty('--band-lead', '0px');
          st.style.setProperty('--band-trail', trail.toFixed(2) + 'px');
        } else {
          st.style.removeProperty('--band-lead');
          st.style.removeProperty('--band-trail');
        }
      } else {
        st.style.removeProperty('--band-lead');
        st.style.removeProperty('--band-trail');
      }
      if (p0) st.style.setProperty('--colo-p', p0); else st.style.removeProperty('--colo-p');
      if (flip && was0) {
        runKids.forEach(function (c, i) {
          var d = was0[i] - c.getBoundingClientRect().left;
          c.style.setProperty('transition', 'none', 'important');
          c.style.setProperty('translate', d.toFixed(2) + 'px 0', 'important');
        });
        void st.offsetWidth;
        runKids.forEach(function (c) { c.style.removeProperty('transition'); c.style.setProperty('translate', '0px 0px', 'important'); });
      }
      // (the column's edge hangs on STORE and ARCHIVE: read it again)
      if (window.__ncRailEdge) window.__ncRailEdge();
    }
    // (the band's own width, for the bird's seat at its right — the bird
    // stands in the name, which stands out of the row)
    var bw = st.clientWidth.toFixed(2) + 'px';
    if (st.style.getPropertyValue('--band-w') !== bw) st.style.setProperty('--band-w', bw);
    // (the band leaves whole now, pushed off by the colophon — "top band
    // should release": its name and bird no longer fade, its words no
    // longer spread)
    var pr = 0;
    // THE RULE COMES UP OVER THE BAND (2026-10-04, at the user's words —
    // "When top band releases, have blue divider pull up over it, settling
    // at top of the page"; "But divider should pull up over pinned band";
    // "Band shouldn't release"): the band holds; from the colophon's top at
    // the window's foot, the band's blue rule comes up over it a pixel for
    // a pixel, the band cut off under the rule, till the rule stands at the
    // window's top, the band gone under it (--band-foot, --band-cover, on
    // the head rail, the band's own small box: style.css, THE RULE COMES
    // UP). Read off the band's foot and the colophon's top each frame.
    // THE BAND RELEASES AT THE COLOPHON (2026-10-04, later, at the user's
    // word — "Let top band release and scroll away, including divider at
    // the colophon reveal"): the band no longer holds while the rule comes
    // up over it; from the colophon's top at the window's foot the band
    // and its rule go up the window together a pixel for a pixel (the band
    // carried up by --band-cover — style.css, THE BAND RELEASES — the rule
    // seated at its foot less the same), till both are gone over the top.
    // (the band's foot read where it rests: less the cover it is carried
    // up by)
    var hr = st.parentElement;
    if (hr) {
      var was = parseFloat(hr.style.getPropertyValue('--band-cover')) || 0;
      var foot = Math.max(0, st.getBoundingClientRect().bottom + was);
      var rule = parseFloat(getComputedStyle(main).getPropertyValue('--band-rule')) || 0;
      var cover = Math.max(0, Math.min(foot + rule, window.innerHeight - co.getBoundingClientRect().top));
      // (none since 2026-10-09 — "Top band shouldn't scroll away on footer, everything should hold as normal": the
      // band holds at the colophon; style.css, THE BAND HOLDS AT THE FOOTER)
      cover = 0;
      // (where the page has scroll-driven animations the band, its ground
      // and the strip ride the colophon's own timeline on the compositor —
      // style.css, THE BAND SCROLLS AWAY ON THE PAGE'S OWN CLOCK: "Colophon
      // reveal still glitchy. Top band phases out", 2026-10-05 — so nothing
      // is carried from here, and the band's foot is read only while it
      // rests)
      if (RIDES && RIDES_W.matches) { if (cover > 0) foot = parseFloat(hr.style.getPropertyValue('--band-foot')) || foot; cover = 0; }
      var fv = foot.toFixed(2) + 'px', cv = cover.toFixed(2) + 'px';
      if (hr.style.getPropertyValue('--band-foot') !== fv) hr.style.setProperty('--band-foot', fv);
      if (hr.style.getPropertyValue('--band-cover') !== cv) hr.style.setProperty('--band-cover', cv);
      // (and the strip at the window's foot, which stands in the rows'
      // layer under THE LATEST, goes down as far — THE NAV AT THE FOOT)
      if (main.style.getPropertyValue('--foot-cover') !== cv) main.style.setProperty('--foot-cover', cv);
      // (the band's ground and the strip's stand on one sticky sheet in the
      // rows' layer — so they move with the page's overscroll as the band
      // does: "dividers should move on overscroll" — which the rows' end
      // the band's part goes up by the cover, the strip's down)
      // (by the cover alone: the sheet's margin takes back its whole height,
      // so the rows' end never pushes it — read against a push it was set
      // down by the push and stood mid-window as the colophon came:
      // "colophon reveal is broken", 2026-10-05)
      var ftv = (-cover).toFixed(2) + 'px', fbv = cover.toFixed(2) + 'px';
      if (main.style.getPropertyValue('--fill-top') !== ftv) main.style.setProperty('--fill-top', ftv);
      if (main.style.getPropertyValue('--fill-bot') !== fbv) main.style.setProperty('--fill-bot', fbv);
    }
    // (the fade first, over the colophon's first quarter, and the words
    // spread only once it is done, over the rest — "Fade should occur
    // before words start moving, by the end of the colophon"; "I want the
    // wordmark/stamp, to be gone by 1/4")
    var fade = Math.min(1, pr / FADE_SHARE), spread = Math.max(0, (pr - FADE_SHARE) / (1 - FADE_SHARE));
    var v = spread.toFixed(4), vf = fade.toFixed(4);
    if (st.style.getPropertyValue('--colo-p') !== v) st.style.setProperty('--colo-p', v);
    if (st.style.getPropertyValue('--colo-fade') !== vf) st.style.setProperty('--colo-fade', vf);
    st.classList.toggle('is-giving', fade > 0.5);
  };
  var FADE_SHARE = 0.25;
  var RIDES = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')), RIDES_W = window.matchMedia('(min-width: 1024px)');
  band.seatLead = true;
  window.__ncBand = band;
  var ticking = false;
  // (the page's speed, px a second, eased over the last frames; a pause
  // of a fifth of a second starts it again — THE BRACKETS AS FAST AS THE
  // PAGE, in light())
  var speed = 0, lastY = null, lastT = 0;
  var gauge = function () {
    var t = performance.now(), y = window.pageYOffset || 0;
    // (a slow frame on a fast scroll still a fast scroll, up to the second — THE COLUMN STILL ON A FLING)
    if (lastY !== null && t - lastT > 0 && t - lastT < 1000) {
      var v = Math.abs(y - lastY) / (t - lastT) * 1000;
      speed = speed && t - lastT < 200 ? speed * 0.6 + v * 0.4 : v;
    } else speed = 0;
    lastY = y; lastT = t;
  };
  addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    // (not the band while the name stands open or is shutting — THE NAME OPENS BIG: its pieces are carried by
    // animations, and nothing moves them under the scroll)
    requestAnimationFrame(function () { ticking = false; gauge(); light(); if (!band.still && !(window.__ncOpenBusy && window.__ncOpenBusy())) band(); });
  }, { passive: true });
  addEventListener('newcritic:railshut', function () { band.seatLead = true; band(); });
  ['load', 'resize', 'newcritic:fit', 'newcritic:fitdone', 'newcritic:settled'].forEach(function (ev) {
    addEventListener(ev, function () { setTimeout(seat, 0); }, { passive: true });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(seat);
  // (and whenever the rows move under them — the fitter's later passes
  // stand the cards anew without a word)
  if (window.ResizeObserver) {
    var due = 0;
    var ro = new ResizeObserver(function () {
      if (due) return;
      due = requestAnimationFrame(function () { due = 0; seat(); });
    });
    ro.observe(rails[0].parentElement);
  }
  seat();
})();

// THE LATEST'S EDGE UNDER THE NAV (design/latest-rail, 2026-10-04, at the
// user's word — "set the size for the latest column so its far edge sits
// halfway between Store and archive"): where the page opens on the band,
// the blue panel's left edge stands halfway across the gap between STORE
// and ARCHIVE in the band over it. Read here (--rail-edge, on main) and
// spent in style.css as the rail's column (54 ROUND THE POSTS); the band's
// words do not hang on the column, so one reading holds until the window
// or the fonts change — and a change after the first seats the rows again
// (the fitter answers a resize).
(function () {
  var main = document.querySelector('main.wm-banded');
  var strip = document.querySelector('.page-rows > .head-rail > .sub-ticker--top');
  if (!main || !strip) return;
  var wide = window.matchMedia('(min-width: 1024px)');
  var seated = false;
  var word = function (re) {
    var bs = strip.querySelectorAll('.sub-ticker-run > .sub-ticker-half > b');
    for (var i = 0; i < bs.length; i++) if (re.test(bs[i].textContent.trim())) return bs[i].getBoundingClientRect();
    return null;
  };
  var measuring = false;
  var measure = function () {
    if (!wide.matches || measuring) return;
    // (never through the column's slide, which moves the swallow it reads;
    // and once at a time — the resize it sends brings it back)
    if (main.classList.contains('rail-anim')) return;
    measuring = true;
    try { measure0(); } finally { measuring = false; }
  };
  var measure0 = function () {
    if (window.__ncOpenClear) window.__ncOpenClear();
    // (read with the band's words at rest, not spread for the colophon)
    var p0 = strip.style.getPropertyValue('--colo-p');
    if (p0) { strip.style.setProperty('--colo-p', '0'); void strip.offsetWidth; }
    // (read where STORE and ARCHIVE would stand evenly between CRITIC and
    // the swallow, not where they are spread across the strip: SPREAD FROM
    // EDGE TO EDGE, in band())
    // THE COLUMN AT ITS OLD WIDTH (2026-10-07, at the user's word — "the
    // sidebar should go back to its old width"): the name and the stamp
    // moved to the window's 18s, which moved where the band's words would
    // stand evenly, so the edge is no longer read off them: it is the
    // edge they gave before, measured at 1024 to 2560 (617 at 1024, 949
    // at 1440, 1269 at 1920) — two thirds of the window less 11 from about
    // 1200 up, and the steeper line under that.
    var vwE = document.documentElement.clientWidth;
    var mid = Math.min(vwE * 2 / 3 - 11, 0.9773 * vwE - 383.75);
    // (a word's letters across the window, left to right: each outline's
    // run of x, the runs that overlap — a letter and its counter — as one)
    function letterRuns(path) {
      var d = path.getAttribute('d') || '';
      if (path.__runsD !== d) {
        path.__runsD = d;
        path.__runs = (d.match(/M[^M]*/g) || []).map(function (sp) {
          var n = sp.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || [], lo = Infinity, hi = -Infinity;
          for (var k = 0; k < n.length; k += 2) { var x = +n[k]; if (x < lo) lo = x; if (x > hi) hi = x; }
          return [lo, hi];
        }).sort(function (u, v) { return u[0] - v[0]; }).reduce(function (acc, r) {
          var last = acc[acc.length - 1];
          if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]); else acc.push([r[0], r[1]]);
          return acc;
        }, []);
      }
      var m = path.getScreenCTM && path.getScreenCTM();
      if (!m || !path.__runs.length) return null;
      return path.__runs.map(function (r) { return [m.a * r[0] + m.e, m.a * r[1] + m.e]; });
    }
    // (THE LATEST ON THE LEFT TO 20 PAST THE, 2026-10-09 — "Have the Latest
    // column stretch to 20px to the right of THE": with the column on the
    // left its right edge, the rule, stands 20 past THE's last ink. The
    // column is 100vw − 252 − the edge wide (--rail-col + 108), so the edge
    // is the window less 252 less that)
    // (OUT TO THE N, the same day — "Expand the latest to line up with the edge of the N": the rule, 2 wide at the
    // column's right, stands on NEW's first ink, its left edge on the N's)
    // (and midway between THE and NEW since — "Move The Latest column edge to between THE and NEW": the rule's
    // middle halfway from THE's last ink to NEW's first)
    // (the same width with the column on the right again — "Move The Latest column back to the right", 2026-10-09)
    if (document.querySelector('.latest-rail--l, .latest-rail--r')) {
      var newL = Infinity, theR = -Infinity;
      [].forEach.call(document.querySelectorAll('.sub-ticker--top .band-logo__mid svg path'), function (q) { var qr = q.getBoundingClientRect(); if (qr.width) newL = Math.min(newL, qr.left); });
      [].forEach.call(document.querySelectorAll('.sub-ticker--top .band-logo__top svg path'), function (q) { var qr = q.getBoundingClientRect(); if (qr.width) theR = Math.max(theR, qr.right); });
      // (54 wider on the left since 2026-10-13 — "expand the side column by 54px", the column just gone left)
      if (isFinite(newL) && isFinite(theR)) mid = vwE - 252 - ((theR + newL) / 2 + 1) - 54;
      // THE GRID SQUARE (2026-10-13 — "Reduce The latest column size, keeping letter heights the same but reducing
      // spacing between letters to form a tighter more square grid"): the name's letters at the size the column gave
      // them at that width (its 20 and 22 in from the column's sides, --rn-span caps across), and the column as narrow
      // as makes the grid as wide as it is tall — four lines and three 20s — the 20 and 22 again round it (--rn-font;
      // style.css, THE GRID SQUARE)
      var rnS = document.querySelector('.page-rows .latest-rail .rail-name');
      if (rnS && isFinite(newL) && isFinite(theR) && main.classList.contains('name-in-rail')) {
        var spanS = parseFloat(rnS.style.getPropertyValue('--rn-span')) || 7.759;
        var fS = ((theR + newL) / 2 + 1 + 54 - 42) / spanS;
        // (written once, at its last value, and only if it changes since: --rn-font sits on main, so every change restyles
        // the whole page, ~110ms — set to fS and then again to fB on every measure, it cost two of those a call and kept
        // the page busy for seconds after it showed; "Identify why the site loads so slowly", 2026-10-15)
        var rnF = fS;
        // (and no narrower than keeps the columns' letters clear of each other across — "Widen it tho so that letters
        // don't overlap": --rn-min, build.js)
        var minS = (parseFloat(rnS.style.getPropertyValue('--rn-min')) || 0) * fS;
        mid = vwE - 252 - (Math.max(4 * fS + 3 * 20, minS) + 42);
        // (three words since — the column CRITIC's width at that size and the 20 and 22 round it)
        var critS = parseFloat(rnS.style.getPropertyValue('--rn-critic'));
        if (rnS.classList.contains('rail-name--words') && critS > 0) {
          // (the column 54 wider — "Expand the latest column by 54px", 2026-10-13 — the letters growing back into it)
          // (and back by 54 since — "Reduce the latest column size by 54px", the name gone over the content)
          // (and 36 wider since — "Make the latest column 36px wider. Make the bird and wordmark bigger accordingly",
          // 2026-10-14: the stamp's words and bird drawn to the column's width, so they grow with it)
          // (and 36 more since — "expand column by 36px so bird and wordmarks can grow", 2026-10-14, the names and the bird
          // drawn to the column's width)
          // (and 18 more — "Make the column 18px wider", the same day)
          // (36 narrower since — "Reduce column size by 36px", 2026-10-14)
          // (and 36 narrower again — "Reduce by another 36px", the same day)
          var RN_WIDER = 18;
          mid = vwE - 252 - (critS * fS + 42 + RN_WIDER);
          // (as wide as THE LAST MAGAZINE at its band size and 27 on each side of it since, and the rule — "Expand the
          // column so that 27px on either side of THE LAST MAGAZINE", 2026-10-14; .rail-tlm's --rl-lwt its width in capitals)
          var tlmW = document.querySelector('.page-rows .latest-rail > .latest-rail__hold > .rail-tlm');
          var lwW = tlmW ? parseFloat(tlmW.style.getPropertyValue('--rl-lwt')) || 0 : 0;
          if (lwW > 0 && main.classList.contains('logo-split')) mid = vwE - 252 - Math.round(2 + 54 + 12.923 * lwW);
          // (as wide as stands the nav, on the column's middle, as far from THE NEW CRITIC as from the window's edge since —
          // "Expand side bar so there's equal space between the wordmark and the nav and the nav and the side", 2026-10-14:
          // the name 0.72 of the window less two 54s and the 299 the column stood at (style.css), on the window's middle,
          // its left edge wl; the column's middle wl / 2, the rule's 2 past it)
          // (the name 0.95 of that since — "Reduce wordmark size by 5%"; NAME_K as style.css has it)
          var NAME_K = 0.72 * 0.95;
          if (lwW > 0 && main.classList.contains('logo-split')) mid = vwE - 252 - Math.round((vwE - NAME_K * (vwE - 108 - 299)) / 2 + 2);
          // (as wide as the nav and 54 since, the column's ink — the nav its widest line — 54 from the window's edge and
          // 54 from the content's, the pictures standing 54 past the column's edge, the column's stack carried 28 right
          // onto the middle of that room — "There should be 54px between edge of content and ink of sidebar and 54px
          // between the ink of sidebar and the edge of site", 2026-10-14; style.css THE COLUMN'S INK 54 FROM EACH SIDE)
          // (wherever it stands: in the band under the opening's name since, 2026-10-15)
          var navMeas = document.querySelector('.rail-top__nav');
          // (its width on one line, whatever lines it stands in — "Split nav and socials over two lines", 2026-10-14)
          var navBrs = navMeas ? navMeas.querySelectorAll('br.rail-br') : [];
          [].forEach.call(navBrs, function (br) { br.style.display = 'none'; });
          var navMW = navMeas ? navMeas.getBoundingClientRect().width : 0;
          [].forEach.call(navBrs, function (br) { br.style.display = ''; });
          // (27 wider since, the nav and the socials each on one line on its middle, THE NEW CRITIC, THE LAST MAGAZINE and
          // the bird grown to the wider ink — "Expand the side column by 27px, growing the wordmarks and bird, and making
          // nav and social lists one line", 2026-10-15)
          // (54 wider again since, unseen — the column shut, its half-width the rows' carry onto the window's middle — so the
          // rows stand 27 further in from either side — "Make the content column 27px narrower on either side", 2026-10-15)
          if (navMW > 0 && main.classList.contains('logo-split')) mid = vwE - 252 - Math.round(navMW + 54 + RAIL_MORE + 2 * 27);
          // (as wide, unseen, as sets the rows from the nav's inset to the socials' left edge once carried — "Have the content
          // column stretch from the margin of the nav to the edge of the side column", 2026-10-15: the rows the window less
          // the column and 108, the column the two insets, the socials and less 108; the rows' words taking what a picture
          // gives up, duo-panel-fit.js seatSlides, so the rows fill it)
          // (the nav's width with the column under it since, at the left — "Move the latest to the left and flip the
          // posts", 2026-10-16: build.js COLUMN_AT, the root's rail-col-l)
          // (and the nav's since on the right too, the socials out and the nav over the column, so the margin on the nav's left
          // is the window's on its right — "expand side column so that margin on the left of nav matches right", 2026-11-02)
          var socM = document.querySelector(/(archive|about)-page/.test(document.body.className) ? 'main .op-band .rail-socials' : 'main .op-band .rail-top__nav'), socMW = socM ? socM.getBoundingClientRect().width : 0;
          // (and the inset again short of the socials since, the column's margin on the rows' side its margin on the window's
          // — "Left margin of side column should match right margin", 2026-10-15)
          if (navMW > 0 && socMW > 0 && main.classList.contains('logo-split')) mid = vwE - 252 - Math.round(2 * ncStemX() + socMW - NC_ROWL) + 3;
          // (the bird as tall as the three lines and their two 20s, at the name's right, its beak — the left fifth of
          // its box — free to reach over the words; the letters as much smaller as lets CRITIC stand 20 clear of the
          // rest of it, the column as it was — "I want the bird to be the size of the three lines, the beak can
          // overhang. Reduce the size of the letters if needed", 2026-10-13)
          var birdS = rnS.querySelector('.rail-name__bird'), arS = birdS ? parseFloat(birdS.style.getPropertyValue('--bird-ar')) || 1 : 0;
          if (arS) {
            var wN = critS * fS + RN_WIDER, BEAK = 0.2;
            var fB = (wN - 20 - (1 - BEAK) * arS * 40) / (critS + (1 - BEAK) * arS * 3);
            // (two lines since, THE/NEW and CRI/TIC on each side of the bird, the bird as tall as the two and their 20,
            // its body 20 clear of each side, the beak over THE/NEW — "The new and critic in line on each side of the bird")
            var rnL = parseFloat(rnS.style.getPropertyValue('--rn-l')), rnR = parseFloat(rnS.style.getPropertyValue('--rn-r'));
            if (rnS.classList.contains('rail-name--pair') && rnL > 0 && rnR > 0)
              fB = (wN - 40 - arS * 20) / (rnL + rnR + arS * 2);
            // (the bird's whole ink centred between the sides' since, 20 clear of each — "Bird should be centered
            // between ink")
            if (fB < fS) rnF = fB;
          }
        }
        // (on the name itself, which alone reads it, not main — whose every change restyled the whole page, ~110ms, 2026-10-16)
        if (rnS.style.getPropertyValue('--rn-font') !== rnF.toFixed(3) + 'px') rnS.style.setProperty('--rn-font', rnF.toFixed(3) + 'px');
      }
      // (and on the right, between CRITIC's R and its first I since —
      // "Have the edge of the latest column stretch to between the R and
      // the I of critic", 2026-10-09: the rule's middle halfway from the R's
      // last ink to the I's first, the letters read off the word's outline,
      // its pieces merged where they overlap across)
      var lowP = document.querySelector('.latest-rail--r') && document.querySelector('.sub-ticker--top .band-logo__low svg path');
      var runs = lowP && letterRuns(lowP);
      // (at that width still since the bird went after CRITIC — "Keep previous width", 2026-10-10: the R/I gap read
      // as if CRITIC ended on the window's 20, CRITIC's own reach from the gap to its last stroke off the window less
      // the 20, so the column holds where it stood whatever CRITIC's place)
      // (and at the width it had with the name at 0.9 since the name went to 0.81 — "Widen the Latest column to
      // previous size", 2026-10-10: CRITIC's reach from the gap read at the 0.9 name's size, so the column holds
      // where it stood whatever the name's size)
      // (18 wider since 2026-10-11 — "expand the latest column by 18px")
      // (and 18 again with the MAILLE name, 2026-10-13 — "Expand the latest column by 18px"; and 36 more, "Expand the
      // latest column by 36px"; and 54 more, "expand side column by 54px again")
      // (not with the name over the content since — "Move the latest column to the right", 2026-10-13: the column the
      // width the name-in-rail sizing above gave it, the same on either side)
      if (runs && runs.length > 2 && !main.classList.contains('name-in-rail')) mid = (vwE - 20) - (runs[runs.length - 1][1] - (runs[1][1] + runs[2][0]) / 2) * (0.9 / (window.__ncWmScale || 0.9)) - 1 - 252 - 18 - 18 - 36 - 54;
    }
    void word;
    if (p0) strip.style.setProperty('--colo-p', p0);
    if (mid == null) return;
    // (on a whole pixel, so the column's rule and the strip's end stand on
    // whole pixels, the same raster on the page and in the slide's own
    // layer — "Seeing a flash on column collapse in vertical rule",
    // 2026-10-05)
    mid = Math.round(mid);
    // (the side column the bird's width, at the nav's right end, the rows out to as much short of it as it stands from the window —
    // "narrow side column so that bird determines width + margins", 2026-11-03: --nc-bw, style.css THE COLUMN THE BIRD'S WIDTH)
    if (window.innerWidth >= 1024) {
      var swQ = document.querySelector('.latest-rail__hold > .rail-swallow'), navQ = document.querySelector('main .op-band .rail-top');
      var bwQ = swQ ? swQ.getBoundingClientRect().width : 0, nwQ = navQ ? navQ.getBoundingClientRect().width : 0;
      if (bwQ > 0 && nwQ > bwQ) {
        // (the rows out to as far short of the bird as the bird stands from the window, 54 in from the site's left — "Expand content so that margins are equal on
        // either side of side column", 2026-11-03)
        var mgQ = window.innerWidth - navQ.getBoundingClientRect().right + 18;
        // (the nav's right end for the rule along the band's foot — style.css THE RULE UNDER THE BAND)
        var nrV = (window.innerWidth - navQ.getBoundingClientRect().right).toFixed(1) + 'px';
        if (document.documentElement.style.getPropertyValue('--nc-nav-r') !== nrV) document.documentElement.style.setProperty('--nc-nav-r', nrV);
        // (less the 14 the title column's gap took, 54 since: "Increase gap between images and title columns to 54px", 2026-11-03)
        // (and 54 short of the rule between the columns since, the bird's margin on from it — "Should be 54px side margins on content column", 2026-11-03)
        // (27 out each way since, 27 from the site's left and from the rule — "Expand edges of content column 27px on either side", 2026-11-04: centre(), below, takes half of this back)
        mid += Math.round(nwQ - bwQ) - 26 + Math.round(mgQ - 54) - 14;
        // // ("Expand side column margins by 18px on each side": --nc-bm)
        var bwV = bwQ.toFixed(2) + 'px';
        if (document.documentElement.style.getPropertyValue('--nc-bw') !== bwV) document.documentElement.style.setProperty('--nc-bw', bwV);
      }
    }
    // (the column's rule handed to the page's root too, for its run on into the overscroll at the page's foot —
    // "Have the vertical rule run into overscroll on the bottom", 2026-10-09; style.css, THE RULE INTO THE
    // OVERSCROLL: its left edge, the column's width less its 2)
    // (on the right the rule is the column's left edge, the window less the column's width)
    var rx = (document.querySelector('.latest-rail--l') ? vwE - mid - 252 - 2 : mid + 252).toFixed(2) + 'px';
    if (document.documentElement.style.getPropertyValue('--nc-rule-x') !== rx) document.documentElement.style.setProperty('--nc-rule-x', rx);
    var cur = parseFloat(main.style.getPropertyValue('--rail-edge'));
    if (isNaN(cur) || Math.abs(cur - mid) > 0.5) {
      main.style.setProperty('--rail-edge', mid.toFixed(2) + 'px');
      if (seated) { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }
    }
    seated = true;
  };
  measure();
  window.__ncRailEdge = measure;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  // (and whenever a face lands, not only the first wave: the column's width is read off the socials, whose italic can
  // land after the faces are said to be ready — the rows then moved a pixel or two after their last fit, the frames off
  // their whole pixels; a width that has changed asks for the fit again, one that has not does nothing, 2026-10-15)
  if (document.fonts) document.fonts.addEventListener('loadingdone', function () { setTimeout(measure, 0); });
  addEventListener('resize', measure, { passive: true });
  // (and again after each fit, the only event a resize's passes send: at the resize itself the bird still stands at the old window's size, and the rows kept a margin read off it, 76 too far right after 1300 and back to 1440, 2026-11-05)
  addEventListener('newcritic:fit', function () { setTimeout(measure, 0); }, { passive: true });
  // (and the whole page's resize run over twice once the window has stopped, the bird, the band and the rows each reading what the others only then settled on: one pass left the rows 66 off)
  // (not till the window has been resized once, and from then on as before, the page's own resizes running it on: on a fresh load
  // the page's resizes — the ticker's, measure's above — began it, and the whole fit ran again as the page was shown, the fade held
  // ~2.5s at 1440; the load's last turns settle what those passes did, duo-panel-fit.js, lastTurns, 2026-11-12)
  var resizeEcho = false, resizeTs = [], resized = false;
  addEventListener('resize', function (e) {
    if (resizeEcho) return;
    if (e.isTrusted || window.__ncResizeSettle) resized = true;
    if (!resized) return;
    resizeTs.forEach(clearTimeout);
    resizeTs = [1200, 2600].map(function (ms) { return setTimeout(function () { resizeEcho = true; window.dispatchEvent(new Event('resize')); resizeEcho = false; }, ms); });
  }, { passive: true });
  addEventListener('load', measure);
})();

// THE COLUMN TAKES YOU TO THE CARD (2026-10-04, at the user's word — "When
// you click an element in the latest column I want it to take you to that
// post's card"): from 1024 up a post in the column, pressed, brings its
// card up to the first card's seat — its frame (or its picture) the rule's
// 9 and 54 under the band's foot — rather than leaving for the post; a
// press with a modifier, or the middle button, still opens the post itself.
(function () {
  var wide = window.matchMedia('(min-width: 1024px)');
  document.addEventListener('click', function (e) {
    if (!wide.matches || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    // (and the next section's name at the column's foot, the last's at its
    // head: THE NEXT SECTION FORETOLD, build.js)
    // (the last section's Colophon cue: to the page's end)
    var toEnd = e.target && e.target.closest && e.target.closest('a.latest-rail__cue[data-to="colophon"]');
    if (toEnd) {
      e.preventDefault();
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      return;
    }
    var a = e.target && e.target.closest && e.target.closest('.latest-rail__list a[data-slug], a.latest-rail__cue[data-slug]');
    // (a section's name, pressed, to its first card: EVERY SECTION IN THE
    // COLUMN, style.css)
    var name = !a && e.target && e.target.closest && e.target.closest('.latest-rail__in > .latest-rail__meta');
    if (name) a = name.parentElement.querySelector('.latest-rail__list a[data-slug]');
    if (!a) return;
    // (a section's cue goes to the archive, filtered, from its word since
    // 2026-10-06 — "Essays should hover, and send you to the archive with
    // a filter"; only its caret still brings the section's first card up)
    if (a.classList.contains('latest-rail__cue') && !e.target.closest('.latest-rail__caret')) return;
    var slug = a.getAttribute('data-slug');
    var card = slug && document.querySelector('.page-rows section.card[data-slug="' + slug + '"]');
    if (!card) return;
    var top = null, bot = null;
    var fr = card.querySelector('.card-frame');
    if (fr && fr.offsetWidth) { top = fr.getBoundingClientRect().top; bot = fr.getBoundingClientRect().bottom; }
    if (top == null) {
      var t = card.querySelector('.card-title.hl-rect.rx');
      if (t) top = t.getBoundingClientRect().top + (parseFloat(getComputedStyle(t, '::before').top) || 0);
    }
    if (top == null) top = card.getBoundingClientRect().top;
    var strip = document.querySelector('.page-rows > .head-rail > .sub-ticker--top');
    var foot = strip ? strip.offsetHeight : 0;
    e.preventDefault();
    // (the column opens the pressed section now and holds it on the way:
    // ONE SECTION OPENS ON THE WAY)
    var sec = a.closest('.latest-rail__in');
    try { window.dispatchEvent(new CustomEvent('newcritic:railgo', { detail: sec && sec.getAttribute('data-sec') })); } catch (er) {}
    var rule = parseFloat(getComputedStyle(document.querySelector('main') || document.body).getPropertyValue('--band-rule')) || 0;
    // (the post's picture on the middle of the room between the head and the foot band since 2026-10-11 — "When I press
    // on a post, I want it to be vertically centered in viewport": the same air over and under it, where it stood 54
    // under the head; THE LINE IN THE FOOT BAND)
    var mn = document.querySelector('main');
    var fb = mn && mn.classList.contains('has-foot-band') && !mn.classList.contains('foot-band-top') ? (parseFloat(getComputedStyle(mn).getPropertyValue('--foot-band')) || 0) + rule : 0;
    // (on the middle of the whole window since the band went — "Band should disappear", "When you press a kicker center
    // content between the top and bottom", 2026-10-14)
    if (mn && mn.classList.contains('logo-split') && !mn.classList.contains('foot-band-top')) { fb = 0; rule = 0; }
    // (under the band under the opening's name since, which stays pinned at the top — THE BAND UNDER THE NAME)
    var opB = document.querySelector('main .op-band');
    if (opB && window.innerWidth >= 1024) rule = opB.offsetHeight;
    var room = window.innerHeight - fb - (foot + rule);
    var air = bot != null && bot - top < room ? (room - (bot - top)) / 2 : 54;
    // (on the front page from 1024 up its foot 13.5 over the window's since, so it stands as far under the band's name's
    // ink as over the window's foot — the picture that tall, style.css THE PICTURES THE ROOM UNDER THE BAND, 2026-12-01)
    if (opB && window.innerWidth >= 1024 && bot != null && !/(archive|about)-page/.test(document.body.className)) { foot = 0; rule = 0; air = window.innerHeight - 13.5 - (bot - top); }
    window.scrollTo({ top: Math.max(0, top + window.pageYOffset - foot - rule - air), behavior: 'smooth' });
  });
})();

// THE COLUMN SHUTS (2026-10-05, at the user's words — "I want to add a
// caret that closes the column, sliding it out of view and pulling the
// content into the center. A caret of a different position should then
// fade in that allows the viewer to expand the latest column again"): from
// 1024 up the caret in the column's corner slides the column out past the
// window's left and carries the rows half its width left, so they stand
// centred in the window (main.rail-is-shut; --rail-shift, a whole pixel so
// the frames keep their pixels); the caret at the window's edge brings it
// back. Only transforms move: the fitter's seats stand, and its column edge
// reads the same shift (duo-panel-fit.js, columnEdge).
(function () {
  var main = document.querySelector('main.wm-banded');
  var rail = document.querySelector('.latest-rail:not(.is-merged)') || document.querySelector('.latest-rail');
  if (!main || !rail) return;
  var shutBtn = rail.querySelector('.rail-shut'), openBtn = rail.querySelector('.rail-open');
  if (!shutBtn || !openBtn) return;
  var shift = function () {
    var op = rail.offsetParent;
    var left = (op ? op.getBoundingClientRect().left + op.clientLeft : 0) + rail.offsetLeft;
    // (the column on the right again since later on 2026-10-05: the rows
    // go half its width right — THE LATEST ON THE RIGHT AGAIN, style.css)
    var w = rail.classList.contains('latest-rail--r') ? document.documentElement.clientWidth - left : left + rail.offsetWidth;
    var v = Math.round(w / 2) + 'px';
    // (as far as sets the rows' ink's left edge on the stem's inset since — the ink's left as it lands unslid, read by
    // gut, main.__ncInkL)
    if (window.innerWidth >= 1024 && !rail.classList.contains('latest-rail--r')) v = Math.round((main.__ncInkL != null ? main.__ncInkL : w + 54) - NC_ROWL) + 'px';
    // (the column under the nav since, the rows' ink's right edge on the socials' inset instead, NC_ROWL in from the
    // window's right — "Move the latest to the left and flip the posts", 2026-10-16: main.__ncInkR, read by gut)
    if (window.innerWidth >= 1024 && document.documentElement.classList.contains('rail-col-l')) v = Math.round(main.__ncInkR != null ? main.__ncInkR - (document.documentElement.clientWidth - NC_ROWL) : 0) + 'px';
    if (main.style.getPropertyValue('--rail-shift') !== v) main.style.setProperty('--rail-shift', v);
    // (and to the root, for the name over the content outside main, which slides with the rows — "Expansion/collapse
    // breaks wordmark. Should move with content to center too", 2026-10-13)
    document.documentElement.style.setProperty('--rail-shift', v);
  };
  // (the foot's strip and its words follow the column out and back —
  // THE NAV AT THE FOOT: their easing on before they move, only while the
  // column does)
  var animT = 0;
  var set = function (shut) {
    shift();
    main.classList.add('rail-anim');
    void main.offsetWidth;
    clearTimeout(animT);
    animT = setTimeout(function () { main.classList.remove('rail-anim'); }, 700);
    main.classList.toggle('rail-is-shut', shut);
    // (and on the root, whose overscroll carries the column's rule — none with the column shut)
    document.documentElement.classList.toggle('nc-rail-shut', shut);
    shutBtn.setAttribute('aria-expanded', String(!shut));
    openBtn.setAttribute('aria-expanded', String(!shut));
    shutBtn.tabIndex = shut ? -1 : 0;
    openBtn.tabIndex = shut ? 0 : -1;
    (shut ? openBtn : shutBtn).focus({ preventScroll: true });
    try { window.dispatchEvent(new Event('newcritic:railshut')); } catch (e) {}
  };
  shutBtn.addEventListener('click', function (e) { e.preventDefault(); set(true); });
  openBtn.addEventListener('click', function (e) { e.preventDefault(); set(false); });
  shift();
  // (shut from the first since, the rows on the window's middle and The Latest in the gutter they leave on the left —
  // "Have sidebar closed as default ... Have the latest open only in the gutter of the left", 2026-10-15: the column
  // carried in so its right edge meets the gutter's, the hold on the gutter's middle (--rl-gtx, its translate); no
  // carets; style.css THE LATEST IN THE LEFT GUTTER)
  var holdG = rail.querySelector('.latest-rail__hold');
  var gut = function () {
    if (!holdG || !main.classList.contains('rail-is-shut') || window.innerWidth < 1024) return;
    // (the gutter on the root as --nc-gut since, for the bird and the hold's width — "Expand margins on both gutters to
    // 36px", 2026-10-15: the column's carry and 54, where the widest rows stand off the window's sides)
    var G = (parseFloat(main.style.getPropertyValue('--rail-shift')) || 0) + 54;
    var gv = G.toFixed(1) + 'px';
    // (on what reads it, the hold — its bird within it — and the corner bird, not the root, whose every change restyled
    // the whole page, ~110ms, 2026-10-16)
    [holdG].concat([].slice.call(document.querySelectorAll('body > a.corner-bird'))).forEach(function (el) {
      if (el.style.getPropertyValue('--nc-gut') !== gv) el.style.setProperty('--nc-gut', gv);
    });
    // (the rows' ink's left edge as it lands, unslid, the carry set off it — the first rows' pictures and words)
    var inkL = 1e9, inkR = -1e9, sh0 = parseFloat(main.style.getPropertyValue('--rail-shift')) || 0;
    var colL = document.documentElement.classList.contains('rail-col-l');
    // (the words on the left alone since, less the centring of a picture at its own shape — the row's edge, not where a
    // narrower pair stands on the column's middle, 2026-10-15)
    // (read with the rows' slide stood down, where they will stand, not where they are on the way: read as they still
    // slid back from a resize's carry, the carry came out 19 wide and stayed so — duo-panel-fit.js fitAllNow, which
    // stands it down for its pass the same way, 2026-10-15)
    var slidG = [].slice.call(document.querySelectorAll('.page-rows > .movement.m--latest > .movement-body > .wrap.wrap--sec'));
    slidG.forEach(function (el) { el.style.setProperty('transition', 'none', 'important'); });
    [].slice.call(document.querySelectorAll('.page-rows section.card .duo-half--mega.is-slide'), 0, 8).forEach(function (c) {
      // (the words' column's outer edge since, not the text's — the text stands 54 in from it, "Reduce the images by
      // 54px to add a 54px margin on the far side of the body text", 2026-10-19: duo-panel-fit.js WORDS_FAR)
      var e = c.__ncWordsL && c.querySelector('.swap-body'), q = e && e.getBoundingClientRect();
      // (less the words' carry toward their picture, bandRule's, so the rows stand where they stood and the words alone
      // come in — THE RULE UNDER THE DEK)
      var sbG = e && e.closest('.swap-body'), oxG = sbG ? parseFloat((getComputedStyle(sbG).translate || '').split(/\s+/)[0]) || 0 : 0;
      var cdG = c.closest('section.card'), dxG = cdG && cdG.__ncDx || 0;
      if (q && q.width) inkL = Math.min(inkL, q.left - (c.__ncSh || 0) - oxG - dxG);
      // (the words on the right, with the column at the left — their right edge as they land, unslid)
      var eR = !c.__ncWordsL && c.querySelector('.swap-body'), qR = eR && eR.getBoundingClientRect();
      var sbR = eR && eR.closest('.swap-body'), oxR = sbR ? parseFloat((getComputedStyle(sbR).translate || '').split(/\s+/)[0]) || 0 : 0;
      if (qR && qR.width) inkR = Math.max(inkR, qR.right - (c.__ncSh || 0) - oxR - dxG);
    });
    slidG.forEach(function (el) { el.style.removeProperty('transition'); });
    if (colL) { if (inkR > -1e8 && Math.abs(inkR - (document.documentElement.clientWidth - NC_ROWL)) > 0.5) { main.__ncInkR = inkR + sh0; shift(); } }
    else if (inkL < 1e8 && Math.abs(inkL - NC_ROWL) > 0.5) { main.__ncInkL = inkL + sh0; shift(); }
    holdG.style.setProperty('--opb-in', ncStemX() + 'px');
    carry();
    if (window.__ncCentre) window.__ncCentre();
  };
  // (the hold's carry alone, which lay below asks for too once it has set where the socials stand — not the rows' slide,
  // which is the fitter's to settle, 2026-10-15)
  var carry = function () {
    if (!holdG || !main.classList.contains('rail-is-shut') || window.innerWidth < 1024) return;
    // (the column under the socials since, as wide as they are and on their middle — "Have the side column expand to be
    // the size of the socials, center the bird and the latest in the column", 2026-10-15: --rl-gtx the hold's carry,
    // --nc-colw the socials' width)
    // (under the nav since, with the column at the left — "Move the latest to the left and flip the posts", 2026-10-16)
    var socG = document.querySelector(/(archive|about)-page/.test(document.body.className) ? 'main .op-band .rail-socials' : 'main .op-band .rail-top__nav'), sq = socG && socG.getBoundingClientRect();
    if (!sq || !sq.width) return;
    holdG.style.setProperty('--nc-colw', sq.width.toFixed(1) + 'px');
    // (the column itself left where a shut column stands, out past the window's left — the rows' fitter reads it there
    // — its hold alone carried over, --rl-gtx)
    var r = holdG.getBoundingClientRect(), t0 = parseFloat(getComputedStyle(holdG).translate) || 0;
    // (its left on a whole pixel, the hold a layer of its own when it sticks: at 1149.5 the rule between the columns painted as two half pixels, 2026-11-03)
    // (off the nav's box, .rail-top, which stands still while the nav's line slides on the scroll, out as the name goes and in as the footer comes, nc-band-r and nc-band-r2: read off the line from further down the page the column stood 25 right and the rule 50, "Why is this side column smaller on reload?", and as the footer came, 25 left, "Side column too large?", 2026-11-05)
    var navBox = socG.closest('.rail-top') || socG, nq = navBox.getBoundingClientRect();
    var d0 = (nq.left + nq.right) / 2 - (r.left + r.right) / 2, lG = r.left + d0;
    var v = (t0 + d0 + Math.round(lG) - lG).toFixed(2) + 'px';
    // (and the rows centred again on where it now stands: centre() reads the rule between the columns off the bird, and a carry
    // that came after the last centring — the band laid late, as on a return from About or the archive — left the rows set on
    // where the column had stood, 54 to 223 off and the rule with them, "Something wrong here", 2026-11-16)
    if (holdG.style.getPropertyValue('--rl-gtx') !== v) { holdG.style.setProperty('--rl-gtx', v); if (window.__ncCentre) window.__ncCentre(); }
  };
  main.classList.add('rail-is-shut');
  document.documentElement.classList.add('nc-rail-shut');
  [shutBtn, openBtn].forEach(function (b) { b.setAttribute('aria-expanded', 'false'); b.tabIndex = -1; });
  gut();
  addEventListener('resize', function () { shift(); gut(); }, { passive: true });
  addEventListener('load', gut);
  document.addEventListener('newcritic:fit', function () { setTimeout(gut, 0); });
  // (and the carry after the band is laid, which sets where the socials stand — window.__ncGut, called by lay below:
  // read before it, as a face landed, the column stood a pixel or so off the socials' middle on some loads, 2026-10-15)
  window.__ncGut = carry;
})();
// THE DOT AT THE LATEST'S TOP LEFT (2026-10-09, at the user's words — "move
// the dot to the top left of The Latest"): the box over The Latest's depth
// handed to the column's hold as --rail-nav-h, so the dot stands 18 under
// that box's rule (style.css, THE DOT AT THE LATEST'S TOP LEFT)
(function () {
  var nav = document.querySelector('.latest-rail__hold > .rail-nav');
  if (!nav) return;
  var hold = nav.parentElement;
  var put = function () {
    var v = nav.getBoundingClientRect().height.toFixed(2) + 'px';
    if (hold.style.getPropertyValue('--rail-nav-h') !== v) hold.style.setProperty('--rail-nav-h', v);
  };
  put();
  if (window.ResizeObserver) new ResizeObserver(put).observe(nav);
  else addEventListener('resize', put, { passive: true });
})();
// THE COLOPHON A BOX AT THE COLUMN'S FOOT (2026-10-09): the box's depth
// handed to its column as --rail-colo-h, the column's foot kept clear of
// its hold by it, so the hold rides up over the box as the page ends
// (style.css, THE COLOPHON A BOX AT THE COLUMN'S FOOT)
(function () {
  var box = document.querySelector('.latest-rail > .rail-colo');
  if (!box) return;
  // (on the page's main, so the colophon's band under the rows takes the
  // box's depth too — the rows end, then the column brings the box up:
  // "Wait for left column to end before right column reveals colophon")
  var host = box.closest('main') || box.parentElement;
  var put = function () {
    var v = box.getBoundingClientRect().height.toFixed(2) + 'px';
    if (host.style.getPropertyValue('--rail-colo-h') !== v) host.style.setProperty('--rail-colo-h', v);
  };
  put();
  if (window.ResizeObserver) new ResizeObserver(put).observe(box);
  else addEventListener('resize', put, { passive: true });
})();

// THE NAME OPENS BIG (2026-10-11, at the user's words — "I like the current size of the wordmark but on initial load I
// want the wordmark logo to load bigger, like it used to full width across then each element shrinks with scroll,
// pulling up the content and the latest column and settling as is now"): from 1024 up the page opens with the name at
// its old full size (1 / WM_SCALE of the settled), THE, NEW, the bird and CRITIC spread evenly across the band's span
// (THE's first stroke to CRITIC's last, the settled 20s), the line under the name and the dot on the big name's foot.
// The page's lift is that much less (--open-d, the name's growth in height; style.css, THE NAME OPENS BIG), so the
// band, the rows and the column all stand lower by it, and the first --open-d of scroll carries them up a pixel for a
// pixel while each piece shrinks and slides, straight, to where it settles. Drawn by a transform over the settled
// layout, so everything that reads the band (seatLogo, bandGeo, the column's edge) clears it first (__ncOpenClear).
// (A TRIGGER, NOT A SCRUB, since — "I want to try something else, a trigger in the scroll that collapses the top
// band", 2026-10-11, after the shrink drawn with the scroll read wobbly: the page opens with the name big; the first
// scroll down collapses the band on its own clock, 0.6 on the column's ease, the rows and the column coming up with
// it; back at the very top it opens again. The page's lift is the settled one throughout: at the opening the band, the
// rows and the column are carried down by the name's growth, by a transform, and the collapse takes it away — every
// move an animation the browser runs, none drawn by the script.)
(function () {
  var main = document.querySelector('main.has-mega.wm-banded');
  var st = document.querySelector('.page-rows > .head-rail > .sub-ticker--top');
  if (!main || !st || !document.body.animate) return;
  var wide = window.matchMedia('(min-width: 1024px)');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var MIN_GAP = 24, DUR = 600, EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
  // (geo: the pieces and the opening, read with the band as it settles; anims: the animations while the name stands
  // open or is on its way — none once it has shut; stale: the band moved since it was read)
  var geo = null, anims = [], stale = true, dir = 0;
  var dur = function () { return still.matches ? 1 : DUR; };
  var els = function () {
    var q = function (sel) { return [].slice.call(st.querySelectorAll(sel)).filter(function (e) { return e.getBoundingClientRect().width > 0; }); };
    return { row: q('.band-logo__top, .band-logo__mid, .band-logo__low, .band-logo__bird'),
      under: q('.sub-ticker-run > .band-under'), dot: q('.sub-ticker-run > .theme-toggle.chip-dot:not(.chip-dot--rail)') };
  };
  var drop = function () { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; };
  // (a piece's move at p of the way from the opening to where it settles)
  var tfAt = function (t, p) {
    var k = t.k0 + (1 - t.k0) * p;
    var X = t.X + (t.l - t.X) * p, Y = t.Y + (t.t - t.Y) * p;
    var ax = (X - (t.ox + k * (t.l - t.ox))) / t.sx, ay = (Y - (t.oy + k * (t.t - t.oy))) / t.sy;
    // (the dot's own transform is the sheet's, held !important: it moves by its translate, unscaled)
    if (t.tr) return ax.toFixed(2) + 'px ' + ay.toFixed(2) + 'px';
    return 'translate(' + ax.toFixed(2) + 'px, ' + ay.toFixed(2) + 'px) scale(' + k.toFixed(4) + ')' + t.base;
  };
  // (read with nothing carried: every animation gone first)
  var measure = function () {
    drop();
    stale = false;
    geo = null;
    main.style.removeProperty('--open-d');
    if (!wide.matches) { main.classList.remove('nc-opening'); return; }
    var E = els();
    if (E.row.length < 2) { main.classList.remove('nc-opening'); return; }
    var bt = st.getBoundingClientRect().top;
    // (each piece read where it settles, and how a transform of its own moves it: the point a scale holds still and
    // what a pixel of translate comes to on the page. The bird's own transform is the sheet's, held !important, which
    // no animation overrides: its drawing moves instead — the frame and the two paths, in the one space of its
    // viewBox — read off the frame)
    var read = function (el) {
      var bird = el.classList.contains('band-logo__bird');
      var mv = bird ? [].slice.call(el.children) : [el], pr = mv[0] || el;
      var R = el.getBoundingClientRect(), P = pr.getBoundingClientRect(), m0 = getComputedStyle(pr).transform;
      var base = m0 && m0 !== 'none' ? ' ' + m0 : '';
      pr.style.setProperty('transform', 'scale(2)' + base, 'important');
      var P2 = pr.getBoundingClientRect();
      pr.style.setProperty('transform', 'translate(100px, 100px)' + base, 'important');
      var P3 = pr.getBoundingClientRect();
      pr.style.removeProperty('transform');
      return { el: el, mv: mv, base: base, l: R.left, t: R.top - bt, w: R.width, h: R.height,
        ox: 2 * P.left - P2.left, oy: 2 * (P.top - bt) - (P2.top - bt), sx: (P3.left - P.left) / 100 || 1, sy: (P3.top - P.top) / 100 || 1 };
    };
    var row = E.row.map(read).sort(function (a, b) { return a.l - b.l; });
    var under = E.under.map(read), dot = E.dot.map(read);
    var words = row.filter(function (t) { return !t.el.classList.contains('band-logo__bird'); });
    var y0 = Math.min.apply(null, words.map(function (t) { return t.t; }));
    var wmH = Math.max.apply(null, words.map(function (t) { return t.t + t.h; })) - y0;
    var span = row[row.length - 1].l + row[row.length - 1].w - row[0].l;
    var W = row.reduce(function (a, t) { return a + t.w; }, 0), n = row.length;
    var K = 1 / (window.__ncWmScale || 0.9);
    if ((span - K * W) / (n - 1) < MIN_GAP) K = (span - MIN_GAP * (n - 1)) / W;
    if (!(K > 1.001) || !(wmH > 0)) { main.classList.remove('nc-opening'); return; }
    var G = (span - K * W) / (n - 1);
    var D = Math.round((K - 1) * wmH);
    // (the opening in the band's own frame, the band carried D down the window: the name from the window's 20)
    var x = row[0].l;
    row.forEach(function (t) { t.X = x; t.Y = (y0 - D) + K * (t.t - y0); t.k0 = K; x += K * t.w + G; });
    var wordOf = function (cls) { return row.filter(function (t) { return t.el.classList.contains(cls); })[0]; };
    var pin = function (t, w) { t.k0 = 1; t.Y = t.t; t.X = w ? w.X + K * (t.l - w.l) : t.l; };
    under.forEach(function (t) {
      var c = t.el.classList;
      pin(t, wordOf(c.contains('band-under--the') ? 'band-logo__top' : c.contains('band-under--new') ? 'band-logo__mid' : 'band-logo__low'));
    });
    // (the dot's middle, under the C's)
    // (its right on the E's right since — "have the dot align with the right of E", 2026-10-11)
    dot.forEach(function (t) { var w = wordOf('band-logo__top'); t.k0 = 1; t.tr = true; t.sx = t.sy = 1; t.Y = t.t; t.X = w ? w.X + K * (t.l + t.w - w.l) - t.w : t.l; });
    // (the copyright's end on CRITIC's last stroke, the opening's too; and it is the opening's alone — "Have copyright
    // fade out on band collapse", 2026-10-11 — shown there where it clears the socials by 20, fading as the band
    // shuts)
    var cpy = null, soc = null;
    under.forEach(function (t) {
      var w = wordOf('band-logo__low');
      if (t.el.classList.contains('band-under--critic')) soc = t;
      if (w && t.el.classList.contains('band-under--copy')) { t.X = w.X + K * w.w - ((w.l + w.w) - t.l); cpy = t; }
    });
    // (what is carried down by the growth: the band's container, the rows that can be in the window near the top, and
    // the column's words — each on its own, by its translate, which nothing else here uses: the rows' own transform
    // is their slide and the rules' their drawing. Not the page's container, with the copyright carried back inside
    // it: two moves against each other, each set on whole pixels apart, and the copyright shook — "only thing that
    // wobbles on expansion is the copyright", 2026-10-11. It moves with the column's words now, like them — "Copyright
    // should move exactly like other elements in the latest column")
    var hold = document.querySelector('.page-rows .latest-rail .latest-rail__hold');
    var mb = document.querySelector('.page-rows > .movement > .movement-body');
    var sy0 = window.pageYOffset || 0, reach = window.innerHeight + 400;
    var shown = function (c) { var r = c.getBoundingClientRect(); return r.height > 0 && getComputedStyle(c).display !== 'none' && r.top + sy0 < reach; };
    // (gone before the socials reach it — "Have the copyright fade out before the socials get to it", 2026-10-11: the
    // gap between them closes evenly with the pieces' progress, and the copyright is out where it comes to 20)
    var g0 = cpy && soc ? cpy.X - (soc.X + soc.w) : 0, g1 = cpy && soc ? cpy.l - (soc.l + soc.w) : 0;
    var fadeAt = g0 > g1 ? Math.max(0.05, Math.min(1, (g0 - 20) / (g0 - g1))) : 1;
    geo = { D: D, all: row.concat(under, dot), fade: cpy && soc && g0 >= 20 ? cpy.el : null, fadeAt: fadeAt,
      page: [].slice.call(document.querySelectorAll('.page-rows > .head-rail'))
        .concat(mb ? [].filter.call(mb.children, function (c) { return !c.classList.contains('latest-rail') && shown(c); }) : [])
        .concat(hold ? [].filter.call(hold.children, function (c) { return getComputedStyle(c).display !== 'none'; }) : []) };
    // (the band's own ground and its rule at its foot: the band's ground and rule are painted by the first movement's
    // sticky cover, its ::before, held at the window's top by the sheet's !important — the band's ground hides that
    // rule and draws its own where the band ends, the same where it settles; and its container over the rows, which
    // are a layer of their own while they are carried; style.css, THE NAME OPENS BIG)
    main.classList.add('nc-opening');
  };
  // (every move one animation from the opening to the settled band, on the one clock and ease — the name's pieces, the
  // band, the rows and the column carried down by the growth, the copyright carried back to the window's foot — set
  // at time t and running r: 1 shutting, -1 opening, 0 held)
  var start = function (t, r) {
    drop();
    if (!geo) return;
    // (opening runs forward too, on keyframes from the settled band to the opening: run backward from a set start,
    // the browser's own drawing of it went its own way — the band open at once, then back — "Expansion still broken.
    // Everything moves together on collapse, not so on expansion. Sometimes glitches too", 2026-10-11)
    var rev = r < 0, c = rev ? dur() - t : t;
    var opt = { duration: dur(), easing: EASE, fill: 'both' };
    var add = function (el, a0, a1) { var a = el.animate(rev ? [a1, a0] : [a0, a1], opt); a.pause(); a.currentTime = c; anims.push(a); };
    geo.all.forEach(function (g) {
      var prop = g.tr ? 'translate' : 'transform', k0 = {}, k1 = {};
      k0[prop] = tfAt(g, 0); k1[prop] = tfAt(g, 1);
      g.mv.forEach(function (m) { add(m, k0, k1); });
    });
    geo.page.forEach(function (el) { add(el, { translate: '0px ' + geo.D + 'px' }, { translate: '0px 0px' }); });
    if (geo.fade) {
      // (keyframe offsets ride the eased progress, the pieces' own: out at fadeAt of the way to the settled band)
      var fz = geo.fadeAt, fk = rev ? [{ opacity: 0, offset: 0 }, { opacity: 0, offset: 1 - fz }, { opacity: 1, offset: 1 }]
        : [{ opacity: 1, offset: 0 }, { opacity: 0, offset: fz }, { opacity: 0, offset: 1 }];
      var fa = geo.fade.animate(fk, opt); fa.pause(); fa.currentTime = c; anims.push(fa);
    }
    anims.rev = rev;
    dir = r;
    if (!r || !anims.length) return;
    // (running from c at once, all on one start: a fresh play() waits a frame to begin, and restarted every time the
    // band is read it would stand still)
    var t0 = document.timeline.currentTime;
    anims.forEach(function (a) { a.startTime = t0 - c; });
    var mine = anims;
    anims[0].onfinish = function () {
      if (anims !== mine) return;
      // (shut: nothing left carried; open: held at the opening)
      if (dir > 0) drop();
      dir = 0;
    };
  };
  // (where the name stands now — the time from the opening toward the settled band — and which way it runs)
  var now = function () {
    if (!anims.length) return null;
    var c = anims[0].currentTime || 0;
    return { t: anims.rev ? dur() - c : c, r: dir };
  };
  window.__ncOpenBusy = function () { return anims.length > 0; };
  // (anything that reads the band — seatLogo, bandGeo, the column's edge — reads it with nothing carried: the opening
  // stands down for the reading and comes back where it stood, at the same time, before the page is drawn again;
  // where the name is shut, the band is read again when it next opens)
  var back = null;
  window.__ncOpenClear = function () {
    if (!anims.length || back) return;
    back = now();
    drop();
    queueMicrotask(function () { var b = back; back = null; if (b && geo) start(b.t, b.r); });
  };
  // (shutting from where the name stands; opening from where it stands, or from the settled band, read again if it
  // has moved)
  var go = function (r) {
    if (r === dir) return;
    var b = now();
    if (r > 0) { if (b) start(b.t, 1); return; }
    if (b) { start(b.t, -1); return; }
    if (stale || !geo) measure();
    start(dur(), -1);
  };
  // (shut on the way down from the first pixel; open on the way up once within OPEN_AT of the top, so it is open by
  // the time the page gets there rather than starting once a trackpad's glide has died at the top — "expansion looks
  // worse than collapse", 2026-10-11 — and at the top whichever way it came)
  var OPEN_AT = 120, lastY = window.pageYOffset || 0;
  var onScroll = function () {
    var y = window.pageYOffset || 0, dy = y - lastY;
    lastY = y;
    if (!geo) return;
    var isOpen = anims.length && dir <= 0, isShut = !anims.length || dir > 0;
    if (dy > 0 && y > 0 && isOpen) go(1);
    else if ((y <= 0 || (dy < 0 && y <= OPEN_AT)) && isShut) go(-1);
  };
  // (read again when the page is laid anew, and the name set where it stood — open at the top of the page, shut below)
  var redo = function () {
    var b = now();
    measure();
    if (b) start(b.t, b.r);
    else if ((window.pageYOffset || 0) <= 0) start(0, 0);
  };
  var due = false;
  var ask = function () { if (due) return; due = true; requestAnimationFrame(function () { if (due) { due = false; redo(); } }); setTimeout(function () { if (due) { due = false; redo(); } }, 150); };
  addEventListener('scroll', onScroll, { passive: true });
  ['load', 'resize', 'newcritic:fitdone', 'newcritic:settled'].forEach(function (ev) { addEventListener(ev, ask, { passive: true }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ask);
  ask();
})();

// THE LATEST 27 UNDER THE RULE, THE BIRD AT THE COLUMN'S FOOT (2026-10-13 — "Have THE latest sit 27px under top
// rule"; "Then when the wordmark is fully covered, have the bird appear in the latest column 27px above the
// copyright", "Fade it in as the last 20% of the bird is scrolled over"): The Latest's capitals 27 under the band's
// rule (--rl-top); the name's bird at the column's foot at the name's bird's size, its wing tip 27 over the
// copyright's capitals (--rm-bottom), shown as the name's own goes under the band, from none while a fifth of it
// shows to all once none does (--rm-o); style.css
(function () {
  var main = document.querySelector('main.has-mega');
  if (!main) return;
  var capTop = function (el) {
    // (the capitals' top off the text's line: its baseline less the font's cap height, read by canvas)
    if (!el) return null;
    var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 0;
    var p = document.createElement('span'); p.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    el.appendChild(p); var base = p.getBoundingClientRect().top; el.removeChild(p);
    var cx = capTop.ctx || (capTop.ctx = document.createElement('canvas').getContext('2d'));
    cx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily;
    var m = cx.measureText('H');
    return base - (m.actualBoundingBoxAscent || fs * 0.66);
  };
  // (read with the going stood down as the footer comes, THE BIRD AND THE LATEST MOVE WITH THE SCROLL: a seat that read The Latest part way down took its slide for its place and left it 319 high, "Bird and the latest look a little glitchy on scroll", 2026-11-05)
  var seat = function () {
    var hs = document.querySelector('.latest-rail__hold'), ft = document.querySelector('body > footer.nc-foot');
    if (!hs || !ft || ft.getBoundingClientRect().top >= window.innerHeight) { seatNow(); return; }
    var stood = [].slice.call(hs.querySelectorAll(':scope > .rail-sections, :scope > .latest-rail__in')).map(function (el) { return [el, 'nc-lat-in']; })
      .concat([].slice.call(hs.querySelectorAll(':scope > .rail-swallow')).map(function (el) { return [el, 'nc-bird-in']; }));
    stood.forEach(function (p) { p[0].style.setProperty('animation-name', p[1], 'important'); });
    try { seatNow(); } finally { stood.forEach(function (p) { p[0].style.removeProperty('animation-name'); }); }
  };
  var seatNow = function () {
    // (the name over the content into main, under the band at the top as it scrolls — "wordmark should pass under top
    // band": main a stacking context of its own over everything outside it; the name's top off main's, which stands
    // above the document's top)
    var cnM = document.querySelector('a.content-name');
    if (cnM && cnM.parentElement !== main) main.appendChild(cnM);
    // (on what reads it — the name, and the hold for its bird out of it — not the root, 2026-10-16)
    if (cnM) {
      var ctoV = (-(main.getBoundingClientRect().top + (window.pageYOffset || 0))).toFixed(2) + 'px';
      [cnM, document.querySelector('.page-rows .latest-rail--latest > .latest-rail__hold')].forEach(function (el) { if (el && el.style.getPropertyValue('--cn-top-off') !== ctoV) el.style.setProperty('--cn-top-off', ctoV); });
    }
    if (!main.classList.contains('name-in-rail') || window.innerWidth < 1024) return;
    var hold = document.querySelector('.page-rows .latest-rail--latest > .latest-rail__hold');
    var strip = document.querySelector('.page-rows > .head-rail > .sub-ticker--top');
    if (!hold || !strip) return;
    var ruleB = strip.getBoundingClientRect().top + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--strip-settled')) || 0);
    // (The Latest: its heading's capitals 27 under the rule)
    var first = hold.querySelector(':scope > .latest-rail__in');
    var head = first && (first.querySelector('.latest-rail__label, .latest-rail__head, h2, h3, a') || first);
    if (first && head) {
      var cur = parseFloat(getComputedStyle(first).marginTop) || 0, ct = capTop(head);
      if (ct != null) {
        // (54 since — "Increase top and bottom to 54px", the Latest column's, 2026-10-13)
        var want = cur + (ruleB + 54 - ct);
        // (no longer: the stack on the column's middle again since — "Vertically center the latest", 2026-10-13)
        void want;
      }
    }
    // (the bird: the name's bird's size and drawing's proportion; its foot 27 over the copyright's capitals)
    var mark = hold.querySelector(':scope > .rail-mark');
    var nb = document.querySelector('a.content-name .content-name__bird'), line = document.querySelector('a.content-name .content-name__line');
    var cn = document.querySelector('a.content-name');
    var cpy = strip.querySelector('.sub-ticker-run > .band-under--copy');
    if (!mark || !nb || !line || !cn) return;
    // (the stamp's capital: THE/NEW, the bird and CRI/TIC with their two half-capital gaps across the column less two
    // 27s — THE STAMP'S WORDS)
    var arB = parseFloat(cn.style.getPropertyValue('--bird-ar')) || 0.9676;
    var wl = parseFloat(mark.style.getPropertyValue('--rm-wl')) || 0, wr = parseFloat(mark.style.getPropertyValue('--rm-wr')) || 0;
    var railW = hold.parentElement ? hold.parentElement.offsetWidth : hold.offsetWidth;
    var availW = railW - 54;
    var rmH = availW / (wl + wr + 2 * 0.5 + 2.6022 * arB);
    // (the stamp the content's since, the hand-drawn letters on one line under the bird, the whole drawn to the line's
    // width across the column less two 27s — "Make that side wordmark/logo the center wordmark logo too", "Use the hand
    // drawn font": --rm-lw the line's width in capitals)
    // (the bird apart from the words since, over the copyright, as tall as it stood in the stamp before the words
    // went under it — "separate the bird to sit above The Copyright": --rm-hb)
    hold.style.setProperty('--rm-hb', rmH.toFixed(3) + 'px');
    // THE NAMES IN THE COLUMN (2026-10-14): THE NEW CRITIC across the column less two 20s, THE LAST MAGAZINE 0.64 of
    // its width — as the band had them — the rule 5/16 of THE NEW CRITIC's capital from each (--rl-b, --rl-t)
    var logo = hold.querySelector(':scope > .rail-mark--logo');
    if (logo) {
      var lwBL = parseFloat(logo.style.getPropertyValue('--rl-lwb')) || 0, lwTL = parseFloat(logo.style.getPropertyValue('--rl-lwt')) || 0;
      if (lwBL > 0) {
        // (the column's rule, 2, off its width since, so the names' blocks run from the window's edge to the rule —
        // "fix highlight box around wordmarks")
        var capL = (railW - 2 - 40) / lwBL;
        // (20 from the column's own left, wherever the stack's box stands in it)
        var railEl = hold.parentElement;
        if (railEl) hold.style.setProperty('--rl-x', (20 - (hold.getBoundingClientRect().left - railEl.getBoundingClientRect().left)).toFixed(2) + 'px');
        hold.style.setProperty('--rl-b', capL.toFixed(3) + 'px');
        // (THE LAST MAGAZINE as wide as THE NEW CRITIC since — "Make The Last Magazine the same width as The NEW CRITIC")
        hold.style.setProperty('--rl-t', (lwTL > 0 ? capL * lwBL / lwTL : 0).toFixed(3) + 'px');
        // (20 taller since, THE LAST MAGAZINE 20 under it with no air of its own over it, the bird's margins 20 over and
        // under — "Increase height of the bird so that bottom margin matches top margin")
        // (less the 2px rule under THE LAST MAGAZINE since, so the square takes it in — "Add a rule under the last magazine")
        // (the bird as tall as makes the two blocks together a square, as tall as they are wide — "Make the bird taller
        // so the whole different color section is a square", 2026-10-14: the red block 20, the words, 20, the bird, 20;
        // the charcoal 20, THE LAST MAGAZINE, 20; the blocks from the window's edge to the rule; --rl-bird)
        var capTL = lwTL > 0 ? capL * lwBL / lwTL : 0;
        hold.style.setProperty('--rl-bird', Math.max(20, (railW - 2) - 80 - 2 - capL - capTL).toFixed(3) + 'px');
        // (three tenths smaller since, under The Latest — "Move the bird below the latest. Make the bird 30% smaller",
        // 2026-10-14: 0.7 of the 0.62 of the column it stood at)
        if (main.classList.contains('logo-split')) hold.style.setProperty('--rl-bird', (0.7 * 0.62 * (railW - 2)).toFixed(3) + 'px');
      }
      // (The Latest's stack on the middle between THE LAST MAGAZINE's foot and the bird's top — "Vertically center THe
      // latest between last and bird", 2026-10-14: the column's air over and under the stack those two's; --rl-pt,
      // --rl-pb, style.css)
      var birdM = hold.querySelector(':scope > .rail-mark--bird');
      var hr = hold.getBoundingClientRect(), lr = ((main.classList.contains('logo-split') && logo.querySelector('.rail-logo__tnc .tnc-words')) || logo).getBoundingClientRect(), br = birdM && birdM.getBoundingClientRect();
      // (and between them and the band since the bird went into the names' block — "Move the bird under THE NEW CRITIC")
      var fbH = (parseFloat(getComputedStyle(main).getPropertyValue('--foot-band')) || 0) + 2;
      if (lr.height) {
        hold.style.setProperty('--rl-pt', (lr.bottom - hr.top).toFixed(2) + 'px');
        hold.style.setProperty('--rl-pb', (br && br.height ? hr.bottom - br.top : Math.max(0, hr.bottom - (window.innerHeight - fbH))).toFixed(2) + 'px');
        // (THE LAST MAGAZINE gone to the band since, the stack 20 over the window's foot, the column the window's whole
        // height, and the bird on the middle between THE NEW CRITIC's foot and the stack's top — "Center bird between The
        // New CRITIC and the Latest. Have the latest sit 20px off bottom of the site", 2026-10-14; --rl-bird-top)
        // (the bird under The Latest since, 20 over the window's foot as THE NEW CRITIC stands 20 under its top, and the
        // stack on the middle between the two — "Move the bird below the latest", "Center the latest between the two")
        if (main.classList.contains('logo-split')) {
          var bH = parseFloat(hold.style.getPropertyValue('--rl-bird')) || 0;
          hold.style.setProperty('--rl-pb', (20 + bH).toFixed(2) + 'px');
          // (THE NEW CRITIC on the bird since, 20 over it, and the stack on the middle between the column's top and THE
          // NEW CRITIC's capitals — "Make the bird red. Move the block letters on top of the bird", 2026-10-14; style.css
          // THE NAME ON THE BIRD)
          hold.style.setProperty('--rl-pt', '0px');
          hold.style.setProperty('--rl-pb', (hr.bottom - lr.top).toFixed(2) + 'px');
        }
      }
      // (THE NEW CRITIC out of the column since, over the first post — "Remove the new cirtic wordmark in the side
      // column", 2026-10-14: the stack on the middle between the column's top and the bird's)
      else if (main.classList.contains('logo-split')) {
        // (the bird at the column's top since, 54 under it and as tall as the capitals of THE NEW CRITIC over the
        // content, The Latest's stack at the foot, its last line's baseline 54 over the window's — "move the bird to
        // the top and the latest to the bottom", "make the bird as tall as the letters of the wordmark", 2026-10-14;
        // style.css THE BIRD AT THE TOP, THE LATEST AT THE FOOT)
        var cnb = document.querySelector('a.content-name .content-name__block > .tnc-words');
        var cnbH = cnb ? cnb.getBoundingClientRect().height : 0;
        if (cnbH) hold.style.setProperty('--rl-bird', cnbH.toFixed(3) + 'px');
        // (switched since, The Latest at the top, its capitals 54 under the column's top, the bird at the foot, 54 over
        // the window's — "switch the latest and the bird", 2026-10-14; style.css THE LATEST AT THE TOP, THE BIRD AT THE FOOT)
        hold.style.setProperty('--rl-pb', '0px');
        // (THE LAST MAGAZINE at the column's foot since, as tall as it stood in the band unless the column less two 27s
        // is narrower — "Move the last magazine 27px under the bird and 27px from the bottom"; style.css THE BAND GONE)
        var opBandE = document.querySelector('main .op-band');
        var tlmC = hold.querySelector(':scope > .rail-tlm') || (opBandE && opBandE.querySelector(':scope > .rail-tlm'));
        var lwTC = tlmC ? parseFloat(tlmC.style.getPropertyValue('--rl-lwt')) || 0 : 0;
        // (across the column's ink whatever its width since, no longer held to the band's size — "growing the wordmarks")
        // (off the column as it stood before it grew the rows' 2 × 27 — "Make the content column 27px narrower on either
        // side", 2026-10-15 — so THE LAST MAGAZINE keeps its size)
        // (off the nav's width since, the column no longer standing as wide as it and its 135 — RAIL_COL)
        // (and "Subscribe, " counted in since, the word gone from the nav to the subscribe banner, so THE LAST MAGAZINE
        // keeps its size — "keep the last magazine at its previous size", 2026-10-28: window.ncSubW, front-head.js)
        var navTW = document.querySelector('main .op-band .rail-top__nav'), tlmBase = navTW ? navTW.getBoundingClientRect().width + 25 : railW - 110;
        tlmBase *= 0.9;  // The Last Magazine a tenth smaller ("Make the last magazine 10% smaller", 2026-10-28)
        if (lwTC > 0) hold.style.setProperty('--rl-tlmf', (tlmBase / lwTC).toFixed(3) + 'px');
        if (lwTC > 0 && opBandE) opBandE.style.setProperty('--rl-tlmf', (tlmBase / lwTC).toFixed(3) + 'px');
        // (the nav's capitals 27 under the column's top, the socials under it, and The Latest's stack on the middle
        // between the socials' foot and the bird's top — "The nav itmes should go above the latest", "Sit the socials
        // under the nav", "Center the latest between nav and bird", 2026-10-14; style.css THE NAV OVER THE LATEST)
        var topG = hold.querySelector(':scope > .rail-top'), navL = topG && topG.querySelector('.rail-top__nav');
        var birdC = hold.querySelector(':scope > .rail-mark--bird');
        // (the bird and THE LAST MAGAZINE lit together, one link to the top — "Bird and the last magazine should hover
        // together", 2026-10-14; style.css THE BIRD AND THE LAST MAGAZINE ONE LINK)
        if (!hold.__tlmHot) {
          hold.__tlmHot = true;
          [birdC, tlmC].forEach(function (el) {
            if (!el) return;
            var hot = function (on) { hold.classList.toggle('is-tlm-hot', on); if (opBandE) opBandE.classList.toggle('is-tlm-hot', on); };
            el.addEventListener('mouseenter', function () { hot(true); });
            el.addEventListener('mouseleave', function () { hot(false); });
            el.addEventListener('focus', function () { hot(true); });
            el.addEventListener('blur', function () { hot(false); });
          });
        }
        // (the nav on the middle of the room left of THE NEW CRITIC since, the socials beside the name on the middle of
        // the room right of it, their capitals 27 under the page's top — "Center the nav on one side of the wordmark.
        // Center the socials on the other side", 2026-10-14; --rl-navx, --cs-x, --cs-t; style.css THE NAV AND THE SOCIALS
        // BESIDE THE NAME)
        // (the name across the content's measure: the first picture's inset from the column's edge, 54 till the rows
        // stop widening, the same off the window's right — "Make the new critic wordmark the width of the content
        // column", 2026-10-14; --cn-m, style.css THE NAME THE CONTENT'S WIDTH)
        var fr1 = document.querySelector('.page-rows section.card .card-frame');
        var cnlV = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cn-l')) || 0;
        if (fr1 && fr1.offsetWidth) {
          var cnmV = Math.max(0, fr1.getBoundingClientRect().left - main.getBoundingClientRect().left - cnlV).toFixed(2) + 'px';
          // (a changed measure changes the name's height, which seats the first row: the page laid again once)
          if (document.documentElement.style.getPropertyValue('--cn-m') !== cnmV) {
            document.documentElement.style.setProperty('--cn-m', cnmV);
            // (no resize asked for since: the name's size no longer reads --cn-m — a later rule sizes it — and the pass the
            // resize ran, ~3s cold, was only setting the first row right, which its own seat does now (duo-panel-fit.js,
            // ohS); 2026-10-15)
          }
        }
        var cnW = document.querySelector('a.content-name .content-name__block .tnc-words');
        var cnWr = cnW && cnW.getBoundingClientRect();
        // (both on THE NEW CRITIC's height since, their capitals' middle on the letters' middle — "Nav and socials should
        // be centered vertically on THENEW CRITIC wordmark", 2026-10-14: wmMid in the page's measure, the nav's off the
        // column's top, which stands at the window's)
        var capHt = function (el) {
          var cs = getComputedStyle(el), cx = capTop.ctx || (capTop.ctx = document.createElement('canvas').getContext('2d'));
          cx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
          return cx.measureText('H').actualBoundingBoxAscent || parseFloat(cs.fontSize) * 0.66;
        };
        var wmMid = cnWr && cnWr.height ? (cnWr.top + cnWr.bottom) / 2 + (window.pageYOffset || 0) : null;
        if (cnWr && cnWr.width) {
          // (the nav on the column's middle again since, and the socials as far in from the window's right as the nav is
          // from its left — "Nav should be centered in side column. socials should have same inset", 2026-10-14)
          hold.style.removeProperty('--rl-navx');
          var navWd = navL ? navL.getBoundingClientRect().width : 0;
          var navIn = hr.left + hr.width / 2 - navWd / 2;
          var csE = document.querySelector('.content-socials');
          if (csE && csE.parentElement !== main) main.appendChild(csE);
          if (csE) {
            var vwC = document.documentElement.clientWidth, mL = main.getBoundingClientRect().left;
            main.style.setProperty('--cs-x', (navWd ? vwC - navIn - csE.getBoundingClientRect().width / 2 - mL : (cnWr.right + vwC) / 2 - mL).toFixed(2) + 'px');
            var ctS = capTop(csE);
            var csT = parseFloat(main.style.getPropertyValue('--cs-t')) || 0;
            var wantS = wmMid != null ? wmMid - capHt(csE) / 2 : 27;
            if (ctS != null) main.style.setProperty('--cs-t', (csT + wantS - (ctS + (window.pageYOffset || 0))).toFixed(2) + 'px');
          }
        }
        // (an element's first line's capitals: capTop reads the last, and the nav and the socials stand in two lines)
        var capTop1 = function (el) {
          var pF1 = document.createElement('span');
          pF1.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
          el.insertBefore(pF1, el.firstChild);
          var t1 = pF1.getBoundingClientRect().top - capHt(el);
          el.removeChild(pF1);
          return t1;
        };
        // (the nav, the socials and THE LAST MAGAZINE in the band under the opening's name since — THE BAND UNDER THE
        // NAME, 2026-10-15: the column's stack the sections' line and the kickers alone, below)
        var inBand = !navL;
        if (navL || hold.querySelector(':scope > .rail-tnc')) {
          var ctN = navL ? capTop1(navL) : null;
          var navT = parseFloat(hold.style.getPropertyValue('--rl-navt')) || 0;
          // (54 under the window's top since, not on THE NEW CRITIC's middle, and THE LAST MAGAZINE's foot 54 over its
          // foot — "Start the nav 54px from the top and the last magazine 54px from the bottom", 2026-10-14)
          // (72 since — "Add 18px to the top margin and the bottom margin of the column", 2026-10-14)
          // (81 since — "Add another 9px above and below on the side column", 2026-10-14)
          var wantN = 54 + 27;
          var dN = ctN != null ? hr.top + wantN - ctN : 0;
          // (THE LAST MAGAZINE's foot as far over the window's as the nav's capitals stand under its top — "Have the last
          // magazine sit the same distance from the bottom as the nav from the top", 2026-10-14; --rl-tlmb)
          // (as far over it as its ink stands in from the window's side since — "Have space below the last magazine equal
          // it's inset from the sides", 2026-10-14)
          var tlmW0 = hold.querySelector(':scope > .rail-tlm .tnc-words') || hold.querySelector(':scope > .rail-tlm');
          // (from the nearer side, the column on either — "Move the side column to the right", 2026-10-14)
          var tlmR0 = tlmW0 && tlmW0.getBoundingClientRect();
          if (inBand) { tlmW0 = hold.querySelector(':scope > .rail-tnc .tnc-words'); tlmR0 = tlmW0 && tlmW0.getBoundingClientRect(); }
          var tlmB = tlmR0 && tlmR0.width ? Math.max(0, Math.min(tlmR0.left, document.documentElement.clientWidth - tlmR0.right)) : wantN;
          hold.style.setProperty('--rl-tlmb', tlmB.toFixed(2) + 'px');
          if (navL) hold.style.setProperty('--rl-navt', (navT + dN).toFixed(2) + 'px');
          // (the caret on the middle of the column's left margin, the room from the window's edge to the nav — "Move the
          // caret to sit in the left margin of the column", 2026-10-14; --rl-caretx, style.css THE BIRD UNDER THE NAV)
          var navBrC = navL ? navL.querySelectorAll('br.rail-br') : [];
          [].forEach.call(navBrC, function (br) { br.style.display = 'none'; });
          var navWc = navL ? navL.getBoundingClientRect().width : (tlmR0 ? tlmR0.width : 0);
          [].forEach.call(navBrC, function (br) { br.style.display = ''; });
          // (in the right margin with the column on the right — "Move the side column to the right", 2026-10-14)
          var railOnR = !!hold.closest('.latest-rail--r');
          hold.style.setProperty('--rl-caretx', (railOnR
            ? (hr.left + hr.width / 2 + navWc / 2 + document.documentElement.clientWidth) / 2 - hr.left
            : (hr.left + hr.width / 2 - navWc / 2) / 2 - hr.left).toFixed(2) + 'px');
          // (the bird beside THE NEW CRITIC for a while — "Move the bird to the right of the new critic where the socials
          // are now" — and back in the column since, between the nav and The Latest, a quarter taller than the name's
          // letters; the socials at the column's foot, their baseline as far over the window's as the nav's capitals
          // stand under its top; the nav, the bird, The Latest and the socials the same distance apart, ink to ink — "I
          // want the socials to sit same distance from nav. I want the bird to go between the nav and the latest",
          // 2026-10-14; --rl-bird, --rl-birdt, --rl-pt, --rl-soct; style.css THE BIRD BACK BETWEEN)
          var baseOf = function (el) {
            var pn = document.createElement('span');
            pn.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
            el.appendChild(pn);
            var b = pn.getBoundingClientRect().top;
            el.removeChild(pn);
            return b;
          };
          // (its size held where it stands since, off the window and the column, not off the name's letters, so the name's
          // size can change and the bird keep its own — "keep the bird at current size", 2026-10-14: a quarter taller
          // than the name was across the window less two 54s and the column)
          var cnBlk = document.querySelector('a.content-name .content-name__block');
          // (off the line's width as it stood before the opening's words drew closer, --cn-lwb0, so the bird keeps its size)
          var lwbB = cnBlk ? parseFloat(cnBlk.style.getPropertyValue('--cn-lwb0')) || parseFloat(cnBlk.style.getPropertyValue('--cn-lwb')) || 0 : 0;
          var cnlB = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cn-l')) || 0;
          // (the column as it stood then, 299, whatever its width since — "Reduce the size of the garamond in the side column")
          // (grown as the column's ink is since — "Expand the side column by 27px, growing the wordmarks and bird")
          var birdK = railW - 56 - RAIL_MORE > 0 ? (railW - 56) / (railW - 56 - RAIL_MORE) : 1;
          if (lwbB > 0) hold.style.setProperty('--rl-bird', (birdK * 1.25 * (document.documentElement.clientWidth - 108 - 299) / lwbB).toFixed(3) + 'px');
          else if (cnbH) hold.style.setProperty('--rl-bird', (1.25 * cnbH).toFixed(3) + 'px');
          hold.style.setProperty('--rl-pb', '0px');
          var socR = hold.querySelector(':scope > .rail-socials');

          // (the sections' names on one comma line since, The Latest, Essays, Postscript, Contra, Editors' Picks, the open
          // one in the highlight, each pressed as its own name was; the open section's kickers under it — "Have The
          // Latest, Essays, Postscript, Contra, etc. in a comma list", 2026-10-14: .rail-sections, built here once, its
          // links pressing the names they stand for, which stay in their places unseen)
          var secLine = hold.querySelector(':scope > .rail-sections');
          var metasR = hold.querySelectorAll(':scope > .latest-rail__in > .latest-rail__meta > a.latest-rail__meta-link');
          if (!secLine && metasR.length) {
            secLine = document.createElement('div');
            secLine.className = 'rail-sections';
            [].forEach.call(metasR, function (mA, k) {
              if (k) { var sp = document.createElement('span'); sp.className = 'rail-sections__sep'; sp.textContent = ', '; secLine.appendChild(sp); }
              // (on three lines, The Latest, then Essays and Postscript, then Contra and Editors' Picks — "Separate The Latest,
              // Essays/Postscript Contra/Editor's picks over three lines", 2026-11-03)
              if (k === 2 || k === 4) secLine.appendChild(document.createElement('br'));
              var a2 = document.createElement('a');
              a2.className = 'rail-sections__a';
              a2.href = mA.getAttribute('href') || '#';
              a2.textContent = mA.textContent.trim();
              a2.__meta = mA;
              a2.addEventListener('click', function (ev) {
                if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
                ev.preventDefault();
                mA.click();
              });
              secLine.appendChild(a2);
            });
            var in0 = hold.querySelector(':scope > .latest-rail__in');
            hold.insertBefore(secLine, in0);
            // (the open section followed: its name in the highlight, the stack grown or shrunk to its kickers — "When
            // kickers need more or less space, expand or contract the garamond stack", "Keep red for whatever section is
            // selected", 2026-10-14; each section's block watched for its class alone, so the line's own changes don't
            // call back)
            if (window.MutationObserver) {
              // (and again as the lists' opening and shutting settle — at once and once they have, since: four seats a
              // change, ~50ms each in the middle of a scroll, where the gaps they set are held now, 2026-10-15)
              // (not while the page is scrolling, since — "The page is shuddering a little as I scroll", 2026-11-06: each
              // seat forces a layout of the page, 55 to 80ms, and the four tab changes of a scroll made eight of them, a
              // few frames dropped each; held now till the scroll has stood still 200ms, then the two as before)
              var reseat = [], lastScroll = 0, stillT = 0;
              addEventListener('scroll', function () { lastScroll = Date.now(); }, { passive: true });
              var whenStill = function () {
                clearTimeout(stillT);
                var wait = 200 - (Date.now() - lastScroll);
                if (wait > 0) { stillT = setTimeout(whenStill, wait); return; }
                reseat = [0, 870].map(function (ms) { return setTimeout(seat, ms); });
              };
              var mo = new MutationObserver(function () {
                reseat.forEach(clearTimeout);
                stillT = setTimeout(whenStill, 30);
              });
              [].forEach.call(hold.querySelectorAll(':scope > .latest-rail__in'), function (inE) { mo.observe(inE, { attributes: true, attributeFilter: ['class'] }); });
            }
          }
          if (secLine) [].forEach.call(secLine.querySelectorAll('.rail-sections__a'), function (a2) {
            var inA = a2.__meta && a2.__meta.closest('.latest-rail__in');
            a2.classList.toggle('is-current', !!(inA && inA.classList.contains('is-current')));
          });
          // (the open section's kickers: the list seen)
          var kList = null;
          [].forEach.call(hold.querySelectorAll(':scope > .latest-rail__in > .latest-rail__list'), function (ul) {
            if (!kList && ul.getBoundingClientRect().height && getComputedStyle(ul).visibility !== 'hidden') kList = ul;
          });
          var kicks = kList ? kList.querySelectorAll('.latest-rail__kick') : [];
          // (the comma line's first line's capitals: it wraps, and capTop reads the last)
          var ctH = null;
          if (secLine) {
            var pF = document.createElement('span');
            pF.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
            secLine.insertBefore(pF, secLine.firstChild);
            ctH = pF.getBoundingClientRect().top - capHt(secLine);
            secLine.removeChild(pF);
          }
          // (the Garamond's stack pinned under the nav since, the gaps between its parts held at what they were at 1440,
          // 77.5, the room left under the socials over the bird — "Pin Garamond stack with current spacing to the nav at
          // the top", "Allowing for more space under socials to the bird"; the kickers as far under the comma line as
          // the line under the dash over it — "have the same space between dash and the latest be the sapce between the
          // latest list and kickers", 2026-10-14; --rl-pt, --rl-kmt, --rl-soct, --rl-d1..3, --rl-birdt)
          if (inBand && kicks.length) {
            var bHb = parseFloat(hold.style.getPropertyValue('--rl-bird')) || 0;
            // (THE NEW CRITIC under the bird since, at the column's foot as far over it as it stands in from the column's
            // sides, the bird 27 over it, as THE LAST MAGAZINE was — "Move THE NEW CRITIC in the side column under the
            // bird, like how the last magazine used to be", 2026-10-15; style.css THE COLUMN'S NAME UNDER THE BIRD)
            // (over The Latest for a few minutes — "I want the new critic and the bird to sit above the latest" — and at
            // the foot under it again since, "with the bird and the new critic in the bottom under the latest")
            var tncWb = hold.querySelector(':scope > .rail-tnc .tnc-words'), tncRb = tncWb && tncWb.getBoundingClientRect();
            // (the stack on the column's middle since, the bird gone to the window's corner and the name out of the column
            // — THE LATEST IN THE LEFT GUTTER)
            var bElB = hold.querySelector(':scope > .rail-mark--bird'), bVisB = bElB && bElB.getBoundingClientRect().height;
            // (no bird, the stack on the middle of the room the column shows at the opening, from the band's foot to the
            // window's — "Remove bird from side column and re-center the latest", 2026-10-16: the column rides under the band
            // till it pins, so its room at the opening is the window less the opening, ncOpenH)
            // (on the first picture's middle since — "On load have the lastest sit vertically centered based on the image
            // position", 2026-10-16: the picture's middle in the page less the column's top at the opening, ncOpenH, the
            // stack centred on twice that under the column's top)
            var fr1B = document.querySelector('.page-rows section.card .card-frame'), f1r = fr1B && fr1B.getBoundingClientRect();
            var midB = f1r && f1r.height ? f1r.top + (window.pageYOffset || 0) + f1r.height / 2 - (window.ncOpenH ? window.ncOpenH() : 0) : null;
            var birdTopB = !bVisB ? hr.top + (midB != null ? 2 * midB : Math.min(hr.height, document.documentElement.clientHeight - (window.ncOpenH ? window.ncOpenH() : 0))) : tncRb && tncRb.height ? tncRb.top - 27 - bHb : hr.bottom - tlmB - bHb;
            // (under the bird since, its capitals 54 under the bird's foot, no longer on a middle — "Move the latest under
            // the bird ... don't center. anymore", 2026-10-15: the bird at the column's top, style.css THE COLUMN ON THE
            // RIGHT)
            var bUnder = bVisB && !(tncRb && tncRb.height) ? bElB.getBoundingClientRect() : null;
            if (bVisB && !bUnder) hold.style.setProperty('--rl-birdt', (birdTopB - hr.top).toFixed(2) + 'px');
            // (the sections' names stacked again since, each its own line, the open one's kickers under it — "Bring back
            // the latest from older repos with the section titles stacked, not in a list", 2026-10-15: the comma line out
            // of sight; the kickers as far under their name's baseline as three tenths of two lines less their capital,
            // and the next name as far under the last of them, --rl-kmt, --rl-kmb; style.css THE SECTIONS STACKED AGAIN)
            var metasS = [].filter.call(hold.querySelectorAll(':scope > .latest-rail__in > .latest-rail__meta a.latest-rail__meta-link'), function (m) { return m.getBoundingClientRect().height; });
            var inC = kList.closest('.latest-rail__in'), metaC = inC && inC.querySelector('.latest-rail__meta a.latest-rail__meta-link');
            // (the comma line again since, the sections' names one list, the open one's kickers under it — "Make the
            // section titles a comma separated list", 2026-10-16: the stack read off the line, its first capitals to the
            // last kicker's baseline; style.css THE SECTIONS IN A COMMA LIST AGAIN)
            var secV = secLine && secLine.getBoundingClientRect().height ? secLine : null;
            if ((metasS.length && metaC) || secV) {
              var L2b = 2 * (parseFloat(getComputedStyle(secV || metaC).lineHeight) || 27.5);
              var k0b = kicks[0], kLast = kicks[kicks.length - 1];
              // (and never before it has — not even for a first value: a list still opening as the page came in gave a gap
              // of 120 under the kickers, and the cache kept it, 2026-10-15)
              // (read only once the list stands fully open since: read as it still opens, the next name stood short of where
              // it lands and the gap came out long, a second step after the slide — "Remove the second 14px step when
              // sections open", 2026-10-15; the gaps are the same under every section, so the ones already set hold meanwhile)
              // (open is no transition left running on it since — its height and its box's settle a few pixels apart, so a
              // tolerance on them was a guess that failed at some sizes)
              var kOpen = kList.getAnimations ? !kList.getAnimations().length : Math.abs(kList.getBoundingClientRect().height - kList.scrollHeight) < 4;
              var kKey = document.documentElement.clientWidth + 'x' + Math.round(hr.height) + (document.fonts ? document.fonts.status : '');
              // (read again whenever a list stands open since, not held from the first read: one read at an unlucky moment
              // stood for the whole visit — the bird a few pixels off on some loads; a settled read is the same under every
              // section, so the gaps hold still, 2026-10-15)
              var kHeld = false;
              var kmtb = parseFloat(getComputedStyle(kList).marginTop) || 0;
              // (the white from the titles' last baseline to the kickers' capitals, and from the last kicker's to See All's,
              // the posts' own between the writer, the dek and the section and the date, duo-panel-fit.js WHEN_HALF — "have
              // spacing between section titles and kicker and see all match meta/dek/meta spacing on posts", 2026-11-01)
              // (twice it since, with the posts' — "Double gap between dek and meta and kickers and surroundings", 2026-11-01)
              // (less, down to the old gap, only where a short window would run the stack off its foot: the cut read at gS below)
              var CHUNK_GAP = 40.5 - (hold.__ncGapCut || 0);
              if (!kHeld && kOpen) hold.style.setProperty('--rl-kmt', (kmtb + ((secV ? baseOf(secV) : baseOf(metaC)) + CHUNK_GAP) - (baseOf(k0b) - capHt(k0b))).toFixed(2) + 'px');
              var allG = inC && inC.querySelector(':scope > .latest-rail__all');
              if (allG && allG.getBoundingClientRect().height && kLast && kOpen) hold.style.setProperty('--rl-allm', ((parseFloat(getComputedStyle(allG).marginTop) || 0) + (baseOf(kLast) + CHUNK_GAP) - (baseOf(allG) - capHt(allG))).toFixed(2) + 'px');
              var kNext = secV ? null : metasS[metasS.indexOf(metaC) + 1];
              if (secV) hold.style.setProperty('--rl-kmb', '0px');
              if (kNext && !kHeld && kOpen) {
                var kmbb = parseFloat(getComputedStyle(kList).marginBottom) || 0;
                hold.style.setProperty('--rl-kmb', (kmbb + (baseOf(kLast) + 0.7 * (L2b - capHt(kNext))) - (baseOf(kNext) - capHt(kNext))).toFixed(2) + 'px');
              }
              var ctB = capTop1(secV || metasS[0]), lkB = secV ? baseOf(kLast) : Math.max(baseOf(metasS[metasS.length - 1]), baseOf(kLast));
              // (less the stack's settle on the scroll, so a seat read part way down reads where the stack stands at the
              // opening — THE BIRD BETWEEN THE NAV AND THE LATEST)
              var tyB = (getComputedStyle(inC).translate || '').split(/\s+/)[1];
              tyB = parseFloat(tyB) || 0;
              ctB -= tyB; lkB -= tyB;
              // (the bird and The Latest one group on the column's middle since, the bird over, 54, The Latest's capitals —
              // "center the bird and the latest in the column, vertically and horizontally", 2026-10-15)
              // (one space between the socials' baseline and the bird, the bird and The Latest's capitals, and The Latest's
              // last baseline and the window's foot since, read as the band pins, the socials' baseline 27 over the hold's
              // top — "Space between ink of socials and bird should match the space between the bird and the latest and the
              // latest and the bottom", 2026-10-15)
              // (The Latest over the bird since, the same three spaces — the socials' baseline to The Latest's capitals, its
              // last baseline to the bird, the bird to the window's foot — the stack read as tall as its longest section's
              // list makes it, so the bird held where it is clears every list — "move the bird below the latest", 2026-10-15)
              var maxLH = 0;
              [].forEach.call(hold.querySelectorAll(':scope > .latest-rail__in > .latest-rail__list'), function (l) { maxLH = Math.max(maxLH, l.scrollHeight); });
              var stackB = (lkB - ctB) + Math.max(0, maxLH - kList.getBoundingClientRect().height);
              var gapB = bUnder ? (hr.height + 27 - bUnder.height - stackB) / 3 : 0;
              // (read once for a window's size since, from the stack as it first stands, and held: the bird fixed and The
              // Latest's capitals with it, only the open section's kickers changing under them as the sections come and go
              // — "Bird should be fixed, shouldn't move with the latest adjustments", "I want the latest to hold position",
              // 2026-10-15)
              // (keyed on the window's size alone since: the faces' status flips to loading whenever one more face starts,
              // and a seat then fell back to an unsettled read — the bird a few pixels off on some loads; a face that lands
              // asks for a seat of its own, which reads afresh once the list stands)
              var gKey = document.documentElement.clientWidth + 'x' + Math.round(hr.height);
              // (and kept only once the open list and its gaps have settled: read while they still eased in, the stack came
              // out short and the bird stood 20 high)
              var kcs = getComputedStyle(kList);
              var kSet = kOpen && hold.style.getPropertyValue('--rl-kmt') && (!kNext || hold.style.getPropertyValue('--rl-kmb')) && Math.abs((parseFloat(kcs.marginTop) || 0) - (parseFloat(hold.style.getPropertyValue('--rl-kmt')) || 0)) < 0.5 && (!kNext || Math.abs((parseFloat(kcs.marginBottom) || 0) - (parseFloat(hold.style.getPropertyValue('--rl-kmb')) || 0)) < 0.5);
              // (and seated again once it does, where it has not yet: the last seat of a load could fall while the open list
              // still eased open, and nothing came after it to read the settled stack — at most 8 tries)
              if (kSet) hold.__ncSettleN = 0;
              else if ((hold.__ncSettleN || 0) < 8) { hold.__ncSettleN = (hold.__ncSettleN || 0) + 1; clearTimeout(hold.__ncSettleT); hold.__ncSettleT = setTimeout(seat, 750); }
              if (bUnder) { if (kSet && kNext) { hold.__ncGapK = gKey; hold.__ncGap = gapB; hold.__ncStackH = stackB; } else if (hold.__ncGapK === gKey) { gapB = hold.__ncGap; stackB = hold.__ncStackH; } }
              var gTopB = gapB - 27;
              if (bUnder) hold.style.setProperty('--rl-birdt', (gTopB + stackB + gapB).toFixed(2) + 'px');
              var shB = bUnder ? hr.top + gTopB - ctB : (hr.top + birdTopB - ctB - lkB) / 2;
              var ptB = parseFloat(getComputedStyle(hold).paddingTop) || 0;
              hold.style.setProperty('--rl-pt', Math.max(0, ptB + shB).toFixed(2) + 'px');
              // THE BIRD BETWEEN THE NAV AND THE LATEST (2026-10-16 — "Move the bird between the nav and the latest. Mirror
              // it so it points to the right, Make it 40% smaller than current size", "On scroll I want the latest and the
              // bird to move so that they settle evenly spaced"): six tenths of the name's bird as it stood, a fifth bigger since ("Increase bird size by 20%") (build.js
              // railSwallow); at the opening on the middle between the nav's baseline and The Latest's capitals, The Latest
              // where it stands; as the band pins, one space between the nav's baseline and the bird, the bird and The
              // Latest's capitals, and The Latest's last baseline and the window's foot — the two
              // carried there on the scroll's timeline, --rl-swdy and --rl-stdy (the socials' baseline for the nav's with the column
              // on the right again); style.css THE BIRD OVER THE LATEST
              var swE = hold.querySelector(':scope > .rail-swallow'), navA = document.querySelector(document.documentElement.classList.contains('rail-col-l') ? 'main .op-band .rail-top__nav a' : 'main .op-band .rail-socials__a');
              var cnW = document.querySelector('a.content-name .content-name__block > .tnc-words');
              if (swE && navA && cnW && !bUnder) {
                var capN = parseFloat(getComputedStyle(cnW).fontSize) || 0, topN = cnW.getBoundingClientRect().top + (window.pageYOffset || 0);
                var swH = 0.72 * ((parseFloat(swE.getAttribute('data-cbot')) || 1) * capN * (parseFloat(swE.getAttribute('data-k0')) || 1) + topN);
                // (as tall as the name's letters since, their capital — "Make bird height of letters", 2026-10-17)
                swH = capN;
                // (a fifth smaller since, the three spaces round it the wider for it — "Make the bird 20% smaller", 2026-10-28)
                swH = 0.8 * capN;
                // (a tenth bigger again since — "Make bird 10% bigger", 2026-10-28)
                swH *= 1.1;
                // (and a tenth again since — "Make bird 10% bigger", 2026-11-02)
                swH *= 1.1;
                // (and a tenth smaller since — "make bird 10% smaller", 2026-11-03)
                swH *= 0.9;
                // (and a tenth bigger again — "Make bird 10% bigger", 2026-11-03)
                swH *= 1.1;
                swH *= 1.08; // ("Make bird 8% bigger", 2026-11-03)
                swH *= 0.9; // ("Make the bird 10% smaller", 2026-11-03)
                swH *= 0.9; // (and again, "Make bird 10% smaller", 2026-11-03)
                swH *= 1.04; // ("Make bird 4% bigger", 2026-11-05)
                swH *= 0.96 * 1.02; // ("Make bird 4% smaller", 2026-11-05; "Make the bird 2% bigger", 2026-11-06)
                // (off the band's own foot, where the hold stands at the opening and pinned alike: read off the hold, a seat
                // made before the band came to the opening's foot stood the bird 130 high till the next)
                var bandE = document.querySelector('main .op-band'), aN = bandE ? bandE.getBoundingClientRect().bottom - baseOf(navA) : hr.top - baseOf(navA);
                // (from the dashed line under the band since, not the nav's baseline — "recenter vertically the bird and the
                // latest from this rule to the bottom of the site", 2026-10-20: the line the pixel under the band's foot,
                // so the three spaces begin a pixel under the hold's top)
                if (bandE) aN = -1;
                // (the stack as tall as its longest section's list makes it, as stackB reads it, not the open one's — a
                // shorter list, Editors' Picks' four, re-centred the bird and the sections' line 19 and 37 lower when it
                // opened: "It moves around way too much, feels glitchy", 2026-10-25)
                var capR = ctB + Math.max(0, ptB + shB) - ptB - hr.top, stS = (lkB - ctB) + Math.max(0, maxLH - kList.getBoundingClientRect().height), stV = lkB - ctB;
                // (down to See All's baseline since, not the list's last — the bird, the stack and See All one group on the
                // column's middle, all of it in the window at the opening — "on initial load I should be able to see see
                // all, should be vertically centered in that side column", 2026-10-28)
                var allE = inC && inC.querySelector(':scope > .latest-rail__all');
                // (read off the last title's line as it stands — its baseline, lkB, and the rest of its box under it — and See
                // All's own margin and baseline in its box: See All itself, and the list's box, can still stand elsewhere
                // while the column settles)
                if (allE && allE.getBoundingClientRect().height && kLast) {
                  var aqA = allE.getBoundingClientRect();
                  var allBA = lkB + (kLast.getBoundingClientRect().bottom - baseOf(kLast)) + (parseFloat(getComputedStyle(allE).marginTop) || 0) + (baseOf(allE) - aqA.top);
                  // (and as low as the longest list would set it, as the line above reads the list: See All read where it stands
                  // under Editors' Picks' four came out short, and the stack, the bird and the rule stood 39 lower for that section
                  // alone — "When editors picks kickers appear, keep the latest as is", 2026-11-02)
                  var kLong = 0;
                  [].forEach.call(hold.querySelectorAll(':scope > .latest-rail__in > .latest-rail__list'), function (l) { kLong = Math.max(kLong, l.getBoundingClientRect().height); });
                  stS = Math.max(stS, allBA - ctB + Math.max(0, kLong - kList.getBoundingClientRect().height));
                  // (The Latest's own height, whichever section stands open, for the stack's middle: stS the tallest section's —
                  // "the latest isn't vertically centered on initial load", 2026-11-03)
                  var kLat = hold.querySelector(':scope > .latest-rail__in > .latest-rail__list');
                  stV = allBA - ctB + (kLat ? kLat.getBoundingClientRect().height - kList.getBoundingClientRect().height : 0);
                }
                // (at the opening the same three spaces in the room the column shows then, from the band's foot to the
                // window's — "Have the latest and the bird on load be spaced between the ink of the socials and bottom of
                // the site", 2026-10-16: The Latest off the first picture's middle, its --rl-pt moved to its capitals)
                // (four spaces since, not three, the rule under the bird on the middle of the two between it and The Latest —
                // "space the rule with equal padding on top and bottom as above and below bird/the latest", 2026-10-28)
                // (the spaces off the bird's ink, not its box, which runs a little past the drawing: its share of the box over
                // and under the ink, read as fractions so a box not yet at swH reads the same)
                // (every part of the drawing, the wing as well as the body)
                var swBq = null, swQ = swE.getBoundingClientRect();
                [].forEach.call(swE.querySelectorAll('.rail-swallow__body'), function (pE) {
                  var q = pE.getBoundingClientRect();
                  if (q.height) swBq = swBq ? { top: Math.min(swBq.top, q.top), bottom: Math.max(swBq.bottom, q.bottom) } : { top: q.top, bottom: q.bottom };
                });
                var okI = swBq && swQ.height;
                var inkT = okI ? Math.max(0, (swBq.top - swQ.top) / swQ.height) * swH : 0, inkB = okI ? Math.max(0, (swQ.bottom - swBq.bottom) / swQ.height) * swH : 0;
                var inkH = swH - inkT - inkB;
                var g0 = Math.max(20, (document.documentElement.clientHeight - (window.ncOpenH ? window.ncOpenH() : 0) + aN - inkH - stS) / 4);
                // (The Latest over the bird for a minute — "Flip the latest and bird" — and the bird over it again since,
                // "Flip the latest and the bird again", 2026-10-16)
                // (The Latest over the bird for an hour — "switch the bird and the latest", 2026-10-20 — and the bird over it
                // again since, "flip bird and the latest positions")
                var swT0 = g0 - aN - inkT, cap0 = swT0 + inkT + inkH + 2 * g0;
                // (the bird alone in the column at the opening since, its ink on the middle of the room the column shows then,
                // from the band's foot to the window's — and The Latest and the rule over it out of sight under the window's
                // foot, carried up on the scroll to their places, landing as the band pins with the bird's own carry —
                // "On initial load, just have the bird in the side column, spaced evenly, then have the rule and the latest
                // pull up and settle on scroll, all landing when the top bar settles", 2026-10-28; before, the bird on the top
                // title's middle and the column carried as one)
                // (three spaces since, the rule gone — "Recenter bird and latest with rule missing", 2026-11-03)
                // (four again, the rule back — "bird and the latest should be spaced evenly considering rule", 2026-11-03)
                var gSR = (hr.height + aN - inkH - stS) / 4;
                var gS = Math.max(20, gSR);
                // (the four spaces' shortfall of 20 shared between the stack's two gaps, and seated again)
                var cutN = Math.max(0, Math.min(20.25, (hold.__ncGapCut || 0) + (20 - gSR) * 2));
                if (Math.abs(cutN - (hold.__ncGapCut || 0)) > 0.5) { hold.__ncGapCut = cutN; clearTimeout(hold.__ncCutT); hold.__ncCutT = setTimeout(seat, 30); }
                // (The Latest at the column's head and the bird at its foot since, flipped, the rule between — "have the latest
                // descend from the bottom of the rule under the socials so that the bird settles in the bottom corner", "But
                // not the corner, just flipped with the latest", 2026-10-28: the same four even spaces, the rule under the
                // socials' to The Latest's capitals, its last baseline to the rule, the rule to the bird's ink, the ink to
                // the window's foot. At the opening the bird alone on the room's middle as before, The Latest and its rule
                // up under the band out of sight, coming down on the scroll as the bird goes down, landing as the band pins:
                // the stack seated where it lands, --rl-pt, and carried from --rl-st0 over it to nothing)
                // (the bird at the column's head and The Latest under it since, flipped again, The Latest coming up from under
                // the window's foot — "have the latest pull up from the bottom, flip with bird", 2026-10-29: the rule under the
                // socials to the bird's ink, the ink to the rule, the rule to The Latest's capitals, its last baseline to the
                // window's foot; the stack carried from --rl-st0, its rule and all under the column's foot, to nothing)
                // (The Latest at the column's head and the bird at its foot for an hour, coming down from under the band —
                // "Have the latest descend from the top rather than rise from the bottom", 2026-11-02 — and rising again since,
                // "Revert the latest so that it rises")
                // (the three spaces off The Latest's own height, whichever section stands open — "Move the latest back under the bird",
                // 2026-11-03)
                var gV = Math.max(20, (hr.height - inkH - (stV - aN)) / 4);
                var swT1 = gV - inkT, cap1 = 3 * gV + inkH - aN;
                // (less the subscribe banner pinned to the window's foot — style.css THE SUBSCRIBE BANNER)
                var sbnE = document.querySelector('.nc-sub-banner'), sbnH = sbnE ? sbnE.offsetHeight : 0;
                var room0 = window.ncOpenH && window.ncOpenH() > 0 ? document.documentElement.clientHeight - sbnH - window.ncOpenH() : hr.height;
                swT0 = (room0 - inkH) / 2 - inkT;
                // (in sight from the first for an afternoon — "Make the latest visible on intitial load like the bird" — and under the
                // window's foot again since, pulled up on the scroll, the bird alone at the load: "Have the latest pull up on scroll
                // like it used to. Only bird on initial load", 2026-11-03)
                var st0 = hr.height - (cap1 + aN) + 4;
                hold.style.setProperty('--rl-pt', Math.max(0, Math.max(0, ptB + shB) + cap1 - capR).toFixed(2) + 'px');
                hold.style.setProperty('--rl-swh', swH.toFixed(2) + 'px');
                hold.style.setProperty('--rl-swt', swT0.toFixed(2) + 'px');
                hold.style.setProperty('--rl-swdy', (swT1 - swT0).toFixed(2) + 'px');
                hold.style.setProperty('--rl-st0', st0.toFixed(2) + 'px');
                hold.style.setProperty('--rl-stdy', '0px');
                // (the rule one space under The Latest's last baseline and one over the bird's ink once they land, as wide
                // as the sections' comma line — "Add a rule between the bird and the latest", 2026-10-28; drawn on the comma
                // line, --rl-rt its top off the line's box, so it comes down with The Latest; style.css THE RULE UNDER THE
                // BIRD)
                if (secV) {
                  hold.style.setProperty('--rl-rw', Math.round(secV.getBoundingClientRect().width) + 'px');
                  // (over The Latest's capitals by a space since, the bird over it — 2026-10-29; one of the four spaces over them,
                  // so one under the bird's ink as well: gV, "bird and the latest should be spaced evenly considering rule", 2026-11-03)
                  hold.style.setProperty('--rl-rt', (capTop1(secV) - secV.getBoundingClientRect().top - gV).toFixed(2) + 'px');
                }
              }
            }
          }
          if (!inBand && ctH != null && kicks.length && socR) {
            var G = 77.5;
            var navBase = baseOf(navL);
            var bH3 = parseFloat(hold.style.getPropertyValue('--rl-bird')) || 0;
            var tlmR = hold.querySelector(':scope > .rail-tlm');
            var tlmF3 = tlmR && tlmR.offsetHeight ? parseFloat(hold.style.getPropertyValue('--rl-tlmf')) || 12.923 : 0;
            var tlmTop = hr.bottom - tlmB - tlmF3;
            // (a fifth closer to THE LAST MAGAZINE since — "make the bird 20% closer to The Last Magazine", 2026-10-14)
            var birdTop = tlmF3 ? tlmTop - 0.8 * G / 2 - bH3 : tlmTop - bH3;
            hold.style.setProperty('--rl-birdt', (birdTop - hr.top).toFixed(2) + 'px');
            var dashes = hold.querySelectorAll(':scope > .rail-dash');
            var cxD = capTop.ctx || (capTop.ctx = document.createElement('canvas').getContext('2d'));
            var dIn = 0.5, dOff = 0;
            if (dashes.length) {
              var csD = getComputedStyle(dashes[0]);
              cxD.font = csD.fontStyle + ' ' + csD.fontWeight + ' ' + csD.fontSize + ' ' + csD.fontFamily;
              var mD = cxD.measureText('\u2014');
              dIn = ((mD.actualBoundingBoxAscent || 0) + (mD.actualBoundingBoxDescent || 0)) / 2;
              dOff = ((mD.actualBoundingBoxAscent || 0) - (mD.actualBoundingBoxDescent || 0)) / 2;
            }
            var dashGap = G / 2 - dIn;
            // (the comma line's capitals G under the nav's baseline)
            var ptS = parseFloat(getComputedStyle(hold).paddingTop) || 0;
            // (one blank line of the column's Garamond between its sections since, baseline to baseline two of the comma
            // line's lines — "Have just 1 line of space in between the different garamond sections", 2026-10-14)
            var L2 = 2 * (parseFloat(getComputedStyle(secLine).lineHeight) || 26);
            // (the white from the nav's last baseline to the sections' capitals, and from the last kicker's to the
            // socials', three tenths less than that blank line's — "Reduce gaps between nav and the latest, kickers and
            // socails by 30%", 2026-10-15)
            var gapS = 0.7 * (L2 - capHt(secLine));
            var dS = navBase + gapS - ctH;
            hold.style.setProperty('--rl-pt', Math.max(0, ptS + dS).toFixed(2) + 'px');
            // (the first kicker's capitals dashGap under the comma line's last baseline)
            var secB = baseOf(secLine), k0 = kicks[0], kC = baseOf(k0) - capHt(k0);
            var kmt = parseFloat(getComputedStyle(kList).marginTop) || 0;
            // (three tenths less white too since — "also reduce the gap between latest and kickers", 2026-10-15)
            var dK = (secB + 0.7 * (L2 - capHt(k0))) - kC;
            hold.style.setProperty('--rl-kmt', (kmt + dK).toFixed(2) + 'px');
            // (read after --rl-pt and --rl-kmt are set: the read lays the stack where it now stands)
            var lastKB = baseOf(kicks[kicks.length - 1]);
            var socB = lastKB + gapS + capHt(socR);
            var socT = parseFloat(getComputedStyle(socR).top) || 0;
            // (its first line's baseline: the socials stand in two lines)
            hold.style.setProperty('--rl-soct', (socT + socB - (capTop1(socR) + capHt(socR))).toFixed(2) + 'px');
            // (the stack, the nav's capitals to the socials' last baseline, on the middle between the window's top and the
            // bird's — "start the garamond stack centered between the top of the bird and the top of the site", 2026-10-14)
            var sTop = capTop1(navL), sBot = baseOf(socR);
            // (between THE NEW CRITIC's foot and the bird's top since, the name at the column's top — "Move THE NEW
            // CRITIC into the top of the side column", 2026-10-15)
            var tncW = hold.querySelector(':scope > .rail-tnc .tnc-words'), tncR = tncW && tncW.getBoundingClientRect();
            var topRef = tncR && tncR.height ? tncR.bottom : hr.top;
            var sh = (topRef + birdTop - sTop - sBot) / 2;
            ['--rl-navt', '--rl-pt', '--rl-soct'].forEach(function (v) {
              var cur = parseFloat(hold.style.getPropertyValue(v));
              if (!isNaN(cur)) hold.style.setProperty(v, (v === '--rl-pt' ? Math.max(0, cur + sh) : cur + sh).toFixed(2) + 'px');
            });
            navBase += sh; lastKB += sh; socB = sBot + sh;
            var mids = [navBase + G / 2, lastKB + G / 2, (socB + birdTop) / 2];
            [].forEach.call(dashes, function (dEl, k) {
              if (getComputedStyle(dEl).display === 'none') return;
              var dT = parseFloat(getComputedStyle(dEl).top) || 0;
              hold.style.setProperty('--rl-d' + (k + 1), (dT + (mids[k] + dOff) - baseOf(dEl)).toFixed(2) + 'px');
            });
          }
        }
      }
    }
    var lw = parseFloat(mark.style.getPropertyValue('--rm-lw')) || 0;
    if (lw > 0) rmH = availW / lw;
    hold.style.setProperty('--rm-h', rmH.toFixed(3) + 'px');
    hold.style.setProperty('--rm-ar', arB.toFixed(4));
    var cT = cpy && capTop(cpy.firstElementChild || cpy);
    if (cT != null) hold.style.setProperty('--rm-bottom', (hold.getBoundingClientRect().bottom - (cT - 27)).toFixed(2) + 'px');
    fade();
  };
  var fade = function () {
    var hold = document.querySelector('.page-rows .latest-rail--latest > .latest-rail__hold');
    var strip = document.querySelector('.page-rows > .head-rail > .sub-ticker--top');
    var nb = document.querySelector('a.content-name .content-name__bird');
    if (!hold || !strip || !nb) return;
    var ruleB = strip.getBoundingClientRect().top + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--strip-settled')) || 0);
    var r = nb.getBoundingClientRect();
    // (no name over the content since — "Remove the big wordmark and bird at the top of the page", 2026-10-14: its
    // bird unseen, the column's words and bird shown outright)
    var shown = r.height ? Math.max(0, Math.min(1, (r.bottom - ruleB) / r.height)) : 0;
    var o = Math.max(0, Math.min(1, (0.2 - shown) / 0.2));
    hold.style.setProperty('--rm-o', o.toFixed(3));
  };
  window.addEventListener('scroll', fade, { passive: true });
  window.addEventListener('resize', function () { setTimeout(seat, 60); });
  document.addEventListener('newcritic:fit', function () { setTimeout(seat, 0); });
  window.addEventListener('load', function () { setTimeout(seat, 300); setTimeout(seat, 1500); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(seat, 200); });
  setTimeout(seat, 800);
  seat();
})();

// THE OPENING (2026-10-15 — "On the initial open, have the wordmark across the whole top set 54px from top bottom and
// sides. Have a 2px rule underneath it. Have the rest of the site/column and content pull over this wordmark. In the
// last 20% of this have the wordmark fade in to its current position now"): THE NEW CRITIC across the window's top,
// held where it stands (style.css THE OPENING) while the column and the rows, which begin under it (ncOpenH: the
// column's top here, the first row's in duo-panel-fit.js), come up over it — the name cut off at their top edge as it
// rises; the column's own THE NEW CRITIC coming in over the last fifth of the climb.
// (the width "Subscribe, " took at the head of the band's nav, in the nav's own face, before the word went to the
// subscribe banner — THE LAST MAGAZINE is sized off the nav as it stood with it, 2026-10-28)
window.ncSubW = window.ncSubW || function (nav) {
  var a = nav && nav.querySelector('a, span'), cs = a && getComputedStyle(a);
  if (!cs) return 0;
  var f = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
  var c = window.ncSubW.c || (window.ncSubW.c = {});
  if (c[f] == null) {
    var x = document.createElement('canvas').getContext('2d');
    x.font = f;
    c[f] = x.measureText('Subscribe, ').width;
  }
  return c[f];
};
window.ncOpenH = function () {
  var cn = document.querySelector('a.content-name'), band = document.querySelector('main .op-band');
  return cn && band && window.innerWidth >= 1024 && band.offsetHeight ? cn.offsetHeight + band.offsetHeight : 0;
};
(function () {
  // (no script on the scroll — "It's so glitchy", 2026-10-15: the name scrolls away with the page and the band under it
  // pins by itself (sticky); read here as the page is laid: the band's place in main (--op-mt, the opening's height
  // less main's own top, which stands above the document's), the scroll at which it pins (--op-s, for the column's
  // name's scroll timeline), and THE, NEW and CRITIC's middles across the window (--opb-the, --opb-new, --opb-critic))
  var de = document.documentElement, last = '';
  var lay = function () {
    var main = document.querySelector('main.has-mega'), band = main && main.querySelector('.op-band');
    var cn = document.querySelector('a.content-name');
    if (!main || !band || !cn) return;
    var h = window.ncOpenH();
    var mt = h - (main.getBoundingClientRect().top + (window.pageYOffset || 0));
    var ws = cn.querySelectorAll('.content-name__block .tnc-words svg');
    var mids = [].map.call(ws, function (w) { var r = w.getBoundingClientRect(); return (r.left + r.right) / 2; });
    var nb = band.querySelector('.rail-top'), sb = band.querySelector('.rail-socials');
    var key = [h, mt, nb ? nb.offsetWidth : 0, sb ? sb.offsetWidth : 0].concat(mids).map(function (v) { return v.toFixed(1); }).join('|');
    if (key === last) return;
    last = key;
    // (on the band, which alone reads it — not main, 2026-10-16)
    band.style.setProperty('--op-mt', mt.toFixed(1) + 'px');
    de.style.setProperty('--op-s', cn.offsetHeight.toFixed(1) + 'px');
    ['--opb-the', '--opb-new', '--opb-critic'].forEach(function (v, k) { if (mids[k] != null) band.style.setProperty(v, mids[k].toFixed(1) + 'px'); });
    // (the socials as far in from the window's right as the nav from its left, THE LAST MAGAZINE on the middle between
    // the two — "have the socials be inset the same distance from the right as the nav on the left. center the last
    // magazine between the two", 2026-10-15: --opb-soc-r, --opb-tlm)
    var navE = band.querySelector('.rail-top'), socE = band.querySelector('.rail-socials');
    if (navE && socE && mids[0] != null) {
      var nw = navE.getBoundingClientRect().width, sw = socE.getBoundingClientRect().width;
      var vw0 = document.documentElement.clientWidth;
      // (the nav's ink on the left edge of THE's T's stem, the socials' as far in from the right — "align nav with the
      // left edge of stem of T, inset socials in the same way", 2026-10-15: the stem 45.3 of the T's 300 in from its
      // left; the glyphs' 1 of side-bearing off the boxes; --opb-nav-l, --opb-soc-r)
      var tR = ws[0] ? ws[0].getBoundingClientRect() : null;
      var stemX = tR && tR.height ? Math.round(tR.left + tR.height * 45.3 / 300) : 27;
      // (the glyphs' own ink edges since, read off the face — the italics' first and last letters lean past their boxes
      // differently from the uprights' 1 — "Make the nav items italicized", "italicize the socials too", 2026-10-15; the
      // last italic's faint edge a pixel short of where its box says, as the window draws it)
      var cxI = lay.cx || (lay.cx = document.createElement('canvas').getContext('2d'));
      var glyph = function (el, last) {
        var t = (el.textContent || '').replace(/\s+$/, '').replace(/^\s+/, ''), ch = last ? t.slice(-1) : t.charAt(0), cs = getComputedStyle(el);
        cxI.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        var m = cxI.measureText(ch || 'S');
        return { l: m.actualBoundingBoxLeft || 0, over: (m.actualBoundingBoxRight || 0) - (m.width || 0) };
      };
      var navA = navE.querySelector('.rail-top__nav > *') || navE, socAs = socE.querySelectorAll('a, span'), socA = socAs.length ? socAs[socAs.length - 1] : socE;
      var navL0 = stemX + glyph(navA, false).l, socR0 = stemX + glyph(socA, true).over - 1;
      band.style.setProperty('--opb-nav-l', navL0.toFixed(2) + 'px');
      band.style.setProperty('--opb-soc-r', socR0.toFixed(2) + 'px');
      band.style.setProperty('--opb-tlm', ((navL0 + nw + vw0 - socR0 - sw) / 2).toFixed(1) + 'px');
      // (and the name, The Last Magazine and the nav where bandRule will set them, near enough, till it reads the posts —
      // "When the initial site loads, I can see the last magazine flip position with the nav", 2026-10-28: they stood as
      // before the flip till then; the rule's left end the socials' margin mirrored, the posts' edge as far in from the
      // side column's text as that and 2, as the rows stand)
      if (!band.style.getPropertyValue('--opb-navl')) band.style.setProperty('--opb-navl', socR0.toFixed(1) + 'px');
      seatTlm(band);
      if (!band.style.getPropertyValue('--opb-tncr')) band.style.setProperty('--opb-tncr', (vw0 - 2 * socR0 - sw - 2).toFixed(1) + 'px');
      // (the column under the socials carried to where they now stand)
      if (window.__ncGut) setTimeout(window.__ncGut, 0);
    }
  };
  // (the column shut till the band pins, opening as it does, its bird alone out from the first, where it will stand —
  // "On initial load, hide the side column ... Then when the nav bar hits its pinned position, the side column should
  // open", "have the rest of the side column hidden, but have the bird its final position pinned in the side",
  // 2026-10-15: main.op-pinned, toggled only as the scroll crosses the band's pinning, nothing set on the way; style.css
  // THE COLUMN OPENING AS THE BAND PINS)
  var pinned = null;
  var pin = function () {
    var main = document.querySelector('main.has-mega'), cn = document.querySelector('a.content-name');
    if (!main || !cn) return;
    var on = (window.pageYOffset || 0) >= cn.offsetHeight - 0.5;
    if (on === pinned) return;
    pinned = on;
    // (on the name, which alone reads it — the column's wipe that read it off main is overridden since THE LATEST SEEN
    // FROM THE FIRST: a class on main restyled the whole page on the scroll's first frame, ~400ms, 2026-10-16)
    cn.classList.toggle('op-pinned', on);
    if (!on) swallowTlm();
  };
  // (THE LAST MAGAZINE over the bird's lower wing where they meet — "Have the last magazine be printed over the bottom
  // wing if there's overlap", 2026-10-16: the band stands under the name, so its letters are drawn again inside the
  // bird, clipped to its ink, where the band's own stand; read while the band rides under the name, where the two keep
  // their places, and faded with it on the scroll's timeline; style.css THE BIRD BETWEEN NEW AND CRITIC)
  // (and the bird sized to its wing tips' rooms first — "Want the wing tips to sit halfway between the last magazine and
  // wordmark and halfway between wordmark and top of site", 2026-10-16: the upper tip, the drawing's (235.88, 0.14), on
  // the middle of the page's top and the capitals', the lower, (362.56, 728.37), on the middle of the baseline and THE
  // LAST MAGAZINE's capitals; the line between the tips on the gap's middle, where build.js set it, data-axis-x (the
  // tips' middle 299.22 across); as build.js set it without a band)
  var swallowTlm = function () {
    var sw = document.querySelector('a.content-name .content-name__block > .cn-swallow > svg');
    var g = sw && sw.querySelector('.cn-swallow__tlm'), cn = document.querySelector('a.content-name');
    if (!g || !cn || (window.pageYOffset || 0) >= cn.offsetHeight - 0.5) return;
    var tlm = document.querySelector('main .op-band > a.rail-tlm'), m = sw.getScreenCTM(), html = '';
    var fly = sw.querySelectorAll('.cn-swallow__fly'), flyA = sw.querySelector('.cn-swallow__fly[data-axis-x]');
    var axX = flyA && parseFloat(flyA.getAttribute('data-axis-x')), cBot = flyA && parseFloat(flyA.getAttribute('data-c-bot'));
    var t0 = tlm && tlm.getClientRects().length && tlm.querySelector('svg');
    if (m && m.d && t0 && axX === axX) {
      var sr = sw.getBoundingClientRect(), tr = t0.getBoundingClientRect(), y0 = -(window.pageYOffset || 0);
      // (the lower tip as far under C's foot as the upper stands over W's top since — "have the space between the top
      // wing and the top of W be the same as the space between the bottom wing and the bottom of the C", 2026-10-16)
      var yUp = ((y0 + sr.top) / 2 - m.f) / m.d, yCap = (sr.top - m.f) / m.d;
      var yLo = cBot === cBot ? cBot + (yCap - yUp) : ((sr.bottom + tr.top) / 2 - m.f) / m.d;
      if (tr.top > sr.bottom && sr.top > y0) {
        var k = (yLo - yUp) / (728.37 - 0.14);
        var tf = 'translate(' + (axX - 299.22 * k).toFixed(2) + ' ' + (yUp - 0.14 * k).toFixed(2) + ') scale(' + k.toFixed(5) + ')';
        // (and the band's bird the same, in the same units, so it stands in its name as this one in the opening's —
        // "proportions of bird in the band should match exatcly the top wordmark", 2026-10-16)
        var flyB = document.querySelectorAll('main .op-band > .opb-swallow .cn-swallow__fly');
        [].forEach.call(fly, function (f) { if (f.getAttribute('transform') !== tf) f.setAttribute('transform', tf); });
        [].forEach.call(flyB, function (f) { if (f.getAttribute('transform') !== tf) f.setAttribute('transform', tf); });
      }
    }
    if (tlm && m && m.a && tlm.getClientRects().length) {
      [].forEach.call(tlm.querySelectorAll('svg'), function (t) {
        var r = t.getBoundingClientRect();
        if (!r.width) return;
        html += '<svg x="' + ((r.left - m.e) / m.a).toFixed(2) + '" y="' + ((r.top - m.f) / m.d).toFixed(2) + '" width="' + (r.width / m.a).toFixed(2)
          + '" height="' + (r.height / m.d).toFixed(2) + '" viewBox="' + t.getAttribute('viewBox') + '" overflow="visible">' + t.innerHTML + '</svg>';
      });
    }
    if (g.__k !== html) { g.__k = html; g.innerHTML = html; }
  };
  // THE MARKS LIT TOGETHER (2026-10-19 — "Reenable the highlight on the wordmark and bird and last magazine"): a hand on
  // the opening's THE NEW CRITIC or its THE LAST MAGAZINE, the band's THE LAST MAGAZINE or THE NEW CRITIC, or the
  // column's bird lights them all in the highlight (each alone since, main.nc-hot-*; style.css THE MARKS LIT TOGETHER); the bird, like
  // the rest, takes the hand to the page's top
  var MARKS = 'a.content-name .content-name__block > .tnc-words, a.content-name .content-name__tlm, main .op-band > a.rail-tlm, main .op-band > a.op-tnc, .latest-rail__hold > .rail-swallow';
  var markHot = function () {
    var mn = document.querySelector('main');
    if (!mn) return;
    [].forEach.call(document.querySelectorAll(MARKS), function (el) {
      if (el.__ncHot) return;
      el.__ncHot = true;
      // (each its own since — "Separate the last magazine/the new critic/and the bird hover", 2026-10-20: the bird, THE
      // LAST MAGAZINE, or THE NEW CRITIC wherever it stands)
      // (the band's two names stand one over the other, the one faded out still under the hand: the one showing is lit)
      var band2 = el.matches('main .op-band > a.rail-tlm, main .op-band > a.op-tnc');
      var grpOf = function () {
        if (el.classList.contains('rail-swallow')) return 'nc-hot-bird';
        var tlm = el.matches('main .op-band > a.rail-tlm, a.content-name .content-name__tlm');
        // (nothing lit by the one faded out since they stand apart — "Move the last magazine to the center of the top band", 2026-11-03)
        if (band2 && parseFloat(getComputedStyle(el).opacity) < 0.5) return null;
        return tlm ? 'nc-hot-tlm' : 'nc-hot-tnc';
      };
      var grp = null;
      var on = function (v) {
        if (v) { grp = grpOf(); if (grp) mn.classList.add(grp); }
        else ['nc-hot-bird', 'nc-hot-tlm', 'nc-hot-tnc'].forEach(function (c) { mn.classList.remove(c); });
      };
      el.addEventListener('mouseenter', function () { on(true); });
      el.addEventListener('mouseleave', function () { on(false); });
      if (el.classList.contains('rail-swallow')) el.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    });
  };
  // (the band's date the reader's own day: THE DATE IN THE BAND)
  var opDate = document.querySelector('main .op-band > .op-date');
  if (opDate) opDate.textContent = new Date().toLocaleDateString('en-US', { year: '2-digit', month: 'numeric', day: 'numeric' }).replace(/\//g, '.'); // (as the metas' dates, 11.3.26: "Display the date in the nav like the dates in the meta", 2026-11-03)
  markHot();
  window.addEventListener('load', markHot);
  // (the band's rule over the post passing under it — "Hide the rule until the top outline of the first post, grow the
  // rule to cover only the card width, shrinking and disappearing between posts and growing (pinned to scroll) to cover
  // the text of various posts as they scroll under the band", 2026-10-16: each post's ink, its picture and its words,
  // read in the page; the rule unseen till a post's picture's top reaches the band's foot, then its outline's width,
  // growing toward the words to the post's width over the next RULE_RUN of scroll, held, and shrinking to the post's
  // middle over the last RULE_RUN before its foot passes, so it is gone between posts — written as one keyframe run on the root's scroll timeline, so the
  // compositor carries it and no script runs on the scroll; style.css THE RULE OVER THE POST UNDER THE BAND)
  // (each post's own rule since, the band's gone — "Have the rule always expanded stretching out from the top of the
  // posts, should attach to the bottom of the band on scroll, then scroll away at the bottom of the post", 2026-10-16:
  // the picture's held top line, sticky in its frame, stretched past the picture over the words and 9 past them,
  // --rule-xl and --rule-xr, read here; the frame is the post's foot, the words ending over it, so the line leaves with
  // the post; style.css THE RULE ACROSS EACH POST'S TOP)
  // (The Last Magazine scaled from the rule's left end to the right edge of the opening name's E — "Make the last magazine
  // tall enough to stretch to edge of E", 2026-11-01: --opb-tlmf; style.css)
  var seatTlm = function (band) {
    var theE = document.querySelector('a.content-name .content-name__block > .tnc-words svg.band-logo__line');
    var tlmA = band.querySelector(':scope > a.rail-tlm'), navLq = parseFloat(band.style.getPropertyValue('--opb-navl'));
    var lwA = tlmA ? parseFloat(tlmA.style.getPropertyValue('--rl-lwt')) : 0, eQ = theE && theE.getBoundingClientRect();
    if (!lwA || !eQ || !eQ.width || isNaN(navLq)) return;
    var v = ((eQ.right - band.getBoundingClientRect().left - navLq) / lwA).toFixed(3) + 'px';
    if (band.style.getPropertyValue('--opb-tlmf') !== v) band.style.setProperty('--opb-tlmf', v);
  };
  var bandRule = function () {
    // (not while the late rows are mid-fit, their pictures read for the band's own ends: said at their end — duo-panel-fit.js, STAGE TWO IN PIECES)
    if (window.__ncFitting) return;
    var band = document.querySelector('main .op-band');
    if (band) band.classList.remove('rule-runs');
    if (window.innerWidth < 1024) { [].forEach.call(document.querySelectorAll('.page-rows .swap-body, .page-rows .swap-body-text'), function (t) { t.style.removeProperty('translate'); }); return; }
    // (the posts' rules gone since, top and foot, and one rule between the dek and the body instead, 27 past the body
    // either side; the body 27 off the picture, its capitals 27 under the rule, the rule 27 under the dek's baseline —
    // "Remove the rules on top and bottom. Add a rule between the dek and the body that extends 27px past the body text
    // move the body text so it's 27px from the image. Have 27px between the body text and the rule and the rule and the
    // dek", 2026-10-16: the body carried by its translate, the rule the dek's ::after, --dk-rl, --dk-rw, --dk-rt;
    // style.css THE RULE UNDER THE DEK)
    var cx = bandRule.cx || (bandRule.cx = document.createElement('canvas').getContext('2d'));
    var baseAt = function (el, first) {
      var pr = document.createElement('span');
      pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      if (first) el.insertBefore(pr, el.firstChild); else el.appendChild(pr);
      var y = pr.getBoundingClientRect().top; el.removeChild(pr); return y;
    };
    [].forEach.call(document.querySelectorAll('.page-rows section.card'), function (c) {
      var fr = c.querySelector('.card-frame'), fq = fr && fr.getBoundingClientRect();
      var tx = c.querySelector('.swap-body-text'), dk = c.querySelector('.swap-body-dek'), p0 = tx && tx.querySelector('.swap-p');
      var sb = tx && tx.closest('.swap-body');
      if (!fq || !fq.width || !tx || !dk || !p0 || !sb) return;
      var tq = tx.getBoundingClientRect(), dq = dk.getBoundingClientRect();
      if (!tq.width || !dq.height) return;
      // (the words' whole column carried across, so the title and the dek stay centred over the body — the row then
      // stands its ink 54 in as before, and the picture comes the rest of the way)
      var ox = parseFloat((getComputedStyle(sb).translate || '').split(/\s+/)[0]) || 0;
      var oy = parseFloat((getComputedStyle(tx).translate || '').split(/\s+/)[1]) || 0;
      var tL = tq.left, tR = tq.right, cs = getComputedStyle(p0);
      cx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var capH = cx.measureText('H').actualBoundingBoxAscent || 0.66 * parseFloat(cs.fontSize);
      var capT = baseAt(p0, true) - oy - capH, dkB = baseAt(dk, false);
      // (54 off it again since — "Revert back to 54px margins", 2026-10-16)
      // (40.5 since, the words' margin inside the box round them — "Move inner margin to match 40.5px", 2026-10-28:
      // duo-panel-fit.js BOX_PAD)
      // (54 for a moment, as the page's outer margins — "Have inner gaps match outer gaps" — and back, "Reduce gap between image and
      // title column to 40.5px", 2026-11-03)
      // (54 since, "Increase gap between images and title columns to 54px", 2026-11-03)
      // (on the front page from 1024 up as far from the picture as from the room's other end for an hour — window.__ncRowB,
      // centre(), 2026-12-01)
      // (the standard 54 again since, the words no longer evened out — "Keep gap between text and image standard", 2026-12-01)
      var gW = 54;
      var dx = ox + (fq.left > tR ? fq.left - gW - tR : tL < fq.right ? 0 : fq.right + gW - tL);
      // (the body where it stood under the dek since, the rule gone — "Remove rules between deks and body", 2026-10-16)
      var ruleT = dkB + 27, dy = 0;
      var sv = dx.toFixed(2) + 'px 0px', tv = '0px ' + dy.toFixed(2) + 'px';
      if (sb.style.getPropertyValue('translate') !== sv) sb.style.setProperty('translate', sv, 'important');
      if (tx.style.getPropertyValue('translate') !== tv) tx.style.setProperty('translate', tv, 'important');
      var rl = (tL - 27 - dq.left).toFixed(2) + 'px', rw = (tR - tL + 54).toFixed(2) + 'px', rt = (ruleT - dq.top).toFixed(2) + 'px';
      if (dk.style.getPropertyValue('--dk-rl') !== rl) dk.style.setProperty('--dk-rl', rl);
      if (dk.style.getPropertyValue('--dk-rw') !== rw) dk.style.setProperty('--dk-rw', rw);
      if (dk.style.getPropertyValue('--dk-rt') !== rt) dk.style.setProperty('--dk-rt', rt);
      // (the far margin's rule from the meta's capitals to the body's last seen baseline — "Have the rules stretch from
      // the top of the metadata to the bottom of the body text", 2026-10-20: each line's box read off the text's ranges,
      // the last one inside the body's clip; --mr-t, --mr-b on the words' column, style.css THE MARGIN'S RULE ON THE WORDS)
      var mt = c.querySelector('.swap-body-meta'), sq = sb.getBoundingClientRect();
      var lineBoxes = function (el) {
        var out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
        while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; var rg = document.createRange(); rg.selectNodeContents(n); [].push.apply(out, [].slice.call(rg.getClientRects())); }
        return out.filter(function (r) { return r.width && r.height; });
      };
      var fontOf = function (el) { var q = getComputedStyle(el); cx.font = q.fontStyle + ' ' + q.fontWeight + ' ' + q.fontSize + ' ' + q.fontFamily; return cx.measureText('Hg'); };
      if (mt) {
        var mb = lineBoxes(mt), mm = fontOf(mt.querySelector('a') || mt);
        var bb = lineBoxes(tx).filter(function (r) { return r.bottom <= tq.bottom + 1; }), bm = fontOf(p0);
        if (mb.length && bb.length) {
          // (the meta's capitals: its line box's top plus the face's ascent, less the capital's height, the canvas set
          // to the meta's face again after the body's)
          var mTop = Math.min.apply(null, mb.map(function (r) { return r.top; })) + (mm.fontBoundingBoxAscent || 0);
          fontOf(mt.querySelector('a') || mt); mTop -= cx.measureText('H').actualBoundingBoxAscent || 0;
          var bBase = Math.max.apply(null, bb.map(function (r) { return r.top; })) + (bm.fontBoundingBoxAscent || 0);
          // (whole dashes since, its top on a whole pixel and its length nine of ink and three of ground over and over,
          // ending on a whole nine, the nearest to the body's last baseline — "Make the rules 9px dotted segments",
          // "Have gaps be only 3px", "Complete the final dash, don't cut off", 2026-10-20; style.css THE MARGIN'S RULE IN
          // NINES)
          var dprM = window.devicePixelRatio || 1;
          // (the picture's height since, its painted top to its foot — the title's ::before box, as essay-acts.js picBox
          // reads it — the whole dashes on its middle — "Make the rule the height of the image", 2026-10-20)
          var tiM = c.querySelector('.card-title.hl-rect.rx'), tcM = tiM && getComputedStyle(tiM, '::before');
          if (tiM && tcM.content !== 'none') {
            var trM = tiM.getBoundingClientRect();
            mTop = trM.top + (parseFloat(tcM.top) || 0); bBase = trM.bottom - (parseFloat(tcM.bottom) || 0);
          }
          // (the gap 6 since — "Make gaps 6px": a dash every 15)
          // (the dash 6 too since — "Make dashes 6px segmets too": a dash every 12)
          var nD = Math.max(1, Math.floor((bBase - mTop + 6) / 12));
          mTop = Math.round((mTop + (bBase - mTop - (nD * 12 - 6)) / 2) * dprM) / dprM;
          var mEnd = mTop + nD * 12 - 6;
          var vt = (mTop - sq.top).toFixed(2) + 'px', vbt = (sq.bottom - mEnd).toFixed(2) + 'px';
          if (sb.style.getPropertyValue('--mr-t') !== vt) sb.style.setProperty('--mr-t', vt);
          if (sb.style.getPropertyValue('--mr-b') !== vbt) sb.style.setProperty('--mr-b', vbt);
        }
      }
      // (the picture's painted box against its frame — the title's ::before box widened by --wrap, as essay-acts.js
      // picBox reads it — so the corner at the picture's foot stands on the picture, not on the frame a pixel past it:
      // "Make sure there are no hairlines tho between the border and the image on hover", 2026-10-19; --pb-b, style.css
      // THE CORNER ON THE PICTURE)
      var ti = c.querySelector('.card-title.hl-rect.rx'), tcs = ti && getComputedStyle(ti, '::before');
      if (ti && tcs.content !== 'none') {
        var trr = ti.getBoundingClientRect(), wr = parseFloat(getComputedStyle(ti).getPropertyValue('--wrap')) || 0, dpr = window.devicePixelRatio || 1;
        var snap = function (v) { return Math.round(v * dpr) / dpr; };
        var pB = snap(trr.bottom - (parseFloat(tcs.bottom) || 0));
        // (its foot alone: across, the title's box is the slide's whole resting box, not the picture's)
        var vb = (fq.bottom - pB).toFixed(2) + 'px';
        if (fr.style.getPropertyValue('--pb-b') !== vb) fr.style.setProperty('--pb-b', vb);
      }
    });
    // THE COLUMN'S DASHED SIDES (2026-10-20 — "Actually have the dashes run down the whole side of the content column on
    // either side"): the posts' own margin rules gone; two dashed rules down the page at the content column's outer
    // edges — the leftmost and rightmost of the posts' pictures and words — from the first picture's top to the last
    // one's foot, in whole dashes on that run's middle (style.css THE COLUMN'S DASHED SIDES)
    var cl = 1e9, cr = -1e9, ct = null, cb = null, syC = window.pageYOffset || 0;
    [].forEach.call(document.querySelectorAll('.page-rows section.card'), function (c) {
      [].forEach.call(c.querySelectorAll('.card-frame, .swap-body'), function (e) {
        var r = e.getBoundingClientRect();
        if (!r.width || !r.height) return;
        cl = Math.min(cl, r.left); cr = Math.max(cr, r.right);
        if (e.classList.contains('card-frame')) { if (ct == null) ct = r.top + syC; cb = r.bottom + syC; }
      });
    });
    // (no row in view — the front page's triptych stands in for the rows from 1024 up, 2026-12-01 — and the column is
    // the window: left at ±1e9, the dashes below counted 12 at a time across two billion pixels, filled the tab's memory
    // and crashed it)
    if (!(cr > cl)) { cl = 0; cr = document.documentElement.clientWidth; }
    // (in main, under the pinned band, not over it — main its own stacking, the band's track 80 in it)
    var mainC = document.querySelector('main.has-mega') || document.querySelector('main'), mq = mainC.getBoundingClientRect();
    var sides = mainC.querySelectorAll(':scope > .nc-col-side');
    if (sides.length !== 2) {
      [].forEach.call(sides, function (e) { e.remove(); });
      sides = ['l', 'r'].map(function (k) { var e = document.createElement('span'); e.className = 'nc-col-side nc-col-side--' + k; e.setAttribute('aria-hidden', 'true'); mainC.appendChild(e); return e; });
    }
    if (ct != null && cr > cl) {
      // (from the band's foot at the opening since, not the first picture's top — "start top post 54 px under the band,
      // but have dashes expand to band", 2026-10-20: ncOpenH, the band's foot in the page before it pins; whole dashes
      // from there, the last the nearest to the last picture's foot)
      var dprC = window.devicePixelRatio || 1;
      if (window.ncOpenH && window.ncOpenH() > 0) ct = window.ncOpenH();
      var nC = Math.max(1, Math.round((cb - ct + 6) / 12));
      var topC = Math.round(ct * dprC) / dprC - (mq.top + syC), lenC = nC * 12 - 6;
      // (under the band only — "have the vertical dividers only pass under the top band", 2026-10-20: from its foot, as
      // before they were carried up over it that afternoon)
      // (each just outside the pictures that reach it, not over their outer pixel)
      [[sides[0], Math.round(cl) - 1 - Math.round(mq.left)], [sides[1], Math.round(cr) - Math.round(mq.left)]].forEach(function (q) {
        var st = 'left:' + q[1] + 'px;top:' + topC.toFixed(2) + 'px;height:' + lenC + 'px';
        if (q[0].__st !== st) { q[0].__st = st; q[0].style.cssText = st; }
      });
    }
    // (and a dashed rule across the column between each two posts, 54 under the one's picture and 54 over the next's, from
    // side to side in whole dashes on its middle — "I also want 109px between posts, with a 1px dash rule between and 54px
    // beneath and above images", 2026-10-20; style.css THE DASHED RULE BETWEEN POSTS)
    var pics = [];
    [].forEach.call(document.querySelectorAll('.page-rows section.card .duo-half--mega'), function (c) {
      var ti = c.querySelector('.card-title.hl-rect.rx'), tc = ti && getComputedStyle(ti, '::before');
      if (!ti || tc.content === 'none') return;
      var tr = ti.getBoundingClientRect();
      if (tr.height) pics.push([tr.top + (parseFloat(tc.top) || 0) + syC, tr.bottom - (parseFloat(tc.bottom) || 0) + syC]);
    });
    // (and a 1px charcoal outline round every picture at rest, on its painted box as the Read scrim's is, giving way to
    // the scrim's own under Read — "Give every image a 1px charcoal outline", 2026-10-20: a span in the card, style.css
    // THE PICTURES' OUTLINE)
    if (window.__ncPicBox) [].forEach.call(document.querySelectorAll('.page-rows section.card .duo-half--mega'), function (c) {
      var pb = window.__ncPicBox(c), pl = c.querySelector(':scope > .nc-pic-line');
      if (!pb) { if (pl) pl.remove(); return; }
      if (!pl) { pl = document.createElement('span'); pl.className = 'nc-pic-line'; pl.setAttribute('aria-hidden', 'true'); c.appendChild(pl); }
      var po = pl.offsetParent || c, pr = po.getBoundingClientRect();
      var pst = 'left:' + (pb.l - pr.left + po.clientLeft).toFixed(2) + 'px;top:' + (pb.t - pr.top + po.clientTop).toFixed(2) + 'px;width:' + (pb.r - pb.l).toFixed(2) + 'px;height:' + (pb.b - pb.t).toFixed(2) + 'px';
      if (pl.__st !== pst) { pl.__st = pst; pl.style.cssText = pst; }
    });
    // (and a box round the words' column from the picture's outline, the picture's height, 40.5 past the words on the far side — "Make a box around the body
    // preview column that stretches from the outline of the image", 2026-10-28: style.css THE BOX ROUND THE WORDS)
    if (window.__ncPicBox) [].forEach.call(document.querySelectorAll('.page-rows section.card .duo-half--mega'), function (c) {
      var pb = window.__ncPicBox(c), sb = c.querySelector(':scope > .swap-body'), tx = sb && sb.querySelector('.swap-body-text');
      var wb = c.querySelector(':scope > .nc-words-box'), tr = tx && tx.getBoundingClientRect();
      if (!pb || !tr || !tr.width) { if (wb) wb.remove(); return; }
      // (its far side 40.5 past the words both ways since, 54 in from the post's outer edge — "Have at least 54px on outside
      // of the post to the edges", 2026-10-28)
      // (its near side half a pixel off the picture since, so its own half-pixel line lies on the picture's and the two read
      // as one — "don't double up the middle divider", "Outline should remain around the charcoal box", 2026-10-28)
      var picL = pb.r <= tr.left + 1, bl = picL ? pb.r + 0.5 : tr.left - 40.5, br = picL ? tr.right + 40.5 : pb.l - 0.5;
      if (!wb) { wb = document.createElement('span'); wb.className = 'nc-words-box'; wb.setAttribute('aria-hidden', 'true'); c.appendChild(wb); }
      var po = wb.offsetParent || c, pr = po.getBoundingClientRect();
      // (and over the words where they run past the picture's top or foot, 40.5 past their ink, so none of the white words
      // stand out on the paper — "within box, have charcoal background and white text", 2026-10-28)
      // (off the stack's ink as the fitter seated it since, the title's first ink to the dek's last baseline, 40.5 at the
      // least each way — THE STACK ON THE BOX'S MIDDLE, duo-panel-fit.js; the words' boxes, where it has not)
      var bt = pb.t, bb = pb.b, ink = c.__ncInk, sbT = sb.getBoundingClientRect().top;
      if (ink) { var gI = ink.g != null ? ink.g : 40.5; bt = Math.min(bt, sbT + ink.t - gI); bb = Math.max(bb, sbT + ink.b + gI); }
      else [].forEach.call(sb.querySelectorAll('.swap-body-title, .swap-body-meta, .swap-body-text, .swap-body-dek'), function (e) {
        var q = e.getBoundingClientRect();
        if (!q.height || getComputedStyle(e).display === 'none') return;
        bt = Math.min(bt, q.top - 40.5); bb = Math.max(bb, q.bottom + 40.5);
      });
      var wst = 'left:' + (bl - pr.left + po.clientLeft).toFixed(2) + 'px;top:' + (bt - pr.top + po.clientTop).toFixed(2) + 'px;width:' + (br - bl).toFixed(2) + 'px;height:' + (bb - bt).toFixed(2) + 'px';
      // (and the divider, charcoal over it and white under — THE HEAD OVER THE DIVIDER, duo-panel-fit.js: on a whole pixel)
      if (ink && ink.d != null) wst += ';--wb-split:' + Math.round(sbT + ink.d - bt) + 'px';
      // (and the rule over the writer — THREE CHUNKS, EVENLY)
      if (ink && ink.r != null) wst += ';--wb-r1:' + Math.round(sbT + ink.r - bt) + 'px';
      // (and the body's column across, for the divider as wide as the body and no wider — style.css THE DIVIDER THE
      // BODY'S WIDTH)
      // (27 past the words on either side, as the band's and the bird's: "Increase all rules by ... 22", "Add 5 more", 2026-11-03)
      wst += ';--wb-dl:' + (tr.left - bl - 27).toFixed(2) + 'px;--wb-dw:' + (tr.width + 54).toFixed(2) + 'px';
      if (wb.__st !== wst) { wb.__st = wst; wb.style.cssText = wst; }
    });
    // (the hairline under the byline or the dek carried across the air to the picture's outline — "connect the rule to the
    // outline", 2026-10-22: how far past the body's column on the picture's side, on the words' column as --hl-xl or
    // --hl-xr, read off the column where it now stands, carried; duo-panel-fit.js seatHairlines, style.css THE HAIRLINES
    // MEET THE OUTLINE)
    if (window.__ncPicBox) [].forEach.call(document.querySelectorAll('.page-rows section.card .duo-half--mega'), function (c) {
      var sb = c.querySelector('.swap-body'), tx = sb && sb.querySelector('.swap-body-text'), pb = window.__ncPicBox(c);
      if (!sb || !tx) return;
      var tr = tx.getBoundingClientRect(), xl = 0, xr = 0;
      if (pb && tr.width) { if (pb.r <= tr.left + 1) xl = Math.max(0, tr.left - pb.r); else if (pb.l >= tr.right - 1) xr = Math.max(0, pb.l - tr.right); }
      var hx = xl.toFixed(2) + 'px|' + xr.toFixed(2) + 'px';
      if (sb.__hx !== hx) { sb.__hx = hx; sb.style.setProperty('--hl-xl', xl.toFixed(2) + 'px'); sb.style.setProperty('--hl-xr', xr.toFixed(2) + 'px'); }
      // (and the words' distance from the page's left edge, for the rule run out to it where the picture stands on the
      // right — "Posts with a rule extending left from image should connect to left edge of page", 2026-10-24; style.css
      // THE RULE WHOLE, --hl-edge)
      var eg = Math.max(0, tr.left).toFixed(2) + 'px';
      if (sb.style.getPropertyValue('--hl-edge') !== eg) sb.style.setProperty('--hl-edge', eg);
      // (and how far the column's rule stands past the words' right, where the picture stands on the left — "Extend the
      // rule from the image to … the side column vertical rule": the rule the window's width less the column's, which is
      // --nc-rule-x and its 57 of margin and line, above — run a pixel into the rule, so no hair of ground shows between)
      var nrx = parseFloat(document.documentElement.style.getPropertyValue('--nc-rule-x'));
      var rc = isNaN(nrx) ? 0 : Math.max(0, (window.innerWidth - nrx - 56) - tr.right);
      // (none since, the rule ending at the words' edge and the column's rule standing alone — "I meant the horizontal
      // rule that runs from each post to the vertical rule", 2026-10-28)
      rc = 0;
      var rch = rc.toFixed(2) + 'px';
      if (sb.style.getPropertyValue('--hl-reach') !== rch) sb.style.setProperty('--hl-reach', rch);
      // (and which side the picture is on, so the line goes no farther than the fork on the other: "Remove the rule after the
      // fork closes", 2026-10-22)
      sb.classList.toggle('hl-pic-l', !!pb && xl > 0); sb.classList.toggle('hl-pic-r', !!pb && xr > 0);
    });
    // (a 1px rule between each post's dek and its body, as wide as the dek's last line and on the middle of the room
    // between them — "add a 1 px rule between dek and body text the width of the last line of the dek", 2026-10-20; as
    // wide as the body's column since — "Make rule between dek and body the full width of the body text column" — and
    // on the middle between the dek's last baseline and the body's first ink, the dek's descenders not counted — "Also
    // space the deks to the rule without the descenders": a span in the words' column, style.css THE RULE UNDER THE DEK)
    var cxR = bandRule.cx || (bandRule.cx = document.createElement('canvas').getContext('2d'));
    var baseAt = function (el, atEnd) {
      var z = document.createElement('span');
      z.style.cssText = 'display:inline-block !important;width:0 !important;height:0 !important;padding:0 !important;margin:0 !important;border:0 !important;vertical-align:baseline !important';
      if (atEnd) el.appendChild(z); else el.insertBefore(z, el.firstChild);
      var y = z.getBoundingClientRect().bottom;
      z.remove();
      return y;
    };
    // (both gone since — "Remove the rules between image and sides. Set spacing around dek to the spacing between meta
    // and title", 2026-10-20: NO_DEK_RULES; duo-panel-fit.js TOP_RULE_GAP, DEK_TO_TEXT)
    var NO_DEK_RULES = true;
    if (NO_DEK_RULES) [].forEach.call(document.querySelectorAll('.page-rows .swap-body > .nc-dek-rule'), function (e) { e.remove(); });
    if (!NO_DEK_RULES) [].forEach.call(document.querySelectorAll('.page-rows section.card .swap-body'), function (sb) {
      var dk = sb.querySelector('.swap-body-dek'), tx = sb.querySelector('.swap-body-text'), dr = sb.querySelector(':scope > .nc-dek-rule:not(.nc-dek-rule--top)');
      var ok = dk && tx && dk.textContent.trim() && tx.textContent.trim() && getComputedStyle(dk).display !== 'none';
      if (!ok) { if (dr) dr.remove(); [].forEach.call(sb.querySelectorAll(':scope > .nc-dek-rule--top'), function (e) { e.remove(); }); return; }
      var dBase = baseAt(dk, true), tBase = baseAt(tx, false), tcs = getComputedStyle(tx);
      cxR.font = tcs.fontStyle + ' ' + tcs.fontWeight + ' ' + tcs.fontSize + ' ' + tcs.fontFamily;
      var tInk = tBase - (cxR.measureText((tx.textContent || '').trim().slice(0, 60)).actualBoundingBoxAscent || 0);
      var txR = tx.getBoundingClientRect();
      // (from the picture's outline to the column's side rule, or on the left, where that rule is gone, to the window's
      // edge — "connect the rules to the side rule and the image but remove the rules between the posts", 2026-10-20)
      var pbR = window.__ncPicBox && window.__ncPicBox(sb.closest('.duo-half--mega')), rL = Math.round(txR.left), rR = Math.round(txR.right);
      if (pbR) { if (pbR.r <= txR.left + 1) { rL = Math.round(pbR.r); rR = Math.round(cr) + 1; } else { rL = 0; rR = Math.round(pbR.l); } }
      if (!(tInk > dBase)) { if (dr) dr.remove(); return; }
      if (!dr) { dr = document.createElement('span'); dr.className = 'nc-dek-rule'; dr.setAttribute('aria-hidden', 'true'); sb.appendChild(dr); }
      var dpo = dr.offsetParent || sb, dpr = dpo.getBoundingClientRect();
      var dst = 'left:' + (rL - dpr.left + dpo.clientLeft).toFixed(2) + 'px;top:' + (Math.round(dBase) + 54 - dpr.top + dpo.clientTop).toFixed(2) + 'px;width:' + (rR - rL) + 'px';
      if (dr.__st !== dst) { dr.__st = dst; dr.style.cssText = dst; }
      // (a rule over the dek too for an afternoon — "Add another rule above the dek between the dek and the title",
      // 2026-10-20 — gone since, "Move rule above the dek. Have 54px between dek and bottom rule": the one under it 54
      // under the dek's last baseline, duo-panel-fit.js DEK_TO_TEXT)
      // (and back since, mirroring the one under it — "Add a rule back between title and dek with matching spacing as
      // below dek", 2026-10-20: 54 over the dek's first ink as the other is 54 under its last baseline, the title's
      // baseline 52 over it as the other stands 52 over the text; duo-panel-fit.js TOP_RULE_GAP)
      var tt = sb.querySelector('.swap-body-title'), du = sb.querySelector(':scope > .nc-dek-rule--top');
      var dFirst = baseAt(dk, false), dcs = getComputedStyle(dk);
      cxR.font = dcs.fontStyle + ' ' + dcs.fontWeight + ' ' + dcs.fontSize + ' ' + dcs.fontFamily;
      var dInk = dFirst - (cxR.measureText((dk.textContent || '').trim().slice(0, 60)).actualBoundingBoxAscent || 0);
      if (!tt || !tt.textContent.trim()) { if (du) du.remove(); return; }
      if (!du) { du = document.createElement('span'); du.className = 'nc-dek-rule nc-dek-rule--top'; du.setAttribute('aria-hidden', 'true'); sb.appendChild(du); }
      var ust = 'left:' + (rL - dpr.left + dpo.clientLeft).toFixed(2) + 'px;top:' + (Math.round(dInk) - 55 - dpr.top + dpo.clientTop).toFixed(2) + 'px;width:' + (rR - rL) + 'px';
      if (du.__st !== ust) { du.__st = ust; du.style.cssText = ust; }
    });
    pics.sort(function (a, b) { return a[0] - b[0]; });
    var gapsY = [];
    // (none along the band's foot over the first post since — "Remove top rule and top space above top post", 2026-10-20)
    // (none between the posts since — "connect the rules to the side rule and the image but remove the rules between the
    // posts", 2026-10-20)
    var xl = Math.round(cl) - 1, xr = Math.round(cr), nH = Math.max(1, Math.floor((xr + 1 - xl + 6) / 12)), lenH = nH * 12 - 6, x0 = xl + Math.round((xr + 1 - xl - lenH) / 2);
    // (out to the window's left edge since, the left's line gone — "Horizontal dashes should go the left edge too",
    // 2026-10-20: a whole dash at the right side's line, six on, six off from it to the left edge, cut there)
    nH = Math.ceil((xr + 1 + 6) / 12); lenH = nH * 12 - 6; x0 = xr + 1 - lenH;
    var gEls = mainC.querySelectorAll(':scope > .nc-col-gap');
    for (var gk = 0; gk < Math.max(gEls.length, gapsY.length); gk++) {
      var ge = gEls[gk];
      if (gk >= gapsY.length) { if (ge) ge.remove(); continue; }
      if (!ge) { ge = document.createElement('span'); ge.className = 'nc-col-gap'; ge.setAttribute('aria-hidden', 'true'); mainC.appendChild(ge); }
      var gst = 'left:' + (x0 - Math.round(mq.left)) + 'px;top:' + (gapsY[gk] - (mq.top + syC)).toFixed(2) + 'px;width:' + lenH + 'px';
      if (ge.__st !== gst) { ge.__st = gst; ge.style.cssText = gst; }
    }
    // (and one along the band's foot, pinned with it, the first post 54 under it — "draw a dash line under the top band.
    // Start the top bost 54px below that line", 2026-10-20: .op-band > .nc-band-dash, the same whole dashes across the
    // column as the rules between posts; duo-panel-fit.js seats the first picture)
    var bandD = mainC.querySelector('.op-band');
    if (bandD) {
      var bd = bandD.querySelector(':scope > .nc-band-dash');
      if (!bd) { bd = document.createElement('span'); bd.className = 'nc-band-dash'; bd.setAttribute('aria-hidden', 'true'); bandD.appendChild(bd); }
      // (edge to edge across the window since — "i want that to run edge to edge on the site", 2026-10-20; drawn so the
      // column's two dashed sides each pass through the middle of a dash since — "now I want the vertical lines to pass
      // through the center of dashes": a dash of seven on each side's pixel, three of it either side, six-pixel dashes
      // between with their gaps six give or take the pixel that evens them out, and six off, six on out to the window's
      // edges)
      var bL = Math.round(bandD.getBoundingClientRect().left), bW = document.documentElement.clientWidth;
      // (the right side's alone since, the left's line gone — "Remove the left vertical line and margin": six off, six
      // on from it to the window's left edge)
      var sR = Math.round(cr), dD = [[sR - 3, 7]];
      for (var bx = sR - 15; bx > -6; bx -= 12) dD.push([bx, 6]);
      for (bx = sR + 10; bx < bW; bx += 12) dD.push([bx, 6]);
      dD.sort(function (a, b) { return a[0] - b[0]; });
      var bst = 'left:' + (-bL) + 'px;width:' + bW + 'px';
      // (from Subscribe's left edge to the socials' right since, not edge to edge — "have band rule only stretch from edge
      // of subscribe to edge of socials", 2026-10-28: the first nav link's box and the last social's, read off the band;
      // the line's own clip, so the drawing under it stands as it was)
      var nvA = bandD.querySelectorAll('a.rail-top__a, span.rail-top__a'), soA = bandD.querySelectorAll('a.rail-socials__a');
      var nv0 = nvA.length && nvA[0].getBoundingClientRect(), so1 = soA.length && soA[soA.length - 1].getBoundingClientRect();
      if (nv0 && so1 && nv0.width && so1.width) {
        // (the left end off the socials' margin since, mirrored, not off Subscribe: the nav stands at the left run's other
        // end now — "flip the last magazine/the new critic and nav items", 2026-10-28)
        var rR = Math.round(so1.right), rL = bW - rR;
        // (and broken over the inner margin since, between the posts' right edge and the side column's text — "Break top
        // band too over inner margin between side column and content", 2026-10-28: two runs, Subscribe to the posts' edge
        // and the column's comma line's left edge to the socials', a mask the line is seen through)
        var scE = document.querySelector('.latest-rail__hold > .rail-sections'), scQ = scE && scE.getBoundingClientRect();
        // (the posts' edge off their pictures and their text, not their boxes: the words' box runs on past the text)
        var cRx = -1e9, cLx = 1e9;
        [].forEach.call(document.querySelectorAll('.page-rows section.card .duo-half--mega'), function (c) {
          var pbx = window.__ncPicBox && window.__ncPicBox(c), tx = c.querySelector('.swap-body-text'), txq = tx && tx.getBoundingClientRect();
          if (pbx) { cRx = Math.max(cRx, pbx.r); cLx = Math.min(cLx, pbx.l); }
          if (txq && txq.width) cRx = Math.max(cRx, txq.right);
        });
        var cR = Math.round(cRx), sL = scQ && scQ.width ? Math.round(scQ.left) : 0;
        // (the left end on the pictures' left edge since, where they come within a hand of it, not a few pixels short of
        // them — "Why aren't these aligned?", 2026-10-28: under 1366 the socials' margin is 44–49, the left pictures' 53;
        // the name, The Last Magazine and the banner follow it)
        var cL = Math.round(cLx);
        if (cL > rL - 16 && cL < rL + 16) rL = cL;
        if (cR > rL && sL > cR && sL < rR) {
          // (one run for an hour, then across the whole window — "connect the top rule", "have the top rule run across whole
          // site", 2026-11-02 — and broken again since: "Revert complete rule", "add back margin between nav menu and content
          // block")
          // (and one run across the whole window since, no mask on it — "connect right and left top rule", "Revert, but keep
          // connected rule", then "connect the top rule to the sides", 2026-11-02)
          // (and the band's THE NEW CRITIC with its right edge on the left run's end since — "Move the new critic to the
          // right edge of the left rule in the band", 2026-10-28: --opb-tncr in the band's own measure; style.css THE
          // NAME AT THE RULE'S END)
          // (not till the first fit pass is done since: read mid-pass the posts' edge stood 48 out and the nav jumped
          // there and back on the load; the opening's estimate holds till then — duo-panel-fit.js __ncFitDone)
          var tncR = (cR - bL) + 'px', navL = (rL - bL) + 'px';
          if (window.__ncFitDone && bandD.style.getPropertyValue('--opb-tncr') !== tncR) bandD.style.setProperty('--opb-tncr', tncR);
          // (and the run's left end, where the name and The Last Magazine stand since, the nav at the right end)
          if (window.__ncFitDone && bandD.style.getPropertyValue('--opb-navl') !== navL) bandD.style.setProperty('--opb-navl', navL);
          seatTlm(bandD);
          // (and the subscribe banner's margins, the band's own: its left run's start and the socials' right edge)
          var sbn = document.querySelector('.nc-sub-banner'), sbM = rL + 'px';
          if (sbn && sbn.style.getPropertyValue('--sb-m') !== sbM) sbn.style.setProperty('--sb-m', sbM);
        } else {
          bst += ';clip-path:inset(0 ' + (bW - rR) + 'px 0 ' + rL + 'px)';
          // (read again a little on where the side column or the posts were not yet laid, on the front page: a last read
          // that early left the rule unbroken on one load in a few, nothing after it to mend it, 2026-11-02)
          if (!document.body.classList.contains('archive-page') && !document.body.classList.contains('about-page') && (bandRule.tries = (bandRule.tries || 0) + 1) <= 10) setTimeout(bandRule, 400);
        }
      }
      var bkey = bst + '|' + dD.join(',');
      if (bd.__st !== bkey) {
        bd.__st = bkey; bd.style.cssText = bst;
        bd.innerHTML = '<svg width="' + bW + '" height="1" viewBox="0 0 ' + bW + ' 1" shape-rendering="crispEdges"><path d="' +
          dD.map(function (d) { return 'M' + d[0] + ' 0.5h' + d[1]; }).join('') + '"/></svg>';
      }
    }
  };
  window.__ncBandRule = bandRule;
  addEventListener('newcritic:fitdone', function () { bandRule(); });
  if (window.ResizeObserver) {
    var ruleT = 0, rows = document.querySelector('.page-rows');
    if (rows) new ResizeObserver(function () { clearTimeout(ruleT); ruleT = setTimeout(bandRule, 120); }).observe(rows);
  }
  window.addEventListener('scroll', pin, { passive: true });
  window.addEventListener('resize', function () { last = ''; setTimeout(lay, 80); setTimeout(swallowTlm, 160); setTimeout(bandRule, 200); pinned = null; pin(); });
  document.addEventListener('newcritic:fit', function () { setTimeout(lay, 0); setTimeout(swallowTlm, 0); setTimeout(bandRule, 0); });
  window.addEventListener('load', function () { setTimeout(swallowTlm, 350); setTimeout(swallowTlm, 1550); setTimeout(bandRule, 400); setTimeout(bandRule, 1600); });
  setTimeout(swallowTlm, 850);
  setTimeout(bandRule, 900);
  pin();
  window.addEventListener('load', pin);
  window.addEventListener('load', function () { setTimeout(lay, 300); setTimeout(lay, 1500); });
  setTimeout(lay, 800);
  lay();
  // (the band laid again in the same frame whenever the page's head moves main — the masthead's measures written on the
  // root, main's own — not on the next timer: on a visit with the faces already cached the page is shown before the
  // timers came round, and for 0.7s the rows stood 911 up the window and dropped back — "when coming back from the
  // archive, homepage loads with a stutter", 2026-12-15. Only while the page settles: the first few seconds)
  if (window.MutationObserver) {
    var mainEl = document.querySelector('main.has-mega');
    var mo = new MutationObserver(function () { lay(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    if (mainEl) mo.observe(mainEl, { attributes: true, attributeFilter: ['style', 'class'] });
    window.addEventListener('load', function () { setTimeout(function () { mo.disconnect(); }, 4000); });
  }
})();

// (each row's picture and words centred as one between the site's left edge and the side column — "Center image and ink edge
// between the side column and the side of the site", 2026-11-03: the card's own translate, stood down from the ink's measure above)
(function () {
  function centre() {
    var sw = document.querySelector('.latest-rail__hold > .rail-swallow');
    var wide = window.innerWidth >= 1024, swR = sw ? sw.getBoundingClientRect() : null;
    // (the rule between the columns the bird's margin short of it, the same either side — "Margin on the left of bird should match margin on the right",
    // 2026-11-03 — and the rows' room ending 54 short of the rule)
    var ruleX = swR ? Math.round(swR.left - (window.innerWidth - swR.right)) : 0, colL = ruleX ? ruleX - 27 : 0;
    // (the rows' room 54 on into where the rule stood, its border gone, the rows 27 right on it — duo-panel-fit.js PIC_FAR, 2026-12-01)
    if (colL && !/(archive|about)-page/.test(document.body.className)) colL += 54;
    // (the room's ends for the front page's rows: 27 from the window's left, and 54 short of the bird's left tip as it
    // stands at rest, its drawing scaled by --nc-bird-k2 about its box's middle)
    window.__ncRowB = null;
    if (wide && swR && swR.width && colL && !/(archive|about)-page/.test(document.body.className)) {
      var k2B = parseFloat(sw.style.getPropertyValue('--nc-bird-k2')) || 1;
      window.__ncRowB = { L: 27, R: Math.round((swR.left + swR.right) / 2 - k2B * swR.width / 2 - 54) };
    }
    // (the rows' slide stood down for the measure, as the ink's is: read mid-slide they centre on where they were, "Why is this uneven")
    var slid = [].slice.call(document.querySelectorAll('.page-rows > .movement.m--latest > .movement-body > .wrap.wrap--sec'));
    slid.forEach(function (el) { el.style.setProperty('transition', 'none', 'important'); });
    [].slice.call(document.querySelectorAll('.page-rows section.card')).forEach(function (c) {
      var p = c.querySelector('.nc-pic-line'), b = c.querySelector('.swap-body-text');
      var pr = p && p.getBoundingClientRect(), br = b && b.getBoundingClientRect();
      if (!wide || !colL) { if (c.__ncDx) { c.__ncDx = 0; c.style.removeProperty('translate'); } return; }
      if (!pr || !br || !pr.width || !br.width) return;
      // (centred as if the words still ran the 27 they gave up on their far side, so the pictures stay where they stood — "Keep images in place", 2026-11-04: duo-panel-fit.js j.Bd)
      var was = c.__ncDx || 0, L9 = Math.min(pr.left, br.left - 27), R9 = Math.max(pr.right, br.right + 27);
      // (a picture wider than tall holding its far edge where it stood, 27 off the rows' room, the title column out to the room's edge: "grow images wider by 27px and push title columns out by 27px", 2026-11-04; a square or a 4:5 keeps its shape, and its row its centre)
      if (pr.width > pr.height + 1) { L9 = Math.min(L9, pr.left - 27); R9 = Math.max(R9, pr.right + 27); }
      var dx = Math.round((27 + colL) / 2 - (L9 + R9) / 2 + was);
      // (the front page's pictures against the room's ends since, 27 from the window's left or 54 short of the bird, the
      // words on the middle of what is left, as far from the picture as from the room's other end — "Flip top post so image
      // is on the left. I want 54px between bird and largest posts as exists on the other side of the bird. I want equal
      // spacing now between edge of text and edge of image", 2026-12-01: window.__ncRowB; the words 54 off the picture, bandRule)
      var RB = window.__ncRowB;
      // (each on the room's middle since, its picture and its words together — "Postscripts should be centered", "Center all
      // posts", 2026-12-01)
      if (RB) dx = Math.round((RB.L + RB.R) / 2 - (Math.min(pr.left, br.left) + Math.max(pr.right, br.right)) / 2 + was);
      if (Math.abs(dx - was) < 0.5) return;
      c.__ncDx = dx; c.style.setProperty('translate', dx + 'px 0', 'important');
    });
    slid.forEach(function (el) { el.style.removeProperty('transition'); });
    // (style.css THE RULE BETWEEN THE COLUMNS)
    var hold = sw && sw.parentElement;
    if (hold && wide && ruleX) {
      // (the rule on the window now, body > .nc-vr: style.css THE COLUMNS' RULES ON THE WINDOW)
      var vrE = document.querySelector('body > .nc-vr'), vl = ruleX + 'px';
      // (the bird drawn as wide as the column leaves it 54 clear of this rule and of the window's side — "Make the bird the
      // width of 54px from the side and the 54px from the rule", 2026-11-07: its box, which places the rule, left as it is,
      // and its drawing, whose wing and tail tips touch its box's sides, scaled about its middle till it fills that room; style.css THE
      // BIRD 54 FROM THE RULE AND THE SIDE)
      var birdK = ((window.innerWidth - 54) - (ruleX + 1 + 54)) / swR.width;
      if (birdK > 0.5 && birdK < 3 && Math.abs((parseFloat(sw.style.getPropertyValue('--nc-bird-k')) || 1) - birdK) > 0.002) sw.style.setProperty('--nc-bird-k', birdK.toFixed(4));
      // (and 27 in from each of those once The Latest has come — "Shrink bird by 27px on either side when latest appears.
      // Pinned to scroll", 2026-11-07: --nc-bird-k2, the drawing run from the one to the other over The Latest's coming and
      // back as it goes; style.css THE BIRD 27 IN AS THE LATEST COMES)
      var birdK2 = ((window.innerWidth - 67.5) - (ruleX + 1 + 67.5)) / swR.width; // (13.5 in since, not 27 — "Shrink only 13.5 px on either side", 2026-11-07)
      if (birdK2 > 0.3 && birdK2 < 3 && Math.abs((parseFloat(sw.style.getPropertyValue('--nc-bird-k2')) || 1) - birdK2) > 0.002) sw.style.setProperty('--nc-bird-k2', birdK2.toFixed(4));
      if (vrE && vrE.style.marginLeft !== vl) vrE.style.marginLeft = vl;
      var ftE = document.querySelector('body > footer.nc-foot');
      if (ftE && ftE.style.getPropertyValue('--nv-x') !== vl) ftE.style.setProperty('--nv-x', vl);
      // (the rule under the bird 54 from this one and 54 from the site's edge — "Rule between bird and the latest should be 54px from the vertical rule and the site edge", 2026-11-03)
      var rw = (window.innerWidth - ruleX - 108 + 54) + 'px'; // (27 further each way, 27 from each: "Increase all rules by ... 22", "Add 5 more", 2026-11-03; in to 54 and out again, "Move rule in the side column 27px in on either side", "Add 27px back to rule in side column", 2026-11-04)
      if (hold.style.getPropertyValue('--nc-rl-w') !== rw) hold.style.setProperty('--nc-rl-w', rw);
    }
    vrH();
  }
  // (a post's height and 27 past it at each end, the window less the pinned band and two 27s, at the load as well: style.css THE RULE BETWEEN THE COLUMNS)
  function vrH() {
    var hold = document.querySelector('.latest-rail__hold'), band = document.querySelector('main .op-band');
    if (!hold || !band) return;
    // (the bird's way down the window to the middle between the band and the footer's rule at the page's end: "Have the bird move to center when the latest disappears", 2026-11-05; style.css THE BIRD TO THE MIDDLE AS THE LATEST GOES)
    var sw = hold.querySelector(':scope > .rail-swallow'), ft = document.querySelector('body > footer.nc-foot');
    if (!sw || !ft || !ft.offsetHeight) return;
    var br = sw.getBoundingClientRect(), bandH = band.getBoundingClientRect().height, F = ft.offsetHeight;
    var pinned = bandH + (parseFloat(hold.style.getPropertyValue('--rl-swt')) || 0) + (parseFloat(hold.style.getPropertyValue('--rl-swdy')) || 0);
    var e = Math.round((bandH + window.innerHeight - F - br.height) / 2 - pinned) + 'px';
    if (hold.style.getPropertyValue('--nc-bird-end') !== e) hold.style.setProperty('--nc-bird-end', e);
    if (hold.style.getPropertyValue('--nc-foot-h') !== F + 'px') hold.style.setProperty('--nc-foot-h', F + 'px');
    // (The Latest's way down till the footer's rule has its own, which stands --rl-rt over its head)
    var latTop = bandH + (parseFloat(hold.style.getPropertyValue('--rl-pt')) || 0), latRule = Math.abs(parseFloat(hold.style.getPropertyValue('--rl-rt')) || 0);
    var le = Math.round(window.innerHeight - F + latRule + 2 - latTop) + 'px';
    if (hold.style.getPropertyValue('--nc-lat-end') !== le) hold.style.setProperty('--nc-lat-end', le);
    // (the going the coming run backwards — "Why isn't the latest disappering and bird repositioning at the bottom a mirror of the top?
    // Everything mvoes weirdly", 2026-11-05: over the footer's first --op-s The Latest goes down at the speed it came up, by
    // --op-s and --rl-st0, and the bird to the middle, while the hold rides up with the page, made good by the same frames, so
    // each stands still on the window once its going is done and the footer comes on over it; the frames' middle stop is
    // --op-s over the footer's height, which a sheet cannot write, so they are written here; style.css THE GOING THE COMING
    // RUN BACKWARDS)
    // (over the page's last --op-s since the colophon lost its name and stands shorter than that — "Remove the wordmark from
    // the footer", 2026-11-05: the run counted back from the page's end, u, the hold riding up only while the footer
    // comes, its last F; stops where the going starts, where the footer starts and at the end)
    // (The Latest kept for the colophon, no going — "keep the latest for the colophon", 2026-11-05: its frames only ride, lm 0; the bird kept over it too, be 0, as dropped to the middle it sat on The Latest)
    // (and both recentred as the colophon pulls up — "recenter bird and the latest when colophon pulls up", 2026-11-05: over the footer's F they go up by F/2, half the room it takes, lm = be = -F/2)
    var opS = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--op-s')) || 0;
    if (opS > 0 && F > 0) {
      // (The Latest gone again on the colophon — "Have the latest disappear on colophon", 2026-11-06: down over the page's
      // last --op-s as it came up, under the footer's rule at the end, main's clip taking it; and the bird, alone in the
      // column then, to the middle between the band and the footer's rule over the same run — "Yes, centre it": e)
      var run = Math.max(opS, F), lm = parseFloat(le) || 0, be = parseFloat(e) || 0;
      // (and the hold no longer shoved up by the colophon to be pushed back down by the frames — "Glitching with the bird and
      // the latest when colophon lands", 2026-11-05: the two, 69 up and 55.5 down, met a frame apart as a trackpad scrolls;
      // its column now reaches F past the colophon's top, --rail-foot, main clipping it, so the hold stays stuck and the
      // frames carry only the even shift)
      var asd = hold.parentElement;
      if (asd && asd.style.getPropertyValue('--rail-foot') !== -F + 'px') asd.style.setProperty('--rail-foot', -F + 'px');
      // (the bird landed by the time The Latest's rule meets the colophon's — "Have bird land by the time the latest rule hits
      // colophon rule", 2026-11-06: the rule, latTop - latRule at rest, comes down by lm over --op-s as the footer's rule
      // comes up from the window's foot, ih - F + u; they meet at uL, and the bird's run ends there)
      var rule0 = latTop - latRule, ih = window.innerHeight;
      // (both only once the colophon's rule shows — "Only start the latest disappearing/bird move when colophon rule shows
      // up", 2026-11-06: over the footer's F, not the last --op-s)
      var uL = Math.round(Math.min(F - 1, Math.max(0, (rule0 + lm - (ih - F)) / (1 + lm / F))) * 100) / 100;
      var at = function (u, m, R, L) { L = L || 0; var ride = 0, go = u >= R ? 0 : u <= L ? m : m * (R - u) / (R - L); return ((run - u) / run * 100).toFixed(3) + '%{transform:translateY(' + (ride + go).toFixed(2) + 'px)}'; };
      var us = [run, opS, F, uL, 0].filter(function (u, i, a) { return a.indexOf(u) === i; }).sort(function (x, y) { return y - x; });
      var frames = function (m, R, L) { return us.map(function (u) { return at(u, m, R, L); }).join(''); };
      var kf = '@keyframes nc-lat-out{' + frames(lm, F) + '}@keyframes nc-bird-out{' + frames(be, F, uL) + '}';
      if (document.documentElement.style.getPropertyValue('--nc-go-run') !== run + 'px') document.documentElement.style.setProperty('--nc-go-run', run + 'px');
      var ks = document.getElementById('nc-foot-going');
      if (!ks) { ks = document.createElement('style'); ks.id = 'nc-foot-going'; document.head.appendChild(ks); }
      if (ks.textContent !== kf) ks.textContent = kf;
    }
  }
  window.__ncCentre = centre;
  ['load', 'resize', 'newcritic:fitdone', 'newcritic:settled'].forEach(function (ev) { addEventListener(ev, centre, { passive: true }); });
  // (and again once the rows have slid anywhere, which no event says)
  document.addEventListener('transitionend', function (e) { if (e.propertyName === 'transform' && e.target.classList && e.target.classList.contains('wrap--sec')) centre(); }, { passive: true });
  // (the bird's way as well, the footer's height settling with the name's size, read after each fit: a reload at the page's end kept the first reading, 109 for 57, 2026-11-05)
  addEventListener('newcritic:fit', function () { setTimeout(vrH, 0); }, { passive: true });
})();

// (THE PICTURE ANSWERS THE HAND ON THE PICTURE, 2026-11-04 — "Hover should only go when mouse is on image"; anywhere on the post the day before, "when mouse is anywhere on the
// rectangle of the content block"; asked again on the scroll, a post arriving under a still hand; style.css, .nc-lit)
(function () {
  var x = -1, y = -1, pending = false, lit = null, cards = null;
  function within(c) {
    var p = c.querySelector(':scope > .nc-pic-line');
    // (under 1024 no outline is laid, the picture's line drawn on the picture itself: its painted box there — "make the
    // mouse movements on this width the same as would be on the computer", 2026-11-19)
    var a = p ? p.getBoundingClientRect() : window.__ncPicBox ? window.__ncPicBox(c) : null;
    if (!a) return false;
    if (!p) a = { left: a.l, right: a.r, top: a.t, bottom: a.b, width: a.r - a.l };
    // (the picture alone: the title's letters lit it too from 2026-11-04, "hovering the title of post should also engage the image
    //  flip", until "Decouple the title hover from the image hover", 2026-11-15 — the title answers its own :hover, style.css)
    return !!(a.width && x >= a.left && x <= a.right && y >= a.top && y <= a.bottom);
  }
  function run() {
    pending = false;
    if (!cards) cards = [].slice.call(document.querySelectorAll('.page-rows .duo-half--mega'));
    var band = document.querySelector('main .op-band'), hit = null;
    if (x >= 0 && !(band && y < band.getBoundingClientRect().bottom)) {
      for (var i = 0; i < cards.length; i++) if (within(cards[i])) { hit = cards[i]; break; }
    }
    if (hit === lit) return;
    if (lit) lit.classList.remove('nc-lit');
    if (hit) hit.classList.add('nc-lit');
    lit = hit;
  }
  function ask() { if (!pending) { pending = true; requestAnimationFrame(run); } }
  document.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; ask(); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { x = -1; ask(); });
  addEventListener('scroll', function () { if (x >= 0) ask(); }, { passive: true });
})();

// THE LAST POST AS FAR OVER THE FOOT'S RULE AS THE NAME STANDS UNDER IT (2026-11-19 — "Same with last post and footer",
// after "have the distance between the image and the rule match the distance between the nav items and the rule"): under
// 1024 the footer's top is its rule, the name under it by the footer's own air; the footer is drawn up (or let down) so the
// last post's last baseline stands that far over the rule. Read after each fit and each settled resize; written only when
// it moves, so the page's height changing under it asks for nothing more.
(function () {
  var ONE = window.matchMedia('(max-width: 1023.98px)');
  var cx = null, last = null;
  function base(el) {
    var rg = document.createRange(); rg.selectNodeContents(el);
    var r = [].filter.call(rg.getClientRects(), function (x) { return x.width > 0; }).pop();
    if (!r) return -Infinity;
    var cs = getComputedStyle(el);
    cx = cx || document.createElement('canvas').getContext('2d');
    cx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var m = cx.measureText('H');
    return r.top + (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
  }
  function seat() {
    var f = document.querySelector('main.has-mega ~ footer.nc-foot, body > footer.nc-foot');
    if (!f) return;
    if (!ONE.matches) { if (last != null) { f.style.removeProperty('margin-top'); last = null; } return; }
    var nm = [].filter.call(f.querySelectorAll('.nc-foot__name svg'), function (s) { return s.getBoundingClientRect().width > 0; })[0];
    var cards = document.querySelectorAll('.page-rows .duo-half--mega');
    var card = cards[cards.length - 1];
    if (!nm || !card) return;
    var lo = -Infinity;
    [].forEach.call(card.querySelectorAll('.swap-line, .swap-dek-ink, .swap-meta > span'), function (el) {
      if (getComputedStyle(el).visibility === 'hidden') return;
      lo = Math.max(lo, base(el));
    });
    if (!isFinite(lo)) return;
    var mt = parseFloat(f.style.getPropertyValue('margin-top')) || 0;
    var fr = f.getBoundingClientRect();
    var air = nm.getBoundingClientRect().top - fr.top;
    var want = mt + (lo + air) - fr.top;
    if (last != null && Math.abs(want - last) < 0.25) return;
    last = want;
    f.style.setProperty('margin-top', want.toFixed(2) + 'px', 'important');
  }
  addEventListener('newcritic:fit', function () { setTimeout(seat, 0); }, { passive: true });
  addEventListener('newcritic:settled', function () { setTimeout(seat, 0); }, { passive: true });
  addEventListener('resize', function () { setTimeout(seat, 300); }, { passive: true });
  addEventListener('load', function () { setTimeout(seat, 0); });
})();
