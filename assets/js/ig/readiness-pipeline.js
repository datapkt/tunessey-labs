// Tunessey Labs infographic: readiness pipeline (home page).
(function () {
  var root = document.querySelector('[data-ig="readiness-pipeline"]');
  if (!root || !window.gsap) return;
  var g = window.gsap, ST = window.ScrollTrigger;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (ST) g.registerPlugin(ST);
  var draw = !!window.DrawSVGPlugin;
  if (draw) g.registerPlugin(window.DrawSVGPlugin);

  var svgs = root.querySelectorAll("svg"), svg = null, i;
  for (i = 0; i < svgs.length; i++) if (getComputedStyle(svgs[i]).display !== "none") { svg = svgs[i]; break; }
  if (!svg) return;
  function q(s) { return g.utils.toArray(svg.querySelectorAll(s)); }
  function pts(el) {
    return el.getAttribute("points").trim().split(/\s+/).map(function (p) { var a = p.split(","); return { x: +a[0], y: +a[1] }; });
  }
  // Move `dot` along the polyline P on timeline tl, starting at `at`, over `dur` seconds.
  function along(tl, dot, P, dur, at) {
    var L = 0, seg = [], k, t = at;
    for (k = 1; k < P.length; k++) { seg.push(Math.abs(P[k].x - P[k - 1].x) + Math.abs(P[k].y - P[k - 1].y)); L += seg[k - 1]; }
    tl.set(dot, { x: P[0].x, y: P[0].y }, at);
    for (k = 1; k < P.length; k++) { var d = dur * seg[k - 1] / L; tl.to(dot, { x: P[k].x, y: P[k].y, duration: d, ease: "none" }, t); t += d; }
    return t;
  }

  var main = q(".rp-main")[0], M = pts(main), nodes = q(".rp-node"), cards = q(".rp-card"),
    brs = q(".rp-br"), iss = q(".rp-iss"), dot = q(".rp-dot")[0], bdots = q(".rp-bdot"),
    rings = q(".rp-ring"), cores = q(".rp-core"), accs = q(".rp-acc"), ambs = q(".rp-amb");

  // Ambient loop: particles keep flowing along the line and down the branches; runs only while visible.
  var loops = [];
  function buildAmbient() {
    var T = 5.4, n = ambs.length;
    ambs.forEach(function (a, k) {
      var tl = g.timeline({ repeat: -1, paused: true, delay: k * T / n });
      tl.fromTo(a, { x: M[0].x, y: M[0].y }, { x: M[1].x, y: M[1].y, duration: T, ease: "none" }, 0)
        .fromTo(a, { opacity: 0 }, { opacity: 0.85, duration: 0.6, ease: "power1.out" }, 0)
        .to(a, { opacity: 0, duration: 0.6, ease: "power1.in" }, T - 0.6);
      loops.push(tl);
    });
    bdots.forEach(function (b, j) {
      var tl = g.timeline({ repeat: -1, repeatDelay: 4.2, paused: true, delay: 1.6 + j * 1.5 });
      var end = along(tl, b, pts(brs[j]), 2.2, 0);
      tl.fromTo(b, { opacity: 0 }, { opacity: 0.8, duration: 0.4 }, 0).to(b, { opacity: 0, duration: 0.4 }, end - 0.4);
      loops.push(tl);
    });
    loops.push(g.to(rings, { opacity: 0.55, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.48, paused: true }));
  }
  var running = false;
  function play(on) {
    if (on === running) return;
    running = on;
    loops.forEach(function (l) { if (on) l.resume(); else l.pause(); });
  }
  function startAmbient() {
    buildAmbient();
    if (ST) {
      var st = ST.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: function (s) { play(s.isActive); } });
      play(st.isActive);
    } else play(true);
  }

  var below = root.getBoundingClientRect().top > window.innerHeight;
  if (!below || !ST) { startAmbient(); return; }

  // Initial (pre-animation) state: only set because the figure starts below the fold.
  if (draw) g.set([main].concat(brs), { drawSVG: "0%" });
  else g.set([main].concat(brs), { opacity: 0 });
  g.set(cores, { opacity: 0 });
  g.set(rings, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" });
  g.set(cards.concat(iss), { autoAlpha: 0, y: 16 });
  g.set(accs, { opacity: 0 });

  var D = 2.6, last = nodes.length - 1;
  var tl = g.timeline({ paused: true, defaults: { ease: "power3.out" }, onComplete: startAmbient });
  tl.to(dot, { opacity: 1, duration: 0.3 }, 0)
    .to(main, draw ? { drawSVG: "100%", duration: D, ease: "none" } : { opacity: 1, duration: 0.6 }, 0);
  along(tl, dot, M, D, 0);
  nodes.forEach(function (n, k) {
    var t = D * k / last;
    tl.to(rings[k], { opacity: 1, scale: 1, duration: 0.6 }, t)
      .to(cores[k], { opacity: 1, duration: 0.3, ease: "power1.out" }, t)
      .to(cards[k], { autoAlpha: 1, y: 0, duration: 0.7 }, t + 0.05);
  });
  tl.to(dot, { opacity: 0, duration: 0.35, ease: "power1.in" }, D - 0.1);

  var bt = D * 3 / last + 0.55, bd = 1.3;
  brs.forEach(function (b, j) {
    var bdot = bdots[j];
    tl.to(b, draw ? { drawSVG: "100%", duration: bd, ease: "none" } : { opacity: 1, duration: 0.4 }, bt)
      .to(bdot, { opacity: 1, duration: 0.2, ease: "none" }, bt);
    along(tl, bdot, pts(b), bd, bt);
    tl.to(bdot, { opacity: 0, duration: 0.35, ease: "power1.in" }, bt + bd - 0.1)
      .to(iss[j], { autoAlpha: 1, y: 0, duration: 0.7 }, bt + bd - 0.3)
      .to(accs[j], { opacity: 1, duration: 0.5, ease: "power1.out" }, bt + bd);
  });

  ST.create({ trigger: root, start: "top 72%", once: true, onEnter: function () { tl.play(); } });
})();
