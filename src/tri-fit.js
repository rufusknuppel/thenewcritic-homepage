// THE TRIPTYCH SEATED AND TRIMMED (2026-12-01; build.js triHtml, style.css THE TRIPTYCH).
// From 1024 up the front page's posts stand as .tri rows: title | picture | text. Two things CSS can't do:
// - SEAT: the list's top on the band's foot, the way the first row stood under it, so the first picture starts at the band's
//   foot. The band is sticky in .op-track, so its place in the track is its top margin.
// - TRIM: each text column holds the paragraphs that fit beside the picture, the last cut at a word with an ellipsis
//   at the column's foot — the column on its middle, nothing clipped.
(function () {
  var list = document.querySelector('main.has-mega .tri-list');
  if (!list) return;
  // (every post as wide as the first — "Make all posts the same width as top post. do this by expanding title and body
  // text columns": the first post's picture shape on the list, each row's side columns making up its own picture's
  // shortfall; style.css ONE WIDTH FOR EVERY POST)
  var first = list.querySelector('.tri');
  if (first) list.style.setProperty('--tri-ar0', first.style.getPropertyValue('--tri-ar') || '1');
  var seat = function () {
    if (innerWidth < 1024) { list.style.removeProperty('margin-top'); return; }
    var band = document.querySelector('main.has-mega .op-band'), track = band && band.offsetParent;
    if (!band || !track) return;
    var cur = parseFloat(list.style.marginTop) || 0;
    var at = list.getBoundingClientRect().top - track.getBoundingClientRect().top - cur;
    // (its place in the track by its own margin, not offsetTop: a stuck band's offsetTop carries the stick, and the list
    // was thrown thousands down once the reader had scrolled; the band is the track's one child)
    var bs = getComputedStyle(band), ts = getComputedStyle(track);
    var mt = Math.round(parseFloat(ts.paddingTop) + parseFloat(ts.borderTopWidth) + parseFloat(bs.marginTop) + band.offsetHeight - at);
    if (mt !== cur) list.style.marginTop = mt + 'px';
  };
  var trim = function () {
    if (innerWidth < 1024) return;
    [].forEach.call(list.querySelectorAll('.tri-body'), function (b) {
      var more = b.querySelector('.tri-more');
      if (!b.__src) b.__src = [].map.call(b.querySelectorAll('p:not(.tri-more)'), function (p) { return p.innerHTML; });
      var room = b.parentElement.querySelector('.tri-pic'); // (the box, not the img: a zoom's scale would count)
      var H = room ? room.getBoundingClientRect().height : 0;
      // (an upright contra's text as tall as its title column, the picture sliding only that far — "On contras, only
      // shift the image down to the bottom of the title box", 2026-12-02; --head-h, style.css)
      var up = b.closest('.tri-row--3 > .tri');
      if (up) {
        var hh = Math.round(up.querySelector('.tri-head').getBoundingClientRect().height);
        if (up.style.getPropertyValue('--head-h') !== hh + 'px') up.style.setProperty('--head-h', hh + 'px');
        H = Math.min(H, hh);
      }
      if (!H) return;
      var key = H + 'x' + b.clientWidth + (document.fonts ? document.fonts.status : '');
      if (b.__key === key) return;
      b.__key = key;
      [].forEach.call(b.querySelectorAll('p:not(.tri-more)'), function (p) { p.remove(); });
      b.style.removeProperty('line-height');
      var bcs = getComputedStyle(b), pad = parseFloat(bcs.paddingTop) + parseFloat(bcs.paddingBottom);
      // (in two columns — the full-width posts since "Have two columns for the body text" — the text fits while its last
      // line stays inside the column box: down the first column, on into the second, none spilling into a third)
      var cols = parseInt(bcs.columnCount, 10) > 1;
      var fits = function () {
        var ps = b.querySelectorAll('p');
        if (!ps.length) return true;
        if (cols) {
          var br = b.getBoundingClientRect(), rs = ps[ps.length - 1].getClientRects(), z = rs[rs.length - 1];
          return !z || (z.right <= br.right - parseFloat(bcs.paddingRight) + 0.5 && z.bottom <= br.bottom - parseFloat(bcs.paddingBottom) + 0.5);
        }
        return ps[ps.length - 1].getBoundingClientRect().bottom - ps[0].getBoundingClientRect().top <= H - pad - 2;
      };
      for (var i = 0; i < b.__src.length; i++) {
        var p = document.createElement('p');
        p.innerHTML = b.__src[i];
        b.insertBefore(p, more);
        if (fits()) continue;
        // (the paragraph that won't fit runs on to the column's foot, cut at a word — or goes, if under a dozen words fit)
        var words = p.textContent.split(/\s+/), lo = 1, hi = words.length;
        while (lo < hi) { var mid = (lo + hi + 1) >> 1; p.textContent = words.slice(0, mid).join(' ') + '…'; if (fits()) lo = mid; else hi = mid - 1; }
        // (the column filled to the picture's foot since — "I want body text to go from the top to the bottom of the
        // image": the cut paragraph keeps what fits, however little)
        p.textContent = words.slice(0, lo).join(' ').replace(/[,;:.—–-]+$/, '') + '…';
        if (!fits()) p.remove(); // (not even a word of it fits: the column ends on the paragraph before)
        break;
      }
      // (the fraction of a line left at the foot shared out as leading, so the last baseline sits on the picture's foot:
      // n lines open by d each move the foot (n - 1)·d, the first and last lines' trimmed halves taking the rest)
      var ps = b.querySelectorAll('p'), LH = parseFloat(getComputedStyle(b).lineHeight);
      if (ps.length && LH && !cols) {
        var n = 0;
        [].forEach.call(ps, function (q) { n += Math.ceil(q.getBoundingClientRect().height / LH - 1e-3); });
        var lh = LH;
        for (var k = 0; k < 2 && n > 1; k++) {
          var tall = ps[ps.length - 1].getBoundingClientRect().bottom - ps[0].getBoundingClientRect().top;
          lh += (H - pad - tall) / (n - 1);
          b.style.lineHeight = lh + 'px';
        }
        // (a text too short to reach the foot keeps its own leading, from the picture's top, rather than opening wide)
        if (lh > LH + 1.5) b.style.removeProperty('line-height');
      }
    });
  };
  // (THE ENDS SHIFT IN FOR THE NAME AND THE BIRD — "Keep shift", "But shift in, Have the wordmark appear on the left
  // and bird on the right", 2026-12-01: the nav at 27 from the left and the five at 27 from the right at the opening;
  // as the band pins the name comes in at the left, 27 in, and the bird at the right, 27 in, and the two slide in to
  // stand 27 off them — --nav-in, the name's ink end, and --secs-in, the bird's ink width and 27; style.css)
  var tlm = function () {
    var band = document.querySelector('main.has-mega .op-band');
    var nm = band && band.querySelector(':scope > a.op-tnc'), bd = band && band.querySelector(':scope > .op-bird');
    if (!nm || !bd) return;
    var ink = function (el) {
      var l = 1e9, r = -1e9;
      [].forEach.call(el.querySelectorAll('path'), function (p) {
        var q = p.getBoundingClientRect();
        if (q.width && getComputedStyle(p.closest('svg')).display !== 'none') { l = Math.min(l, q.left); r = Math.max(r, q.right); }
      });
      return r > l ? { l: l, r: r } : null;
    };
    var bl = band.getBoundingClientRect().left, n = ink(nm), b = ink(bd);
    if (!n) return;
    // (no bird at the right since — "Remove the bird from the right": the five land at 27 from the right, as the name
    // does at the left)
    var navIn = Math.round(n.r - bl), secsIn = b ? Math.round(b.r - b.l + 27) : 0;
    if (band.style.getPropertyValue('--nav-in') !== navIn + 'px') band.style.setProperty('--nav-in', navIn + 'px');
    if (band.style.getPropertyValue('--secs-in') !== secsIn + 'px') band.style.setProperty('--secs-in', secsIn + 'px');
  };
  // (the nav's start on the left edge of the stem of the opening name's T — "I'd like the nav to be lined up with the
  // left edge of the stem of the t": the stem found once in the drawing's own units, by a run across the T under its
  // bar, then put on the page each time, --nav-x; style.css THE NAV ON THE T)
  var stem = function () {
    var band = document.querySelector('main.has-mega .op-band');
    var sv = [].filter.call(document.querySelectorAll('main.has-mega a.content-name svg'), function (v) { return v.getBoundingClientRect().height; })[0];
    var t = sv && [].filter.call(sv.querySelectorAll('path'), function (q) { return getComputedStyle(q).display !== 'none'; })[0];
    if (!band || !t || !t.isPointInFill || !t.getScreenCTM()) return;
    if (t.__stem == null) {
      var bb = t.getBBox(), y = bb.y + bb.height * 0.7, x;
      for (x = bb.x; x < bb.x + bb.width; x += 0.05) if (t.isPointInFill(new DOMPoint(x, y))) break;
      t.__stem = [x, y];
    }
    var at = new DOMPoint(t.__stem[0], t.__stem[1]).matrixTransform(t.getScreenCTM()).x - band.getBoundingClientRect().left;
    var v = (Math.round(at * 2) / 2) + 'px';
    if (band.style.getPropertyValue('--nav-x') !== v) band.style.setProperty('--nav-x', v);
  };
  // (the tagline on the middle of the room between the nav's end and the five's start, kept there as the nav slides,
  // and out where it won't stand 27 clear of both — "Add The Young American's Magazine in dek font between the nav and
  // section titles"; style.css THE TAGLINE BETWEEN THE NAV AND THE FIVE)
  var mid = function () {
    var band = document.querySelector('main.has-mega .op-band');
    var tg = band && band.querySelector(':scope > a.rail-tlm'), nv = band && band.querySelector('.rail-top__nav'), sc = band && band.querySelector(':scope > nav.op-secs');
    if (!tg || !nv || !sc || innerWidth < 1024) return;
    var nr = nv.getBoundingClientRect().right, sl = sc.getBoundingClientRect().left;
    var x = Math.round((nr + sl) / 2 - band.getBoundingClientRect().left) + 'px';
    if (band.style.getPropertyValue('--tlm-x') !== x) band.style.setProperty('--tlm-x', x);
    var tw = tg.firstElementChild ? tg.firstElementChild.getBoundingClientRect().width : 0;
    var tight = sl - nr < tw + 54;
    if (tight !== tg.classList.contains('tlm-tight')) tg.classList.toggle('tlm-tight', tight);
  };
  // (the posts from 27 to 27 — "Expand the title columns and images to stretch from 27px from the left and right of the
  // site": the first post's title column and picture, unscaled, against the room between the 27s, --tri-k)
  var span = function () {
    var t = list.querySelector('.tri');
    if (!t || innerWidth < 1024) { list.style.removeProperty('--tri-k'); return; }
    // (the first post's width unscaled, from a probe laid out by the same sum — the first post's own boxes no longer
    // tell it since its picture went to half the row, "Make top image half the width of the post")
    var k = parseFloat(list.style.getPropertyValue('--tri-k')) || 1;
    var pr = document.createElement('div');
    pr.style.cssText = 'position:absolute;visibility:hidden;height:0;width:calc(var(--tri-s) + min(var(--tri-h) * var(--tri-ar0, 1), var(--tri-room)) + 27px)';
    list.appendChild(pr);
    var w0 = pr.getBoundingClientRect().width, room = t.clientWidth - 54;
    pr.remove();
    if (!(w0 > 0) || !(room > 0)) return;
    var nk = Math.max(1, room / w0);
    if (Math.abs(nk - k) > 1e-4) list.style.setProperty('--tri-k', nk.toFixed(5));
  };
  span();
  // (the band's date the reader's own day, as the metas write it, 12.2.26 — "Add back the date in neue", 2026-12-02)
  var dg = document.querySelector('main.has-mega .op-band > a.rail-tlm--date > .rail-tlm__g');
  if (dg) dg.textContent = new Date().toLocaleDateString('en-US', { year: '2-digit', month: 'numeric', day: 'numeric' }).replace(/\//g, '.');
  // (the band's middle the date at the opening and, once the band's name has come in, the name of the section under
  // its foot — "Over each section, i'd like the date to change to The Latest Essays. Postscript. Contra. Or Editors'
  // Picks", 2026-12-02; each row's data-band, build.js)
  var dateText = dg ? dg.textContent : '';
  var tncEl = document.querySelector('main.has-mega .op-band > a.op-tnc');
  // (all the sections' names in a line, the one under the band's foot teal — "Display the Latest postscript, etc. all
  // together, and highlight the current with teal", 2026-12-03; the names in the rows' order, each once)
  var bandNames = [];
  [].forEach.call(list.querySelectorAll(':scope > [data-band]'), function (r) { var n = r.getAttribute('data-band'); if (bandNames.indexOf(n) < 0) bandNames.push(n); });
  var bandKey = null;
  var label = function () {
    if (!dg) return;
    var cur = null;
    if (innerWidth >= 1024 && tncEl && +getComputedStyle(tncEl).opacity > 0.5) {
      cur = bandNames[0] || '';
      // (the section whose row holds the middle of the room between the bands, so a row set there by its name reads as
      // its own — "When sections are pressed at top…", 2026-12-03; it was the row under the top band's foot)
      var rm = secRoom(), line = (rm[0] + rm[1]) / 2, rows = list.querySelectorAll(':scope > [data-band]');
      for (var i = 0; i < rows.length; i++) { if (rows[i].getBoundingClientRect().top <= line) cur = rows[i].getAttribute('data-band'); else break; }
    }
    if (cur === bandKey) return;
    var was = bandKey; bandKey = cur;
    if (cur === null) { dg.textContent = dateText; dg.classList.remove('rail-tlm__g--secs'); ['font-size', 'translate', 'width', 'column-gap'].forEach(function (q) { dg.style.removeProperty(q); }); mid(); return; }
    if (was === null) {
      dg.textContent = '';
      bandNames.forEach(function (n, k) {
        if (k) { var d = document.createElement('span'); d.className = 'rail-tlm__dot'; d.textContent = '\u00a0\u00b7\u00a0'; dg.appendChild(d); }
        var e = document.createElement('span'); e.className = 'rail-tlm__sec'; e.textContent = n; e.setAttribute('role', 'link'); e.tabIndex = 0; dg.appendChild(e);
      });
      dg.classList.add('rail-tlm__g--secs');
      mid();
    }
    [].forEach.call(dg.querySelectorAll('.rail-tlm__sec'), function (e) { e.classList.toggle('is-on', e.textContent === cur); });
    if (was === null) fitSecs();
  };
  // (a name takes the reader to its section's first row, set just under the band — "Should take you to different
  // rows", 2026-12-03; the line itself is the band's link to the top, so a name's click stops that)
  var secRoom = function () {
    var foot = tncEl ? tncEl.parentElement.getBoundingClientRect().bottom : 69;
    var pb = document.querySelector('body > p.party-banner'), pr = pb && pb.getBoundingClientRect();
    return [foot, pr && pr.height && pr.top > foot ? pr.top : innerHeight];
  };
  var goSec = function (e) {
    var el = e.target.closest && e.target.closest('.rail-tlm__sec');
    if (!el || !dg || !dg.contains(el)) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation();
    var rows = list.querySelectorAll(':scope > [data-band]'), to = null;
    for (var i = 0; i < rows.length; i++) if (rows[i].getAttribute('data-band') === el.textContent) { to = rows[i]; break; }
    if (!to) return;
    // (the row on the middle of the room between the top band and the bottom one — "When sections are pressed at top,
    // should jump to show the row, vertically centered between top band and bottom band", 2026-12-03; a row taller than
    // the room set at its top)
    var room = secRoom(), r = to.getBoundingClientRect();
    var at = r.height <= room[1] - room[0] ? (room[0] + room[1]) / 2 - r.height / 2 : room[0];
    // (never above where the band pins, --op-s, or the names would give way to the date: the first row stops there)
    var opS = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--op-s')) || 0;
    scrollTo({ top: Math.max(Math.ceil(opS) + 1, Math.round(r.top + scrollY - at)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  if (dg) { dg.addEventListener('click', goSec, true); dg.addEventListener('keydown', goSec, true); }
  // (the names spread evenly over the room between the wordmark and the nav, the same space before the first, between
  // each and after the last, no dots — "Have them spread out evenly between nav and wordmark, no dots", 2026-12-03;
  // set smaller where the names wouldn't keep 18 apart)
  var fitSecs = function () {
    if (!dg || !dg.classList.contains('rail-tlm__g--secs')) return;
    var sc = document.querySelector('main.has-mega .op-band > nav.op-secs');
    if (!tncEl || !sc) return;
    ['font-size', 'translate', 'width', 'column-gap'].forEach(function (q) { dg.style.removeProperty(q); });
    var L = tncEl.getBoundingClientRect().right, R = sc.getBoundingClientRect().left, room = R - L;
    var secs = dg.querySelectorAll('.rail-tlm__sec, .rail-tlm__dot'), gap = 54;
    var words = function () { var w = 0; [].forEach.call(secs, function (e) { w += e.getBoundingClientRect().width; }); return w; };
    for (var n = 0, w = words(); n < 2 && w + gap > room; n++, w = words()) {
      var fs = parseFloat(getComputedStyle(dg).fontSize);
      dg.style.setProperty('font-size', (fs * (room - gap) / w).toFixed(2) + 'px', 'important');
    }
    // (the names a dot apart again, as a post's date and section are, on the room's middle — "Space again with dots like
    // the date/section", 2026-12-03)
    dg.style.setProperty('width', Math.floor(room) + 'px', 'important');
    var r = dg.getBoundingClientRect();
    dg.style.setProperty('translate', (Math.round((L - r.left) * 2) / 2) + 'px 0', 'important');
  };
  // (a postscript's face on the middle of its picture, as near as the picture's edges let it — "Keep faces centered on
  // postscripts", 2026-12-02: object-position as a share of the overhang, from the file's own size and the face's place
  // in it, data-face, build.js)
  var faces = function () {
    [].forEach.call(list.querySelectorAll('img[data-face]'), function (im) {
      if (!im.naturalWidth) { if (!im.__fw) { im.__fw = 1; im.addEventListener('load', faces); } return; }
      var f = im.getAttribute('data-face').split(' ').map(Number), r = im.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var k = Math.max(r.width / im.naturalWidth, r.height / im.naturalHeight), W = im.naturalWidth * k, H = im.naturalHeight * k;
      var at = function (n, box, fr) { return n - box > 0.5 ? Math.min(1, Math.max(0, (n * fr - box / 2) / (n - box))) : 0.5; };
      var v = (at(W, r.width, f[0]) * 100).toFixed(1) + '% ' + (at(H, r.height, f[1]) * 100).toFixed(1) + '%';
      if (im.style.objectPosition !== v) im.style.setProperty('object-position', v, 'important');
    });
  };
  var run = function () { span(); trim(); seat(); tlm(); stem(); mid(); label(); fitSecs(); faces(); };
  var midT = false;
  addEventListener('scroll', function () { if (!midT) { midT = true; requestAnimationFrame(function () { midT = false; mid(); label(); }); } }, { passive: true });
  // (the arrow on a picture slides it over the title and brings out the text under it, and back — "Tuck the body column
  // under the image. Have an arrow on the image that causes it to slide"; style.css THE TEXT TUCKED UNDER THE PICTURE)
  list.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.tri-arrow');
    if (!a) return;
    var t = a.closest('.tri'), open = !t.classList.contains('tri--open');
    t.classList.toggle('tri--open', open);
    t.classList.toggle('tri--shut', !open); // (the arrow's hop back, only once it has been opened)
    // (no hover on the picture till the slide is over)
    t.classList.add('tri--moving');
    var mv = t.querySelector('.tri-mover'), done = function (ev) {
      if (ev && (ev.target !== mv || ev.propertyName !== 'transform')) return;
      mv.removeEventListener('transitionend', done); clearTimeout(t.__mvT); t.classList.remove('tri--moving');
    };
    if (mv) { mv.addEventListener('transitionend', done); clearTimeout(t.__mvT); t.__mvT = setTimeout(done, 900); }
    a.setAttribute('aria-expanded', open ? 'true' : 'false');
    a.setAttribute('aria-label', open ? 'Back to the title' : 'Read the opening');
  });
  run();
  addEventListener('load', run);
  addEventListener('newcritic:fitdone', run);
  addEventListener('newcritic:fitseated', run);
  // (the fit passes may well have run before this script, and they move the band's track after: re-seat whenever it
  // or the band changes size, and once the window has been still a while)
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { seat(); });
    var bd = document.querySelector('main.has-mega .op-band');
    if (bd) { ro.observe(bd); if (bd.offsetParent) ro.observe(bd.offsetParent); }
  }
  [300, 1000, 2500].forEach(function (ms) { setTimeout(run, ms); });
  // (arriving at a section from another page — the band's five, ./#tri-essays — the opening's own scroll to the top runs
  // after the browser's jump: go to the post once the page has settled, under the pinned band, then leave the hand be)
  var want = /^#tri-[a-z]+$/.test(location.hash) ? document.getElementById(location.hash.slice(1)) : null;
  if (want) {
    // (the page still grows and shifts as it settles: go again a few times in the first seconds, till the hand moves)
    var held = false;
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { addEventListener(ev, function () { held = true; }, { passive: true, once: true }); });
    var go = function () {
      if (held) return;
      run();
      var html = document.documentElement, sb = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      want.scrollIntoView({ block: 'start' });
      html.style.scrollBehavior = sb;
    };
    addEventListener('newcritic:fitseated', function () { setTimeout(go, 50); });
    [600, 1500, 3000, 5000].forEach(function (ms) { setTimeout(go, ms); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  var t = 0;
  addEventListener('resize', function () { clearTimeout(t); t = setTimeout(run, 150); });
})();
