// THE TRIPTYCH SEATED AND TRIMMED (2026-12-01; build.js triHtml, style.css THE TRIPTYCH).
// From 1024 up the front page's posts stand as .tri rows: title | picture | text. Two things CSS can't do:
// - SEAT: the list's top on the band's foot, the way the first row stood under it, so the first picture starts at the band's
//   foot. The band is sticky in .op-track, so its place in the track is its top margin.
// - TRIM: each text column holds the paragraphs that fit beside the picture, the last cut at a word with an ellipsis
//   at the column's foot — the column on its middle, nothing clipped.
(function () {
  var list = document.querySelector('main.has-mega .tri-list');
  if (!list) return;
  var seat = function () {
    if (innerWidth < 1024) { list.style.removeProperty('margin-top'); return; }
    var band = document.querySelector('main.has-mega .op-band'), track = band && band.offsetParent;
    if (!band || !track) return;
    var cur = parseFloat(list.style.marginTop) || 0;
    var at = list.getBoundingClientRect().top - track.getBoundingClientRect().top - cur;
    // (its place in the track by its own margin, not offsetTop: a stuck band's offsetTop carries the stick, and the list
    // was thrown thousands down once the reader had scrolled; the band is the track's one child)
    var bs = getComputedStyle(band), ts = getComputedStyle(track);
    // (with the band over the name since — "Move nav and sections above the top wordmark. Have posts pull over wordmark",
    // 2026-12-01 — the list's top 27 under the name, which stands held under the band, style.css THE BAND OVER THE NAME)
    // (the name's ink right under the band since — "Have the wordmark start right underneath top band": its box rides
    // 27 up, its own top room, so the list goes from where the box stands, not the band's foot)
    var cn = document.querySelector('main.has-mega a.content-name'), cs = cn && getComputedStyle(cn);
    // (the round letters stand a little over the flat ones' tops — "Cs are getting cut off": the name down by that much,
    // --cn-over, so the C's crowns clear the band's foot)
    var held = function (c) { return c && c.animationName.indexOf('nc-cn-ride') >= 0; };
    var overN = 0;
    if (held(cs)) {
      // (the window's top in main, for the name's riding box — style.css THE BAND OVER THE NAME)
      var main = cn.offsetParent, cy = main ? -Math.round(main.getBoundingClientRect().top + scrollY) + 'px' : '';
      if (cy && cn.style.getPropertyValue('--cn-y') !== cy) cn.style.setProperty('--cn-y', cy);
      var top = 1e9, inkTop = 1e9;
      [].forEach.call(cn.querySelectorAll('svg'), function (sv) {
        var r = sv.getBoundingClientRect();
        if (!r.height) return;
        top = Math.min(top, r.top);
        [].forEach.call(sv.querySelectorAll('path'), function (pa) { if (getComputedStyle(pa).display !== 'none') inkTop = Math.min(inkTop, pa.getBoundingClientRect().top); });
      });
      var over = top < 1e9 && inkTop < 1e9 ? Math.max(0, Math.ceil(top - inkTop)) + 'px' : '';
      if (over && cn.style.getPropertyValue('--cn-over') !== over) cn.style.setProperty('--cn-over', over);
      overN = parseFloat(over) || 0;
    }
    // (the box's top 27 over the band's foot, less the C's rise: the list 27 under its foot)
    var under = held(cs) ? cn.offsetHeight + overN : 0;
    var mt = Math.round(parseFloat(ts.paddingTop) + parseFloat(ts.borderTopWidth) + parseFloat(bs.marginTop) + band.offsetHeight + under - at);
    if (mt !== cur) list.style.marginTop = mt + 'px';
  };
  var trim = function () {
    if (innerWidth < 1024) return;
    [].forEach.call(list.querySelectorAll('.tri-body'), function (b) {
      var more = b.querySelector('.tri-more');
      if (!b.__src) b.__src = [].map.call(b.querySelectorAll('p:not(.tri-more)'), function (p) { return p.innerHTML; });
      var room = b.parentElement.querySelector('.tri-pic'); // (the box, not the img: a zoom's scale would count)
      var H = room ? room.getBoundingClientRect().height : 0;
      if (!H) return;
      var key = H + 'x' + b.clientWidth + (document.fonts ? document.fonts.status : '');
      if (b.__key === key) return;
      b.__key = key;
      [].forEach.call(b.querySelectorAll('p:not(.tri-more)'), function (p) { p.remove(); });
      var pad = parseFloat(getComputedStyle(b).paddingTop) + parseFloat(getComputedStyle(b).paddingBottom);
      var fits = function () {
        var ps = b.querySelectorAll('p');
        if (!ps.length) return true;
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
        if (i > 0 && lo < 12) { p.remove(); break; }
        p.textContent = words.slice(0, lo).join(' ').replace(/[,;:.—–-]+$/, '') + '…';
        break;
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
  var run = function () { trim(); seat(); tlm(); };
  // (the held name out of sight once the posts have gone up past it, so nothing after them shows it)
  var cnHide = function () {
    var cn = document.querySelector('main.has-mega a.content-name');
    if (!cn || getComputedStyle(cn).animationName.indexOf('nc-cn-ride') < 0) { if (cn) cn.classList.remove('tri-gone'); return; }
    var gone = list.getBoundingClientRect().bottom < cn.getBoundingClientRect().bottom;
    if (gone !== cn.classList.contains('tri-gone')) cn.classList.toggle('tri-gone', gone);
  };
  var cnT = false;
  addEventListener('scroll', function () { if (!cnT) { cnT = true; requestAnimationFrame(function () { cnT = false; cnHide(); }); } }, { passive: true });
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
