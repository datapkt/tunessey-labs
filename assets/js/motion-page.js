// Tunessey Labs — page motion: reading progress, TOC scrollspy, below-fold reveals, count-up.
// Content is fully visible without JS and with reduced motion.
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var doc = document, win = window;
  var header = doc.querySelector(".site-header");
  var reduce = win.matchMedia("(prefers-reduced-motion: reduce)");
  var SKIP = ".hero, .steps-track-wrap, .steps-track, .issuer-ledger, .cta-band, [data-reveal], .toc";

  function headerH() {
    if (!header || getComputedStyle(header).position !== "sticky") return 0;
    return header.offsetHeight;
  }

  // 1. Reading progress bar (articles only)
  var article = doc.querySelector("article.prose");
  if (article) {
    var bar = doc.createElement("div");
    bar.className = "mp-progress";
    bar.setAttribute("aria-hidden", "true");
    // Inside the sticky header it follows the header's height (incl. open mobile menu)
    if (headerH()) header.appendChild(bar); else { bar.className += " is-fixed"; doc.body.appendChild(bar); }
    gsap.set(bar, { scaleX: 0, transformOrigin: "0 50%" });
    gsap.to(bar, {
      scaleX: 1, ease: "none",
      scrollTrigger: { trigger: article, start: function () { return "top " + headerH() + "px"; }, end: "clamp(bottom bottom)", scrub: true, invalidateOnRefresh: true }
    });
  }

  // 2. TOC scrollspy + offset anchor scroll
  var toc = doc.querySelector("nav.toc");
  if (toc) {
    var links = [], targets = [], tops = [], current = -1;
    gsap.utils.toArray(toc.querySelectorAll('a[href^="#"]')).forEach(function (a) {
      var id = decodeURIComponent(a.getAttribute("href").slice(1));
      var t = id && doc.getElementById(id);
      if (t) { links.push(a); targets.push(t); }
    });
    var setCurrent = function (i) {
      if (i === current) return;
      if (current > -1) { links[current].classList.remove("is-current"); links[current].removeAttribute("aria-current"); }
      current = i;
      if (i > -1) { links[i].classList.add("is-current"); links[i].setAttribute("aria-current", "location"); }
    };
    var measure = function () {
      var y = win.pageYOffset;
      tops = targets.map(function (t) { return t.getBoundingClientRect().top + y; });
    };
    var spy = function () {
      var line = win.pageYOffset + headerH() + win.innerHeight * 0.25, i = -1;
      for (var k = 0; k < tops.length; k++) if (tops[k] <= line) i = k;
      // Reached the end of the page: last section is current
      if (win.innerHeight + win.pageYOffset >= doc.documentElement.scrollHeight - 2 && tops.length) i = tops.length - 1;
      setCurrent(i);
    };
    if (links.length) {
      ScrollTrigger.create({ start: 0, end: "max", onRefresh: function () { measure(); spy(); }, onUpdate: spy });
      toc.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        var i = links.indexOf(a);
        if (i < 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        var t = targets[i];
        var top = t.getBoundingClientRect().top - (gsap.getProperty(t, "y") || 0) + win.pageYOffset - headerH() - 16;
        win.scrollTo({ top: Math.max(0, top), behavior: reduce.matches ? "auto" : "smooth" });
        if (history.pushState) history.pushState(null, "", "#" + t.id);
        // Move the focus start point like a native anchor jump, without a second scroll
        if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1");
        t.focus({ preventScroll: true });
        setCurrent(i);
      });
    }
  }

  // 3. Below-the-fold reveals, 5. count-up — motion users only
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", function () {
    var limit = win.innerHeight;
    var used = [];
    var pick = function (sel, extraTest) {
      return gsap.utils.toArray(sel).filter(function (el) {
        if (el.closest(SKIP) || el.getBoundingClientRect().top <= limit) return false;
        if (extraTest && !extraTest(el)) return false;
        for (var k = 0; k < used.length; k++) if (used[k] !== el && used[k].contains(el)) return false;
        used.push(el);
        return true;
      });
    };
    var reveal = function (els, from, opts) {
      if (!els.length) return;
      opts = opts || {};
      from.opacity = 0;
      from.transition = "none"; // CSS transform transitions would fight the tween
      gsap.set(els, from);
      ScrollTrigger.batch(els, {
        start: "top 90%", once: true, interval: 0.1, batchMax: opts.max || 6,
        onEnter: function (batch) {
          gsap.to(batch, { opacity: 1, x: 0, y: 0, duration: opts.d || 0.5, ease: "power3.out", stagger: opts.s || 0.06, overwrite: true, clearProps: "opacity,transform,transition" });
        }
      });
    };

    reveal(pick(".callout"), { x: -12 }, { d: 0.5 });
    reveal(pick(".signer"), { y: 12 });
    reveal(pick("figure.diagram"), { y: 16 }, { d: 0.6 });
    reveal(pick(".card-tl"), { y: 16 }, { s: 0.08, d: 0.55 });
    reveal(pick(".svc-list li"), { y: 10 }, { s: 0.05, max: 8, d: 0.45 });
    reveal(pick("h2.h-section, .prose h2"), { y: 10 }, { d: 0.45 });

    // Count-up: number already in the HTML; animate it only when it starts off-screen
    var counted = [];
    pick("[data-count]").forEach(function (el) {
      var text = el.textContent, m = text.match(/\d[\d,]*/);
      var end = parseInt(el.getAttribute("data-count"), 10);
      if (isNaN(end)) end = m ? parseInt(m[0].replace(/,/g, ""), 10) : NaN;
      if (isNaN(end) || !m) return;
      var locale = /\d,\d\d,\d{3}/.test(m[0]) ? "en-IN" : "en-US";
      var fmt = function (n) { return m[0].indexOf(",") > -1 ? n.toLocaleString(locale) : String(n); };
      var o = { v: 0 };
      var paint = function () { el.textContent = text.replace(m[0], fmt(Math.round(o.v))); };
      counted.push([el, text]);
      paint();
      gsap.to(o, { v: end, duration: 1.1, ease: "power2.out", onUpdate: paint, onComplete: function () { el.textContent = text; },
        scrollTrigger: { trigger: el, start: "top 90%", once: true } });
    });
    return function () { counted.forEach(function (c) { c[0].textContent = c[1]; }); };
  });

  // Table rows: desktop only (tables stack into cards below 992px)
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference) and (min-width: 992px)", function () {
    var limit = win.innerHeight;
    var rows = gsap.utils.toArray(".table-tl tbody tr").filter(function (tr) {
      return !tr.closest(SKIP) && tr.getBoundingClientRect().top > limit;
    });
    if (!rows.length) return;
    // Last row only fades: moving it down would overflow .table-wrap (overflow-x: auto) and flash a scrollbar
    gsap.set(rows, { opacity: 0, y: function (i, tr) { return tr.nextElementSibling ? 8 : 0; } });
    ScrollTrigger.batch(rows, {
      start: "top 92%", once: true, interval: 0.1, batchMax: 8,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", stagger: 0.04, overwrite: true, clearProps: "opacity,transform" });
      }
    });
  });
})();
