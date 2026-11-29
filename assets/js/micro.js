// Tunessey Labs micro-interactions: adds classes only; content is fully visible without JS.
(function () {
  if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function once(el, fn) {
    var io = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      io.disconnect();
      requestAnimationFrame(function () { el.classList.add("mi-in"); });
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
  }
  var fold = innerHeight * 0.92;
  document.querySelectorAll(".issuer-ledger").forEach(function (el) {
    if (el.getBoundingClientRect().top < fold) return; // already on screen: leave static, no blink
    el.querySelectorAll("dl > div").forEach(function (row, i) { row.style.setProperty("--i", i); });
    el.classList.add("mi-pre");
    once(el);
  });
  document.querySelectorAll(".cta-band").forEach(once);
})();
