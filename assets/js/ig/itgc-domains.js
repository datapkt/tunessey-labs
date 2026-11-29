/* Moving infographic: four ITGC domains feeding financial reporting reliance. Static SVG is the final state. */
(function () {
  var root = document.querySelector('[data-ig="itgc-domains"]');
  if (!root || !window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var hasDraw = !!window.DrawSVGPlugin;
  if (hasDraw) gsap.registerPlugin(DrawSVGPlugin);
  var svg = root.querySelector(window.matchMedia('(max-width: 575.98px)').matches ? '.ig-mobile' : '.ig-desktop');
  if (!svg) return;
  function q(s, el) { return gsap.utils.toArray((el || svg).querySelectorAll(s)); }

  var quads = q('.a-q'), links = q('.a-link'), core = svg.querySelector('.a-core'),
      halo = svg.querySelector('.a-halo'), dots = q('.a-dot'), partG = svg.querySelector('.a-part'),
      parts = q('.a-part circle');
  var introDone = false, visible = false;

  /* Ambient: evidence particles travel from each domain into the centre; a slow halo breath. */
  var amb = gsap.timeline({ paused: true, repeat: -1 });
  parts.forEach(function (p, i) {
    var path = links[i]; if (!path) return;
    var len = path.getTotalLength(), o = { t: 0 };
    function place() { var pt = path.getPointAtLength(o.t * len); p.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')'); }
    place();
    amb.fromTo(o, { t: 0 }, { t: 1, duration: 2.2, ease: 'power1.inOut', onUpdate: place }, i * 1.1)
       .fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'none' }, i * 1.1)
       .to(p, { opacity: 0, duration: 0.4, ease: 'none' }, i * 1.1 + 1.8);
  });
  amb.fromTo(dots, { opacity: 0.55 }, { opacity: 1, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: 1, stagger: 1.1 }, 0);
  if (halo) amb.fromTo(halo, { opacity: 0.6 }, { opacity: 1, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);
  function syncAmb() {
    if (introDone && visible) { gsap.set(partG, { opacity: 1 }); amb.play(); } else amb.pause();
  }
  var vis = ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: function (s) { visible = s.isActive; syncAmb(); } });

  /* Pre-hide only if every element we would hide starts below the fold. */
  function belowFold(els) { var m = Infinity; els.forEach(function (e) { m = Math.min(m, e.getBoundingClientRect().top); }); return m > window.innerHeight; }
  var below = belowFold(quads.concat(links, [core]));
  if (!below) { introDone = true; visible = vis.isActive; syncAmb(); return; }

  var items = q('.a-item'), rings = q('.a-ring'), ticks = q('.a-tick'), lits = q('.a-lit');
  var moving = quads.concat(items, [core]);
  gsap.set(quads, { opacity: 0, y: 12 });
  gsap.set(lits, { opacity: 0, strokeOpacity: 0.95 });
  gsap.set(items, { opacity: 0, x: -14 });
  gsap.set(rings, { scale: 0.5, transformOrigin: '50% 50%', opacity: 0 });
  gsap.set(core, { opacity: 0, scale: 0.94, transformOrigin: '50% 50%' });
  if (hasDraw) { gsap.set(ticks, { drawSVG: '0%' }); gsap.set(links, { drawSVG: '0%' }); }

  var tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' },
    onStart: function () { gsap.set(moving, { willChange: 'transform, opacity' }); },
    onComplete: function () { gsap.set(moving, { willChange: 'auto' }); introDone = true; syncAmb(); } });
  quads.forEach(function (g, i) {
    var at = i * 0.5, its = q('.a-item', g), rs = q('.a-ring', g), ts = q('.a-tick', g), lit = g.querySelector('.a-lit');
    tl.to(g, { opacity: 1, y: 0, duration: 0.6 }, at)
      .to(lit, { opacity: 1, duration: 0.3, ease: 'power2.out' }, at + 0.15)
      .to(lit, { strokeOpacity: 0.3, duration: 0.9, ease: 'power2.out' }, at + 0.5)
      .to(its, { opacity: 1, x: 0, duration: 0.5, stagger: 0.12 }, at + 0.2)
      .to(rs, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.12 }, at + 0.35);
    if (hasDraw) {
      tl.to(ts, { drawSVG: '100%', duration: 0.35, ease: 'power2.out', stagger: 0.12 }, at + 0.55);
      if (links[i]) tl.to(links[i], { drawSVG: '100%', duration: 0.6, ease: 'power2.inOut' }, at + 0.6);
    }
  });
  tl.to(core, { opacity: 1, scale: 1, duration: 0.7 }, quads.length * 0.5 + 0.3);
  ScrollTrigger.create({ trigger: root, start: 'top 78%', once: true, onEnter: function () { tl.play(); } });
})();
