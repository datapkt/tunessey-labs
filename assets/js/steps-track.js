// Steps track: dot travels on scroll (scrub, no pin)
(function () {
  var wrap = document.querySelector("[data-steps-track]");
  if (!wrap || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var track = wrap.querySelector(".steps-track"),
      fill = wrap.querySelector(".steps-track__fill"),
      dot = wrap.querySelector(".steps-track__dot"),
      items = gsap.utils.toArray(wrap.querySelectorAll(".steps li"));

  function setup(vertical) {
    return function () {
      var stops = [], last = -1;
      function measure() {
        var len = vertical ? track.offsetHeight : track.offsetWidth;
        stops = items.map(function (li) { return (vertical ? li.offsetTop : li.offsetLeft) / len; });
      }
      function mark(p) {
        var n = 0;
        while (n < stops.length && p > stops[n] - 0.002) n++;
        if (n === last) return;
        last = n;
        items.forEach(function (li, i) { li.classList.toggle("is-passed", i < n); });
      }
      wrap.classList.add("is-live");
      measure();
      function sync() { mark(tl.progress()); }
      var tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: sync,
        scrollTrigger: {
          trigger: wrap,
          start: vertical ? "top 75%" : "top 85%",
          end: vertical ? "bottom 55%" : "top 30%",
          scrub: 0.6,
          invalidateOnRefresh: true,
          onRefresh: measure,
          onUpdate: sync
        }
      });
      tl.fromTo(fill, vertical ? { scaleY: 0, scaleX: 1 } : { scaleX: 0, scaleY: 1 }, vertical ? { scaleY: 1 } : { scaleX: 1 }, 0)
        .fromTo(dot, { x: 0, y: 0 }, vertical
          ? { y: function () { return track.offsetHeight; } }
          : { x: function () { return track.offsetWidth - 10; } }, 0);
      mark(0.001);
      return function () {
        wrap.classList.remove("is-live");
        items.forEach(function (li) { li.classList.remove("is-passed"); });
      };
    };
  }

  var mm = gsap.matchMedia();
  mm.add("(min-width: 992px) and (prefers-reduced-motion: no-preference)", setup(false));
  mm.add("(max-width: 991.98px) and (prefers-reduced-motion: no-preference)", setup(true));
})();
