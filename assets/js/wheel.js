(function () {
  "use strict";

  var frame = document.querySelector(".hero-frame");
  var win = frame && frame.querySelector(".hero-window");
  var stage = frame && frame.querySelector(".wheel");
  var world = stage && stage.querySelector(".wheel-world");
  var els = world ? Array.prototype.slice.call(world.querySelectorAll(".wheel-card")) : [];
  if (!win || !els.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var N = els.length;
  var STEP = 360 / N;
  var FAN = 0.575;
  var GROW = 1.35;
  var TILT = 12;
  var TURN = -28;
  var DRIFT = -6;
  var SLICE = 0.4;
  var SWING = 18;
  var LIVE = 13;

  var api = (window.heroWheel = { deal: 1, lift: 1, loaded: 1, ready: null });

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function norm(a) { return ((((a + 180) % 360) + 360) % 360) - 180; }
  function smooth(t) { t = clamp01(t); return t * t * (3 - 2 * t); }

  var START = -TURN;
  var cards = els.map(function (el, i) {
    var img = el.querySelector("img");
    return {
      el: el, img: img, home: i * STEP, start: -1, p: 1, face: img ? 0 : 1, shown: !img,
      hover: 0, hoverTo: 0, t: "", vis: "", op: "", back: false, live: false,
    };
  });

  var fan = cards.filter(function (c) { return Math.abs(norm(c.home + START)) < 100; });
  fan.sort(function (a, b) { return Math.abs(norm(a.home + START)) - Math.abs(norm(b.home + START)); });
  fan.forEach(function (c, k) {
    c.start = (k / Math.max(1, fan.length - 1)) * (1 - SLICE);
    c.p = 0;
  });

  var bySrc = {};
  cards.forEach(function (c) {
    if (c.img) (bySrc[c.img.src] = bySrc[c.img.src] || []).push(c);
  });
  var srcs = Object.keys(bySrc);
  api.loaded = srcs.length ? 0 : 1;
  api.ready = new Promise(function (resolve) {
    var done = 0;
    var timer = setTimeout(resolve, 6000);
    if (!srcs.length) resolve();
    srcs.forEach(function (src) {
      var group = bySrc[src];
      var img = group[0].img;
      var finish = function () {
        group.forEach(function (c) { c.shown = true; });
        api.loaded = ++done / srcs.length;
        wake();
        if (done === srcs.length) {
          clearTimeout(timer);
          resolve();
        }
      };
      var load = function () {
        if (!img.decode) {
          if (img.complete) finish();
          else img.addEventListener("load", finish);
          return;
        }
        img.decode().then(finish, function () {
          var full = img.getAttribute("data-full");
          if (!full || img.getAttribute("src") === full) return finish();
          group.forEach(function (c) { c.img.src = full; });
          load();
        });
      };
      load();
    });
  });

  var G = null;
  function measure() {
    var W = frame.clientWidth;
    var H = frame.clientHeight;
    var wW = win.offsetWidth;
    var wH = win.offsetHeight;
    var cardW = Math.min(wH * 0.27, wW / 4.4);
    var cardH = (cardW * 19.5) / 9;
    var R = Math.max(wW * 0.68, cardW * 6.6);
    G = {
      cx: W / 2,
      cardW: cardW,
      cardH: cardH,
      R0: R * FAN,
      R1: R,
      top0: H * 0.41,
      top1: win.offsetTop + wH * 0.07 + cardH / 2,
      fit: Math.min(100, (Math.asin(Math.min(1, (W / 2 + cardW * 2) / R)) * 180) / Math.PI + 8),
      perPx: 180 / Math.PI / R,
    };
    world.style.setProperty("--card-w", cardW.toFixed(2) + "px");
    world.style.setProperty("--card-h", cardH.toFixed(2) + "px");
    stage.style.perspective = Math.max(900, wW * 1.5).toFixed(0) + "px";
  }

  var rot = START;
  var target = START;
  var vel = 0;
  var press = null;
  var dragging = false;
  var blockClick = 0;
  var lastScroll = window.scrollY;

  function step(dt) {
    var l = api.lift;
    if (!dragging) {
      if (!reduce) target += DRIFT * l * dt;
      if (vel) {
        target += vel * dt;
        vel *= Math.exp(-dt * 2.4);
        if (Math.abs(vel) < 0.3) vel = 0;
      }
      var y = window.scrollY;
      if (!reduce) target -= (y - lastScroll) * 0.05;
      lastScroll = y;
    }
    rot += (target - rot) * (1 - Math.exp(-dt * (dragging ? 22 : 7)));
    for (var i = 0; i < N; i++) {
      var c = cards[i];
      if (c.hover !== c.hoverTo) {
        c.hover += (c.hoverTo - c.hover) * (1 - Math.exp(-dt * 11));
        if (Math.abs(c.hoverTo - c.hover) < 0.002) c.hover = c.hoverTo;
      }
      if (c.shown && c.face < 1) c.face = reduce || c.p < 0.12 ? 1 : Math.min(1, c.face + dt / 0.6);
    }
  }

  function settled() {
    if (dragging || vel || Math.abs(target - rot) > 0.01) return false;
    for (var i = 0; i < N; i++) {
      if (cards[i].hover !== cards[i].hoverTo || (cards[i].shown && cards[i].face < 1)) return false;
    }
    return true;
  }

  var worldT = "";
  var worldO = "";

  function render() {
    var l = api.lift;
    var d = api.deal;
    var R = G.R0 + (G.R1 - G.R0) * l;
    var top = G.top0 + (G.top1 - G.top0) * l;
    var grow = 1 / GROW + (1 - 1 / GROW) * l;
    var limit = 100 + (G.fit - 100) * l;
    var base = rot + TURN * l;
    var x0 = G.cx - G.cardW / 2;
    var y0 = top + R - G.cardH / 2;
    var lift = G.cardH * 0.07;

    var t = "rotateX(" + (TILT * l).toFixed(2) + "deg)";
    if (t !== worldT) world.style.transform = worldT = t;
    var o = "50% " + top.toFixed(1) + "px";
    if (o !== worldO) world.style.transformOrigin = worldO = o;

    for (var i = 0; i < N; i++) {
      var c = cards[i];
      var p = (c.p = c.start < 0 ? 1 : clamp01((d - c.start) / SLICE));
      var a = norm(c.home + base);
      var r = R;
      var z = 0;
      var flip = 0;
      var s = grow;
      if (p < 1) {
        var e = 1 - Math.pow(1 - p, 3);
        a = a * (0.3 + 0.7 * e) + SWING * (1 - e);
        r = R * (0.1 + 0.9 * e);
        z = 90 * (1 - e);
        flip = 180 * (1 - smooth((p - 0.12) / 0.5));
        s = grow * (0.7 + 0.3 * e);
      }
      flip = Math.max(flip, 180 * (1 - smooth(c.face)));
      var shown = p > 0 && Math.abs(a) < limit;
      var vis = shown ? "visible" : "hidden";
      if (vis !== c.vis) c.el.style.visibility = c.vis = vis;
      if (!shown) continue;

      z += c.hover * 46 - Math.abs(a) * 0.5;
      r += c.hover * lift;
      t =
        "translate3d(" + x0.toFixed(1) + "px," + y0.toFixed(1) + "px," + z.toFixed(1) + "px) rotate(" + a.toFixed(3) +
        "deg) translateY(" + (-r).toFixed(1) + "px) rotateY(" + flip.toFixed(1) + "deg) scale(" + s.toFixed(4) + ")";
      if (t !== c.t) c.el.style.transform = c.t = t;

      var op = p < 0.08 ? (p / 0.08).toFixed(2) : "";
      if (op !== c.op) c.el.style.opacity = c.op = op;

      var back = flip > 90;
      if (back !== c.back) c.el.classList.toggle("is-back", (c.back = back));
      var live = l > 0.6 && p === 1 && c.face === 1 && Math.abs(a) < LIVE;
      if (live !== c.live) c.el.classList.toggle("is-live", (c.live = live));
    }
  }

  var raf = 0;
  var last = 0;
  var onScreen = true;

  function tick(now) {
    raf = 0;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    step(dt);
    render();
    if (onScreen && (!reduce || !settled())) raf = requestAnimationFrame(tick);
    else last = 0;
  }

  function wake() {
    if (!raf) raf = requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (onScreen) {
        lastScroll = window.scrollY;
        wake();
      }
    }).observe(frame);
  }

  window.addEventListener("resize", function () {
    measure();
    wake();
  });

  frame.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, from: target, track: [[e.timeStamp, target]] };
  });

  frame.addEventListener("pointermove", function (e) {
    if (!press || e.pointerId !== press.id) return;
    var dx = e.clientX - press.x;
    if (!dragging) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - press.y)) return;
      dragging = true;
      vel = 0;
      press.x = e.clientX;
      dx = 0;
      try { frame.setPointerCapture(e.pointerId); } catch (err) {}
      frame.classList.add("is-dragging");
      cards.forEach(function (c) { c.hoverTo = 0; });
    }
    target = press.from + dx * G.perPx;
    press.track.push([e.timeStamp, target]);
    while (press.track.length > 2 && e.timeStamp - press.track[0][0] > 100) press.track.shift();
    wake();
  });

  function release(e) {
    if (!press || e.pointerId !== press.id) return;
    if (dragging) {
      var track = press.track;
      var first = track[0];
      var lastPt = track[track.length - 1];
      var span = (lastPt[0] - first[0]) / 1000;
      var paused = e.timeStamp - lastPt[0] > 80;
      vel = reduce || paused || span <= 0 ? 0 : Math.max(-420, Math.min(420, (lastPt[1] - first[1]) / span));
      blockClick = e.timeStamp + 400;
      frame.classList.remove("is-dragging");
    }
    press = null;
    dragging = false;
    wake();
  }
  frame.addEventListener("pointerup", release);
  frame.addEventListener("pointercancel", release);

  frame.addEventListener(
    "click",
    function (e) {
      if (e.timeStamp < blockClick) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  frame.addEventListener(
    "wheel",
    function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      target -= e.deltaX * (e.deltaMode === 1 ? 16 : 1) * G.perPx;
      wake();
    },
    { passive: false }
  );

  if (finePointer) {
    cards.forEach(function (c) {
      c.el.addEventListener("pointerenter", function () {
        if (!dragging) c.hoverTo = 1;
        wake();
      });
      c.el.addEventListener("pointerleave", function () {
        c.hoverTo = 0;
        wake();
      });
    });
  }

  measure();
  wake();
})();
