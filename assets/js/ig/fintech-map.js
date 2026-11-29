// Tunessey Labs infographic: fintech regulator map. Static SVG is the final state; this only animates it.
(function () {
  var w = window, d = document, fig = d.querySelector('[data-ig="fintech-map"]');
  if (!fig || !w.gsap) return;
  if (w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var draw = !!w.DrawSVGPlugin;
  if (draw) gsap.registerPlugin(DrawSVGPlugin);
  var svg = null;
  Array.prototype.forEach.call(fig.querySelectorAll("svg"), function (s) { if (!svg && s.getBoundingClientRect().width > 0) svg = s; });
  if (!svg) return;
  function q(s) { return gsap.utils.toArray(svg.querySelectorAll(s)); }
  var nodes = q(".fm-n"), cs = q(".fm-c"), hl = q(".fm-hl"), led = q(".fm-led"), ctr = svg.querySelector(".fm-ctr"),
    cg = q(".fm-cg"), rings = q(".fm-rings"), orb = svg.querySelector(".fm-orb"), od = q(".fm-od circle"),
    p0 = svg.querySelector(".fm-p"), pulses = [], k;
  for (k = 0; k < cs.length; k++) pulses.push(k ? p0.parentNode.appendChild(p0.cloneNode(true)) : p0);
  var below = fig.getBoundingClientRect().top > w.innerHeight * 0.9;

  // A pulse runs from the platform along connector i and lights that node
  function hit(i, dur) {
    var path = cs[i], pulse = pulses[i], L = path.getTotalLength(), o = { t: 0 }, t = gsap.timeline();
    t.set(pulse, { opacity: 1 })
      .to(o, { t: 1, duration: dur, ease: "power2.inOut", onUpdate: function () {
        var p = path.getPointAtLength(o.t * L);
        pulse.setAttribute("transform", "translate(" + p.x + " " + p.y + ")");
      } })
      .set(pulse, { opacity: 0 })
      .fromTo(hl[i], { opacity: 0.95 }, { opacity: 0, duration: 1.6, ease: "sine.out", immediateRender: false })
      .fromTo(led[i], { scale: 1.6, svgOrigin: led[i].getAttribute("cx") + " " + led[i].getAttribute("cy") }, { scale: 1, duration: 0.6, ease: "power2.out", immediateRender: false }, "<");
    return t;
  }

  // Ambient: slow orbit of three particles, a soft core glow, and one pulse to the next node every few seconds
  var amb = gsap.timeline({ paused: true }), L = orb.getTotalLength();
  function orbit(el, off) {
    var o = { t: off };
    return gsap.to(o, { t: off + 1, duration: 48, ease: "none", repeat: -1, onUpdate: function () {
      var p = orb.getPointAtLength((o.t % 1) * L);
      el.setAttribute("transform", "translate(" + p.x + " " + p.y + ")");
    } });
  }
  for (k = 0; k < od.length; k++) amb.add(orbit(od[k], k / od.length), 0);
  amb.to(cg, { opacity: 0.4, duration: 3, ease: "sine.inOut", repeat: -1, yoyo: true }, 0);
  var seq = gsap.timeline({ repeat: -1 });
  for (k = 0; k < cs.length; k++) seq.add(hit(k, 0.9), k * 2.6);
  seq.to({}, { duration: 1.5 });
  amb.add(seq, 1);

  var vis = false, ready = !below;
  function sync() { if (ready && vis) amb.play(); else amb.pause(); }
  if (w.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; sync(); }).observe(fig);
  else vis = true;
  if (!below) { sync(); return; }

  // Below the fold: platform first, connectors draw out, nodes arrive, then a pulse visits each in turn
  function ds(v) { var z = v === "0%"; return draw ? { drawSVG: v, opacity: z ? 0 : 1 } : { opacity: z ? 0 : 1 }; }
  gsap.set(ctr, { opacity: 0, scale: 0.94, transformOrigin: "50% 50%" });
  gsap.set(nodes, { opacity: 0, y: 10 });
  gsap.set(cs, ds("0%"));
  gsap.set(rings.concat(od), { opacity: 0 });
  gsap.set(led, { opacity: 0.25 });

  var tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" },
    onStart: function () { gsap.set(nodes, { willChange: "transform, opacity" }); },
    onComplete: function () { gsap.set(nodes, { willChange: "auto" }); ready = true; sync(); } });
  tl.to(ctr, { opacity: 1, scale: 1, duration: 0.6, ease: "power3.out" })
    .to(rings, { opacity: 1, duration: 0.9 }, "-=0.3")
    .to(cs, draw ? { drawSVG: "100%", opacity: 1, duration: 0.55, stagger: 0.08 } : { opacity: 1, duration: 0.55, stagger: 0.08 }, "-=0.7")
    .to(nodes, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, "-=0.55")
    .to(od, { opacity: 0.7, duration: 0.6 }, "-=0.3");
  for (k = 0; k < cs.length; k++) {
    tl.add(hit(k, 0.55), k === 0 ? "+=0.1" : "-=1.75");
    tl.to(led[k], { opacity: 1, duration: 0.3 }, "-=1.6");
  }

  if (w.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.create({ trigger: fig, start: "top 75%", once: true, onEnter: function () { tl.play(); } });
  } else if (w.IntersectionObserver) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); tl.play(); } }, { threshold: 0.25 });
    io.observe(fig);
  } else tl.play();
})();
