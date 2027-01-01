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
  var lastY = scrollY, ticking = false, acc = 0;
  var coarse = matchMedia("(hover: none)").matches;
  /* cached geometry: zero layout reads in the scroll handler */
  var geo = { heroH: 0, footTop: 1e9, railTop: 0, railH: 1, vh: innerHeight, px: [] };
  var pxEls = [].slice.call(doc.querySelectorAll("[data-parallax]"));
  function measure() {
    geo.vh = innerHeight;
    geo.heroH = hero ? hero.offsetHeight : 0;
    geo.footTop = footer ? footer.getBoundingClientRect().top + scrollY : 1e9;
    var railEl = doc.querySelector(".process-rail");
    if (railEl) { geo.railTop = railEl.getBoundingClientRect().top + scrollY; geo.railH = railEl.offsetHeight || 1; }
    geo.px = pxEls.map(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      return { el: el, mid: r.top + scrollY + r.height / 2, half: r.height / 2,
               amt: parseFloat(el.dataset.parallax) || 0 };
    });
  }
  var state = { scrolled: null, hidden: null, bar: null };
  function setCls(el, cls, on, key) {
    if (state[key] === on) return; state[key] = on; el.classList.toggle(cls, on);
  }
  function onScroll() {
    ticking = false;
    var y = Math.max(0, scrollY);
    setCls(header, "scrolled", y > 40, "scrolled");
    var dy = y - lastY;
    if (y <= 250) { setCls(header, "hidden", false, "hidden"); acc = 0; }
    else if (dy > 0) { acc = Math.max(0, acc) + dy; if (acc > 14) setCls(header, "hidden", true, "hidden"); }
    else if (dy < 0) { acc = Math.min(0, acc) + dy; if (acc < -8) setCls(header, "hidden", false, "hidden"); }
    lastY = y;
    if (mobileBar && hero)
      setCls(mobileBar, "show", y > geo.heroH - 140 && geo.footTop - y > geo.vh - 60, "bar");
    parallax(y);
    processFill(y);
  }
  function queue() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  addEventListener("scroll", queue, { passive: true });
  function remeasure() { measure(); queue(); }
  addEventListener("pageshow", remeasure);
  addEventListener("hashchange", function () { requestAnimationFrame(remeasure); });
  var rzT = null;
  addEventListener("resize", function () { clearTimeout(rzT); rzT = setTimeout(remeasure, 120); }, { passive: true });
  addEventListener("load", remeasure);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(remeasure);
  measure(); queue();
  setTimeout(remeasure, 700);

  /* ---------- parallax: transform only, desktop/hover pointers only ---------- */
  function parallax(y) {
    if (reduced || coarse || innerWidth <= 1100) return;
    for (var i = 0; i < geo.px.length; i++) {
      var it = geo.px[i], rel = it.mid - y;
      if (rel < -it.half || rel > geo.vh + it.half) continue;
      var p = (rel - geo.vh / 2) / geo.vh;
      it.el.style.transform = "translateY(" + (p * it.amt).toFixed(1) + "px)";
    }
  }

  /* ---------- reveals with stagger ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  doc.querySelectorAll(".rv,.rv-clip,.ind-col").forEach(function (el) {
    var sibs = el.parentElement ? [].slice.call(el.parentElement.children).filter(function (c) {
      return c.classList && (c.classList.contains("rv") || c.classList.contains("rv-clip") ||
        c.classList.contains("ind-col"));
    }) : [];
    el.style.setProperty("--i", Math.max(0, Math.min(sibs.indexOf(el), 5)));
    io.observe(el);
  });
  /* force-reveal fallback: gallery must never stay blank */
  function forceReveal() {
    doc.querySelectorAll(".rv-clip:not(.in)").forEach(function (el) { el.classList.add("in"); });
  }
  setTimeout(forceReveal, 2500);

  /* ---------- hero slideshow ---------- */
  var slides = [].slice.call(doc.querySelectorAll(".hero-slide"));
  var bars = [].slice.call(doc.querySelectorAll(".hero-bar"));
  var heroCap = doc.querySelector(".hero-cap");
  var cur = 0, timer = null, heroVisible = true;
  function setCap() {
    if (!heroCap || !slides[cur]) return;
    var t = slides[cur].dataset.caption || "";
    if (heroCap.textContent === t) return;
    heroCap.classList.add("fade");
    setTimeout(function () { heroCap.textContent = t; heroCap.classList.remove("fade"); }, reduced ? 0 : 200);
  }
  function go(n) {
    slides[cur].classList.remove("active"); bars[cur].classList.remove("active");
    bars[cur].removeAttribute("aria-current");
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add("active");
    var b = bars[cur]; b.classList.remove("active"); void b.offsetWidth; b.classList.add("active");
    b.setAttribute("aria-current", "true");
    setCap();
  }
  function start() {
    stop();
    if (!reduced && slides.length > 1 && heroVisible && !doc.hidden)
      timer = setInterval(function () { go(cur + 1); }, 6000);
  }
  function stop() { clearInterval(timer); timer = null; }
  if (slides.length) {
    bars[0].classList.add("active"); bars[0].setAttribute("aria-current", "true");
    if (heroCap) heroCap.textContent = slides[0].dataset.caption || "";
    start();
    bars.forEach(function (b, i) {
      b.addEventListener("click", function () { go(i); start(); });
    });
    /* pause on hover WITHOUT restarting the current slide on leave */
    hero.addEventListener("pointerenter", function () { hero.classList.add("paused"); stop(); });
    hero.addEventListener("pointerleave", function () { hero.classList.remove("paused"); start(); });
    doc.addEventListener("visibilitychange", function () { doc.hidden ? stop() : start(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        heroVisible = es[0].isIntersecting;
        hero.classList.toggle("off", !heroVisible);
        heroVisible ? start() : stop();
      }, { threshold: 0.15 }).observe(hero);
    }
    var hx = null;
    hero.addEventListener("touchstart", function (e) { hx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", function (e) {
      if (hx === null) return;
      var d = e.changedTouches[0].clientX - hx;
      if (Math.abs(d) > 48) { go(lang === "ar" ? (d > 0 ? cur + 1 : cur - 1) : (d < 0 ? cur + 1 : cur - 1)); start(); }
      hx = null;
    }, { passive: true });
  }

  /* ---------- mega dropdown (click + Esc; hover via CSS) ---------- */
  var drop = doc.querySelector(".nav-drop");
  if (drop) {
    var dropBtn = drop.querySelector("button");
    function setDrop(open) {
      drop.classList.toggle("open", open);
      dropBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    dropBtn.setAttribute("aria-expanded", "false");
    dropBtn.addEventListener("click", function (e) {
      e.stopPropagation(); setDrop(!drop.classList.contains("open"));
    });
    drop.addEventListener("focusout", function (e) {
      if (!drop.contains(e.relatedTarget)) setDrop(false);
    });
    doc.addEventListener("click", function () { setDrop(false); });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drop.classList.contains("open")) { setDrop(false); dropBtn.focus(); }
    });
  }

  /* ---------- nav scrollspy (desktop active underline) ---------- */
  var spyLinks = {};
  doc.querySelectorAll('.nav > a[href^="#"]').forEach(function (a) {
    spyLinks[a.getAttribute("href").slice(1)] = a;
  });
  if ("IntersectionObserver" in window && Object.keys(spyLinks).length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(spyLinks).forEach(function (k) {
          spyLinks[k].classList.toggle("active", k === en.target.id);
        });
      });
    }, { rootMargin: "-38% 0px -55% 0px" });
    Object.keys(spyLinks).forEach(function (id) {
      var sec = doc.getElementById(id);
      if (sec) spy.observe(sec);
    });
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
    var c = btn.parentElement.getBoundingClientRect(), r = btn.getBoundingClientRect();
    fLine.style.transform = "translateX(" + (r.left - c.left) + "px)";
    fLine.style.top = (r.bottom - c.top - 2) + "px";
    fLine.style.width = r.width + "px";
  }
  if (fBtns.length) {
    fBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("is-active") ? "true" : "false"); });
    moveLine(doc.querySelector(".filter-btn.is-active"));
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () {
      moveLine(doc.querySelector(".filter-btn.is-active"));
    });
    addEventListener("resize", function () { moveLine(doc.querySelector(".filter-btn.is-active")); });
    fBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        forceReveal();
        fBtns.forEach(function (b) { b.classList.remove("is-active"); b.setAttribute("aria-pressed", "false"); });
        btn.classList.add("is-active"); btn.setAttribute("aria-pressed", "true"); moveLine(btn);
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
        lbCount = lb.querySelector(".lb-count"), lbWa = lb.querySelector(".lb-wa"),
        list = [], idx = 0, lastFocus = null;
    function visible() { return items.filter(function (i) { return !i.classList.contains("hide"); }); }
    function show(n) {
      idx = (n + list.length) % list.length;
      var img = list[idx].querySelector("img");
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      if (!reduced) { lbImg.classList.remove("lb-swap"); void lbImg.offsetWidth; lbImg.classList.add("lb-swap"); }
      var cap = list[idx].querySelector("figcaption").textContent;
      lbCap.textContent = cap;
      lbCount.textContent = (idx + 1) + " / " + list.length;
      if (lbWa) lbWa.href = WA + encodeURIComponent(
        (lang === "ar" ? "السلام عليكم، أرغب في مشروع مشابه: " : "Hello, I would like a similar project: ") + cap);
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
      if (Math.abs(d) > 48) show(lang === "ar" ? (d > 0 ? idx + 1 : idx - 1) : (d < 0 ? idx + 1 : idx - 1));
      tx = null;
    }, { passive: true });
  }

  /* ---------- decision help: 3 taps (need -> area -> location) ---------- */
  var REC = {
    ar: {
      shade: ["مظلات سيارات ومداخل", "ظل ثابت فوق السيارة يحميها من شمس الرياض. اختيار الخامة: قماش PVC أو HDPE لظل خفيف سريع، ولكسان أو ألمنيوم حيث تريد حماية من المطر والغبار معاً.", "مظلة"],
      privacy: ["سواتر خصوصية", "ساتر بارتفاع يُحسب من زاوية نظر الجار. اختيار الخامة: شرائح ألمنيوم أو حديد للخصوصية مع التهوية، وقماش حيث الوزن مهم، ولكسان لضوء دون كشف.", "سواتر خصوصية"],
      seating: ["برجولات جلسات", "برجولة جلسة خارجية بتصميم يناسب مساحة موقعك. اختيار التغطية: شرائح لظل مرشّح وهواء متحرك، أو تغطية كاملة لظل تام وحماية من الغبار والمطر.", "برجولة جلسة"],
      tiles: ["قرميد أسطح ومداخل", "قرميد بمظهر يليق بالواجهة، مع عزل وتصريف تحته حتى لا يتحول المظهر إلى تسرب. يُناقش نوع القرميد ولونه مع شكل البيت القائم.", "قرميد"],
      renovation: ["ترميم وتشطيب", "نبدأ بفحص سبب المشكلة — تشقق أو تسرب أو تشطيب متعب من الحرارة — ثم تُكتب بنود الإصلاح. أرسل صوراً قريبة للمواضع المتضررة.", "ترميم"],
      hangar: ["هناجر هياكل حديدية", "هيكل واسع البحر للمستودعات والورش والمزارع. اختيار التكسية: صاج أو ساندوتش بانل معزول حسب حساسية ما بالداخل للحرارة.", "هنجر"],
      warehouse: ["مستودعات تخزين وتشغيل", "من الهيكل حتى الإغلاق، بارتفاع صافٍ يناسب الأرفف والرافعات. العزل الحراري خيار يُناقش حسب طبيعة البضاعة.", "مستودع"],
      panel: ["ساندويش بانل", "تكسية جدران وأسطح بألواح معزولة حرارياً للهناجر والمستودعات والمباني. يُناقش نوع العزل والسماكة حسب طبيعة المنشأة وحساسية ما بداخلها للحرارة.", "ساندويش بانل"],
      fencing: ["شبوك وشبك زراعية", "تسوير حدود بأعمدة وشدّات تتحمل الرياح، وبوابات بمقاسات المعدات. اختيار الشبك يعتمد على طول الحد والغرض: حماية، خصوصية، أم تحديد ملكية.", "شبوك"]
    },
    en: {
      shade: ["Car & entrance shades", "Fixed shade over your car against the Riyadh sun. Material pairing: PVC or HDPE fabric for light, fast shade; Lexan or aluminium where you want rain and dust cover together.", "a shade"],
      privacy: ["Privacy screens", "A screen whose height is worked out from the neighbour’s sightline. Material pairing: aluminium or steel slats for privacy with ventilation, fabric where weight matters, Lexan for light without exposure.", "privacy screens"],
      seating: ["Pergolas", "An outdoor seating pergola designed around your space. Cover pairing: slats for filtered shade and moving air, or full cover for complete shade and dust and rain protection.", "a pergola"],
      tiles: ["Roof & entrance tiles", "Tiles that suit the facade, with insulation and drainage beneath so the finish does not become a leak. Tile type and colour are matched to the existing house.", "roof tiles"],
      renovation: ["Renovation & finishing", "We start by finding the cause — cracking, leaks, or finishes worn by heat — then scope the repair. Send close-up photos of the damaged areas.", "renovation work"],
      hangar: ["Steel hangars", "A wide-span frame for warehouses, workshops and farms. Cladding pairing: sheet or insulated sandwich panels, depending on how heat-sensitive the contents are.", "a hangar"],
      warehouse: ["Storage & operations warehouses", "From frame to cladding, with clear height for racking and forklifts. Thermal insulation is an option discussed against what you store.", "a warehouse"],
      panel: ["Sandwich panels", "Thermally insulated wall and roof panels for hangars, warehouses and buildings. Insulation type and thickness are discussed against the facility and how heat-sensitive its contents are.", "sandwich panels"],
      fencing: ["Fencing & farm mesh", "Boundary fencing with posts and tensioning that stand up to wind, and gates sized for equipment. Mesh choice depends on boundary length and purpose: security, privacy, or marking ownership.", "fencing"]
    }
  };
  var dRes = doc.querySelector(".decide-result");
  if (dRes) {
    var swap = dRes.querySelector(".swap"), dTitle = dRes.querySelector("h3"),
        dText = dRes.querySelector("p:not(.tag)"), dBtn = dRes.querySelector(".btn");
    var picked = { rec: "shade", area: "", place: "" };
    function waText() {
      var r = REC[lang][picked.rec], parts;
      if (lang === "ar") {
        parts = ["السلام عليكم، أحتاج " + r[2] + "، أرغب في عرض سعر"];
        if (picked.area) parts.push("المساحة التقريبية: " + picked.area);
        if (picked.place) parts.push("الموقع: " + picked.place);
      } else {
        parts = ["Hello, I need " + r[2] + " and would like a quote"];
        if (picked.area) parts.push("Approx. area: " + picked.area);
        if (picked.place) parts.push("Location: " + picked.place);
      }
      return parts.join(lang === "ar" ? "، " : ", ");
    }
    function refresh(animate) {
      var r = REC[lang][picked.rec];
      function apply() {
        dTitle.textContent = r[0]; dText.textContent = r[1];
        dBtn.href = WA + encodeURIComponent(waText());
        swap.classList.add("show");
      }
      if (animate && !reduced) { swap.classList.remove("show"); setTimeout(apply, 220); }
      else apply();
    }
    doc.querySelectorAll(".decide-step").forEach(function (step) {
      var key = step.dataset.step;
      step.querySelectorAll(".decide-opt").forEach(function (b) {
        b.setAttribute("aria-pressed", b.classList.contains("sel") ? "true" : "false");
        b.addEventListener("click", function () {
          step.querySelectorAll(".decide-opt").forEach(function (o) {
            o.classList.toggle("sel", o === b);
            o.setAttribute("aria-pressed", o === b ? "true" : "false");
          });
          picked[key] = key === "rec" ? b.dataset.rec : b.dataset.val;
          refresh(key === "rec");
        });
      });
    });
    refresh(false);
  }

  /* ---------- process scroll-fill ---------- */
  var rail = doc.querySelector(".process-rail");
  var fill = doc.querySelector(".process-fill");
  var steps = [].slice.call(doc.querySelectorAll(".step"));
  var lastP = -1, lastStep = -1;
  function processFill(y) {
    if (!rail || !fill) return;
    if (y === undefined) y = scrollY;
    var p = Math.min(1, Math.max(0, (geo.vh * 0.78 - (geo.railTop - y)) / geo.railH));
    if (Math.abs(p - lastP) < 0.002) return;
    lastP = p;
    fill.style.transform = (innerWidth <= 1100 ? "scaleY(" : "scaleX(") + p.toFixed(3) + ")";
    var on = 0;
    steps.forEach(function (st, i) { if (p >= (i + 0.35) / steps.length) on = i + 1; });
    if (on !== lastStep) {
      lastStep = on;
      steps.forEach(function (st, i) { st.classList.toggle("on", i < on); });
    }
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
      chip.setAttribute("aria-pressed", "false");
      chip.addEventListener("click", function () {
        var was = chip.classList.contains("sel");
        chips.forEach(function (c) { c.classList.remove("sel"); c.setAttribute("aria-pressed", "false"); });
        if (!was) { chip.classList.add("sel"); chip.setAttribute("aria-pressed", "true"); }
        var msg = base + (was ? "" : chip.dataset.waSuffix);
        ctaBtn.href = WA + encodeURIComponent(msg);
      });
    });
  }

  var yr = doc.querySelector(".year");
  if (yr) yr.textContent = new Date().getFullYear();
  queue();
})();
