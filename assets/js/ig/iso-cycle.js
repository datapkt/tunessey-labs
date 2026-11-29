// ISO 27001 cycle infographic: ring draws, comet lights each node, counts tick. Static SVG is the final state.
(function () {
  var root = document.querySelector('[data-ig="iso-cycle"]');
  if (!root || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var mob = window.matchMedia("(max-width: 575.98px)").matches;
  var svg = root.querySelector(mob ? ".ig-mobile" : ".ig-desktop");
  if (!svg) return;
  var q = function (s) { return [].slice.call(svg.querySelectorAll(s)); };
  var draw = !!window.DrawSVGPlugin;
  if (draw) gsap.registerPlugin(DrawSVGPlugin);
  var nodes = q(".isoc-node"), labs = q(".isoc-lab"), nums = q(".isoc-n"), comet = svg.querySelector(".isoc-comet");
  var prog = svg.querySelector(".isoc-prog"), base = svg.querySelector(".isoc-base");
  var parts = mob ? q(".isoc-bar") : q(".isoc-arc"), cells = q(".isoc-t");
  var O = "600 270", top0 = 200, step = 62, len = 310;
  var D = 3.2;
  comet.removeAttribute("transform");
  function place(p) { // p: 0..1 along the cycle
    if (mob) gsap.set(comet, { y: top0 + len * p });
    else gsap.set(comet, { rotation: -120 + 360 * p, svgOrigin: O });
  }
  function pulse(n) {
    var c = n.querySelector(".isoc-pulse");
    return gsap.fromTo(c, { opacity: 0.7, scale: 1, transformOrigin: "50% 50%" }, { opacity: 0, scale: 2.2, duration: 1.1, ease: "power2.out" });
  }
  var amb;
  function ambient() {
    var T = mob ? 9 : 26, st = { p: 0 };
    amb = gsap.timeline({ repeat: -1, paused: true });
    if (mob) amb.fromTo(comet, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0).to(comet, { opacity: 0, duration: 0.6 }, T - 0.6);
    amb.to(st, { p: 1, duration: T, ease: "none", onUpdate: function () { place(st.p); } }, 0);
    nodes.forEach(function (n, i) { amb.add(pulse(n), (T * i) / (mob ? 5 : 6)); });
    amb.fromTo(svg.querySelectorAll(".isoc-glow"), { opacity: 0.35 }, { opacity: 0.18, duration: T / 2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onToggle: function (s) { s.isActive ? amb.play() : amb.pause(); } });
    if (ScrollTrigger.isInViewport(root)) amb.play();
  }
  // Above the fold at load: no pre-hiding, just the ambient loop.
  if (root.getBoundingClientRect().top < window.innerHeight * 0.9) { place(mob ? 0 : 0.42); if (mob) gsap.set(comet, { opacity: 0 }); ambient(); return; }

  var dots = q(".isoc-dot"), cores = q(".isoc-core"), glows = q(".isoc-glow");
  gsap.set(dots, { stroke: "#D9DBDD" });
  gsap.set(cores, { scale: 0, transformOrigin: "50% 50%" });
  gsap.set(glows, { opacity: 0 });
  gsap.set(labs, { opacity: 0, x: mob ? 8 : 0, y: mob ? 0 : 6 });
  gsap.set(cells, { opacity: 0, y: 6 });
  gsap.set(nums, { textContent: 0 });
  if (draw) { gsap.set([base, prog].concat(parts), { drawSVG: "0%" }); }
  else gsap.set([base, prog].concat(parts), { opacity: 0 });
  if (mob) gsap.set(parts, { drawSVG: "100%", opacity: 1, scaleX: 0, transformOrigin: "0% 50%" });
  gsap.set(comet, { opacity: 0 });
  place(0);

  var tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" }, onComplete: ambient,
    onStart: function () { gsap.set([comet].concat(labs, cells, cores), { willChange: "transform,opacity" }); } });
  tl.to(base, draw ? { drawSVG: "100%", duration: 0.9, ease: "power2.inOut" } : { opacity: 1, duration: 0.5 }, 0);
  var big = nums[0], st = { p: 0 };
  tl.to(big, { textContent: 93, snap: { textContent: 1 }, duration: 1.6, ease: "power2.out" }, 0.2);
  tl.to(comet, { opacity: 1, duration: 0.3 }, 0.7);
  tl.to(st, { p: 1, duration: D, ease: "none", onUpdate: function () { place(st.p); } }, 0.7);
  tl.to(prog, draw ? { drawSVG: "100%", duration: D, ease: "none" } : { opacity: 1, duration: D }, 0.7);
  nodes.forEach(function (n, i) {
    var t = 0.7 + (D * i) / (mob ? 5 : 6);
    tl.to(dots[i], { stroke: "#F5C808", duration: 0.3 }, t)
      .to(cores[i], { scale: 1, duration: 0.4 }, t)
      .to(glows[i], { opacity: 0.35, duration: 0.5 }, t)
      .add(pulse(n), t)
      .to(labs[i], { opacity: 1, x: 0, y: 0, duration: 0.5 }, t);
  });
  cells.forEach(function (c, i) {
    var k = mob ? i : +c.getAttribute("data-k"), t = 0.9 + k * 0.35, n = c.querySelector(".isoc-n");
    tl.to(c, { opacity: 1, y: 0, duration: 0.45 }, t)
      .to(n, { textContent: +n.getAttribute("data-v"), snap: { textContent: 1 }, duration: 0.8, ease: "power2.out" }, t);
  });
  parts.forEach(function (p, k) {
    tl.to(p, mob ? { scaleX: 1, duration: 0.6 } : draw ? { drawSVG: "100%", duration: 0.6, ease: "power2.inOut" } : { opacity: 1, duration: 0.5 }, 0.9 + k * 0.35);
  });
  if (mob) tl.to(comet, { opacity: 0, duration: 0.4 }, 0.7 + D);
  tl.add(function () { gsap.set([comet].concat(labs, cells, cores), { willChange: "auto" }); });
  ScrollTrigger.create({ trigger: root, start: "top 75%", once: true, onEnter: function () { tl.play(); } });
})();
