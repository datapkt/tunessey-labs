// Hero map: control set fans out to six frameworks. Plays once on load.
(function () {
  var root = document.querySelector("[data-hero-map]");
  var doc = document.documentElement;
  function ready() { doc.classList.remove("hm-pending"); }
  if (!root) return;
  if (!window.gsap || !window.DrawSVGPlugin || !window.MotionPathPlugin || !doc.classList.contains("hm-pending")) return ready();
  gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin);

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", function () {
    var q = gsap.utils.selector(root);
    var rows = q(".hm-row"), lines = q(".hm-line"), fws = q(".hm-fw"), dots = q(".hm-dot");
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.from(q(".hm-card, .hm-cap"), { opacity: 0, duration: 0.4 })
      .from(rows, { opacity: 0, scaleX: 0.4, transformOrigin: "0 50%", duration: 0.35, stagger: 0.045 }, 0.1)
      .from(q(".hm-hub"), { opacity: 0, scale: 0.6, transformOrigin: "50% 50%", duration: 0.3, ease: "back.out(2)" }, 0.55);

    // Gaps shrink as the fan goes on, so it reads as one wave
    var starts = [0, 0.16, 0.3, 0.42, 0.52, 0.6];
    lines.forEach(function (line, i) {
      var at = 0.75 + starts[i], fw = fws[i], dot = dots[i];
      var arrive = at + 0.6;
      tl.fromTo(line, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.6, ease: "power2.inOut" }, at)
        .set(dot, { opacity: 1 }, at)
        .to(dot, { motionPath: { path: line, align: line, alignOrigin: [0.5, 0.5] }, duration: 0.6, ease: "power2.inOut" }, at)
        .to(dot, { opacity: 0, scale: 0.5, transformOrigin: "50% 50%", duration: 0.2, ease: "power2.out" }, arrive)
        .from(fw.querySelector(".hm-label"), { fill: "#7D8389", duration: 0.3, ease: "power1.out" }, arrive - 0.05)
        .fromTo(fw.querySelector(".hm-tick"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.25, ease: "power2.out" }, arrive);
    });
    tl.eventCallback("onStart", ready);
    ready();
  });
  ready();
})();
