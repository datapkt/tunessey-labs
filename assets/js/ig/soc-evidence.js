// Infographic: SOC 2 controls -> evidence -> CPA-signed report. Static SVG is the final state.
(function () {
  var fig = document.querySelector('[data-ig="soc-evidence"]');
  if (!fig || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var draw = !!window.DrawSVGPlugin;
  if (draw) gsap.registerPlugin(DrawSVGPlugin);

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", function () {
    var mob = window.matchMedia("(max-width: 575.98px)").matches;
    var svg = fig.querySelector(mob ? ".ig-mobile" : ".ig-desktop");
    if (!svg) return;
    function q(s) { return gsap.utils.toArray(svg.querySelectorAll(s)); }
    var flows = q(".se-flow"), loops = [], ready = false, visible = false;

    // Ambient: evidence particles drift along their paths; the stack breathes slowly
    flows.forEach(function (p, i) {
      var gap = parseFloat(p.getAttribute("data-gap")) || 36;
      loops.push(gsap.fromTo(p, { strokeDashoffset: 0 }, { strokeDashoffset: -gap, duration: 1.6 + (i % 3) * 0.35, ease: "none", repeat: -1, paused: true }));
    });
    loops.push(gsap.to(q(".se-halo, .se-seal-glow"), { opacity: 0.2, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }));
    function sync() { loops.forEach(function (t) { if (ready && visible) t.play(); else t.pause(); }); }
    ScrollTrigger.create({ trigger: fig, start: "top bottom", end: "bottom top", onToggle: function (s) { visible = s.isActive; sync(); } });

    // Intro only when the figure starts below the fold
    if (fig.getBoundingClientRect().top < window.innerHeight * 0.9) { ready = true; sync(); return; }

    var lines = q(".se-line"), chk = q(".se-chk");
    gsap.set(flows, { opacity: 0 });
    var tl = gsap.timeline({
      defaults: { ease: "power3.out", duration: 0.6 },
      scrollTrigger: { trigger: fig, start: "top 72%", once: true },
      onComplete: function () { ready = true; sync(); }
    });
    tl.from(q(".se-chip"), { x: mob ? 0 : -18, y: mob ? 10 : 0, opacity: 0, stagger: 0.07 })
      .from(lines.slice(0, -1), draw ? { drawSVG: 0, duration: 0.7, stagger: 0.05, ease: "power2.inOut" } : { opacity: 0, stagger: 0.05 }, "-=0.25")
      .from(q(".se-sheet"), { y: 14, opacity: 0, stagger: 0.08 }, "-=0.35")
      .from(q(".se-halo, .se-cap"), { opacity: 0, duration: 0.5 }, "<0.2")
      .from(lines.slice(-1), draw ? { drawSVG: 0, duration: 0.45, ease: "power2.inOut" } : { opacity: 0 })
      .from(q(".se-doc"), { x: mob ? 0 : 16, y: mob ? 12 : 0, opacity: 0 }, "-=0.15")
      .from(q(".se-row"), { x: -8, opacity: 0, stagger: 0.14, duration: 0.45 }, "-=0.2")
      .from(chk.slice(0, -1), draw ? { drawSVG: 0, stagger: 0.14, duration: 0.35, ease: "power2.out" } : { opacity: 0 }, "<0.1")
      .from(q(".se-bar"), { scaleX: 0, transformOrigin: "0 50%", opacity: 0, stagger: 0.06, duration: 0.4 }, "-=0.2")
      .from(q(".se-div"), { opacity: 0, duration: 0.3 }, "-=0.2")
      .from(q(".se-seal"), { scale: 0.92, opacity: 0, transformOrigin: "0% 50%", duration: 0.55 })
      .from(q(".se-ring"), draw ? { drawSVG: 0, duration: 0.6, ease: "power2.inOut" } : { opacity: 0 }, "<")
      .from(chk.slice(-1), draw ? { drawSVG: 0, duration: 0.35 } : { opacity: 0 }, "-=0.2")
      .to(flows, { opacity: 0.75, duration: 0.6, ease: "power2.out" }, "-=0.3");
  });
})();
