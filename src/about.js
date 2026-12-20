// ABOUT ON THE FRONT PAGE'S HEAD (2026-10-22; build.js renderAboutPage, style.css ABOUT ON THE FRONT PAGE'S HEAD): the
// line of About's parts, pinned under the band, follows the reader — the part coming up under it in red, as THE LATEST
// is on the front page — and a part the link names lands under it. (The head over it all — the name, the band — is
// src/front-head.js.)
(function () {
  var de = document.documentElement;
  var strip = document.querySelector('.abo-parts');
  var links = [].slice.call(document.querySelectorAll('.abo-parts__a[data-part]'));
  var parts = links.map(function (a) { return document.getElementById(a.getAttribute('data-part')); });

  // THE PART IN RED: the last part whose top has come up a quarter of the way down the room under the line; at the page's
  // foot the last part, however short it stands
  var cur = -1;
  var spy = function () {
    var foot = strip ? strip.getBoundingClientRect().bottom : 0, line = foot + (window.innerHeight - foot) / 4;
    var k = 0;
    parts.forEach(function (p, i) { if (p && p.getBoundingClientRect().top <= line) k = i; });
    if (window.innerHeight + (window.pageYOffset || 0) >= de.scrollHeight - 2) k = parts.length - 1;
    if (k === cur) return;
    cur = k;
    links.forEach(function (a, i) {
      a.classList.toggle('is-current', i === k);
      if (i === k) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', spy);
  addEventListener('load', spy);
  spy();

  // THE LANDING: a part the link names (about.html#masthead) under the line — the browser takes the anchor before
  // src/front-head.js has seated the band, so it is taken again once it has, and while the faces and the band settle,
  // till the reader moves
  // (the parts by their own ids since the line of them went — "Remove the band under the top band on the about page",
  // 2026-10-25)
  // (#about, which named the opening line, lands on what the magazine is, the card those words now open — 2026-12-20)
  var hashId = location.hash.slice(1) === 'about' ? 'mission' : location.hash.slice(1);
  var named = hashId ? document.getElementById(hashId) : null;
  if (named && ['about', 'mission', 'support', 'writers', 'subscribe', 'masthead', 'contact'].indexOf(named.id) >= 0) {
    var land = function () { named.scrollIntoView({ block: 'start', behavior: 'instant' }); };
    var tries = 0, settle = setInterval(function () { land(); if (++tries >= 6) clearInterval(settle); }, 250);
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { clearInterval(settle); }, { once: true, passive: true }); });
    land();
  }
})();

// THE FACES CENTRED ON THEIR GROUP (2026-12-20 — "Have the profile circles appear alternating but vertically and
// horizontally centered in the groupings"): a name's face still comes up on its own side under the hand, the sides
// alternating, but stands level with the middle of its group's names ("Like this but for every entry", Rufus's picture of the founders), and across in the middle of the margin
// between the group's names and the box's edge on that side. All one size, down to fit the tightest margin (68 at
// most), and left out where under 40 would fit. Placed against the masthead box (position: absolute in it, style.css), again on resize and
// once the fonts are in.
(function () {
  var box = document.getElementById('masthead');
  if (!box) return;
  var groups = [].slice.call(box.querySelectorAll('.abo-group'));
  if (!groups.length) return;
  function extent(el) {
    var rs = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t; // (the words only, not the face inside the name)
    while ((t = w.nextNode())) { var r = document.createRange(); r.selectNodeContents(t); [].push.apply(rs, [].slice.call(r.getClientRects()).filter(function (q) { return q.width > 0; })); }
    return rs.length ? { l: Math.min.apply(null, rs.map(function (q) { return q.left; })), r: Math.max.apply(null, rs.map(function (q) { return q.right; })) } : null;
  }
  function place() {
    var b = box.getBoundingClientRect(), spots = [];
    groups.forEach(function (g) {
      var faces = [].slice.call(g.querySelectorAll('.abo-face'));
      if (!faces.length) return;
      var L = Infinity, R = -Infinity, T = Infinity, B = -Infinity;
      [].slice.call(g.querySelectorAll('.abo-name')).forEach(function (el) {
        var e = extent(el); if (e) { L = Math.min(L, e.l); R = Math.max(R, e.r); }
        var q = el.getBoundingClientRect(); T = Math.min(T, q.top); B = Math.max(B, q.bottom);
      });
      if (!isFinite(L) || !isFinite(T)) return;
      var cy = (T + B) / 2 - b.top - box.clientTop + box.scrollTop;
      faces.forEach(function (f) {
        var right = f.parentNode.classList.contains('abo-name--right');
        spots.push({ f: f, gap: right ? b.right - R : L - b.left, cx: (right ? (R + b.right) / 2 : (b.left + L) / 2) - b.left - box.clientLeft + box.scrollLeft, cy: cy });
      });
    });
    // (one size for every face, the tightest margin's)
    var size = Math.min(68, Math.floor(Math.min.apply(null, spots.map(function (o) { return o.gap; }).concat([Infinity])) - 16));
    spots.forEach(function (o) {
      var f = o.f;
      if (size < 40) { f.style.display = 'none'; return; }
      f.style.display = '';
      f.style.width = f.style.height = size + 'px';
      f.style.left = Math.round(o.cx - size / 2) + 'px';
      f.style.top = Math.round(o.cy - size / 2) + 'px';
      f.style.right = 'auto';
    });
  }
  addEventListener('resize', place);
  addEventListener('load', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  place();
})();

// THE SIDE COLUMNS IN A SHORT WINDOW (2026-12-20 — "If viewport is too short and side columns are getting cut off.
// have them scroll"): from 1024 up Masthead and Subscribe are window-tall sticky boxes that scroll inside; as the
// footer arrives it would push them up under the header, so a column whose words don't fit is shortened to end
// where the footer starts, keeping its heading in view and its last line reachable.
(() => {
  const foot = document.querySelector('footer.nc-foot');
  const cols = ['#masthead', '#subscribe'].map((s) => document.querySelector(s)).filter(Boolean);
  if (!foot || !cols.length) return;
  const wide = matchMedia('(min-width: 1024px)');
  let queued = false;
  const fit = () => {
    queued = false;
    const end = foot.getBoundingClientRect().top;
    for (const e of cols) {
      const st = e.scrollTop;
      e.style.removeProperty('height');
      if (!wide.matches) continue;
      const k = getComputedStyle(e);
      const full = e.offsetHeight, top = parseFloat(k.top) || 0;
      const need = [...e.children].reduce((n, x) => {
        const c = getComputedStyle(x);
        return c.position === 'absolute' ? n : n + x.offsetHeight + parseFloat(c.marginTop) + parseFloat(c.marginBottom);
      }, parseFloat(k.paddingTop) + parseFloat(k.paddingBottom));
      const h = Math.min(full, end - top);
      if (need > full - foot.offsetHeight && h < full) e.style.setProperty('height', `${Math.max(h, 120)}px`, 'important');
      if (e.scrollTop !== st) e.scrollTop = st;
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(fit); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('load', ask);
  fit();
})();
