/* ============================================================
   Hero typing effect + stat counter animation
   ============================================================ */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Typing effect ---------- */
  function setupTyping() {
    var el = document.getElementById("hero-typing");
    if (!el) return;

    var phrases;
    try {
      phrases = JSON.parse(el.getAttribute("data-phrases") || "[]");
    } catch (e) {
      phrases = [];
    }
    if (!phrases.length) return;

    if (reduced) {
      el.textContent = phrases[0];
      return;
    }

    var pi = 0, ci = 0, deleting = false;

    function tick() {
      var phrase = phrases[pi];
      if (!deleting) {
        ci++;
        el.textContent = phrase.slice(0, ci);
        if (ci === phrase.length) {
          deleting = true;
          setTimeout(tick, 2200); // hold full phrase
          return;
        }
        setTimeout(tick, 55 + Math.random() * 45);
      } else {
        ci--;
        el.textContent = phrase.slice(0, ci);
        if (ci === 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
          setTimeout(tick, 400);
          return;
        }
        setTimeout(tick, 28);
      }
    }
    tick();
  }

  /* ---------- Count-up animation ---------- */
  function animateCount(el, target, suffix, duration) {
    var start = null;
    function frame(ts) {
      if (!start) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function setupCounters() {
    var nums = document.querySelectorAll(".stat-number[data-count]");
    if (!nums.length) return;

    if (reduced || !("IntersectionObserver" in window)) {
      nums.forEach(function (el) {
        el.textContent = el.getAttribute("data-count") + (el.getAttribute("data-suffix") || "");
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute("data-count"), 10) || 0;
        var suffix = el.getAttribute("data-suffix") || "";
        animateCount(el, target, suffix, 1400);
        observer.unobserve(el);
      });
    }, { threshold: 0.4 });

    nums.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Stardust that follows the pointer ---------- */
  function setupStardust() {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    var canvas = document.createElement("canvas");
    canvas.id = "stardust";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30;mix-blend-mode:screen";
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var COLORS = ["236,237,248", "201,191,240", "167,128,255"]; // moon white, lilac, violet
    var MAX = 220, stars = [], last = null, carry = 0, raf = null, prev = 0;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function add(x, y, dx, dy) {
      var bright = Math.random() < 0.12;           // a few four-point stars among fine dust
      var angle = Math.random() * Math.PI * 2;
      var spread = Math.pow(Math.random(), 1.6) * (bright ? 20 : 34);
      stars.push({
        x: x + Math.cos(angle) * spread, y: y + Math.sin(angle) * spread,
        vx: dx * 0.5 + (Math.random() - 0.5) * 14, vy: dy * 0.5 + (Math.random() - 0.5) * 14 + 5,
        r: bright ? 0.8 + Math.random() * 0.6 : 0.3 + Math.random() * 0.5,
        age: 0, life: bright ? 1.2 + Math.random() * 0.9 : 0.8 + Math.random() * 1.1,
        phase: Math.random() * 6.3, bright: bright,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
      if (stars.length > MAX) stars.shift();
    }

    function draw(s) {
      var t = s.age / s.life;
      var a = Math.min(1, t * 8) * Math.pow(1 - t, 1.4) * (0.75 + 0.25 * Math.sin(s.phase + s.age * 9));
      if (s.bright) {
        var halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 7);
        halo.addColorStop(0, "rgba(156,114,255," + (a * 0.45).toFixed(3) + ")");
        halo.addColorStop(1, "rgba(156,114,255,0)");
        ctx.fillStyle = halo;
        ctx.fillRect(s.x - s.r * 7, s.y - s.r * 7, s.r * 14, s.r * 14);
        var L = s.r * 5.5, w = s.r * 0.42;
        ctx.fillStyle = "rgba(" + s.color + "," + a.toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - L); ctx.lineTo(s.x + w, s.y - w); ctx.lineTo(s.x + L, s.y); ctx.lineTo(s.x + w, s.y + w);
        ctx.lineTo(s.x, s.y + L); ctx.lineTo(s.x - w, s.y + w); ctx.lineTo(s.x - L, s.y); ctx.lineTo(s.x - w, s.y - w);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(" + s.color + "," + a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    function frame(now) {
      var dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      stars = stars.filter(function (s) { return (s.age += dt) < s.life; });
      stars.forEach(function (s) {
        s.vx *= 1 - 1.6 * dt; s.vy *= 1 - 1.6 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        draw(s);
      });
      raf = stars.length ? requestAnimationFrame(frame) : null; // idle when nothing is on screen
    }

    window.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var p = { x: e.clientX, y: e.clientY };
      if (last) {
        var dx = p.x - last.x, dy = p.y - last.y, dist = Math.hypot(dx, dy);
        carry += Math.min(dist, 260) / 9;          // one star per 9px travelled
        var n = Math.floor(carry);
        carry -= n;
        for (var i = 0; i < n; i++) {
          var k = Math.random();
          add(last.x + dx * k, last.y + dy * k, Math.max(-60, Math.min(60, dx)), Math.max(-60, Math.min(60, dy)));
        }
      }
      last = p;
      if (!raf && stars.length) { prev = performance.now(); raf = requestAnimationFrame(frame); }
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", function () { last = null; });
    window.addEventListener("resize", resize);
    resize();
  }

  /* ---------- Letter-by-letter reveal of hero name ---------- */
  function setupLetterReveal() {
    var nameEl = document.querySelector(".hero-name");
    if (!nameEl || reduced) return;
    var text = nameEl.textContent;
    nameEl.textContent = "";
    var i = 0;
    Array.from(text).forEach(function (ch) {
      var span = document.createElement("span");
      span.className = "ltr";
      span.textContent = ch === " " ? " " : ch;
      span.style.setProperty("--d", (0.15 + i * 0.055).toFixed(2) + "s");
      nameEl.appendChild(span);
      i++;
    });
  }

  /* ---------- Reading progress bar ---------- */
  function setupReadingProgress() {
    if (reduced) return;
    var bar = document.createElement("div");
    bar.id = "reading-progress";
    document.body.appendChild(bar);
    var raf = null;
    function update() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = pct.toFixed(2) + "%";
      raf = null;
    }
    window.addEventListener("scroll", function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  /* ---------- News fade mask: hide hint when scrolled to bottom ---------- */
  function setupNewsFade() {
    var list = document.getElementById("news-list");
    if (!list) return;
    var wrap = document.createElement("div");
    wrap.className = "news-scroll-wrap";
    list.parentNode.insertBefore(wrap, list);
    wrap.appendChild(list);
    function check() {
      var atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 4;
      wrap.classList.toggle("at-bottom", atBottom);
    }
    list.addEventListener("scroll", check, { passive: true });
    check();
  }

  /* ---------- Magnetic avatar ---------- */
  function setupMagneticAvatar() {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    var avatar = document.querySelector(".author__avatar");
    if (!avatar) return;
    var STRENGTH = 12; // px max pull
    document.addEventListener("mousemove", function (e) {
      var rect = avatar.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = e.clientX - cx;
      var dy = e.clientY - cy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var RADIUS = 220;
      if (dist < RADIUS && dist > 1) {
        var pull = (1 - dist / RADIUS) * STRENGTH;
        avatar.style.transform =
          "translate(" + (dx / dist * pull).toFixed(1) + "px, " + (dy / dist * pull).toFixed(1) + "px)";
      } else {
        avatar.style.transform = "";
      }
    });
  }

  /* ---------- External links open in a new tab ---------- */
  function setupExternalLinks() {
    document.querySelectorAll('a[href^="http"], a[href*="/pdf/"], a[href*="talks"], a[href^="cv/"]').forEach(function (a) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
  }

  function init() {
    setupExternalLinks();
    setupTyping();
    setupCounters();
    setupStardust();
    setupLetterReveal();
    setupReadingProgress();
    setupNewsFade();
    setupMagneticAvatar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
