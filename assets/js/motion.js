(function () {
  "use strict";

  var root = document.documentElement;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var loader = document.getElementById("loader");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function removeLoader() {
    root.classList.remove("has-intro", "intro-run");
    if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
  }

  function cubicBezier(x1, y1, x2, y2) {
    function at(t, a, b) { return 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t; }
    return function (x) {
      if (x <= 0 || x >= 1) return x;
      var lo = 0;
      var hi = 1;
      var t = x;
      for (var i = 0; i < 24; i++) {
        var v = at(t, x1, x2);
        if (Math.abs(v - x) < 1e-5) break;
        if (v < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
      return at(t, y1, y2);
    };
  }

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  if (reduce || !gsap || !ScrollTrigger || !document.querySelector(".hero-name")) {
    removeLoader();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  root.classList.add("motion");

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    $$('a[href^="#"]:not(.skip-link)').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        var target = id.length > 1 && document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(id === "#top" ? 0 : target, { offset: -24, duration: 1.4 });
      });
    });
  }

  var chars = $$(".hero-name .char");
  var heroBits = [".hero .about", ".hero-actions", ".hero .meta-row"];
  gsap.set(chars, { yPercent: 115 });
  gsap.set(".hero .eyebrow", { autoAlpha: 0, x: -24 });
  gsap.set(heroBits, { autoAlpha: 0, y: 28 });

  var heroIntro = gsap
    .timeline({ paused: true, defaults: { ease: "power4.out" } })
    .to(chars, { yPercent: 0, duration: 1.15, stagger: 0.028 })
    .to(".hero .eyebrow", { autoAlpha: 1, x: 0, duration: 0.9 }, 0.15)
    .to(heroBits, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.45);

  var heroScroll = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.fromTo(".hero-text", { yPercent: 0, opacity: 1 }, { yPercent: -14, opacity: 0.2, ease: "none", scrollTrigger: heroScroll });
  gsap.to(".wheel", { yPercent: 14, ease: "none", scrollTrigger: heroScroll });
  gsap.to(".hero-sky", { yPercent: 7, ease: "none", scrollTrigger: heroScroll });

  var wheel = window.heroWheel;
  var frame = $(".hero-frame");
  var LIFT_EASE = cubicBezier(0.5, 0, 0.15, 1);

  function startPage() {
    root.style.overflow = "";
    if (lenis) lenis.start();
  }

  if (root.classList.contains("has-intro") && loader && wheel && frame) {
    root.classList.add("intro-run");
    root.style.overflow = "hidden";
    if (lenis) lenis.stop();
    window.scrollTo(0, 0);

    var finished = false;
    var countEl = $("#loader-count");
    var count = { v: 0 };
    var shown = -1;
    var paintCount = function () {
      var v = Math.round(Math.min(count.v, wheel.loaded * 100));
      if (v !== shown) countEl.textContent = (v < 10 ? "00" : v < 100 ? "0" : "") + (shown = v);
    };

    wheel.deal = 0;
    wheel.lift = 0;
    gsap.set(frame, { "--fp": 0 });
    gsap.set(".header-inner", { autoAlpha: 0 });
    gsap.ticker.add(paintCount);

    var counting = gsap.to(count, { v: 100, duration: 3.1, ease: "power1.inOut" });
    var dealing = gsap.to(wheel, { deal: 1, duration: 2.6, ease: "none", paused: true });
    var lifting = null;
    Promise.race([wheel.ready, wait(1200)]).then(function () {
      if (!finished) dealing.play();
    });
    Promise.all([dealing.then(), counting.then(), wheel.ready]).then(function () {
      if (!finished) lift();
    });

    var dropNight = function () {
      removeLoader();
      startPage();
      document.removeEventListener("keydown", onKey);
      try { sessionStorage.setItem("intro-seen", "1"); } catch (e) {}
    };

    var lift = function () {
      gsap.ticker.remove(paintCount);
      countEl.textContent = "100";
      lifting = gsap
        .timeline({ onComplete: function () { finished = true; } })
        .to(".loader-ui", { autoAlpha: 0, duration: 0.5, ease: "power2.out" }, 0)
        .to(wheel, { lift: 1, duration: 1.9, ease: LIFT_EASE }, 0)
        .to(".hero-sky", { autoAlpha: 1, duration: 0.7, ease: "power1.inOut" }, 0.08)
        .add(dropNight, 0.8)
        .to(frame, { "--fp": 1, duration: 1.2, ease: "power3.inOut" }, 0.82)
        .to(".header-inner", { autoAlpha: 1, y: 0, startAt: { y: -18 }, duration: 0.9, ease: "power3.out" }, 1.1)
        .add(function () { heroIntro.play(); }, 1.25);
    };

    var skip = function () {
      if (finished) return;
      finished = true;
      gsap.ticker.remove(paintCount);
      [counting, dealing, lifting].forEach(function (t) { if (t) t.kill(); });
      wheel.deal = 1;
      wheel.lift = 1;
      gsap.set(".hero-sky", { autoAlpha: 1 });
      gsap.set(frame, { "--fp": 1 });
      gsap.set(".header-inner", { autoAlpha: 1, y: 0 });
      heroIntro.progress(1);
      dropNight();
    };
    var onKey = function (e) {
      if (e.key === "Escape" || e.key === "Tab") skip();
    };
    document.addEventListener("keydown", onKey);
    var skipButton = $(".loader-skip");
    if (skipButton) skipButton.addEventListener("click", skip);
  } else {
    removeLoader();
    startPage();
    if (wheel && window.scrollY < window.innerHeight * 0.4) {
      wheel.deal = 0;
      wheel.lift = 0;
      Promise.race([wheel.ready, wait(700)]).then(function () {
        gsap
          .timeline()
          .to(wheel, { deal: 1, duration: 1.7, ease: "none" })
          .to(wheel, { lift: 1, duration: 1.9, ease: LIFT_EASE }, 1.35);
      });
      heroIntro.play();
    } else {
      heroIntro.progress(1);
    }
  }

  var rows = $$(".marquee-row").map(function (row, i) {
    var track = $(".marquee-track", row);
    return { track: track, dir: i % 2 ? 1 : -1, x: i % 2 ? -track.scrollWidth / 2 : 0, half: track.scrollWidth / 2 };
  });
  var boost = 0;
  var scrollDir = 1;
  var marqueeOn = false;
  if (rows.length) {
    ScrollTrigger.create({
      trigger: ".intro",
      start: "top bottom",
      end: "bottom top",
      onToggle: function (self) { marqueeOn = self.isActive; },
    });
    ScrollTrigger.create({
      onUpdate: function (self) {
        scrollDir = self.direction;
        boost = Math.min(Math.abs(self.getVelocity()) / 220, 9);
      },
    });
    ScrollTrigger.addEventListener("refreshInit", function () {
      rows.forEach(function (r) { r.half = r.track.scrollWidth / 2; });
    });
    gsap.ticker.add(function (time, delta) {
      if (!marqueeOn) return;
      var speed = (1 + boost) * scrollDir * 0.06 * delta;
      rows.forEach(function (r) {
        r.x += r.dir * speed;
        if (r.x <= -r.half) r.x += r.half;
        if (r.x > 0) r.x -= r.half;
        r.track.style.transform = "translate3d(" + r.x.toFixed(2) + "px,0,0)";
      });
      boost *= 0.93;
    });
  }

  gsap.fromTo(
    ".statement .w",
    { opacity: 0.14 },
    { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: ".statement", start: "top 82%", end: "bottom 45%", scrub: true } }
  );

  $$(".stat").forEach(function (stat, i) {
    var num = $(".stat-num", stat);
    var target = parseInt(num.getAttribute("data-value"), 10) || 0;
    var o = { v: 0 };
    num.textContent = "0";
    gsap.from(stat, { autoAlpha: 0, y: 40, duration: 1, delay: i * 0.08, ease: "power3.out", scrollTrigger: { trigger: ".stats", start: "top 85%" } });
    ScrollTrigger.create({
      trigger: ".stats",
      start: "top 85%",
      once: true,
      onEnter: function () {
        gsap.to(o, { v: target, duration: 1.8, delay: i * 0.08, ease: "power3.out", onUpdate: function () { num.textContent = Math.round(o.v); } });
      },
    });
  });

  var mm = gsap.matchMedia();
  var progress = $("#work-progress");
  var panels = $$(".panel");

  if (progress && panels.length) {
    progress.innerHTML = '<span class="wp-cur">01</span><span class="wp-bar"><span></span></span><span class="wp-total">' + (panels.length < 10 ? "0" : "") + panels.length + "</span>";
  }

  mm.add("(min-width: 1024px)", function () {
    var pin = $(".work-pin");
    var track = $(".track");
    if (!pin || !track) return;
    root.classList.add("is-horizontal");

    var distance = function () { return Math.max(0, track.scrollWidth - document.documentElement.clientWidth); };
    var cur = $(".wp-cur");
    var bar = $(".wp-bar > span");

    var slide = gsap.to(track, {
      x: function () { return -distance(); },
      ease: "none",
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: function () { return "+=" + distance(); },
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: function (self) {
          var i = Math.min(panels.length - 1, Math.round(self.progress * (panels.length - 1)));
          if (cur) cur.textContent = (i + 1 < 10 ? "0" : "") + (i + 1);
          if (bar) bar.style.transform = "scaleX(" + self.progress.toFixed(3) + ")";
        },
      },
    });

    panels.forEach(function (panel) {
      var devices = $$(".panel-media .device, .panel-media .browser", panel);
      gsap.fromTo(
        devices,
        { xPercent: 14 },
        { xPercent: -14, ease: "none", scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left right", end: "right left", scrub: true } }
      );
      gsap.from($(".panel-name", panel), {
        yPercent: 40,
        autoAlpha: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left 75%" },
      });
    });

    return function () { root.classList.remove("is-horizontal"); };
  });

  mm.add("(max-width: 1023px)", function () {
    panels.forEach(function (panel) {
      gsap.from(panel, { autoAlpha: 0, y: 60, duration: 1, ease: "power3.out", scrollTrigger: { trigger: panel, start: "top 88%" } });
    });
  });

  mm.add("(min-width: 768px)", function () {
    $$(".shot").forEach(function (shot) {
      var s = parseFloat(shot.getAttribute("data-speed")) || 1;
      gsap.fromTo(
        shot,
        { y: 160 * s },
        { y: -160 * s, ease: "none", scrollTrigger: { trigger: ".screens", start: "top bottom", end: "bottom top", scrub: true } }
      );
    });
    gsap.fromTo(".screens-word", { xPercent: -42 }, { xPercent: -58, ease: "none", scrollTrigger: { trigger: ".screens", start: "top bottom", end: "bottom top", scrub: true } });
  });

  mm.add("(max-width: 767px)", function () {
    $$(".shot").forEach(function (shot) {
      gsap.from(shot, { autoAlpha: 0, y: 40, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: shot, start: "top 92%" } });
    });
  });

  gsap.fromTo(
    ".jobs-progress",
    { scaleY: 0 },
    { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".jobs-wrap", start: "top 70%", end: "bottom 55%", scrub: true } }
  );
  $$(".job, .aside > section").forEach(function (item) {
    gsap.from(item, { autoAlpha: 0, y: 48, duration: 1, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 88%" } });
  });
  $$(".section-title").forEach(function (title) {
    gsap.from(title, { autoAlpha: 0, yPercent: 60, duration: 1, ease: "power4.out", scrollTrigger: { trigger: title, start: "top 90%" } });
  });

  var markStrokes = $$(".contact-mark rect, .contact-mark path");
  markStrokes.forEach(function (p) {
    var len = p.getTotalLength();
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
  });
  gsap.to(markStrokes, {
    strokeDashoffset: 0,
    duration: 1.8,
    ease: "power2.inOut",
    stagger: 0.18,
    scrollTrigger: { trigger: ".contact", start: "top 75%" },
  });
  gsap.from([".contact-title", ".contact-email", ".contact-actions"], {
    autoAlpha: 0,
    y: 50,
    duration: 1.1,
    stagger: 0.1,
    ease: "power4.out",
    scrollTrigger: { trigger: ".contact", start: "top 65%" },
  });

  $$("[data-tone]").forEach(function (section) {
    ScrollTrigger.create({
      trigger: section,
      start: "top 55%",
      end: "bottom 55%",
      onToggle: function (self) {
        if (self.isActive) document.body.classList.toggle("tone-dark", section.getAttribute("data-tone") === "dark");
      },
    });
  });

  if (finePointer) {
    var cursor = $(".cursor");
    var dot = $(".cursor-dot");
    var ring = $(".cursor-ring");
    var label = $(".cursor-label");
    if (cursor && dot && ring) {
      root.classList.add("has-cursor");
      cursor.classList.add("is-hidden");
      var dotX = gsap.quickTo(dot, "x", { duration: 0.08 });
      var dotY = gsap.quickTo(dot, "y", { duration: 0.08 });
      var ringX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" });
      var ringY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });
      window.addEventListener("pointermove", function (e) {
        cursor.classList.remove("is-hidden");
        dotX(e.clientX); dotY(e.clientY); ringX(e.clientX); ringY(e.clientY);
      }, { passive: true });
      document.addEventListener("pointerover", function (e) {
        var hit = e.target.closest ? e.target.closest("a, button, [data-cursor]") : null;
        var labelled = hit && hit.closest("[data-cursor]");
        cursor.classList.toggle("is-link", !!hit);
        cursor.classList.toggle("is-label", !!labelled);
        label.textContent = labelled ? labelled.getAttribute("data-cursor") : "";
      });
      document.documentElement.addEventListener("pointerleave", function () { cursor.classList.add("is-hidden"); });
    }

    $$(".btn, .store-link, .theme-toggle").forEach(function (btn) {
      var xTo = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3.out" });
      var yTo = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3.out" });
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.32);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.32);
      });
      btn.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
    });
  }

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
