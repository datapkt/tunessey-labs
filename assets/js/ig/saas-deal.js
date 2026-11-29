// Infographic: questionnaire -> SOC 2 / ISO 27001 -> readiness ring -> unblock deals. Static SVG is the final state.
(function () {
  var fig = document.querySelector('[data-ig="saas-deal"]');
  if (!fig || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var draw = !!window.DrawSVGPlugin;
  if (draw) gsap.registerPlugin(DrawSVGPlugin);

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", function () {
    var mob = window.matchMedia("(max-width: 575.98px)").matches;
    var svg = fig.querySelector(mob ? ".ig-mobile" : ".ig-desktop");
    if (!svg) return;
    function q(s) { return gsap.utils.toArray(svg.querySelectorAll(s)); }
    function d(t, v) { v = v || {}; if (draw) v.drawSVG = 0; else v.opacity = 0; return v; }
    var ready = false, visible = false;

    // Ambient: the readiness ring glows gently
    var glow = gsap.fromTo(q(".sd-glow"), { opacity: 0.35 }, { opacity: 1, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
    function sync() { if (ready && visible) glow.play(); else glow.pause(); }
    ScrollTrigger.create({ trigger: fig, start: "top bottom", end: "bottom top", onToggle: function (s) { visible = s.isActive; sync(); } });

    if (fig.getBoundingClientRect().top < window.innerHeight * 0.9) { ready = true; sync(); return; }

    var lines = q(".sd-line"), chk = q(".sd-chk"), segs = q(".sd-seg"), legs = q(".sd-leg");
    var tl = gsap.timeline({
      defaults: { ease: "power3.out", duration: 0.6 },
      scrollTrigger: { trigger: fig, start: "top 72%", once: true },
      onComplete: function () { ready = true; sync(); }
    });
    tl.from(q(".sd-card"), { x: mob ? 0 : -28, y: mob ? -12 : 0, scale: 0.97, opacity: 0, transformOrigin: "50% 50%", duration: 0.7 })
      .from(chk.slice(0, 3), d(0, { stagger: 0.12, duration: 0.3, ease: "power2.out" }), "-=0.2")
      .from(lines.slice(0, 3), d(0, { duration: 0.55, stagger: 0.08, ease: "power2.inOut" }), "-=0.1")
      .from(q(".sd-node"), { scale: 0, transformOrigin: "50% 50%", duration: 0.35 }, "<")
      .from(q(".sd-badge"), { y: 10, scale: 0.96, opacity: 0, transformOrigin: "50% 50%", stagger: 0.12 }, "-=0.25")
      .from(q(".sd-cap"), { opacity: 0, duration: 0.4 }, "-=0.3")
      .from(lines.slice(3, 5), d(0, { duration: 0.55, ease: "power2.inOut" }), "-=0.2")
      .from(q(".sd-ring text, .sd-glow"), { opacity: 0, duration: 0.4 }, "-=0.1")
      .from(segs, d(0, { duration: 0.38, stagger: 0.38, ease: "power1.inOut" }), "<");
    if (legs.length) tl.from(legs, { opacity: 0.3, x: -6, duration: 0.3, stagger: 0.38 }, "<");
    tl.from(lines.slice(5), d(0, { duration: 0.4, ease: "power2.inOut" }))
      .from(q(".sd-end"), { x: mob ? 0 : 16, y: mob ? 12 : 0, opacity: 0 }, "-=0.1")
      .from(q(".sd-endchk"), d(0, { duration: 0.35 }), "-=0.25");
  });
})();
