// Tunessey Labs infographic: tokenisation shrinks PCI DSS scope. Static SVG is the final state; this only animates it.
(function () {
  var w = window, d = document, fig = d.querySelector('[data-ig="pci-token"]');
  if (!fig || !w.gsap) return;
  if (w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var draw = !!w.DrawSVGPlugin;
  if (draw) gsap.registerPlugin(DrawSVGPlugin);
  var svg = null;
  Array.prototype.forEach.call(fig.querySelectorAll("svg"), function (s) { if (!svg && s.getBoundingClientRect().width > 0) svg = s; });
  if (!svg) return;
  function q(s) { return gsap.utils.toArray(svg.querySelectorAll(s)); }
  var mob = svg.classList.contains("ig-mobile");
  var nodes = q(".pt-n"), lns = q(".pt-ln"), big = svg.querySelector(".pt-big"), small = q(".pt-small"),
    late = q(".pt-after, .pt-foot, .pt-tl"), ic = q(".pt-ic"), gl = q(".pt-gl"), wh = q(".pt-wh"),
    tok = svg.querySelector(".pt-tok"), num = svg.querySelector(".pt-num"),
    pc = svg.querySelector(".pt-pc"), pt = svg.querySelector(".pt-pt"), dc = q(".pt-dc circle"), dt = q(".pt-dt rect");
  var below = fig.getBoundingClientRect().top > w.innerHeight * 0.9;

  // Ambient: card data runs to the vault, tokens run to the merchant
  var amb = gsap.timeline({ paused: true });
  function lane(path, els, dur, at) {
    var L = path.getTotalLength(), o = { t: 0 };
    amb.add(gsap.to(o, { t: 1, duration: dur, ease: "none", repeat: -1, onUpdate: function () {
      var p = path.getPointAtLength(o.t * L), a = Math.min(1, o.t * 8, (1 - o.t) * 8), k, r = "";
      if (els.length === 1) { var p2 = path.getPointAtLength(Math.min(L, o.t * L + 1)); r = " rotate(" + Math.atan2(p2.y - p.y, p2.x - p.x) * 57.3 + ")"; }
      for (k = 0; k < els.length; k++) {
        els[k].setAttribute("transform", "translate(" + p.x + " " + p.y + ")" + r);
        els[k].style.opacity = a * (els.length > 1 && k === 0 ? 0.35 : 1);
      }
    } }), at);
  }
  lane(pc, [dc[0], dc[1]], 2.4, 0); lane(pc, [dc[2], dc[3]], 2.4, 1.2);
  lane(pt, [dt[0]], 2.2, 0.4); lane(pt, [dt[1]], 2.2, 1.5);
  amb.to(gl, { opacity: 0.65, duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true }, 0);

  var vis = false, ready = !below;
  function sync() { if (ready && vis) amb.play(); else amb.pause(); }
  if (w.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; sync(); }).observe(fig);
  else vis = true;
  var target = tok.textContent, src = num.textContent, hex = "0123456789abcdef", sc = { p: 0 };
  function scramble(from) {
    return gsap.fromTo(sc, { p: 0 }, { p: 1, duration: 1.1, ease: "power1.inOut", onUpdate: function () {
      var n = target.length, k = Math.floor(sc.p * n), s = target.slice(0, k), i;
      for (i = k; i < n; i++) s += sc.p < 0.08 ? (from.charAt(i) || " ") : hex.charAt((Math.random() * 16) | 0);
      tok.textContent = s;
    } });
  }
  var shrink = mob ? { scaleY: 382 / 518, duration: 0.9, ease: "power3.inOut" } : { scaleX: 616 / 1152, duration: 0.9, ease: "power3.inOut" };
  gsap.set(big, { svgOrigin: mob ? "10 12" : "24 70" });

  function whenIn(fn) {
    if (w.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.create({ trigger: fig, start: "top 65%", once: true, onEnter: fn });
    } else if (w.IntersectionObserver) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: 0.35 });
      io.observe(fig);
    } else fn();
  }
  if (!below) { // already on screen: replay the scope shrink and the token over the visible final state
    var rp = gsap.timeline({ paused: true, delay: 0.3, onComplete: function () { ready = true; sync(); } })
      .add(scramble(target))
      .to(big, { opacity: 0.9, duration: 0.4 }, 0.2)
      .to(big, shrink, ">")
      .to(big, { opacity: 0, duration: 0.35 }, "-=0.2");
    ready = false; whenIn(function () { rp.play(); }); return;
  }

  // Below the fold: wide scope first, then tokenise and shrink it
  function ds(v) { var z = v === "0%"; return draw ? { drawSVG: v, opacity: z ? 0 : 1 } : { opacity: z ? 0 : 1 }; }
  gsap.set(nodes, { opacity: 0, y: 12 });
  gsap.set(lns.concat(ic), ds("0%"));
  gsap.set(small.concat(late, dc, dt), { opacity: 0 });
  gsap.set(big, { opacity: 0 });
  tok.textContent = src;

  var tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" },
    onStart: function () { gsap.set(nodes, { willChange: "transform, opacity" }); },
    onComplete: function () { gsap.set(nodes.concat(big), { willChange: "auto" }); ready = true; sync(); } });
  tl.to(big, { opacity: 1, duration: 0.5 })
    .to(nodes[0], { opacity: 1, y: 0, duration: 0.5 }, "-=0.2")
    .to(lns[0], ds("100%"), "-=0.1")
    .to(nodes[1], { opacity: 1, y: 0, duration: 0.45 }, "-=0.15")
    .to(ic, ds("100%"), "-=0.2")
    .to(lns[1], ds("100%"), "-=0.1")
    .to(nodes[2], { opacity: 1, y: 0, duration: 0.45 }, "-=0.15")
    .fromTo(wh, { rotation: -90, svgOrigin: mob ? "64 298" : "432 375" }, { rotation: 0, duration: 0.8, ease: "power3.out" }, "<")
    .to(lns[2], ds("100%"), "-=0.4")
    .to(nodes[3], { opacity: 1, y: 0, duration: 0.5 }, "-=0.2")
    .add(scramble(src), "-=0.1")
    .to(late[late.length - 1], { opacity: 1, duration: 0.4 }, "<0.3")
    .to(big, shrink, "+=0.15")
    .to(small, { opacity: 1, duration: 0.35 }, "-=0.2")
    .to(big, { opacity: 0, duration: 0.35 }, "<")
    .to(late.slice(0, -1), { opacity: 1, duration: 0.5, stagger: 0.08 }, "-=0.1");

  whenIn(function () { tl.play(); });
})();
