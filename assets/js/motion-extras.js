// Tunessey Labs — extras: DPDP countdown, checklist progress, industries graph. Content is complete without JS.
(function () {
  var hasGsap = !!window.gsap;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  function below(el) { return el.getBoundingClientRect().top > window.innerHeight * 0.92; }

  // 1. DPDP countdown band
  Array.prototype.forEach.call(document.querySelectorAll("[data-dpdp-cd]"), function (band) {
    var end = Date.parse(band.getAttribute("data-deadline"));
    if (isNaN(end)) return;
    var daysEl = band.querySelector("[data-cd-days]"), hoursEl = band.querySelector("[data-cd-hours]");
    var label = band.querySelector("[data-cd-label]"), summary = band.querySelector("[data-cd-summary]");
    var announced = false, counted = false;

    function parts() {
      var ms = end - Date.now();
      if (ms <= 0) return null;
      return { d: Math.floor(ms / 86400000), h: Math.floor((ms % 86400000) / 3600000) };
    }
    function paint(p) {
      if (!p) {
        label.innerHTML = "Main DPDP Rules obligations in force since <strong>13 May 2027</strong>";
        band.classList.add("is-past");
        band.classList.remove("is-live");
        if (!announced && summary) { summary.textContent = "Main DPDP Rules obligations have been in force since 13 May 2027."; announced = true; }
        return false;
      }
      if (counted) { daysEl.textContent = p.d; hoursEl.textContent = p.h; }
      band.classList.add("is-live");
      if (!announced && summary) {
        summary.textContent = p.d + " days and " + p.h + " hours left until the main DPDP Rules obligations apply on 13 May 2027.";
        announced = true;
      }
      return true;
    }
    function tick() {
      if (paint(parts())) setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    }

    var first = parts();
    if (first && hasGsap && calm && below(band) && window.ScrollTrigger) {
      // Count up once when the band scrolls into view; space is already reserved by the placeholder digits
      daysEl.textContent = "0"; hoursEl.textContent = "0";
      paint(first);
      var o = { d: 0, h: 0 };
      ScrollTrigger.create({
        trigger: band, start: "top 90%", once: true,
        onEnter: function () {
          var p = parts() || { d: 0, h: 0 };
          gsap.to(o, { d: p.d, h: p.h, duration: 0.9, ease: "power2.out",
            onUpdate: function () { daysEl.textContent = Math.round(o.d); hoursEl.textContent = Math.round(o.h); },
            onComplete: function () { counted = true; paint(parts()); } });
        }
      });
      setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    } else {
      counted = true;
      tick();
    }
  });

  // 2. SOC 2 checklist: progress meter, section counts, saved ticks
  var meter = document.querySelector("[data-ck-meter]");
  var list = meter && meter.closest(".checklist");
  if (meter && list) {
    var KEY = "tl-soc2-checklist-v1";
    var boxes = Array.prototype.slice.call(list.querySelectorAll(".tick input[type=checkbox]"));
    var countEl = meter.querySelector("[data-ck-count]"), totalEl = meter.querySelector("[data-ck-total]");
    var fill = meter.querySelector("[data-ck-fill]"), clear = meter.querySelector("[data-ck-clear]");
    var groups = [];
    Array.prototype.forEach.call(list.querySelectorAll("ul.tick"), function (ul) {
      var h = ul.previousElementSibling;
      if (!h || h.tagName !== "H2") return;
      var pill = document.createElement("span");
      pill.className = "ck-sec"; pill.setAttribute("aria-hidden", "true");
      h.appendChild(pill);
      groups.push({ pill: pill, boxes: ul.querySelectorAll("input[type=checkbox]") });
    });
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { saved = []; }
    boxes.forEach(function (b, i) { if (saved.indexOf(i) > -1) b.checked = true; });

    function update() {
      var on = [];
      boxes.forEach(function (b, i) { if (b.checked) on.push(i); });
      countEl.textContent = on.length;
      totalEl.textContent = boxes.length;
      fill.style.transform = "scaleX(" + (boxes.length ? on.length / boxes.length : 0) + ")";
      clear.disabled = !on.length;
      groups.forEach(function (g) {
        var n = 0;
        Array.prototype.forEach.call(g.boxes, function (b) { if (b.checked) n++; });
        g.pill.textContent = n + "/" + g.boxes.length;
        g.pill.classList.toggle("is-done", n === g.boxes.length);
      });
      try { localStorage.setItem(KEY, JSON.stringify(on)); } catch (e) {}
    }
    list.addEventListener("change", function (e) {
      var t = e.target;
      if (!t || t.type !== "checkbox") return;
      if (t.checked) { t.classList.remove("ck-pop"); void t.offsetWidth; t.classList.add("ck-pop"); }
      update();
    });
    clear.addEventListener("click", function () {
      boxes.forEach(function (b) { b.checked = false; });
      update();
    });
    var hdr = document.querySelector(".site-header");
    if (hdr) meter.style.top = (hdr.offsetHeight + 8) + "px";
    update();
    meter.classList.add("is-ready");
  }

  // 3. Industries graph: connectors draw in once on scroll
  if (!hasGsap || !window.ScrollTrigger || !window.DrawSVGPlugin) return;
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", function () {
    Array.prototype.forEach.call(document.querySelectorAll("[data-ind-graph]"), function (fig) {
      if (!below(fig)) return;
      var svg = null;
      Array.prototype.forEach.call(fig.querySelectorAll("svg"), function (s) { if (!svg && s.getBoundingClientRect().width > 0) svg = s; });
      if (!svg) return;
      var lines = svg.querySelectorAll(".ig-line"), dots = svg.querySelectorAll(".ig-dot"), fws = svg.querySelectorAll(".ig-fw");
      gsap.set(lines, { drawSVG: "0%" });
      gsap.set(dots, { opacity: 0 });
      gsap.set(fws, { opacity: 0.35 });
      var tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
      tl.to(lines, { drawSVG: "100%", duration: 0.7, stagger: 0.06 })
        .to(dots, { opacity: 1, duration: 0.3, stagger: 0.03 }, 0.3)
        .to(fws, { opacity: 1, duration: 0.4, stagger: 0.05 }, 0.25);
      ScrollTrigger.create({ trigger: svg, start: "top 80%", once: true, onEnter: function () { tl.play(); } });
    });
  });
})();
