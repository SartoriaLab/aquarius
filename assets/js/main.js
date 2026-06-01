/* ============================================================
   AQUARIUS — interações
   ============================================================ */
(function () {
  "use strict";

  /* ---- WhatsApp links ---- */
  var WA_NUMBER = "5516997746100";
  var WA_MSG = encodeURIComponent(
    "Olá! Vim pelo site da Aquarius e gostaria de agendar uma aula experimental. 🏊"
  );
  var WA_URL = "https://wa.me/" + WA_NUMBER + "?text=" + WA_MSG;
  document.querySelectorAll("[data-whatsapp]").forEach(function (el) {
    el.setAttribute("href", WA_URL);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  /* ---- Year ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ============================================================
     INSTAGRAM — grade fixa 3x3 (últimas 9 publicações)
     Imagens reais em assets/img/instagram/. Cada célula abre o post.
     Futuramente seu serviço de integração só precisa sobrescrever IG_POSTS
     com os campos { img, link, caption }.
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

  var igGrid = document.getElementById("igGrid");
  if (igGrid) {
    var IG_ICON =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 01-1.38-.9 3.7 3.7 0 01-.9-1.38c-.16-.43-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zm0 1.62c-3.15 0-3.5.01-4.74.07-1.14.05-1.76.24-2.17.4-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.16.41-.35 1.03-.4 2.17-.06 1.24-.07 1.59-.07 4.74s.01 3.5.07 4.74c.05 1.14.24 1.76.4 2.17.21.55.47.94.88 1.35.41.41.8.67 1.35.88.41.16 1.03.35 2.17.4 1.24.06 1.59.07 4.74.07s3.5-.01 4.74-.07c1.14-.05 1.76-.24 2.17-.4.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.16-.41.35-1.03.4-2.17.06-1.24.07-1.59.07-4.74s-.01-3.5-.07-4.74c-.05-1.14-.24-1.76-.4-2.17a3.6 3.6 0 00-.88-1.35 3.6 3.6 0 00-1.35-.88c-.41-.16-1.03-.35-2.17-.4-1.24-.06-1.59-.07-4.74-.07zm0 2.76a5.3 5.3 0 110 10.6 5.3 5.3 0 010-10.6zm0 1.62a3.68 3.68 0 100 7.36 3.68 3.68 0 000-7.36zm5.48-2.9a1.24 1.24 0 110 2.48 1.24 1.24 0 010-2.48z"/></svg>';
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
      if (post && post.img) {
        cell.href = post.link || IG_PROFILE;
        cell.setAttribute("aria-label", post.caption ? "Publicação: " + post.caption : "Ver publicação no Instagram");
        cell.innerHTML =
          '<img src="' + esc(post.img) + '" alt="' + esc(post.caption || "Publicação da Aquarius no Instagram") + '" loading="lazy" />' +
          '<span class="ig-overlay">' + IG_ICON +
          "<span>" + esc(post.caption || "Ver no Instagram") + "</span></span>";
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

  /* ---- Header scroll state ---- */
  var header = document.getElementById("siteHeader");
  var onScroll = function () {
    if (window.scrollY > 40) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- Mobile nav ---- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("mainNav");
  var closeNav = function () {
    nav.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
  };
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  });
  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", closeNav);
  });

  /* ---- Reveal on scroll (with stagger inside groups) ---- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          // stagger siblings sharing a parent group
          var siblings = Array.prototype.slice.call(
            el.parentElement.querySelectorAll(":scope > [data-reveal]")
          );
          var idx = siblings.indexOf(el);
          el.style.setProperty("--d", Math.max(0, idx) * 0.08 + "s");
          el.classList.add("in");
          obs.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Animated counters ---- */
  var counters = document.querySelectorAll(".counter");
  var animateCount = function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var dur = 1600;
    var start = null;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window && counters.length) {
    var co = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { animateCount(e.target); obs.unobserve(e.target); }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (c) { co.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.getAttribute("data-count"); });
  }

  /* ---- Testimonial carousel ---- */
  var track = document.getElementById("testimonialTrack");
  if (track) {
    var slides = track.children;
    var count = slides.length;
    var current = 0;
    var dotsWrap = document.getElementById("testimonialDots");
    var autoTimer;

    for (var i = 0; i < count; i++) {
      var dot = document.createElement("button");
      dot.setAttribute("aria-label", "Ir para depoimento " + (i + 1));
      (function (idx) { dot.addEventListener("click", function () { go(idx); restart(); }); })(i);
      dotsWrap.appendChild(dot);
    }
    var dots = dotsWrap.children;

    var go = function (n) {
      current = (n + count) % count;
      track.style.transform = "translateX(" + -current * 100 + "%)";
      for (var j = 0; j < count; j++) dots[j].classList.toggle("active", j === current);
    };
    var next = function () { go(current + 1); };
    var prev = function () { go(current - 1); };
    var restart = function () { clearInterval(autoTimer); autoTimer = setInterval(next, 6000); };

    document.getElementById("nextTestimonial").addEventListener("click", function () { next(); restart(); });
    document.getElementById("prevTestimonial").addEventListener("click", function () { prev(); restart(); });

    go(0);
    restart();
  }

  /* ---- Lightbox ---- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightboxImg");
  var lbCap = document.getElementById("lightboxCaption");
  var lbClose = document.getElementById("lightboxClose");
  var openLightbox = function (src, cap, alt) {
    lbImg.src = src;
    lbImg.alt = alt || cap || "";
    lbCap.textContent = cap || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  var closeLightbox = function () {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };
  document.querySelectorAll("[data-lightbox]").forEach(function (el) {
    el.addEventListener("click", function () {
      var img = el.querySelector("img");
      openLightbox(el.getAttribute("data-lightbox"), el.getAttribute("data-caption"), img ? img.alt : "");
    });
  });
  lbClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLightbox(); });
})();
