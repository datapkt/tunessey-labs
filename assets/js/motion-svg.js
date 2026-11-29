// Tunessey Labs: inline hero art and diagrams, then draw them in. No JS or reduced motion: the <img> stays.
(function () {
  var w = window, d = document, uid = 0, N = "none";
  if (!w.gsap || !w.DrawSVGPlugin || !w.ScrollTrigger || !w.fetch || !w.DOMParser) return;
  if (w.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger);
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  function rm(n) { n.parentNode && n.parentNode.removeChild(n); }
  function num(el, n) { return parseFloat(el.getAttribute(n)) || 0; }
  function eff(el, n) { // inherited presentation attribute
    for (; el && el.getAttribute; el = el.parentNode) if (el.hasAttribute(n)) return el.getAttribute(n);
    return N;
  }
  // Same-origin fetch -> clean <svg>, ids made unique per instance
  function load(src) {
    var u = new URL(src, location.href);
    if (u.origin !== location.origin) return Promise.reject();
    return fetch(u.href).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var x = new DOMParser().parseFromString(t, "image/svg+xml"), s = x.documentElement, p = "tl" + (++uid) + "-";
      if (s.nodeName !== "svg" || x.getElementsByTagName("parsererror").length) throw 0;
      s = d.importNode(s, true);
      each(s.querySelectorAll("script,foreignObject,title,desc"), rm);
      each([s].concat([].slice.call(s.querySelectorAll("*"))), function (el) {
        each([].slice.call(el.attributes), function (a) {
          var v = a.value;
          if (/^on/i.test(a.name)) el.removeAttribute(a.name);
          else if (a.name === "id") el.id = p + v;
          else if (/href$/.test(a.name) && v[0] === "#") el.setAttribute(a.name, "#" + p + v.slice(1));
          else if (v.indexOf("url(#") > -1) el.setAttribute(a.name, v.replace(/url\(#/g, "url(#" + p));
        });
      });
      s.removeAttribute("aria-labelledby");
      s.setAttribute("focusable", "false");
      return s;
    });
  }
  // Shapes -> draw (stroked), fade (fill-only, dashed boxes), conn (arrows, dashed lines)
  function classify(s) {
    var vb = (s.getAttribute("viewBox") || "").split(/[\s,]+/), o = { draw: [], fade: [], conn: [], rects: [], yel: [] };
    each(s.querySelectorAll("rect,circle,ellipse,line,polyline,polygon,path"), function (el) {
      if (el.closest("defs,marker,clipPath,mask,pattern")) return;
      var r = el.nodeName === "rect", dash = eff(el, "stroke-dasharray") !== N;
      if (r && !num(el, "x") && !num(el, "y") && num(el, "width") >= +vb[2] && num(el, "height") >= +vb[3]) return; // background
      if ((eff(el, "fill") + eff(el, "stroke")).toLowerCase().indexOf("f5c808") > -1) o.yel.push(el);
      if (r) o.rects.push(el);
      if (eff(el, "marker-end") !== N || (dash && /^(path|line|polyline)$/.test(el.nodeName))) o.conn.push(el);
      else if (eff(el, "stroke") !== N && eff(el, "stroke-width") !== "0" && !dash) o.draw.push(el);
      else o.fade.push(el);
    });
    return o;
  }
  function addDraw(tl, list, dur, stag) {
    list.forEach(function (el, i) {
      var t = i * stag;
      tl.fromTo(el, { drawSVG: "0%" }, { drawSVG: "100%", duration: dur, ease: "power2.out" }, t)
        .from(el, { opacity: 0, duration: 0.12, ease: N }, t);
      if (eff(el, "fill") !== N) tl.from(el, { fillOpacity: 0, duration: 0.5 }, t + dur / 2);
    });
  }
  function addConn(tl, list, at) {
    list.forEach(function (el, i) {
      var t = at + i * 0.08, mk = el.getAttribute("marker-end");
      if (eff(el, "stroke-dasharray") !== N) return tl.from(el, { opacity: 0, duration: 0.4 }, t);
      el.setAttribute("marker-end", N); // arrowhead waits for its line
      tl.fromTo(el, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.4, ease: "power2.inOut" }, t)
        .call(function () { mk ? el.setAttribute("marker-end", mk) : el.removeAttribute("marker-end"); }, null, t + 0.4);
    });
  }

  // (1) Hero art, lg+ only, drawn on load
  if (w.matchMedia("(min-width: 992px)").matches) each(d.querySelectorAll("img.hero-illus"), function (img) {
    if (getComputedStyle(img).display === N) return;
    var back = function () { img.style.opacity = ""; }, undo = setTimeout(back, 1500);
    img.style.opacity = "0";
    load(img.currentSrc || img.src).then(function (s) {
      clearTimeout(undo);
      if (!img.parentNode) return;
      s.setAttribute("class", img.className);
      s.setAttribute("aria-hidden", "true");
      s.setAttribute("width", img.getAttribute("width") || 240);
      s.setAttribute("height", img.getAttribute("height") || 160);
      img.parentNode.replaceChild(s, img);
      var o = classify(s), acc = o.yel[0], not = function (e) { return e !== acc; },
        lines = o.draw.filter(not), rest = o.fade.concat(o.conn).filter(not), all = lines.concat(rest),
        tl = gsap.timeline({ onComplete: function () { gsap.set(all, { clearProps: "all" }); } });
      addDraw(tl, lines, 0.45, Math.min(0.04, 0.6 / (lines.length || 1)));
      if (rest.length) tl.from(rest, { opacity: 0, duration: 0.5, stagger: 0.03 }, 0.3);
      if (acc) tl.fromTo(acc, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, transformOrigin: "50% 50%", duration: 0.35, ease: "power3.out" }, Math.min(1.05, tl.duration()))
        .call(function () { // very slow, gentle pulse; paused while off screen
          var p = gsap.to(acc, { scale: 1.12, opacity: 0.75, transformOrigin: "50% 50%", duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
          ScrollTrigger.create({ trigger: s, start: "top bottom", end: "bottom top", onToggle: function (st) { st.isActive ? p.resume() : p.pause(); } });
        });
    }, function () { clearTimeout(undo); back(); });
  });

  // (2) Diagrams: inline when near view, draw at 80%
  function diagram(fig) {
    var img = fig.querySelector("img");
    if (!img) return;
    var go = function () {
      load(img.currentSrc || img.src).then(function (s) {
        var alt = img.getAttribute("alt"), box = img.closest("picture") || img;
        if (!box.parentNode) return;
        if (alt) { s.setAttribute("role", "img"); s.setAttribute("aria-label", alt); } else s.setAttribute("aria-hidden", "true");
        s.setAttribute("class", "diagram-svg");
        box.parentNode.replaceChild(s, box);
        if (s.getBoundingClientRect().top > w.innerHeight) animate(s); // never hide one already on screen
      }, function () {});
    };
    img.complete && img.currentSrc ? go() : img.addEventListener("load", go, { once: true });
  }
  function animate(s) {
    var o = classify(s), groups = [], hi = o.rects.filter(function (e) { return o.yel.indexOf(e) > -1; })[0] || o.yel[0];
    each(s.querySelectorAll("text"), function (t) { // texts in the same smallest rect move as one group
      var x = num(t, "x"), y = num(t, "y") - 4, best = null, area = 1e9, g;
      o.rects.forEach(function (r) {
        var rx = num(r, "x"), ry = num(r, "y"), rw = num(r, "width"), rh = num(r, "height");
        if (x > rx && x < rx + rw && y > ry && y < ry + rh && rw * rh < area) { best = r; area = rw * rh; }
      });
      for (var i = 0; i < groups.length && !g; i++) if (best && groups[i].r === best) g = groups[i];
      if (!g) groups.push(g = { r: best, x: best ? num(best, "x") : x, y: best ? num(best, "y") : y - 12, t: [] });
      g.t.push(t);
    });
    groups.sort(function (a, b) { return Math.abs(a.y - b.y) > 20 ? a.y - b.y : a.x - b.x; }); // rows, then left to right
    var all = o.draw.concat(o.fade, o.conn, [].slice.call(s.querySelectorAll("text"))),
      tl = gsap.timeline({ paused: true, onComplete: function () { gsap.set(all, { clearProps: "all" }); } }),
      ds = Math.min(0.04, 0.5 / (o.draw.length || 1)), gs = Math.min(0.08, 0.9 / (groups.length || 1));
    addDraw(tl, o.draw, 0.6, ds);
    if (o.fade.length) tl.from(o.fade, { opacity: 0, duration: 0.5, stagger: ds }, 0.15);
    groups.forEach(function (g, i) { tl.from(g.t, { opacity: 0, y: 6, duration: 0.4, stagger: 0.03, ease: "power2.out" }, 0.3 + i * gs); });
    addConn(tl, o.conn, Math.max(0.3 + groups.length * gs, 0.6));
    if (hi) tl.call(function () { // soft halo around the highlighted box
      var c = hi.cloneNode(false);
      each(["style", "stroke-dasharray", "marker-end"], function (a) { c.removeAttribute(a); });
      c.setAttribute("fill", N); c.setAttribute("stroke", "#F5C808"); c.setAttribute("stroke-width", "2");
      hi.parentNode.insertBefore(c, hi.nextSibling);
      gsap.fromTo(c, { opacity: 0.8 }, { opacity: 0, scale: 1.06, transformOrigin: "50% 50%", duration: 0.9, ease: "power2.out", onComplete: function () { rm(c); } });
    }, null, "+=0.05");
    ScrollTrigger.create({ trigger: s, start: "clamp(top 80%)", once: true, onEnter: function () { tl.play(); } });
  }
  var figs = d.querySelectorAll("figure.diagram");
  if (!w.IntersectionObserver) return each(figs, diagram);
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); diagram(e.target); } });
  }, { rootMargin: "0px 0px 400px 0px" });
  each(figs, function (f) { io.observe(f); });
})();
