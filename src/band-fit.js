// THE FRONT PAGE'S BAND ON THE ARCHIVE AND ABOUT (2026-12-14 — "update archive and about to match new homepage styles",
// "specifically top and bottom bands colophon etc", "Yes, full opening", "Have the date work in the same way"): the band
// seated as tri-fit.js seats the front page's — tlm (--nav-in, --secs-in: the name's ink end, where the tagline lands as the
// name comes in), stem (--nav-x: the tagline's start on the stem of the opening name's T), mid (--tlm-x: the date on the
// middle between the tagline and the nav at the opening; --tlm-xp: on the middle between the tagline and the nav once the
// band has pinned; --tlm-bird: the medallion as big as the band's name's ring; .tlm-tight), medSmall (the medallion under
// 1024) — and the name and the band's medallion lit together under the hand (.is-name-hot). The same code; the front page
// keeps its own copy in tri-fit.js, where the rows' fitting runs with it.
(function () {
  var band = document.querySelector('main.has-mega .op-band');
  if (!band) return;
  var put = function (k, v) { if (band.style.getPropertyValue(k) !== v) band.style.setProperty(k, v); };
  var tlm = function () {
    var nm = band.querySelector(':scope > a.op-tnc'), bd = band.querySelector(':scope > .op-bird');
    if (!nm || !bd) return;
    var ink = function (el) {
      var l = 1e9, r = -1e9;
      [].forEach.call(el.querySelectorAll('path'), function (p) {
        var q = p.getBoundingClientRect();
        if (q.width && getComputedStyle(p.closest('svg')).display !== 'none') { l = Math.min(l, q.left); r = Math.max(r, q.right); }
      });
      [].forEach.call(el.querySelectorAll('svg.tnc-bird--end'), function (sv) {
        var q = sv.getBoundingClientRect();
        if (q.width && getComputedStyle(sv).display !== 'none') { l = Math.min(l, q.left); r = Math.max(r, q.right); }
      });
      return r > l ? { l: l, r: r } : null;
    };
    var bl = band.getBoundingClientRect().left, n = ink(nm), b = ink(bd);
    if (!n) return;
    put('--nav-in', Math.round(n.r - bl) + 'px');
    put('--secs-in', (b ? Math.round(b.r - b.l + 27) : 0) + 'px');
  };
  var stem = function () {
    var sv = [].filter.call(document.querySelectorAll('a.content-name svg'), function (v) { return v.getBoundingClientRect().height; })[0];
    var t = sv && [].filter.call(sv.querySelectorAll('path'), function (q) { return getComputedStyle(q).display !== 'none'; })[0];
    if (!t || !t.isPointInFill || !t.getScreenCTM()) return;
    if (t.__stem == null) {
      var bb = t.getBBox(), y = bb.y + bb.height * 0.7, x;
      for (x = bb.x; x < bb.x + bb.width; x += 0.05) if (t.isPointInFill(new DOMPoint(x, y))) break;
      t.__stem = [x, y];
    }
    var at = new DOMPoint(t.__stem[0], t.__stem[1]).matrixTransform(t.getScreenCTM()).x - band.getBoundingClientRect().left;
    put('--nav-x', (Math.round(at * 2) / 2) + 'px');
  };
  var ring = function () {
    var rb = band.querySelector(':scope > a.op-tnc svg');
    var rh = rb ? rb.getBoundingClientRect().height * 1.1025 : 0;
    if (rh) put('--tlm-bird', (Math.round(rh * 2) / 2) + 'px');
  };
  var mid = function () {
    var tg = band.querySelector(':scope > a.rail-tlm'), nv = band.querySelector('.rail-top__nav'), sc = band.querySelector(':scope > nav.op-secs');
    if (!tg || !nv || !sc || innerWidth < 1024) return;
    // (the opening's place measured only at the page's top, where nothing in the band has slid: the nav at its right
    // slides too, and measured mid-scroll it moved the date's start under the date frame by frame — a stutter as the
    // page scrolled, "About has a little hitch in it", "kind of a stutter as I scroll", 2026-12-15)
    var rest = (window.pageYOffset || 0) <= 0;
    var nr = rest ? nv.getBoundingClientRect().right - (parseFloat(getComputedStyle(nv).translate) || 0) : 0, sl = rest ? sc.getBoundingClientRect().left : 0;
    var x = rest ? Math.round((nr + sl) / 2 - band.getBoundingClientRect().left) + 'px' : band.style.getPropertyValue('--tlm-x');
    if (rest) put('--tlm-x', x);
    var bw = band.getBoundingClientRect().width, ni = parseFloat(band.style.getPropertyValue('--nav-in'));
    var tgl = band.querySelector('.rail-top__nav--tag'), tgw = tgl ? tgl.getBoundingClientRect().width : 0;
    put('--tlm-xp', ni ? Math.round((ni + (tgw ? 27 + tgw : 0) + bw - 27 - sc.getBoundingClientRect().width) / 2) + 'px' : x);
    ring();
    if (!rest) return;
    var tw = tg.firstElementChild ? tg.firstElementChild.getBoundingClientRect().width : 0;
    var tight = sl - nr < tw + 54;
    if (tight !== tg.classList.contains('tlm-tight')) tg.classList.toggle('tlm-tight', tight);
  };
  var medSmall = function () { if (innerWidth < 1024) ring(); };
  (function () {
    var n = 0, set = function () { band.classList.toggle('is-name-hot', n > 0); };
    [].forEach.call(band.querySelectorAll(':scope > a.op-tnc, :scope > a.op-bird, :scope > nav.op-secs > a.op-secs__med'), function (el) {
      el.addEventListener('mouseenter', function () { n++; set(); });
      el.addEventListener('mouseleave', function () { n = Math.max(0, n - 1); set(); });
    });
  })();
  var run = function () { tlm(); stem(); mid(); medSmall(); };
  var midT = false, t = 0;
  // (only back at the top is there anything to measure again — the rest of the scroll moves nothing mid() reads but by
  // sliding it, and its reads each frame forced the page's styles through between the scroll's frames)
  addEventListener('scroll', function () { if (!midT && (window.pageYOffset || 0) <= 0) { midT = true; requestAnimationFrame(function () { midT = false; mid(); }); } }, { passive: true });
  run();
  // (the page opened at the band, the big name scrolled up out of sight above it and still there to scroll back to —
  // "On archive and about, start with just the top band", 2026-12-16: the scroll set once the opening's been measured at
  // the top, again at load while the reader hasn't moved, never over a #link, a way back, or the store)
  var atBand = function () {
    if (location.hash || document.body.classList.contains('store-page')) return;
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'back_forward') return;
    var s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--op-s')) || 0;
    // (at once, not by the sheet's smooth scroll-behavior, which glided it there in sight — "When I click on archive, the
    // page kind of scrolls up to hide the wordmark momentarily on initial load", 2026-12-17)
    if (s > 0 && (window.pageYOffset || 0) < s) scrollTo({ top: s, behavior: 'instant' });
  };
  var moved = false, still = function () { moved = true; };
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) { addEventListener(e, still, { once: true, passive: true }); });
  atBand();
  addEventListener('load', function () { if (!moved) atBand(); });
  addEventListener('load', run);
  addEventListener('newcritic:fitdone', run);
  addEventListener('newcritic:lay', function () { setTimeout(run, 0); });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', run);
  addEventListener('resize', function () { clearTimeout(t); t = setTimeout(run, 150); });
})();
