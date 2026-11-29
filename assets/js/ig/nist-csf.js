// NIST CSF 2.0 infographic: segments draw in, a highlight sweeps round, Govern pulses to each function. Static SVG is the final state.
(function () {
  var root = document.querySelector('[data-ig="nist-csf"]');
  if (!root || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var draw = !!window.DrawSVGPlugin;
  if (draw) gsap.registerPlugin(DrawSVGPlugin);
  var mob = window.matchMedia("(max-width: 575.98px)").matches;
  var svg = root.querySelector(mob ? ".ig-mobile" : ".ig-desktop");
  if (!svg) return;
  var q = function (s) { return [].slice.call(svg.querySelectorAll(s)); };
  var segs = q(".nist-seg"), hls = q(".nist-hl"), sps = q(".nist-sp"), pds = q(".nist-pd"), lbs = q(".nist-lb");
  var hub = svg.querySelector(".nist-hub"), gv = svg.querySelector(".nist-gv"), sw = svg.querySelector(".nist-sw"), hg = svg.querySelector(".nist-hg");
  var tr = svg.querySelector(".nist-tr"), O = "600 255", n = segs.length;
  var Y0 = 88, rows = segs.map(function (s, i) { return 146 + 82 * i; });

  // one pass of the highlight: returns a timeline of length T
  function pass(T) {
    var tl = gsap.timeline();
    if (mob) {
      tl.fromTo(pds[0], { y: 0, opacity: 0 }, { y: 474 - Y0, duration: T, ease: "none" }, 0)
        .to(pds[0], { opacity: 1, duration: 0.4 }, 0).to(pds[0], { opacity: 0, duration: 0.4 }, T - 0.4);
      rows.forEach(function (y, i) {
        var t = T * (y - Y0) / (474 - Y0) - 0.15;
        tl.fromTo(hls[i], { opacity: 0 }, { opacity: 1, duration: 0.35, yoyo: true, repeat: 1, repeatDelay: 0.3, ease: "power2.out" }, t)
          .fromTo(sps[i], { strokeOpacity: 1 }, { strokeOpacity: 0.55, duration: 0.8 }, t);
      });
    } else {
      tl.fromTo(sw, { rotation: -126, svgOrigin: O }, { rotation: 234, svgOrigin: O, duration: T, ease: "none" }, 0);
      segs.forEach(function (s, i) {
        var t = T * (36 + 72 * i) / 360 - 0.25, p = pds[i];
        tl.fromTo(hls[i], { opacity: 0 }, { opacity: 1, duration: 0.35, yoyo: true, repeat: 1, repeatDelay: T / 12, ease: "power2.out" }, t)
          .fromTo(p, { x: 0, y: 0, opacity: 1 }, { x: +p.getAttribute("data-dx"), y: +p.getAttribute("data-dy"), opacity: 0, duration: 0.7, ease: "power2.in", immediateRender: false }, Math.max(0, t - 0.5));
      });
    }
    return tl;
  }
  var amb;
  function ambient() {
    var T = mob ? 8 : 14;
    amb = gsap.timeline({ repeat: -1, paused: true });
    if (sw) amb.set(sw, { opacity: 1 }, 0);
    amb.add(pass(T), 0);
    amb.fromTo(hg, { opacity: 0.22 }, { opacity: 0.12, duration: T / 2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: function (s) { s.isActive ? amb.play() : amb.pause(); } });
    if (ScrollTrigger.isInViewport(root)) amb.play();
  }
  if (root.getBoundingClientRect().top < window.innerHeight * 0.9) { ambient(); return; }

  var so = q(".nist-so"), sf = q(".nist-sf"), nm = q(".nist-nm"), ld = q(".nist-ld");
  var lines = sps.concat(ld, tr ? [tr] : []);
  gsap.set(hub, { opacity: 0, scale: 0.9, transformOrigin: "50% 50%" });
  gsap.set([gv].concat(mob ? segs : sf, nm, lbs), { opacity: 0 });
  if (mob) gsap.set(segs, { x: 10 });
  if (draw) gsap.set(so.concat(lines), { drawSVG: "0%" });
  else gsap.set(so.concat(lines), { opacity: 0 });

  var wc = [hub].concat(segs, lbs);
  var tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" }, onComplete: function () { gsap.set(wc, { willChange: "auto" }); ambient(); },
    onStart: function () { gsap.set(wc, { willChange: "transform,opacity" }); } });
  tl.to(hub, { opacity: 1, scale: 1, duration: 0.6 }, 0).to(gv, { opacity: 1, duration: 0.5 }, 0.2);
  if (tr) tl.to(tr, draw ? { drawSVG: "100%", duration: 0.9, ease: "power2.inOut" } : { opacity: 1, duration: 0.5 }, 0.3);
  if (mob) tl.to(segs, { opacity: 1, x: 0, duration: 0.5, stagger: 0.1 }, 0.4);
  else {
    tl.to(so, draw ? { drawSVG: "100%", duration: 0.8, stagger: 0.09, ease: "power2.inOut" } : { opacity: 1, duration: 0.5, stagger: 0.09 }, 0.25)
      .to(sf, { opacity: 1, duration: 0.6, stagger: 0.09 }, 0.45)
      .to(nm, { opacity: 1, duration: 0.5, stagger: 0.09 }, 0.6);
  }
  tl.to(sps, draw ? { drawSVG: "100%", duration: 0.5, stagger: 0.09 } : { opacity: 1, duration: 0.4, stagger: 0.09 }, mob ? 0.5 : 0.7);
  var T = mob ? 2.6 : 2.8, t0 = 1.3;
  if (sw) tl.to(sw, { opacity: 1, duration: 0.3 }, t0);
  tl.add(pass(T), t0);
  lbs.forEach(function (lb, i) {
    var t = t0 + T * (36 + 72 * i) / 360 - 0.1;
    tl.to(lb, { opacity: 1, duration: 0.5 }, t);
    if (draw) tl.to(ld[i], { drawSVG: "100%", duration: 0.5, ease: "power2.out" }, t);
  });
  ScrollTrigger.create({ trigger: root, start: "top 75%", once: true, onEnter: function () { tl.play(); } });
})();
