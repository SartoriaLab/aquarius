/* ============================================================
   AQUARIUS — interações
   ============================================================ */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };

  /* ---------- WhatsApp ---------- */
  var WA_NUMBER = "5516997746100";
  var waUrl = function (modalidade) {
    var msg = modalidade
      ? "Olá! Vim pelo site da Aquarius e gostaria de agendar uma aula experimental de " + modalidade + "."
      : "Olá! Vim pelo site da Aquarius e gostaria de agendar uma aula experimental.";
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  };
  $$("[data-whatsapp]").forEach(function (el) {
    var panel = el.hasAttribute("data-wa-mod") ? el.closest("[data-modalidade]") : null;
    el.setAttribute("href", waUrl(panel ? panel.getAttribute("data-modalidade") : null));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  /* ---------- Ano ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Toast ---------- */
  var toastEl = $("#toast");
  var toastTimer;
  var toast = function (msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  };

  /* ============================================================
     INSTAGRAM — grade 3x3 (últimas 9 publicações)
     Serviço de integração só precisa sobrescrever IG_POSTS
     com { img, link, caption }.
     ============================================================ */
  var IG_PROFILE = "https://instagram.com/aquarius.escolanatacao";
  var IG_POSTS = [
    { img: "assets/img/instagram/post-1.webp", link: "https://www.instagram.com/aquarius.escolanatacao/reel/DY4WkYcuGSt/" },
    { img: "assets/img/instagram/post-2.webp", link: "https://www.instagram.com/aquarius.escolanatacao/reel/DVjmCKqj6vA/" },
    { img: "assets/img/instagram/post-3.webp", link: "https://www.instagram.com/aquarius.escolanatacao/reel/DTjCrs3jyZq/" },
    { img: "assets/img/instagram/post-4.webp", link: "https://www.instagram.com/aquarius.escolanatacao/reel/DTIDgQEDui-/" },
    { img: "assets/img/instagram/post-5.webp", link: "https://www.instagram.com/aquarius.escolanatacao/reel/DR4RiTijkaj/" },
    { img: "assets/img/instagram/post-6.webp", link: "https://www.instagram.com/aquarius.escolanatacao/reel/DRKAEIEDkav/" },
    { img: "assets/img/instagram/post-7.webp", link: "https://www.instagram.com/anaelisa.veiga/p/DRFUiGpDVgVbEiXmeQsGrRA9aSYOODAFeBUFXQ0/" },
    { img: "assets/img/instagram/post-8.webp", link: "https://www.instagram.com/aquarius.escolanatacao/p/DQ4DVsKDhEa/" },
    { img: "assets/img/instagram/post-9.webp", link: "https://www.instagram.com/odefensortaquaritinga/p/DQmHPWMDR3m/" }
  ];

  var igGrid = $("#igGrid");
  if (igGrid) {
    var IG_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-ig"/></svg>';
    var esc = function (s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    };
    var frag = document.createDocumentFragment();
    for (var n = 0; n < 9; n++) {
      var post = IG_POSTS[n];
      var cell = document.createElement("a");
      cell.className = "ig-cell";
      cell.target = "_blank";
      cell.rel = "noopener";
      // entrada em diagonal (linha + coluna)
      cell.style.setProperty("--d", ((n % 3) + Math.floor(n / 3)) * 0.07 + "s");
      if (post && post.img) {
        cell.href = post.link || IG_PROFILE;
        cell.setAttribute("aria-label", post.caption ? "Publicação: " + post.caption : "Ver publicação no Instagram");
        cell.innerHTML =
          '<img src="' + esc(post.img) + '" alt="' + esc(post.caption || "Publicação da Aquarius no Instagram") + '" loading="lazy" />' +
          '<span class="ig-overlay">' + IG_ICON + "<span>" + esc(post.caption || "Ver no Instagram") + "</span></span>";
      } else {
        cell.href = IG_PROFILE;
        cell.className += " is-placeholder";
        cell.setAttribute("aria-label", "Veja as publicações no Instagram da Aquarius");
        cell.innerHTML = '<span class="ig-ph-inner">' + IG_ICON + "<small>@aquarius.escolanatacao</small></span>";
      }
      frag.appendChild(cell);
    }
    igGrid.appendChild(frag);
  }

  /* ============================================================
     HEADER: estado ao rolar, esconder ao descer, progresso,
     seção ativa (scrollspy) com indicador deslizante
     ============================================================ */
  var header = $("#siteHeader");
  var progress = $("#scrollProgress");
  var floaters = $("#floaters");
  var toTopProg = $("#toTopProg");
  var hero = $("#hero");
  var heroContent = $("#heroContent");
  var heroMedia = $("#heroMedia");
  var lastY = window.scrollY;
  var ticking = false;
  var RING = 138.2;

  var navLinks = $$("#navLinks a");
  var indicator = $("#navIndicator");
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  var moveIndicator = function (link) {
    if (!indicator) return;
    if (!link) { indicator.style.opacity = "0"; return; }
    indicator.style.width = link.offsetWidth + "px";
    indicator.style.transform = "translate(" + link.offsetLeft + "px, -50%)";
    indicator.style.opacity = "1";
  };

  var setActive = function () {
    var mark = window.innerHeight * 0.35;
    var current = null;
    sections.forEach(function (sec) {
      var r = sec.getBoundingClientRect();
      if (r.top <= mark && r.bottom > mark) current = sec;
    });
    navLinks.forEach(function (a) {
      var on = current && a.getAttribute("href") === "#" + current.id;
      a.classList.toggle("active", !!on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    moveIndicator(current ? $('#navLinks a[href="#' + current.id + '"]') : null);
  };

  var onScroll = function () {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? y / max : 0;
    var heroH = hero ? hero.offsetHeight : 600;

    header.classList.toggle("scrolled", y > 40);
    var menuOpen = header.classList.contains("menu-open");
    header.classList.toggle("is-hidden", !menuOpen && y > heroH && y > lastY + 4);
    if (y < lastY - 4 || y <= heroH) header.classList.remove("is-hidden");

    if (progress) progress.style.transform = "scaleX(" + p + ")";
    if (toTopProg) toTopProg.style.strokeDashoffset = String(RING * (1 - p));
    if (floaters) floaters.classList.toggle("show", y > heroH * 0.6);

    // hero: conteúdo sobe e some, fundo em parallax
    if (!reduced && heroContent && y < heroH) {
      var k = y / heroH;
      heroContent.style.transform = "translate3d(0," + y * 0.35 + "px,0)";
      heroContent.style.opacity = String(Math.max(0, 1 - k * 1.4));
      if (heroMedia) heroMedia.style.transform = "translate3d(0," + y * 0.25 + "px,0)";
    }

    parallax();
    inkReveal();
    setActive();
    lastY = y;
    ticking = false;
  };
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", function () { requestAnimationFrame(onScroll); positionThumb(); });

  var toTop = $("#toTop");
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- Menu mobile ---------- */
  var toggle = $("#navToggle");
  var nav = $("#mainNav");
  var setNav = function (open) {
    nav.classList.toggle("open", open);
    toggle.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    document.body.classList.toggle("no-scroll", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    if (open) header.classList.remove("is-hidden");
  };
  toggle.addEventListener("click", function () { setNav(!nav.classList.contains("open")); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setNav(false); toggle.focus(); }
  });

  /* ============================================================
     REVELAR AO ROLAR (com escalonamento entre irmãos)
     ============================================================ */
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var sibs = $$(":scope > .reveal", el.parentElement);
        el.style.setProperty("--d", Math.max(0, sibs.indexOf(el)) * 0.08 + "s");
        el.classList.add("in");
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });

    if (igGrid) {
      var igIo = new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) { igGrid.classList.add("in"); obs.disconnect(); }
      }, { threshold: 0.15 });
      igIo.observe(igGrid);
    }
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
    if (igGrid) igGrid.classList.add("in");
  }

  /* ---------- Contadores ---------- */
  var counters = $$(".counter");
  var animateCount = function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var dur = 1400, start = null;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = "0";
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window && counters.length) {
    var co = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* ---------- Parallax de imagens ---------- */
  var parallaxEls = reduced ? [] : $$("[data-parallax]");
  function parallax() {
    var vh = window.innerHeight;
    parallaxEls.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var speed = parseFloat(img.getAttribute("data-parallax")) || 0.08;
      var offset = (r.top + r.height / 2 - vh / 2) * -speed;
      img.style.setProperty("--py", offset.toFixed(1));
    });
  }

  /* ---------- Texto que "acende" palavra por palavra ---------- */
  var ink = $("#inkReveal");
  var inkWords = [];
  if (ink) {
    var words = ink.textContent.trim().split(/\s+/);
    ink.setAttribute("aria-label", words.join(" "));
    ink.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + w + "</span>"; }).join(" ");
    inkWords = $$(".w", ink);
  }
  function inkReveal() {
    if (!inkWords.length) return;
    var r = ink.getBoundingClientRect();
    var vh = window.innerHeight;
    // começa quando o topo do parágrafo entra em 85% da tela, termina em 35%
    var p = (vh * 0.85 - r.top) / (vh * 0.5 + r.height * 0.5);
    p = Math.max(0, Math.min(1, p));
    var lit = Math.round(p * inkWords.length);
    for (var i = 0; i < inkWords.length; i++) inkWords[i].classList.toggle("lit", i < lit);
  }

  /* ============================================================
     TURMAS — seletor por idade (tabs acessíveis)
     ============================================================ */
  var picker = $("#agePicker");
  var tabs = picker ? $$('[role="tab"]', picker) : [];
  var thumb = picker ? $(".age-thumb", picker) : null;
  var turmaImg = $("#turmaImg");
  var steps = $$("#turmaSteps li");
  var IMG_POS = ["15% 50%", "35% 50%", "55% 50%", "75% 50%", "95% 50%"];

  function positionThumb() {
    if (!thumb) return;
    var sel = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0];
    if (!sel) return;
    thumb.style.width = sel.offsetWidth + "px";
    thumb.style.transform = "translateX(" + (sel.offsetLeft - 6) + "px)";
    thumb.style.left = "6px";
  }

  var selectTab = function (tab, focus) {
    var idx = tabs.indexOf(tab);
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (!panel) return;
      if (on) { panel.hidden = false; panel.classList.remove("is-active"); void panel.offsetWidth; panel.classList.add("is-active"); }
      else { panel.hidden = true; panel.classList.remove("is-active"); }
    });
    if (focus) tab.focus();
    positionThumb();
    // mantém a aba visível quando o seletor rola no celular
    if (picker.scrollWidth > picker.clientWidth) {
      picker.scrollTo({ left: tab.offsetLeft - picker.clientWidth / 2 + tab.offsetWidth / 2, behavior: reduced ? "auto" : "smooth" });
    }
    if (turmaImg) {
      turmaImg.style.objectPosition = IMG_POS[idx] || "center";
      turmaImg.style.transform = "scale(" + (1.05 + idx * 0.04) + ")";
    }
    steps.forEach(function (s, i) { s.classList.toggle("on", i === idx); });
  };

  tabs.forEach(function (t) {
    t.addEventListener("click", function () { selectTab(t); });
    t.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(t), next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });
  $$("[data-goto]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = $("#tab-" + b.getAttribute("data-goto"));
      if (t) selectTab(t, true);
    });
  });
  if (tabs.length) {
    selectTab(tabs[0]);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(positionThumb);
  }

  /* ============================================================
     HORÁRIO: aberto agora / fecha às / abre às (fuso de SP)
     ============================================================ */
  var HOURS = {
    0: [], 6: [],
    1: [["07:00", "11:00"], ["14:00", "21:00"]],
    2: [["07:00", "10:00"], ["14:00", "21:00"]],
    3: [["07:00", "11:00"], ["14:00", "21:00"]],
    4: [["07:00", "10:00"], ["14:00", "21:00"]],
    5: [["07:00", "08:00"], ["14:00", "19:00"]]
  };
  var DAY_NAMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var toMin = function (hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; };

  var nowInSP = function () {
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
      }).formatToParts(new Date());
      var get = function (t) { return parts.filter(function (x) { return x.type === t; })[0].value; };
      var wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      return { day: wd, min: (+get("hour") % 24) * 60 + +get("minute") };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  };

  var computeStatus = function () {
    var now = nowInSP();
    var today = HOURS[now.day];
    for (var i = 0; i < today.length; i++) {
      var o = toMin(today[i][0]), c = toMin(today[i][1]);
      if (now.min >= o && now.min < c) {
        var left = c - now.min;
        return {
          state: left <= 30 ? "soon" : "open",
          title: left <= 30 ? "Fecha em " + left + " min" : "Aberto agora",
          text: "Até as " + today[i][1] + " de hoje",
          day: now.day
        };
      }
      if (now.min < o) {
        return { state: "closed", title: "Fechado agora", text: "Abre hoje às " + today[i][0], day: now.day };
      }
    }
    for (var k = 1; k <= 7; k++) {
      var d = (now.day + k) % 7;
      if (HOURS[d].length) {
        return {
          state: "closed", title: "Fechado agora",
          text: "Abre " + (k === 1 ? "amanhã" : DAY_NAMES[d]) + " às " + HOURS[d][0][0],
          day: now.day
        };
      }
    }
    return { state: "closed", title: "Fechado", text: "", day: now.day };
  };

  var renderStatus = function () {
    var s = computeStatus();
    $$("[data-open-status]").forEach(function (el) {
      el.setAttribute("data-state", s.state);
      var title = $("[data-status-title]", el);
      var text = $("[data-status-text]", el);
      if (title) { title.textContent = s.title; if (text) text.textContent = s.text; }
      else if (text) text.textContent = s.title + (s.text ? ", " + s.text.charAt(0).toLowerCase() + s.text.slice(1) : "");
    });
    $$("#hoursTable tr").forEach(function (tr) {
      tr.classList.toggle("today", +tr.getAttribute("data-day") === s.day);
    });
  };
  renderStatus();
  setInterval(renderStatus, 60 * 1000);

  /* ---------- Copiar endereço ---------- */
  var copyBtn = $("#copyAddress");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var txt = copyBtn.getAttribute("data-copy");
    var done = function () { toast("Endereço copiado"); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
    } else { fallbackCopy(txt); done(); }
  });
  function fallbackCopy(txt) {
    var ta = document.createElement("textarea");
    ta.value = txt; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* sem suporte */ }
    document.body.removeChild(ta);
  }

  /* ============================================================
     LIGHTBOX com navegação (setas, teclado, swipe)
     ============================================================ */
  var lightbox = $("#lightbox");
  var lbImg = $("#lightboxImg");
  var lbCap = $("#lightboxCaption");
  var lbCount = $("#lightboxCount");
  var items = $$("[data-lightbox]");
  var lbIndex = 0;
  var lastFocus = null;

  var showItem = function (i) {
    lbIndex = (i + items.length) % items.length;
    var el = items[lbIndex];
    var img = $("img", el);
    lbImg.classList.remove("loaded");
    var src = el.getAttribute("data-lightbox");
    var apply = function () {
      lbImg.src = src;
      lbImg.alt = img ? img.alt : "";
      lbImg.style.objectPosition = el.getAttribute("data-pos") || "";
      lbCap.textContent = el.getAttribute("data-caption") || "";
      lbCount.textContent = (lbIndex + 1) + " / " + items.length;
      if (lbImg.complete) requestAnimationFrame(function () { lbImg.classList.add("loaded"); });
    };
    setTimeout(apply, lightbox.classList.contains("open") ? 180 : 0);
  };
  lbImg.addEventListener("load", function () { lbImg.classList.add("loaded"); });

  var openLightbox = function (i) {
    lastFocus = document.activeElement;
    showItem(i);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    $("#lightboxClose").focus();
  };
  var closeLightbox = function () {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  };
  items.forEach(function (el, i) { el.addEventListener("click", function () { openLightbox(i); }); });
  $("#lightboxClose").addEventListener("click", closeLightbox);
  $("#lightboxPrev").addEventListener("click", function () { showItem(lbIndex - 1); });
  $("#lightboxNext").addEventListener("click", function () { showItem(lbIndex + 1); });
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowRight") showItem(lbIndex + 1);
    else if (e.key === "ArrowLeft") showItem(lbIndex - 1);
    else if (e.key === "Tab") {
      // mantém o foco dentro do diálogo
      var f = $$("button", lightbox);
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var touchX = null;
  lightbox.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showItem(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Botões magnéticos (só mouse) ---------- */
  if (finePointer && !reduced) {
    $$(".magnetic").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.18;
        var y = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.transform = "translate(" + x + "px," + y + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  /* ---------- WhatsApp flutuante: mostra o rótulo uma vez ---------- */
  var floatWa = $(".float-wa");
  if (floatWa && floaters) {
    var peeked = false;
    var peekIo = new MutationObserver(function () {
      if (!peeked && floaters.classList.contains("show")) {
        peeked = true;
        floatWa.classList.add("peek");
        setTimeout(function () { floatWa.classList.remove("peek"); }, 3200);
        peekIo.disconnect();
      }
    });
    peekIo.observe(floaters, { attributes: true, attributeFilter: ["class"] });
  }

  onScroll();
})();
