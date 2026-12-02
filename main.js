/* ==========================================================================
   main.js — الترجمة، توليد المحتوى من data.js، التنقل، القائمة، التصفية
   ========================================================================== */
(function () {
  "use strict";

  var D = window.SITE_DATA;
  var I = window.I18N;
  var root = document.documentElement;
  var state = { lang: root.lang === "en" ? "en" : "ar", filter: "all" };
  var pendingLinks = [];

  /* ---------- أدوات ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function t(key, vars) {
    var s = (I[state.lang] && I[state.lang][key]) || (I.ar && I.ar[key]) || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  function L(obj) { return obj[state.lang] || obj.ar; }
  function icon(id, cls) {
    return '<svg class="ico ' + (cls || "") + '" aria-hidden="true" focusable="false"><use href="#' + id + '"/></svg>';
  }
  function initial(name) { return esc(String(name).trim().charAt(0).toUpperCase()); }

  /* ---------- الصور مع بديل عند التعذر ---------- */
  function imgTag(src, alt, eager) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt || "") + '" ' +
      (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
  }
  function setMedia(el, src, alt, eager) {
    if (!el) return;
    el.classList.remove("is-fallback", "is-loaded");
    el.innerHTML = imgTag(src, alt, eager);
    watchImg($("img", el));
  }
  function fail(img) {
    var box = img.closest(".media");
    if (box) box.classList.add("is-fallback");
    img.remove();
  }
  function watchImg(img) {
    if (!img) return;
    if (img.complete) {
      if (img.naturalWidth === 0) fail(img); else markLoaded(img);
      return;
    }
    img.addEventListener("load", function () { markLoaded(img); }, { once: true });
    img.addEventListener("error", function () { fail(img); }, { once: true });
  }
  function markLoaded(img) {
    var box = img.closest(".media");
    if (box) box.classList.add("is-loaded");
  }

  /* ---------- روابط قابلة للتعديل: رابط فعلي أو حالة «قريباً» ---------- */
  function isLive(link) { return typeof link === "string" && link.trim() !== ""; }
  function notePending(what) { pendingLinks.push(what); }

  /* ---------- الشعار: مكان فارغ، يظهر الملف تلقائياً عند وضعه ---------- */
  function initLogo() {
    if (!D.logo) return;
    $$("[data-logo-slot]").forEach(function (slot) {
      if (slot.dataset.ready) return;
      slot.dataset.ready = "1";
      var img = new Image();
      img.alt = "";
      img.decoding = "async";
      img.onload = function () { slot.appendChild(img); slot.classList.add("has-logo"); };
      img.src = D.logo; // إن لم يوجد الملف يبقى المكان فارغاً
    });
  }

  /* ---------- الترجمة ---------- */
  function applyI18n() {
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":");
        if (p.length === 2) el.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    });
    document.title = t("meta.title");
    var md = $('meta[name="description"]');
    if (md) md.setAttribute("content", t("meta.desc"));
    var og = $('meta[property="og:title"]');
    if (og) og.setAttribute("content", t("meta.title"));
    var brand = $(".brand");
    if (brand) brand.setAttribute("aria-label", t("brand.name"));
  }

  function setLang(lang, persist) {
    state.lang = lang;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    if (persist) { try { localStorage.setItem("sham-lang", lang); } catch (e) {} }
    applyI18n();
    renderAll();
    if (window.ShamAnim && window.ShamAnim.refresh) window.ShamAnim.refresh();
  }

  /* ---------- التصيير ---------- */
  function renderHero() {
    var total = D.paid.length + D.free.length;
    $("#heroCount").innerHTML = "<strong>" + total + "</strong> " + esc(t("hero.count", { free: D.free.length }));
    $$("[data-count-text]").forEach(function (el) {
      var n = D[el.getAttribute("data-count-text")].length;
      el.textContent = t("avail.count", { n: n });
    });
  }

  function renderPaid() {
    var ul = $("#paidList");
    ul.innerHTML = D.paid.map(function (it) {
      var name = L(it.name);
      var inner =
        '<span class="idx-thumb media" data-initial="' + initial(name) + '">' + imgTag(it.image, "") + "</span>" +
        '<span class="idx-name">' + esc(name) + "</span>" +
        '<span class="idx-go">' +
        (isLive(it.link)
          ? "<span>" + esc(t("paid.join")) + "</span>" + icon("i-out", "ico-dir")
          : "<span>" + esc(t("pending")) + "</span>") +
        "</span>";
      if (isLive(it.link)) {
        return '<li><a class="idx-link" href="' + esc(it.link) + '" target="_blank" rel="noopener noreferrer">' + inner + "</a></li>";
      }
      notePending("paid/" + it.id);
      return '<li><div class="idx-link is-pending" aria-disabled="true" role="group">' + inner + "</div></li>";
    }).join("");
    $$(".idx-thumb img", ul).forEach(watchImg);
  }

  /* فسيفساء بلا ثقوب: كل «شريط» مستطيل مكتمل (عدد الأعمدة × صفّان) فلا تبقى خانات فارغة.
     يُختار النمط حسب عدد الأعمدة الفعلي للشبكة، ويُعاد حسابه عند تغيّر العرض. */
  var BANDS = {
    4: [["lg", "tall", "", ""], ["wide", "", "", "", "", "wide"]],
    3: [["lg", "tall"], ["tall", "", "", "", ""], ["", "", "", "", "", ""]],
    2: [["lg"], ["tall", "", ""], ["", "", "", ""]]
  };
  var mosaicCols = 0;

  function mosaicSizes(n, cols) {
    var bands = BANDS[cols] || BANDS[4], out = [], b = 0, start = 0, done = true;
    while (out.length < n) {
      var band = bands[b % bands.length];
      start = out.length;
      done = out.length + band.length <= n;
      for (var i = 0; i < band.length && out.length < n; i++) out.push(band[i]);
      b++;
    }
    if (!done) for (var j = start; j < out.length; j++) out[j] = ""; // آخر شريط ناقص: بلا امتدادات
    return out;
  }

  function gridCols(ul) {
    var c = getComputedStyle(ul).gridTemplateColumns;
    return c && c !== "none" ? c.trim().split(/\s+/).length : 4;
  }

  function applyMosaic() {
    var ul = $("#freeGrid"), items = Array.prototype.slice.call(ul.children);
    mosaicCols = gridCols(ul);
    var sizes = items.length >= 8 ? mosaicSizes(items.length, mosaicCols) : [];
    items.forEach(function (li, i) {
      li.classList.remove("tile--lg", "tile--tall", "tile--wide");
      if (sizes[i]) li.classList.add("tile--" + sizes[i]);
    });
  }

  function renderFreeFilters() {
    var box = $("#freeFilters");
    var cats = [{ id: "all", ar: t("free.all"), en: t("free.all") }].concat(D.freeCategories);
    box.innerHTML = cats.map(function (c) {
      var on = c.id === state.filter;
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + on + '">' +
        esc(c.id === "all" ? t("free.all") : c[state.lang]) + "</button>";
    }).join("");
  }

  function renderFree(animate) {
    var ul = $("#freeGrid");
    var list = D.free.filter(function (it) { return state.filter === "all" || it.cat === state.filter; });
    var catName = {};
    D.freeCategories.forEach(function (c) { catName[c.id] = c[state.lang]; });
    ul.innerHTML = list.map(function (it) {
      var name = L(it.name);
      var body =
        '<span class="tile-media media" data-initial="' + initial(name) + '">' + imgTag(it.image, "") + "</span>" +
        '<span class="tile-text"><span class="tile-cat">' + esc(catName[it.cat] || "") + "</span>" +
        '<span class="tile-name">' + esc(name) + "</span></span>" +
        '<span class="tile-go">' + (isLive(it.link) ? icon("i-out", "ico-dir") : "<span>" + esc(t("pending")) + "</span>") + "</span>";
      var cls = "tile";
      if (isLive(it.link)) {
        return '<li class="' + cls + '"><a class="tile-link" href="' + esc(it.link) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(name + " — " + t("free.join")) + '">' + body + "</a></li>";
      }
      notePending("free/" + it.id);
      return '<li class="' + cls + '"><div class="tile-link is-pending" aria-disabled="true" role="group" aria-label="' + esc(name + " — " + t("pending")) + '">' + body + "</div></li>";
    }).join("");
    applyMosaic();
    $$(".tile-media img", ul).forEach(watchImg);
    $("#freeStatus").textContent = t("free.shown", { n: list.length, total: D.free.length });
    if (animate && window.ShamAnim && window.ShamAnim.popTiles) window.ShamAnim.popTiles($$(".tile", ul));
  }

  function renderServices() {
    $("#servicesList").innerHTML = D.services.map(function (s) {
      var name = L(s.name);
      var href = isLive(s.link) ? s.link : "#contact";
      var ext = isLive(s.link);
      return '<li class="strip" tabindex="0">' +
        '<span class="strip-media media" data-initial="' + initial(name) + '">' + imgTag(s.image, "") + "</span>" +
        '<div class="strip-text"><h3 class="strip-name">' + esc(name) + "</h3>" +
        '<a class="btn btn--gold btn--sm" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
        esc(t("services.ask")) + icon("i-arrow", "ico-dir") + "</a></div></li>";
    }).join("");
    $$("#servicesList img").forEach(watchImg);
  }

  function renderJobs() {
    setMedia($("#jobsPhoto"), D.jobs.image, t("jobs.alt"));
    $("#jobChannels").innerHTML = D.jobs.channels.map(function (c) {
      var name = L(c.name);
      var inner = '<span class="channel-ico">' + icon("b-" + c.id) + "</span>" +
        '<span class="channel-name">' + esc(t("jobs.follow", { name: name })) + "</span>" +
        (isLive(c.link) ? icon("i-out", "ico-dir channel-go") : '<span class="channel-soon">' + esc(t("pending")) + "</span>");
      if (isLive(c.link)) {
        return '<li><a class="channel" href="' + esc(c.link) + '" target="_blank" rel="noopener noreferrer">' + inner + "</a></li>";
      }
      notePending("jobs/" + c.id);
      return '<li><div class="channel is-pending" aria-disabled="true" role="group">' + inner + "</div></li>";
    }).join("");
  }

  function renderSocial() {
    $("#socialList").innerHTML = D.social.map(function (s) {
      var name = L(s.name);
      var inner = '<span class="social-ico">' + icon("b-" + s.id) + "</span><span class=\"social-name\">" + esc(name) + "</span>" +
        (isLive(s.link) ? "" : '<span class="social-soon">' + esc(t("pending")) + "</span>");
      if (isLive(s.link)) {
        return '<li><a class="social-link" href="' + esc(s.link) + '" target="_blank" rel="noopener noreferrer">' + inner + "</a></li>";
      }
      notePending("social/" + s.id);
      return '<li><div class="social-link is-pending" aria-disabled="true" role="group">' + inner + "</div></li>";
    }).join("");

    $("#footerSocial").innerHTML = D.social.map(function (s) {
      var name = L(s.name);
      if (isLive(s.link)) {
        return '<li><a href="' + esc(s.link) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(name) + '">' + icon("b-" + s.id) + "</a></li>";
      }
      return '<li><span class="is-pending" role="img" aria-label="' + esc(name + " — " + t("pending")) + '">' + icon("b-" + s.id) + "</span></li>";
    }).join("");
  }

  function renderContact() {
    var c = D.contact, html = "";
    if (isLive(c.phone)) {
      html += '<a class="btn btn--gold btn--lg" href="tel:' + esc(c.phone.replace(/\s+/g, "")) + '">' + icon("i-phone") +
        '<span>' + esc(t("contact.call")) + '</span><bdi class="phone-num" dir="ltr">' + esc(c.phone) + "</bdi></a>";
    } else {
      notePending("contact/phone");
      html += '<div class="btn btn--lg btn--off" aria-disabled="true" role="group">' + icon("i-phone") +
        "<span>" + esc(t("contact.callPending")) + "</span></div>";
    }
    [["whatsapp", "WhatsApp", "واتساب"], ["telegram", "Telegram", "تيليجرام"]].forEach(function (p) {
      if (isLive(c[p[0]])) {
        html += '<a class="btn btn--line btn--lg" href="' + esc(c[p[0]]) + '" target="_blank" rel="noopener noreferrer">' +
          icon("b-" + p[0]) + "<span>" + esc(t("contact.chat", { name: state.lang === "ar" ? p[2] : p[1] })) + "</span></a>";
      }
    });
    $("#contactActions").innerHTML = html;
    $("#footerContact").innerHTML = isLive(c.phone)
      ? '<a href="tel:' + esc(c.phone.replace(/\s+/g, "")) + '" dir="ltr">' + esc(c.phone) + "</a>" : "";
  }

  function renderAchievements() {
    $("#achDate").textContent = D.achievements.date;
    $("#achDate").setAttribute("datetime", D.achievements.date.replace(/\//g, "-"));
    var b = $("#countB"), e = $("#countE");
    b.setAttribute("data-count-to", String(D.achievements.beneficiaries / 1000000));
    e.setAttribute("data-count-to", String(D.achievements.employed));
    if (!b.dataset.animated) b.textContent = String(D.achievements.beneficiaries / 1000000);
    if (!e.dataset.animated) e.textContent = String(D.achievements.employed);
  }

  function renderStatic() {
    var im = D.images;
    if (!$("#heroMain img") && !$("#heroMain").classList.contains("is-fallback")) {
      setMedia($("#heroMain"), im.heroMain, t("hero.alt"), true);
      setMedia($("#heroSecondary"), im.heroSecondary, t("hero.alt2"), true);
      setMedia($("#aboutPhoto"), im.about, t("about.alt"));
      setMedia($("#availPaid"), im.availPaid, "");
      setMedia($("#availFree"), im.availFree, "");
    } else {
      var a = $("#heroMain img"); if (a) a.alt = t("hero.alt");
      var b = $("#heroSecondary img"); if (b) b.alt = t("hero.alt2");
      var c = $("#aboutPhoto img"); if (c) c.alt = t("about.alt");
    }
  }

  function renderAll() {
    renderStatic();
    renderHero();
    renderPaid();
    renderFreeFilters();
    renderFree(false);
    renderServices();
    renderJobs();
    renderSocial();
    renderContact();
    renderAchievements();
    $("#copyright").textContent = t("footer.rights", { year: new Date().getFullYear() });
  }

  /* ---------- تصفية التدريبات المجانية ---------- */
  function initFilters() {
    $("#freeFilters").addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      state.filter = b.getAttribute("data-cat");
      $$(".chip", $("#freeFilters")).forEach(function (x) {
        x.setAttribute("aria-pressed", String(x === b));
      });
      renderFree(true);
    });
    var timer;
    window.addEventListener("resize", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (gridCols($("#freeGrid")) !== mosaicCols) applyMosaic();
      }, 150);
    });
  }

  /* ---------- الترويسة والقائمة ---------- */
  function initHeader() {
    var header = $("#siteHeader");
    function onScroll() { header.classList.toggle("is-solid", window.scrollY > 24); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    var burger = $("#burger"), menu = $("#menu");
    function setMenu(open) {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", t(open ? "nav.close" : "nav.menu"));
      menu.classList.toggle("open", open);
      menu.setAttribute("aria-hidden", String(!open));
      if (open) menu.removeAttribute("inert"); else menu.setAttribute("inert", "");
      document.body.classList.toggle("no-scroll", open);
      header.classList.toggle("menu-open", open);
      if (open) { var f = $("a", menu); if (f) f.focus(); }
    }
    setMenu(false);
    burger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); burger.focus(); }
    });
    window.matchMedia("(min-width: 992px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });

    $("#langBtn").addEventListener("click", function () {
      setLang(state.lang === "ar" ? "en" : "ar", true);
    });

    /* إبراز القسم الحالي */
    var map = { home: "home", about: "about", training: "training", paid: "training", free: "training",
      services: "services", jobs: "jobs", achievements: "achievements", contact: "contact" };
    var links = $$("[data-nav]");
    function mark(id) {
      links.forEach(function (a) {
        var on = a.getAttribute("data-nav") === map[id];
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); });
      }, { rootMargin: "-45% 0px -50% 0px" });
      Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* ---------- بدء التشغيل ---------- */
  function start() {
    initLogo();
    applyI18n();
    renderAll();
    initFilters();
    initHeader();
    if (window.ShamAnim && window.ShamAnim.init) window.ShamAnim.init();
    if (pendingLinks.length && window.console && console.info) {
      console.info("[Sham Academy] روابط لم تُضبط بعد في assets/js/data.js (" + pendingLinks.length + "):", pendingLinks.join(", "));
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
