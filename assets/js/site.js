// Tunessey Labs — light scroll reveals with GSAP (vanilla JS, no build step)
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var mm = gsap.matchMedia();
  mm.add({ motion: "(prefers-reduced-motion: no-preference)" }, function (ctx) {
    if (!ctx.conditions.motion) return;
    document.documentElement.classList.add("js-motion");
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 88%",
      once: true,
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08, overwrite: true });
      }
    });
    return function () { document.documentElement.classList.remove("js-motion"); };
  });

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
