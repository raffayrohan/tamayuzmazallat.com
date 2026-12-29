// شبكة التميز v5 — vanilla interactions, AR/EN shared. JS-gated reveals.
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var lang = root.lang === "en" ? "en" : "ar";
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA = "https://wa.me/966500000000?text=";

  requestAnimationFrame(function () {
    requestAnimationFrame(function () { root.classList.add("loaded"); });
  });

  /* ---------- header: shrink, hide on down / show on up ---------- */
  var header = doc.querySelector(".header");
  var mobileBar = doc.querySelector(".mobile-bar");
  var hero = doc.querySelector(".hero");
  var footer = doc.querySelector(".cta");
  var lastY = scrollY, ticking = false;
  function onScroll() {
    var y = scrollY;
    header.classList.toggle("scrolled", y > 40);
    if (y > 250 && y > lastY + 4) header.classList.add("hidden");
    else if (y < lastY - 4 || y <= 250) header.classList.remove("hidden");
    lastY = y;
    if (mobileBar && hero) {
      var pastHero = y > hero.offsetHeight - 140;
      var footTop = footer ? footer.getBoundingClientRect().top : 1e9;
      mobileBar.classList.toggle("show", pastHero && footTop > innerHeight - 60);
    }
    parallax(); processFill();
    ticking = false;
  }
  addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  /* ---------- parallax (transform only) ---------- */
  var pxEls = [].slice.call(doc.querySelectorAll("[data-parallax]"));
  function parallax() {
    if (reduced) return;
    pxEls.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.transform = "translateY(" + (p * parseFloat(el.dataset.parallax)) + "px)";
    });
  }

  /* ---------- reveals with stagger ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  doc.querySelectorAll(".rv,.rv-clip,.trust-item,.ind-col").forEach(function (el) {
    var sibs = el.parentElement ? [].slice.call(el.parentElement.children).filter(function (c) {
      return c.classList && (c.classList.contains("rv") || c.classList.contains("trust-item") || c.classList.contains("ind-col"));
    }) : [];
    el.style.setProperty("--i", Math.min(sibs.indexOf(el), 6));
    io.observe(el);
  });

  /* ---------- hero slideshow ---------- */
  var slides = [].slice.call(doc.querySelectorAll(".hero-slide"));
  var bars = [].slice.call(doc.querySelectorAll(".hero-bar"));
  var cur = 0, timer = null;
  function go(n) {
    slides[cur].classList.remove("active"); bars[cur].classList.remove("active");
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add("active");
    var b = bars[cur]; b.classList.remove("active"); void b.offsetWidth; b.classList.add("active");
  }
  function start() { if (!reduced && slides.length > 1) timer = setInterval(function () { go(cur + 1); }, 6000); }
  function stop() { clearInterval(timer); timer = null; }
  if (slides.length) {
    bars[0].classList.add("active"); start();
    bars.forEach(function (b, i) {
      b.addEventListener("click", function () { stop(); go(i); start(); });
    });
    hero.addEventListener("pointerenter", function () { hero.classList.add("paused"); stop(); });
    hero.addEventListener("pointerleave", function () { hero.classList.remove("paused"); go(cur); start(); });
  }

  /* ---------- mega dropdown (click + Esc; hover via CSS) ---------- */
  var drop = doc.querySelector(".nav-drop");
  if (drop) {
    drop.querySelector("button").addEventListener("click", function (e) {
      e.stopPropagation(); drop.classList.toggle("open");
    });
    doc.addEventListener("click", function () { drop.classList.remove("open"); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") drop.classList.remove("open"); });
  }

  /* ---------- mobile menu ---------- */
  var burger = doc.querySelector(".burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = doc.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open);
    });
    doc.querySelectorAll(".mobile-menu a").forEach(function (a) {
      a.addEventListener("click", function () { doc.body.classList.remove("menu-open"); });
    });
  }

  /* ---------- gallery filter + sliding underline ---------- */
  var fBtns = [].slice.call(doc.querySelectorAll(".filter-btn"));
  var fLine = doc.querySelector(".filter-line");
  var items = [].slice.call(doc.querySelectorAll(".work-item"));
  function moveLine(btn) {
    if (!fLine || !btn) return;
    fLine.style.left = btn.offsetLeft + "px";
    fLine.style.width = btn.offsetWidth + "px";
  }
  if (fBtns.length) {
    moveLine(doc.querySelector(".filter-btn.is-active"));
    addEventListener("resize", function () { moveLine(doc.querySelector(".filter-btn.is-active")); });
    fBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        fBtns.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active"); moveLine(btn);
        var f = btn.dataset.filter;
        items.forEach(function (it) {
          var show = f === "all" || it.dataset.cat === f;
          if (show && it.classList.contains("hide")) {
            it.classList.remove("hide"); it.classList.add("fading");
            requestAnimationFrame(function () { requestAnimationFrame(function () { it.classList.remove("fading"); }); });
          } else if (!show) {
            it.classList.add("fading");
            setTimeout(function () { it.classList.add("hide"); it.classList.remove("fading"); }, 320);
          }
        });
      });
    });
  }

  /* ---------- lightbox (native dialog) ---------- */
  var lb = doc.querySelector(".lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img"), lbCap = lb.querySelector(".lb-cap"),
        lbCount = lb.querySelector(".lb-count"), list = [], idx = 0, lastFocus = null;
    function visible() { return items.filter(function (i) { return !i.classList.contains("hide"); }); }
    function show(n) {
      idx = (n + list.length) % list.length;
      var img = list[idx].querySelector("img");
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      lbCap.textContent = list[idx].querySelector("figcaption").textContent;
      lbCount.textContent = (idx + 1) + " / " + list.length;
    }
    function open(item) {
      list = visible(); lastFocus = doc.activeElement;
      show(list.indexOf(item));
      if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
      lb.classList.add("open"); doc.body.classList.add("lb-open");
      lb.querySelector(".lb-close").focus();
    }
    function close() {
      lb.classList.remove("open"); doc.body.classList.remove("lb-open");
      if (lb.close) lb.close(); else lb.removeAttribute("open");
      if (lastFocus) lastFocus.focus();
    }
    items.forEach(function (it) {
      it.setAttribute("tabindex", "0"); it.setAttribute("role", "button");
      it.addEventListener("click", function () { open(it); });
      it.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(it); } });
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(idx - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    lb.addEventListener("cancel", function () { lb.classList.remove("open"); doc.body.classList.remove("lb-open"); });
    doc.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "ArrowLeft") show(lang === "ar" ? idx + 1 : idx - 1);
      if (e.key === "ArrowRight") show(lang === "ar" ? idx - 1 : idx + 1);
    });
    var tx = null;
    lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var d = e.changedTouches[0].clientX - tx;
      if (Math.abs(d) > 48) show(d < 0 ? idx + 1 : idx - 1);
      tx = null;
    }, { passive: true });
  }

  /* ---------- decision help ---------- */
  var REC = {
    ar: {
      shade: ["مظلات سيارات", "ظل ثابت فوق السيارة يحميها من شمس الرياض. أرسل صورة الموقف والمقاس التقريبي ونرتب المعاينة.", "السلام عليكم، أحتاج مظلة سيارات، أرغب في عرض سعر"],
      privacy: ["سواتر خصوصية", "ساتر بارتفاع وخامة يناسبان السطح أو الحوش، حديد أو خشبية أو قماش أو لكسان.", "السلام عليكم، أحتاج سواتر خصوصية، أرغب في عرض سعر"],
      seating: ["برجولات جلسات", "برجولة جلسة خارجية بتصميم يناسب مساحة موقعك، مع خيارات تغطية متعددة.", "السلام عليكم، أحتاج برجولة جلسة، أرغب في عرض سعر"],
      storage: ["هناجر ومستودعات", "هيكل حديدي للتخزين أو التشغيل، بمواصفات تُكتب بنداً بنداً في عرض السعر.", "السلام عليكم، أحتاج هنجراً أو مستودعاً، أرغب في عرض سعر"]
    },
    en: {
      shade: ["Car shades", "Fixed shade over your car against the Riyadh sun. Send a photo of the parking spot and rough measurements, and we arrange a site visit.", "Hello, I need a car shade and would like a quote"],
      privacy: ["Privacy screens", "A screen at the right height and material for your roof or yard — steel, wood-effect, fabric or Lexan.", "Hello, I need privacy screens and would like a quote"],
      seating: ["Pergolas", "An outdoor seating pergola designed around your space, with several roofing options.", "Hello, I need a pergola and would like a quote"],
      storage: ["Hangars & warehouses", "A steel structure for storage or operations, with specifications itemised in the written quote.", "Hello, I need a hangar or warehouse and would like a quote"]
    }
  };
  var dOpts = [].slice.call(doc.querySelectorAll(".decide-opt"));
  var dRes = doc.querySelector(".decide-result");
  if (dOpts.length && dRes) {
    var swap = dRes.querySelector(".swap"), dTitle = dRes.querySelector("h3"),
        dText = dRes.querySelector("p"), dBtn = dRes.querySelector(".btn");
    function pick(key, btn) {
      dOpts.forEach(function (b) { b.classList.toggle("sel", b === btn); });
      var r = REC[lang][key];
      swap.classList.remove("show");
      setTimeout(function () {
        dTitle.textContent = r[0]; dText.textContent = r[1];
        dBtn.href = WA + encodeURIComponent(r[2]);
        swap.classList.add("show");
      }, reduced ? 0 : 220);
    }
    dOpts.forEach(function (b) { b.addEventListener("click", function () { pick(b.dataset.rec, b); }); });
    swap.classList.add("show");
  }

  /* ---------- process scroll-fill ---------- */
  var rail = doc.querySelector(".process-rail");
  var fill = doc.querySelector(".process-fill");
  var steps = [].slice.call(doc.querySelectorAll(".step"));
  function processFill() {
    if (!rail || !fill) return;
    var r = rail.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (innerHeight * 0.78 - r.top) / r.height));
    if (innerWidth <= 1100) fill.style.transform = "scaleY(" + p + ")";
    else fill.style.transform = "scaleX(" + p + ")";
    steps.forEach(function (s, i) { s.classList.toggle("on", p >= (i + 0.35) / steps.length); });
  }

  /* ---------- FAQ accordion (one open) ---------- */
  doc.querySelectorAll(".faq-item").forEach(function (item) {
    item.querySelector(".faq-q").addEventListener("click", function () {
      var was = item.classList.contains("open");
      doc.querySelectorAll(".faq-item.open").forEach(function (o) {
        o.classList.remove("open");
        o.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!was) {
        item.classList.add("open");
        item.querySelector(".faq-q").setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- district chips -> WhatsApp ---------- */
  var chips = [].slice.call(doc.querySelectorAll(".chip"));
  var ctaBtn = doc.querySelector(".cta-wa");
  if (chips.length && ctaBtn) {
    var base = ctaBtn.dataset.waBase || "";
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var was = chip.classList.contains("sel");
        chips.forEach(function (c) { c.classList.remove("sel"); });
        if (!was) chip.classList.add("sel");
        var msg = base + (was ? "" : chip.dataset.waSuffix);
        ctaBtn.href = WA + encodeURIComponent(msg);
      });
    });
  }

  var yr = doc.querySelector(".year");
  if (yr) yr.textContent = new Date().getFullYear();
  onScroll();
})();
