// Tunessey Labs infographic: readiness vs audit (about page).
(function () {
  var root = document.querySelector('[data-ig="readiness-vs-audit"]');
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

  var axis = svg.getAttribute("data-axis") === "x" ? "x" : "y", range = +svg.getAttribute("data-range") || 100,
    left = q(".rv-l"), right = q(".rv-r"), ticks = q(".rv-tick"), chks = q(".rv-chk"),
    line = svg.querySelector(".rv-div line"), gap = svg.querySelector(".rv-gap"), pill = svg.querySelector(".rv-pill"),
    halo = svg.querySelector(".rv-halo"), foot = svg.querySelector(".rv-foot");

  // Ambient: the independence gap drifts slowly along the divider; the pill glow breathes. Only while visible.
  var loops = [];
  function startAmbient() {
    var drift = g.timeline({ repeat: -1, paused: true });
    var a = {}, b = {}, c = {};
    a[axis] = -range; b[axis] = range; c[axis] = 0;
    a.duration = 4; b.duration = 8; c.duration = 4;
    a.ease = "sine.inOut"; b.ease = "sine.inOut"; c.ease = "sine.inOut";
    drift.to([gap, pill], a).to([gap, pill], b).to([gap, pill], c);
    loops.push(drift);
    loops.push(g.to(halo, { opacity: 0.6, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }));
    var running = false;
    function play(on) {
      if (on === running) return;
      running = on;
      loops.forEach(function (l) { if (on) l.resume(); else l.pause(); });
    }
    if (ST) {
      var st = ST.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: function (s) { play(s.isActive); } });
      play(st.isActive);
    } else play(true);
  }

  var below = root.getBoundingClientRect().top > window.innerHeight;
  if (!below || !ST) { startAmbient(); return; }

  // Initial (pre-animation) state: only because the figure starts below the fold.
  g.set(left, { autoAlpha: 0, x: -14 });
  g.set(right, { autoAlpha: 0, x: 14 });
  g.set(chks, { scale: 0.6, opacity: 0, transformOrigin: "50% 50%" });
  if (draw) { g.set(ticks, { drawSVG: "0%" }); g.set(line, { drawSVG: "50% 50%" }); }
  else { g.set(ticks, { opacity: 0 }); g.set(line, { opacity: 0 }); }
  g.set(pill, { autoAlpha: 0, scale: 0.85, transformOrigin: "50% 50%" });
  if (foot) g.set(foot, { autoAlpha: 0, y: 8 });

  var tl = g.timeline({ paused: true, defaults: { ease: "power3.out" }, onComplete: startAmbient });
  tl.to(line, draw ? { drawSVG: "0% 100%", duration: 0.9, ease: "power2.inOut" } : { opacity: 1, duration: 0.5 }, 0)
    .to(pill, { autoAlpha: 1, scale: 1, duration: 0.6 }, 0.45);
  left.forEach(function (row, k) {
    var t = 0.5 + k * 0.32;
    tl.to(row, { autoAlpha: 1, x: 0, duration: 0.6 }, t)
      .to(chks[k], { opacity: 1, scale: 1, duration: 0.45 }, t + 0.15)
      .to(ticks[k], draw ? { drawSVG: "100%", duration: 0.35, ease: "power2.out" } : { opacity: 1, duration: 0.3 }, t + 0.3);
  });
  tl.to(right, { autoAlpha: 1, x: 0, duration: 0.6, stagger: 0.18 }, 0.95);
  if (foot) tl.to(foot, { autoAlpha: 1, y: 0, duration: 0.6 }, "-=0.2");

  ST.create({ trigger: root, start: "top 72%", once: true, onEnter: function () { tl.play(); } });
})();
