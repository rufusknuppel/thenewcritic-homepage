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
  var fontGen = 0;
  // (every contra row as tall as the tallest: a title that takes two lines made its row a line taller than the next,
  // each row standing to its own tallest title column — "Why are first row on contras shorter than the second?",
  // 2026-12-14. Each contra's title column is let go to its own height, and then all of them are held at the tallest,
  // their words centred in it as before; under 1024 the rows stand as they are)
  var evenC = function () {
    var hs = list.querySelectorAll('.tri-row--3 > .tri > .tri-head');
    if (!hs.length) return;
    var i, m = 0;
    for (i = 0; i < hs.length; i++) hs[i].style.minHeight = '';
    if (innerWidth < 1024) return;
    for (i = 0; i < hs.length; i++) m = Math.max(m, hs[i].getBoundingClientRect().height);
    m = Math.ceil(m) + 'px';
    for (i = 0; i < hs.length; i++) hs[i].style.minHeight = m;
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
      var key = H + 'x' + b.clientWidth + (document.fonts ? document.fonts.status : '') + fontGen;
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
      // (the lines keep their one leading; what room is left over at the foot — under a line's worth, or more where the
      // text is short — goes half over the text and half under it — "I don't want spacing between lines in body text
      // to vary. I want slack to be distributed above and below if neede", 2026-12-07; it was shared out as leading)
      var ps = b.querySelectorAll('p');
      if (ps.length && !cols) {
        var tall = ps[ps.length - 1].getBoundingClientRect().bottom - ps[0].getBoundingClientRect().top;
        var slack = Math.max(0, H - pad - tall);
        ps[0].style.setProperty('margin-top', (slack / 2).toFixed(2) + 'px', 'important');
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
      // (the ringed bird's ink its ring, the svg's own box — the medallion at CRITIC's end, "Move medallion to the end of
      // CRITIC", 2026-12-13)
      [].forEach.call(el.querySelectorAll('svg.tnc-bird--end'), function (sv) {
        var q = sv.getBoundingClientRect();
        if (q.width && getComputedStyle(sv).display !== 'none') { l = Math.min(l, q.left); r = Math.max(r, q.right); }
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
    // (the tagline's right where it rests at the opening, its slide taken off, so the date's start holds still and the
    // two move and land together — "date and tagline should move and land together", 2026-12-13)
    // (measured only at the page's top: the nav at its right slides as well, and measured mid-scroll it moved the date's
    // start under the date frame by frame — "kind of a stutter as I scroll", 2026-12-15; band-fit.js the same)
    var rest = (window.pageYOffset || 0) <= 0;
    var nr = rest ? nv.getBoundingClientRect().right - (parseFloat(getComputedStyle(nv).translate) || 0) : 0, sl = rest ? sc.getBoundingClientRect().left : 0;
    var x = rest ? Math.round((nr + sl) / 2 - band.getBoundingClientRect().left) + 'px' : band.style.getPropertyValue('--tlm-x');
    if (rest && band.style.getPropertyValue('--tlm-x') !== x) band.style.setProperty('--tlm-x', x);
    // (and where it rests in the pinned band: the middle of the room between the band's name and the nav at its 27 —
    // "date should move to sit between nav and wordmark in resting band"; style.css nc-tlm-pin)
    var bw = band.getBoundingClientRect().width, ni = parseFloat(band.style.getPropertyValue('--nav-in'));
    // (the tagline beside the name since, so the room starts 27 after the tagline — "Have the young amercian magazine
    // slide over and sit to the right of the wordmark", 2026-12-13)
    var tgl = band.querySelector('.rail-top__nav--tag'), tgw = tgl ? tgl.getBoundingClientRect().width : 0;
    var xp = ni ? Math.round((ni + (tgw ? 27 + tgw : 0) + bw - 27 - sc.getBoundingClientRect().width) / 2) + 'px' : x;
    if (band.style.getPropertyValue('--tlm-xp') !== xp) band.style.setProperty('--tlm-xp', xp);
    // (the medallion at the nav's right (in the date's place at first) as big as the band's name's ring — "Replace the date with the medallion in
    // the top band", 2026-12-13)
    // (the ring 1.1025 of the name's capital, as it stood in the name — the name's own ring gone since, "Sorry I mean top")
    var rb = band.querySelector(':scope > a.op-tnc svg');
    var rh = rb ? rb.getBoundingClientRect().height * 1.1025 : 0;
    if (rh) { var bs = (Math.round(rh * 2) / 2) + 'px'; if (band.style.getPropertyValue('--tlm-bird') !== bs) band.style.setProperty('--tlm-bird', bs); }
    if (!rest) return;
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
  if (dg && dg.querySelector('svg')) dg = null; // (the medallion in the date's place, 2026-12-13)
  if (dg) dg.textContent = new Date().toLocaleDateString('en-US', { year: '2-digit', month: 'numeric', day: 'numeric' }).replace(/\//g, '.');
  // (the band's middle the date at the opening and, once the band's name has come in, the name of the section under
  // its foot — "Over each section, i'd like the date to change to The Latest Essays. Postscript. Contra. Or Editors'
  // Picks", 2026-12-02; each row's data-band, build.js)
  var dateText = dg ? dg.textContent : '';
  var label = function () {
    if (!dg) return;
    var t = dateText;
    // (the date alone, at every scroll — "Have the date stay in the middle, not the rotating sections", 2026-12-08;
    // the section's name came in over each row before)
    if (dg.textContent !== t) { dg.textContent = t; mid(); }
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
  // (the band's name and its medallion under the hand together, as the opening name and its medallion are — "Should
  // hover with the wordmark like the top", 2026-12-13: the two are apart in the band, so a hand on either marks the
  // band, .is-name-hot, and style.css turns both)
  (function () {
    var band = document.querySelector('main.has-mega .op-band');
    if (!band) return;
    var n = 0, set = function () { band.classList.toggle('is-name-hot', n > 0); };
    // (the medallion in the band's nav since the bird left the name — "Want wordmark and medallion to hover together in
    // band too", 2026-12-14)
    [].forEach.call(band.querySelectorAll(':scope > a.op-tnc, :scope > a.op-bird, :scope > nav.op-secs > a.op-secs__med'), function (el) {
      el.addEventListener('mouseenter', function () { n++; set(); });
      el.addEventListener('mouseleave', function () { n = Math.max(0, n - 1); set(); });
    });
  })();
  // (every postscript's and contra's title at one size, the smallest any of them takes by its own rules, so none is
  // bigger than another — "Keep all postscript and contra titles the same size"; style.css --pc-fs)
  var same = function () {
    // (on a phone the essays' titles join them, every title on the page at the one size — "On phone widths, contra and
    // postscript titles render at different size than the essays. keep them the same", 2026-12-15; .tri-list--one-fs,
    // style.css)
    var one = innerWidth < 700;
    list.classList.toggle('tri-list--one-fs', one);
    var ts = [].filter.call(list.querySelectorAll(one ? '.tri--postscript a.tri-title, .tri--contra a.tri-title, .tri--essay a.tri-title' : '.tri--postscript a.tri-title, .tri--contra a.tri-title'), function (t) { return t.offsetWidth; });
    if (list.style.getPropertyValue('--pc-fs')) list.style.removeProperty('--pc-fs');
    var m = Infinity;
    ts.forEach(function (t) { var f = parseFloat(getComputedStyle(t).fontSize); if (f < m) m = f; });
    if (!isFinite(m)) return;
    // (a fifth larger than the smallest, and back down a step at a time till every
    // line stands inside its title's box — "Postscritpt and contra titles should be larger", 2026-12-13)
    var fits = function () {
      return ts.every(function (t) {
        var b = t.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(t);
        return [].every.call(rg.getClientRects(), function (r) { return r.left >= b.left - 0.5 && r.right <= b.right + 0.5; });
      });
    };
    var f = m * 1.2;
    for (;;) {
      list.style.setProperty('--pc-fs', (Math.floor(f * 100) / 100) + 'px');
      if (f <= m || fits()) break;
      f = Math.max(m, f * 0.96);
    }
  };
  // (the author and the date on one line, a dot between — "Move the author beside the date under the kicker",
  // 2026-12-14; a line too long for its column, as at 1024, breaks at the dot instead: .tri-by--two hides the dot and
  // sets the date on a line of its own, style.css. All the class writes first, then one read, then the writes.)
  var meta = function () {
    var ps = [].slice.call(list.querySelectorAll('.tri-head > p.tri-by'));
    ps = ps.filter(function (p) { return p.querySelector('.tri-by__dot'); });
    ps.forEach(function (p) { p.classList.remove('tri-by--two'); });
    var two = ps.filter(function (p) {
      var h = p.getBoundingClientRect().height, lh = parseFloat(getComputedStyle(p).lineHeight) || 20;
      return h > lh * 1.5;
    });
    two.forEach(function (p) { p.classList.add('tri-by--two'); });
  };
  // (under 1024 the band's medallion at its right, as big against the band's name as it is above 1024, 1.1025 of the
  // name's capital — "On tablet and phone, have the medallion displayed on the right with the nav items centered between
  // the wordmark and the medallion", 2026-12-14; mid() sets it from 1024 up)
  var medSmall = function () {
    if (innerWidth >= 1024) return;
    var band = document.querySelector('main.has-mega .op-band');
    var rb = band && band.querySelector(':scope > a.op-tnc svg');
    var rh = rb ? rb.getBoundingClientRect().height * 1.1025 : 0;
    if (rh) { var bs = (Math.round(rh * 2) / 2) + 'px'; if (band.style.getPropertyValue('--tlm-bird') !== bs) band.style.setProperty('--tlm-bird', bs); }
  };
  var run = function () { meta(); span(); same(); evenC(); trim(); seat(); tlm(); stem(); mid(); label(); faces(); medSmall(); };
  var midT = false;
  addEventListener('scroll', function () { if (!midT) { midT = true; requestAnimationFrame(function () { midT = false; if ((window.pageYOffset || 0) <= 0) mid(); label(); }); } }, { passive: true });
  // (no picture lights under a still hand while the page scrolls past it — "Find any easy wins and clean up to make the
  // site run quicker and more smoothly", 2026-12-14: each picture going under the pointer mid-scroll took the grey and the
  // teal sheet laid on by screen, a .3s repaint of the whole picture, frame after frame; a clear sheet over the window
  // while the page moves, gone 150ms after it stops, keeps the hover for a hand that moves. Its own hidden flag only,
  // so showing it restyles nothing else; a hand that has no hover keeps the page as it was)
  if (window.matchMedia && matchMedia('(hover: hover)').matches) {
    var veil = document.createElement('div'), veilT = 0;
    veil.className = 'nc-scroll-veil'; veil.hidden = true; veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);
    addEventListener('scroll', function () {
      if (veil.hidden) veil.hidden = false;
      clearTimeout(veilT); veilT = setTimeout(function () { veil.hidden = true; }, 150);
    }, { passive: true });
  }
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
  // (a face that comes in late — an italic first met in a preview — reflows the text: the previews are fitted again)
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { fontGen++; run(); });
  var t = 0;
  addEventListener('resize', function () { clearTimeout(t); t = setTimeout(run, 150); });
})();
