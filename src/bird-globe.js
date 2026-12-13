// THE NAME'S DISC A GLOBE — "Have the circle rotate like a globe along the axis that the birds body paints. Have a
// second bird on the backside of the globe", 2026-12-13: the charcoal disc after CRITIC stands still, a globe seen
// straight on, and turns so that the bird flies forward along the line its body draws, beak first. The bird
// is painted on the globe's near face as it is drawn at rest; a second, the same, follows close behind. As the
// globe turns each flies round it: out over the limb ahead, thinning as it goes, behind, and in from the limb behind.
// Every point of the drawing is carried round its own circle of the globe and seen flat on (p' = r·sin of its angle),
// so at the turn's start the bird is exactly the drawing. A point that has gone behind is held on the limb, where it
// has no width. Still for a reader who asks for less motion, and while the disc is off the window.
(function () {
  var TURN = 18000;   // (ms for one turn of the globe)
  var STEP = 0.7;     // (the drawing sampled every 0.7 of its own units)
  var globes = [];
  var make = function (svg) {
    var own = [].slice.call(svg.querySelectorAll('path'));
    if (!own.length || !svg.getBoundingClientRect().width) return null;
    var ns = 'http://www.w3.org/2000/svg', subs = [];
    own.forEach(function (p) {
      (p.getAttribute('d') || '').split(/(?=M)/).forEach(function (d) {
        if (!/\d/.test(d)) return;
        var t = document.createElementNS(ns, 'path');
        t.setAttribute('d', d); svg.appendChild(t);
        var L = t.getTotalLength(), n = Math.max(3, Math.ceil(L / STEP)), pts = [];
        for (var i = 0; i < n; i++) { var q = t.getPointAtLength(L * i / n); pts.push(q.x, q.y); }
        svg.removeChild(t); subs.push(pts);
      });
    });
    // (the body's line: from the drawing's leftmost point, the beak, to its rightmost, the tail's tip. The globe turns
    // about the line square to it through the disc's middle, the near face going the way the beak points, so the bird
    // flies forward round the globe — "Should rotate so the bird flies forward", 2026-12-13; it turned about the
    // body's own line at first, the bird going sideways to the limb)
    var lx = Infinity, ly = 0, rx = -Infinity, ry = 0;
    subs.forEach(function (pts) { for (var i = 0; i < pts.length; i += 2) { if (pts[i] < lx) { lx = pts[i]; ly = pts[i + 1]; } if (pts[i] > rx) { rx = pts[i]; ry = pts[i + 1]; } } });
    var al = Math.atan2(ry - ly, rx - lx), ex = -Math.sin(al), ey = Math.cos(al);
    var g = { svg: svg, own: own, subs: subs, ex: ex, ey: ey, on: false, out: [] };
    for (var k = 0; k < 2; k++) { var o = document.createElementNS(ns, 'path'); o.setAttribute('class', 'tnc-bird__spin'); o.style.display = 'none'; svg.appendChild(o); g.out.push(o); }
    measure(g);
    return g;
  };
  // (the disc's middle and radius in the drawing's own units, from where the two are painted; then each point's place
  // on the globe: how far along the axis, the radius of its circle there, and its angle round it)
  var measure = function (g) {
    var m = g.svg.getScreenCTM(), r = g.svg.getBoundingClientRect();
    if (!m || !r.width || !m.a) return false;
    var sx = r.left + r.width / 2, sy = r.top + r.height / 2, det = m.a * m.d - m.b * m.c;
    g.cx = (m.d * (sx - m.e) - m.c * (sy - m.f)) / det; g.cy = (m.a * (sy - m.f) - m.b * (sx - m.e)) / det;
    g.R = r.width / 2 / Math.sqrt(Math.abs(det));
    var fMax = -9, fMin = 9, tailGap = 0;
    g.pre = g.subs.map(function (pts) {
      var a = [];
      for (var i = 0; i < pts.length; i += 2) {
        var vx = pts[i] - g.cx, vy = pts[i + 1] - g.cy, al = vx * g.ex + vy * g.ey, p = -vx * g.ey + vy * g.ex;
        var rho = Math.sqrt(Math.max(g.R * g.R - al * al, 1e-6));
        var f = Math.asin(Math.max(-1, Math.min(1, p / rho)));
        if (f > fMax) fMax = f;
        if (f < fMin) { fMin = f; tailGap = rho + p; }
        a.push(al, rho, f);
      }
      return a;
    });
    // (the second bird's beak as far behind the first's tail as that tail's tip stands from the disc's edge at rest,
    // the same length laid on the globe's middle — "Have equivalent spacing as tail to side in resting", 2026-12-13;
    // a third of a turn at first, the beak on the tail)
    g.gap = fMax - fMin + Math.asin(Math.max(0, Math.min(1, tailGap / g.R)));
    return true;
  };
  var PI = Math.PI, H = PI / 2;
  var norm = function (x) { x = (x + PI) % (2 * PI); if (x < 0) x += 2 * PI; return x - PI; };
  var draw = function (g, th) {
    if (!g.pre) return;
    for (var k = 0; k < 2; k++) {
      var mid = norm(th - k * g.gap), side = mid >= 0 ? 1 : -1, d = '', seen = false;
      for (var s = 0; s < g.pre.length; s++) {
        var a = g.pre[s];
        for (var i = 0; i < a.length; i += 3) {
          var ang = norm(a[i + 2] + th - k * g.gap), p;
          if (ang > -H && ang < H) { p = a[i + 1] * Math.sin(ang); seen = true; } else p = a[i + 1] * side;
          d += (i ? 'L' : 'M') + (g.cx + a[i] * g.ex - p * g.ey).toFixed(1) + ' ' + (g.cy + a[i] * g.ey + p * g.ex).toFixed(1);
        }
        d += 'Z';
      }
      g.out[k].setAttribute('d', seen ? d : '');
      g.out[k].style.display = seen ? '' : 'none';
    }
    if (!g.on) { g.on = true; g.own.forEach(function (p) { p.style.display = 'none'; }); }
  };
  var setup = function () {
    [].forEach.call(document.querySelectorAll('.tnc-words svg.tnc-bird.tnc-bird--after'), function (svg) {
      if (svg.__globe) return;
      var g = make(svg);
      if (g) { svg.__globe = g; globes.push(g); if (io) io.observe(svg); }
    });
  };
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.target.__globe) e.target.__globe.seen = e.isIntersecting; });
    kick();
  }) : null;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var t0 = null, last = 0, raf = 0;
  var tick = function (now) {
    raf = 0;
    if (still && still.matches) return;
    var any = false;
    if (t0 === null) t0 = now;
    if (now - last >= 30) {
      last = now;
      var th = norm((now - t0) / TURN * 2 * PI);
      globes.forEach(function (g) { if (g.seen !== false) { any = true; draw(g, th); } });
    } else any = globes.some(function (g) { return g.seen !== false; });
    if (any && !document.hidden) raf = requestAnimationFrame(tick);
  };
  var kick = function () { if (!raf && globes.length) raf = requestAnimationFrame(tick); };
  var go = function () { setup(); globes.forEach(measure); kick(); };
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
  addEventListener('newcritic:fitdone', go);
  document.addEventListener('visibilitychange', kick);
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(go, 200); });
  // (one frame at a given angle, in turns — for looking at the globe where no frames run)
  addEventListener('newcritic:globe', function (e) { setup(); globes.forEach(function (g) { measure(g); draw(g, norm((e.detail || 0) * 2 * PI)); }); });
})();
