// THE NAME'S DISC A GLOBE — "Have the circle rotate like a globe along the axis that the birds body paints. Have a
// second bird on the backside of the globe", 2026-12-13: the charcoal disc after CRITIC stands still, a globe seen
// straight on, and turns so that the bird flies forward along the line its body draws, beak first. The bird
// is painted on the globe's near face as it is drawn at rest; others, the same, follow it round in a ring. As the
// globe turns each flies round it: out over the limb ahead, thinning as it goes, behind, and in from the limb behind.
// Every point of the drawing is carried round its own circle of the globe and seen flat on (p' = r·sin of its angle),
// so at the turn's start the bird is exactly the drawing. A point that has gone behind is held just past the limb,
// under the disc's clip. Still for a reader who asks for less motion, and while the disc is off the window.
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
    var fMax = -9, fMin = 9, tailGap = 0, beakAl = 0, tailAl = 0;
    g.pre = g.subs.map(function (pts) {
      var a = [];
      for (var i = 0; i < pts.length; i += 2) {
        var vx = pts[i] - g.cx, vy = pts[i + 1] - g.cy, al = vx * g.ex + vy * g.ey, p = -vx * g.ey + vy * g.ex;
        var rho = Math.sqrt(Math.max(g.R * g.R - al * al, 1e-6));
        var f = Math.asin(Math.max(-1, Math.min(1, p / rho)));
        if (f > fMax) { fMax = f; beakAl = al; }
        if (f < fMin) { fMin = f; tailGap = rho + p; tailAl = al; }
        a.push(al, p);
      }
      return a;
    });
    // (A RING OF BIRDS — "Have bird follow on another in this order", answered "Ring of birds", 2026-12-13: the birds
    // follow one another all the way round, as many as go round with a beak about as far behind the tail ahead as
    // that tail's tip stands from the disc's edge at rest — "Have equivalent spacing as tail to side in resting" —
    // and set evenly, so the ring closes: three of them, a third of a turn apart. There were two, close together.)
    g.body = (beakAl + tailAl) / 2; // (where the body's line lies across the wings' way, for the flap)
    var want = fMax - fMin + Math.asin(Math.max(0, Math.min(1, tailGap / g.R)));
    g.n = Math.max(2, Math.round(2 * PI / want)); g.sp = 2 * PI / g.n;
    while (g.out.length < g.n) { var o = document.createElementNS('http://www.w3.org/2000/svg', 'path'); o.setAttribute('class', 'tnc-bird__spin'); o.style.display = 'none'; g.svg.appendChild(o); g.out.push(o); }
    return true;
  };
  var PI = Math.PI, H = PI / 2;
  // (a bird comes over the limb at SMALL of its size and grows to the whole of it on the globe's middle, and goes down
  // again as it leaves — "Have the birds start smaller and grow slightly as they rotate into position to limit
  // distortion", 2026-12-13: a smaller bird spans less of the globe, so less of it is bent round the limb at once)
  var SMALL = 0.75;
  // (a point gone behind is held OVER past the limb, outside the disc's clip, not on it — "There's a hairline around the
  // globe as the bird disappears", 2026-12-13: held on the limb itself, the folded part of a bird lay as a sliver just
  // inside the edge, a line of charcoal showing between it and the paper)
  var OVER = 6;
  var norm = function (x) { x = (x + PI) % (2 * PI); if (x < 0) x += 2 * PI; return x - PI; };
  // (the wings beat a little — "Have the wings flap slightly", 2026-12-13: every FLAP ms each wing draws in toward the
  // body's line by BEAT of its reach and out again, as a wing seen from above does on its stroke; the body keeps its
  // place. The birds beat together.)
  var FLAP = 1100, BEAT = 0.04; // (0.14 at first — "Make wing flap much subltler")
  var draw = function (g, th, now) {
    if (!g.pre) return;
    var R2 = g.R * g.R, w = now == null ? 1 : 1 - BEAT * (0.5 - 0.5 * Math.cos(now / FLAP * 2 * PI));
    for (var k = 0; k < g.out.length; k++) {
      var mid = norm(th - k * g.sp), side = mid >= 0 ? 1 : -1, d = '', seen = false;
      if (k < g.n && Math.abs(mid) < H + 1.3) {
        var c = Math.abs(mid) < H ? Math.cos(mid) : 0, sc = SMALL + (1 - SMALL) * c * c;
        for (var s = 0; s < g.pre.length; s++) {
          var a = g.pre[s];
          for (var i = 0; i < a.length; i += 2) {
            var al = (g.body + (a[i] - g.body) * w) * sc, rho = Math.sqrt(Math.max(R2 - al * al, 1e-6));
            var ang = Math.asin(Math.max(-1, Math.min(1, a[i + 1] * sc / rho))) + mid, p;
            if (ang > -H && ang < H) { p = rho * Math.sin(ang); seen = true; } else p = (rho + OVER) * side;
            d += (i ? 'L' : 'M') + (g.cx + al * g.ex - p * g.ey).toFixed(1) + ' ' + (g.cy + al * g.ey + p * g.ex).toFixed(1);
          }
          d += 'Z';
        }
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
      globes.forEach(function (g) { if (g.seen !== false) { any = true; draw(g, th, now - t0); } });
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
  addEventListener('newcritic:globe', function (e) { setup(); globes.forEach(function (g) { measure(g); draw(g, norm((e.detail || 0) * 2 * PI), (e.detail || 0) * TURN); }); });
})();
