// Tunessey Labs — small enhancements, vanilla JS. Content is fully visible without JS.
(function () {
  // Mobile tables: give each cell its column heading
  document.querySelectorAll(".table-tl").forEach(function (table) {
    var heads = Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); });
    if (!heads.length) return;
    table.querySelectorAll("tbody tr").forEach(function (tr) {
      Array.prototype.forEach.call(tr.children, function (cell, i) {
        if (heads[i] && !cell.hasAttribute("data-label")) cell.setAttribute("data-label", heads[i]);
      });
    });
  });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // Header shadow once the page scrolls
  var header = document.querySelector(".site-header");
  if (header) {
    ScrollTrigger.create({ start: 8, end: "max", toggleClass: { targets: header, className: "is-scrolled" } });
  }

  // Reveal only items that start below the fold, so nothing above it blinks
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", function () {
    var limit = window.innerHeight * 0.92;
    var els = gsap.utils.toArray("[data-reveal]").filter(function (el) {
      return el.getBoundingClientRect().top > limit;
    });
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 12 });
    ScrollTrigger.batch(els, {
      start: "top 92%",
      once: true,
      interval: 0.1,
      batchMax: 6,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.05, overwrite: true, clearProps: "opacity,transform" });
      }
    });
  });


  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
