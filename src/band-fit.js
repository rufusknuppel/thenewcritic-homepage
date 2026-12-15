// THE FRONT PAGE'S BAND ON THE ARCHIVE AND ABOUT (2026-12-14 — "update archive and about to match new homepage styles",
// "specifically top and bottom bands colophon etc"): the band there is the front page's pinned band, the name at the left,
// the tagline beside it, the date on the middle of the room between the tagline and the nav, the medallion at the right.
// tri-fit.js seats these on the front page (tlm, mid, medSmall); this is that seating for a band that is always pinned:
// --nav-in the name's ink end, --tlm-x/--tlm-xp the date's middle, --tlm-bird the medallion as big as the name's ring.
(function () {
  var band = document.querySelector('main.has-mega .op-band');
  if (!band) return;
  var put = function (k, v) { if (band.style.getPropertyValue(k) !== v) band.style.setProperty(k, v); };
  var fit = function () {
    var nm = band.querySelector(':scope > a.op-tnc');
    if (!nm) return;
    var bl = band.getBoundingClientRect().left, r = -1e9;
    [].forEach.call(nm.querySelectorAll('path'), function (p) {
      var q = p.getBoundingClientRect();
      if (q.width && getComputedStyle(p.closest('svg')).display !== 'none') r = Math.max(r, q.right);
    });
    var rb = nm.querySelector('svg'), rh = rb ? rb.getBoundingClientRect().height * 1.1025 : 0;
    if (rh) put('--tlm-bird', (Math.round(rh * 2) / 2) + 'px');
    if (innerWidth < 1024 || r < -1e8) return;
    var ni = Math.round(r - bl);
    put('--nav-in', ni + 'px');
    var tg = band.querySelector('.rail-top__nav--tag'), sc = band.querySelector(':scope > nav.op-secs');
    var tgw = tg ? tg.getBoundingClientRect().width : 0, scw = sc ? sc.getBoundingClientRect().width : 0;
    var x = Math.round((ni + (tgw ? 27 + tgw : 0) + band.getBoundingClientRect().width - 27 - scw) / 2) + 'px';
    put('--tlm-x', x);
    put('--tlm-xp', x);
  };
  var t = 0;
  fit();
  addEventListener('load', fit);
  addEventListener('newcritic:fitdone', fit);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fit);
  addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 150); });
})();
