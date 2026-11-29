/* Moving infographic: concentric layers around patient data, with a scanning sweep. Static SVG is the final state. */
(function () {
  var root = document.querySelector('[data-ig="health-layers"]');
  if (!root || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var hasDraw = !!window.DrawSVGPlugin;
  if (hasDraw) gsap.registerPlugin(DrawSVGPlugin);
  var svg = root.querySelector(window.matchMedia('(max-width: 575.98px)').matches ? '.ig-mobile' : '.ig-desktop');
  if (!svg) return;
  function q(s) { return gsap.utils.toArray(svg.querySelectorAll(s)); }

  var ring0 = svg.querySelector('.a-ring'), cx = ring0.getAttribute('cx'), cy = ring0.getAttribute('cy'),
      origin = cx + ' ' + cy, sweep = svg.querySelector('.a-sweep'), nodes = q('.a-nodes circle'),
      bands = q('.a-band').reverse(), rings = q('.a-ring'), labels = q('.a-labels text'), cards = q('.a-card');
  var introDone = false, visible = false, T = 14, R0 = 40;
  function frac(n) { return (((+n.getAttribute('data-a') - R0) % 360) + 360) % 360 / 360; }

  /* Ambient: one slow revolution every T seconds; each node brightens as the sweep's leading edge crosses it. */
  var amb = gsap.timeline({ paused: true, repeat: -1 });
  amb.fromTo(sweep, { rotation: R0 }, { rotation: R0 + 360, svgOrigin: origin, duration: T, ease: 'none' }, 0);
  nodes.forEach(function (n) {
    var at = frac(n) * T;
    amb.fromTo(n, { opacity: 0.4 }, { opacity: 1, duration: 0.25, ease: 'power2.out', immediateRender: false }, at)
       .to(n, { opacity: 0.4, duration: 1.8, ease: 'power2.in' }, at + 0.25);
  });
  function syncAmb() {
    if (introDone && visible) amb.play(); else amb.pause();
  }
  var vis = ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: function (s) { visible = s.isActive; syncAmb(); } });
  function startAmb() { gsap.set(nodes, { opacity: 0.4 }); introDone = true; syncAmb(); }

  /* Pre-hide only if every element we would hide starts below the fold. */
  function belowFold(els) { var m = Infinity; els.forEach(function (e) { m = Math.min(m, e.getBoundingClientRect().top); }); return m > window.innerHeight; }
  var below = belowFold(bands.concat(labels, cards, [sweep]));
  if (!below) { visible = vis.isActive; startAmb(); return; }

  /* Below the fold: rings draw out from the centre, then one quicker sweep passes before the slow loop. */
  var moving = bands.concat(cards, [sweep]);
  gsap.set(bands, { scale: 0.2, opacity: 0, svgOrigin: origin });
  gsap.set(labels, { opacity: 0 });
  gsap.set(cards, { x: 24, opacity: 0 });
  gsap.set(sweep, { opacity: 0 });
  if (hasDraw) gsap.set(rings, { drawSVG: '0%' });

  var tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' },
    onStart: function () { gsap.set(moving, { willChange: 'transform, opacity' }); },
    onComplete: function () { gsap.set(moving, { willChange: 'auto' }); startAmb(); } });
  /* bands reversed: core first, outermost last. */
  bands.forEach(function (b, i) {
    var at = i * 0.22;
    tl.to(b, { scale: 1, opacity: 1, duration: 0.8 }, at);
    if (hasDraw && rings[i]) tl.to(rings[i], { drawSVG: '100%', duration: 0.8, ease: 'power2.inOut' }, at + 0.1);
    if (cards[i]) tl.to(cards[i], { x: 0, opacity: 1, duration: 0.6 }, at + 0.25);
    if (i > 0 && labels[i - 1]) tl.to(labels[i - 1], { opacity: 1, duration: 0.5, ease: 'power2.out' }, at + 0.45);
  });
  var s = 1.3;
  tl.to(sweep, { opacity: 1, duration: 0.3, ease: 'power2.out' }, s)
    .fromTo(sweep, { rotation: R0 }, { rotation: R0 + 360, svgOrigin: origin, duration: 2.2, ease: 'power2.inOut' }, s);
  nodes.forEach(function (n) {
    /* approximate crossing time under power2.inOut */
    var p = frac(n), e = p < 0.5 ? Math.sqrt(p / 2) : 1 - Math.sqrt((1 - p) / 2);
    tl.fromTo(n, { opacity: 0.4 }, { opacity: 1, duration: 0.2, immediateRender: false }, s + e * 2.2);
  });
  gsap.set(nodes, { opacity: 0.4 });
  ScrollTrigger.create({ trigger: root, start: 'top 78%', once: true, onEnter: function () { tl.play(); } });
})();
