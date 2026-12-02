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
  // (THE TAGLINE ON THE MIDDLE OF ITS ROOM AT THE OPENING — "Center tagline on open between section titles and nav": the
  // middle between the five's end and the nav's start where they stand before the band pins — the five 54 in, the nav
  // its slide short of the 27, --opb-soc-r; --tlm-x, style.css)
  var tlm = function () {
    var band = document.querySelector('main.has-mega .op-band'), sx = band && band.querySelector(':scope > nav.op-secs');
    var nv = band && band.querySelector('.rail-top__nav'), as = nv ? nv.querySelectorAll('.rail-top__a') : [];
    if (!sx || !as.length) return;
    var W = document.documentElement.clientWidth;
    var rg = document.createRange();
    rg.setStartBefore(as[0]); rg.setEndAfter(as[as.length - 1]);
    var navW = rg.getBoundingClientRect().width;
    var socR = parseFloat(getComputedStyle(nv).getPropertyValue('--opb-soc-r')) || 27;
    var x = Math.round((54 + sx.offsetWidth + (W - socR - navW)) / 2);
    // (and the name, as the band pins, on the middle between where the five and the nav land, 27 off either side —
    // "Have the wordmark in top band be centered like the tagline"; --tnc-x)
    var y = Math.round((27 + sx.offsetWidth + (W - 27 - navW)) / 2);
    if (getComputedStyle(sx).display === 'none') { x = Math.round(W / 2); y = x; }
    if (band.style.getPropertyValue('--tlm-x') !== x + 'px') band.style.setProperty('--tlm-x', x + 'px');
    if (band.style.getPropertyValue('--tnc-x') !== y + 'px') band.style.setProperty('--tnc-x', y + 'px');
  };
  var run = function () { trim(); seat(); tlm(); };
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
