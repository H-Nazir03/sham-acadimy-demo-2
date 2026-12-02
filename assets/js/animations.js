/* ==========================================================================
   animations.js — GSAP + ScrollTrigger (اختياري) مع بدائل بدون مكتبات
   • إن لم تُحمَّل GSAP يعمل الموقع كاملاً بحركات CSS و IntersectionObserver.
   • يحترم prefers-reduced-motion: لا حركة، وتظهر الأرقام النهائية فوراً.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";
  var hasST = hasGsap && typeof window.ScrollTrigger !== "undefined";
  var hasIO = "IntersectionObserver" in window;
  var inited = false;

  if (hasST) window.gsap.registerPlugin(window.ScrollTrigger);

  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- ظهور العناصر عند التمرير (CSS + IO) ---------- */
  function initReveal() {
    if (reduce || !hasIO) return;
    $$(".h-display, .about-lead, .about-body, .about-closing, .about-photo, .choose, .free-head, .strips, .jobs-panel, .ach-title, .ach-grid, .contact-block, .footer-about")
      .forEach(function (el) { el.setAttribute("data-reveal", ""); });
    root.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$("[data-reveal]").forEach(function (el) { io.observe(el); });
    // شبكة أمان: لا يبقى محتوى مخفياً إن تعذّر المراقب
    setTimeout(function () { $$("[data-reveal]:not(.in)").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.2) el.classList.add("in");
    }); }, 2500);
  }

  /* ---------- العدادات ---------- */
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count-to"));
    if (isNaN(target) || el.dataset.animated) return;
    el.dataset.animated = "1";
    if (reduce) { el.textContent = String(target); return; }
    var dur = 1.8;
    if (hasGsap) {
      var o = { v: 0 };
      window.gsap.to(o, { v: target, duration: dur, ease: "power2.out",
        onUpdate: function () { el.textContent = String(Math.round(o.v)); },
        onComplete: function () { el.textContent = String(target); } });
    } else {
      var t0 = performance.now();
      (function tick(now) {
        var p = Math.min(1, (now - t0) / (dur * 1000));
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick); else el.textContent = String(target);
      })(t0);
    }
  }
  function initCounters() {
    var els = $$("[data-count-to]");
    if (reduce || !hasIO) { els.forEach(function (el) { el.textContent = el.getAttribute("data-count-to"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCounter(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      // الصفر قبل الظهور فقط إذا كان العنصر خارج الشاشة
      if (r.top > window.innerHeight) el.textContent = "0";
      io.observe(el);
    });
  }

  /* ---------- مشهد الافتتاح (لحظة واحدة منسّقة) ---------- */
  function initHero() {
    if (reduce || !hasGsap) return;
    var g = window.gsap;
    var tl = g.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".hero-name > *", { y: 16, opacity: 0, duration: 0.6, stagger: 0.08 })
      .from(".hero-title", { clipPath: "inset(0% 0% 100% 0%)", y: 36, duration: 0.95 }, "-=0.3")
      .from(".hero-lead, .hero-cta, .hero-count", { y: 18, opacity: 0, duration: 0.6, stagger: 0.1 }, "-=0.45")
      .from(".arch", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.1, ease: "power4.inOut" }, 0.15)
      .from(".hero-inset", { opacity: 0, y: 30, duration: 0.7 }, "-=0.35")
      .from(".star", { scale: 0.2, rotate: -45, opacity: 0, duration: 0.9, ease: "back.out(1.6)" }, "-=0.6");
  }

  /* ---------- بارالاكس هادئ لصورة الواجهة (للشاشات الكبيرة فقط) ---------- */
  function initParallax() {
    if (reduce || !hasST || !window.matchMedia("(min-width: 992px)").matches) return;
    var img = document.querySelector(".arch img");
    var inset = document.querySelector(".hero-inset");
    if (img) window.gsap.set(img, { scale: 1.14 });
    if (img) window.gsap.to(img, { yPercent: 6, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 } });
    if (inset) window.gsap.to(inset, { y: -40, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 } });
  }

  /* ---------- ظهور تدريجي لبطاقات التصفية (استجابة لفعل المستخدم) ---------- */
  function popTiles(tiles) {
    if (reduce) return;
    if (hasGsap) {
      window.gsap.from(tiles, { opacity: 0, y: 14, duration: 0.45, stagger: 0.025, ease: "power2.out", clearProps: "opacity,transform" });
    } else {
      tiles.forEach(function (t) { t.classList.add("pop"); });
    }
  }

  function init() {
    if (inited) return;
    inited = true;
    initReveal();
    initCounters();
    initHero();
    initParallax();
  }
  function refresh() {
    if (hasST) window.ScrollTrigger.refresh();
  }

  window.ShamAnim = { init: init, refresh: refresh, popTiles: popTiles };
})();
