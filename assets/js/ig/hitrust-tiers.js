/* Moving infographic: HITRUST e1 / i1 / r2 nested tiers. Static SVG is the final state. */
(function () {
  var root = document.querySelector('[data-ig="hitrust-tiers"]');
  if (!root || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var hasDraw = !!window.DrawSVGPlugin;
  if (hasDraw) gsap.registerPlugin(DrawSVGPlugin);
  var svg = root.querySelector(window.matchMedia('(max-width: 575.98px)').matches ? '.ig-mobile' : '.ig-desktop');
  if (!svg) return;
  function q(s) { return gsap.utils.toArray(svg.querySelectorAll(s)); }

  var slabs = q('.a-slab'), guides = q('.a-guide'), links = q('.a-link'), cards = q('.a-card'),
      nums = q('.a-num'), valids = q('.a-valid'), edges = q('.a-edge'), partG = svg.querySelector('.a-part'),
      parts = q('.a-part circle');
  var introDone = false, visible = false;

  /* Ambient: requirement "particles" carry down from e1 into i1 into r2 (work carries forward). */
  var amb = gsap.timeline({ paused: true, repeat: -1 });
  parts.forEach(function (p, i) {
    var d = +p.getAttribute('data-d'), t = (i % 3) * 0.8 + (i > 2 ? 1.2 : 0);
    amb.fromTo(p, { y: 0 }, { y: d, duration: 2.4, ease: 'none' }, t)
       .fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none' }, t)
       .to(p, { opacity: 0, duration: 0.6, ease: 'none' }, t + 1.8);
  });
  amb.fromTo(edges, { strokeOpacity: 0.45 }, { strokeOpacity: 0.85, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: 1, stagger: 0.3 }, 0);
  function syncAmb() {
    if (introDone && visible) { gsap.set(partG, { opacity: 1 }); amb.play(); } else amb.pause();
  }
  var vis = ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: function (s) { visible = s.isActive; syncAmb(); } });

  /* Pre-hide only if every element we would hide starts below the fold. */
  function belowFold(els) { var m = Infinity; els.forEach(function (e) { m = Math.min(m, e.getBoundingClientRect().top); }); return m > window.innerHeight; }
  var below = belowFold(slabs.concat(guides, links, cards));
  if (!below) { introDone = true; visible = vis.isActive; syncAmb(); return; }

  /* Below the fold: set start states, then play once on enter. */
  var moving = slabs.concat(cards, valids);
  gsap.set(slabs, { y: 34, opacity: 0 });
  gsap.set(guides, { opacity: 0 });
  gsap.set(cards, { x: 24, opacity: 0 });
  gsap.set(valids, { y: 8, opacity: 0 });
  if (hasDraw) gsap.set(links, { drawSVG: '0%' });
  nums.forEach(function (n) { n.textContent = '0'; });

  var tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' },
    onStart: function () { gsap.set(moving, { willChange: 'transform, opacity' }); },
    onComplete: function () { gsap.set(moving, { willChange: 'auto' }); introDone = true; syncAmb(); } });
  /* DOM order is r2, i1, e1: the stack rises from the base. */
  tl.to(slabs, { y: 0, opacity: 1, duration: 0.8, stagger: 0.2 })
    .to(guides, { opacity: 1, duration: 0.5, stagger: 0.2 }, 0.45);
  /* Cards/links are e1, i1, r2 top to bottom; reveal each with its slab. */
  cards.forEach(function (c, i) {
    var at = 0.5 + (2 - i) * 0.2;
    if (hasDraw && links[i]) tl.to(links[i], { drawSVG: '100%', duration: 0.5, ease: 'power2.out' }, at);
    tl.to(c, { x: 0, opacity: 1, duration: 0.7 }, at + 0.2);
    if (valids[i]) tl.to(valids[i], { y: 0, opacity: 1, duration: 0.5 }, at + 0.55);
  });
  nums.forEach(function (n, i) {
    var o = { v: 0 }, to = +n.getAttribute('data-to');
    tl.to(o, { v: to, duration: 1.1, ease: 'power2.out', onUpdate: function () { n.textContent = Math.round(o.v); } }, 0.75 + (1 - i) * 0.2);
  });
  ScrollTrigger.create({ trigger: root, start: 'top 78%', once: true, onEnter: function () { tl.play(); } });
})();
