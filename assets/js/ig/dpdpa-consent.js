// Tunessey Labs infographic: DPDPA consent flow. Static SVG is the final state; this only animates it.
(function () {
  var w = window, d = document, fig = d.querySelector('[data-ig="dpdpa-consent"]');
  if (!fig || !w.gsap) return;
  if (w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var draw = !!w.DrawSVGPlugin;
  if (draw) gsap.registerPlugin(DrawSVGPlugin);
  var svg = null;
  Array.prototype.forEach.call(fig.querySelectorAll("svg"), function (s) { if (!svg && s.getBoundingClientRect().width > 0) svg = s; });
  if (!svg) return;
  function q(s) { return gsap.utils.toArray(svg.querySelectorAll(s)); }
  var mob = svg.classList.contains("ig-mobile"), off = mob ? -24 : -44;
  var nodes = q(".dc-n"), segs = q(".dc-seg"), cms = q(".dc-cm"), wd = q(".dc-wd"), on = q(".dc-on"), knob = q(".dc-knob"),
    st = q(".dc-st"), sh = q(".dc-sh"), ck = q(".dc-ck"), nl = q(".dc-nl"), glow = q(".dc-glow"), pd = q(".dc-pd"),
    track = svg.querySelector(".dc-track"), dots = q(".dc-dots circle");
  var below = fig.getBoundingClientRect().top > w.innerHeight * 0.9;

  // Ambient: personal data particles travel only once consent is on
  var amb = gsap.timeline({ paused: true }), L = track.getTotalLength(), n = dots.length / 2, i;
  function lane(k) {
    var halo = dots[k * 2], dot = dots[k * 2 + 1], o = { t: 0 };
    return gsap.to(o, { t: 1, duration: mob ? 1.6 : 2.4, ease: "none", repeat: -1, onUpdate: function () {
      var p = track.getPointAtLength(o.t * L), tr = "translate(" + p.x + " " + p.y + ")",
        a = Math.min(1, o.t * 8, (1 - o.t) * 8);
      halo.setAttribute("transform", tr); dot.setAttribute("transform", tr);
      dot.style.opacity = a; halo.style.opacity = a * 0.35;
    } });
  }
  for (i = 0; i < n; i++) amb.add(lane(i), i * (mob ? 1.6 : 2.4) / n);
  amb.to(glow, { opacity: 0.6, duration: 2.4, ease: "sine.inOut", repeat: -1, yoyo: true }, 0);

  var vis = false, ready = !below;
  function sync() { if (ready && vis) amb.play(); else amb.pause(); }
  if (w.IntersectionObserver) {
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; sync(); }).observe(fig);
  } else { vis = true; }

  if (!below) { sync(); return; }

  // Below the fold: start from the empty state and build the flow on scroll
  function ds(el, v) { var z = v === "0%"; return draw ? { drawSVG: v, opacity: z ? 0 : 1 } : { opacity: z ? 0 : 1 }; }
  gsap.set(nodes, { opacity: 0, y: 12 });
  gsap.set(segs.concat(cms, nl, sh, ck), ds(null, "0%"));
  gsap.set(wd.concat(pd, dots), { opacity: 0 });
  gsap.set(on, { opacity: 0 });
  gsap.set(st, { opacity: 0 });
  gsap.set(knob, { x: off });

  var tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" },
    onStart: function () { gsap.set(nodes, { willChange: "transform, opacity" }); },
    onComplete: function () { gsap.set(nodes, { willChange: "auto" }); ready = true; sync(); } });
  tl.to(nodes[0], { opacity: 1, y: 0, duration: 0.5 })
    .to(segs[0], ds(0, "100%"), "-=0.15")
    .to(nodes[1], { opacity: 1, y: 0, duration: 0.45 }, "-=0.1")
    .to(nl, ds(0, "100%"), "-=0.2")
    .to(segs[1], ds(0, "100%"), "-=0.2")
    .to(nodes[2], { opacity: 1, y: 0, duration: 0.4 }, "-=0.1")
    .to(knob, { x: 0, duration: 0.45, ease: "power3.inOut" }, "+=0.15")
    .to(on, { opacity: function (k, el) { return el.getAttribute("filter") ? 0.25 : 1; }, duration: 0.35 }, "<0.1")
    .to(st, { opacity: 1, duration: 0.3 }, "<0.15")
    .to(segs[2], ds(0, "100%"), "-=0.05")
    .to(pd, { opacity: 1, duration: 0.4 }, "<")
    .to(nodes[3], { opacity: 1, y: 0, duration: 0.5 }, "-=0.25")
    .to(sh, ds(0, "100%"), "-=0.2")
    .to(ck, ds(0, "100%"), "-=0.15")
    .to(cms, ds(0, "100%"), "-=0.1")
    .to(nodes[4], { opacity: 1, y: 0, duration: 0.5 }, "<0.3")
    .to(wd, { opacity: 1, duration: 0.6 }, "-=0.2")
;
  onEnter(function () { tl.play(); });

  function onEnter(fn) {
    if (w.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.create({ trigger: fig, start: "top 75%", once: true, onEnter: fn });
    } else if (w.IntersectionObserver) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: 0.25 });
      io.observe(fig);
    } else fn();
  }
})();
