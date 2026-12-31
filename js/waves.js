/* The waves from the ACTSAN showcase: behind the header, behind the banner's
   text and between About and the footer. They hold still while the carousel
   is paused, when out of view, and on pages without the carousel. */
(() => {
  "use strict";

  const hero = document.getElementById("featured");
  const STEPS = 48;

  /* ribbons: sheets of fine strands of light between two waving edges
     folds:   solid waves, back to front
     y and height are shares of the canvas's height; from/to are how strong
     the ribbon is at the left and right. */
  const SCENES = {
    header: {
      strands: 14, from: 0.55, to: 1, sparks: 0,
      ribbons: [
        { y: 0.55, height: 0.30, phase: 0.6, speed: 0.30, color: "255, 214, 228" },
        { y: 0.45, height: 0.34, phase: 3.4, speed: -0.22, color: "255, 166, 200" },
      ],
    },
    banner: {
      strands: 34, from: 0.1, to: 1, sparks: 16,
      ribbons: [
        { y: 0.60, height: 0.17, phase: 0.0, speed: 0.34, color: "238, 46, 155" },
        { y: 0.68, height: 0.14, phase: 2.1, speed: -0.27, color: "255, 60, 120" },
        { y: 0.52, height: 0.20, phase: 4.0, speed: 0.21, color: "190, 40, 160" },
      ],
    },
    footer: {
      strands: 20, from: 0.5, to: 1, sparks: 0,
      ribbons: [{ y: 0.34, height: 0.13, phase: 1.2, speed: 0.26, color: "238, 46, 155" }],
      folds: [
        { y: 0.52, height: 0.10, phase: 0.4, speed: 0.30, color: "#a8267c" },
        { y: 0.66, height: 0.09, phase: 2.6, speed: -0.26, color: "#ef2e9c" },
        { y: 0.80, height: 0.08, phase: 4.7, speed: 0.22, color: "#ffa6b3" }, // same as the footer
      ],
    },
  };

  const wave = (w, u, t, shift = 0) =>
    w.y + w.height * (Math.sin(u * 4.6 + t * w.speed + w.phase + shift) + 0.55 * Math.sin(u * 2.3 - t * w.speed * 0.7 + (w.phase + shift) * 2));

  function start(canvas) {
    const scene = SCENES[canvas.dataset.waves];
    const ctx = canvas.getContext("2d");
    if (!scene || !ctx) return;

    const sparks = Array.from({ length: scene.sparks }, (_, i) => ({
      x: (i * 0.618) % 1, y: (i * 0.377 + 0.1) % 1, size: 0.7 + (i % 4) * 0.35, phase: i * 1.7,
    }));
    let width = 0;
    let height = 0;
    let time = 9;
    let last = 0;
    let frame = 0;
    let visible = false;

    function drawRibbon(ribbon) {
      const a = [];
      const b = [];
      for (let i = 0; i <= STEPS; i++) {
        a.push(wave(ribbon, i / STEPS, time) * height);
        b.push(wave(ribbon, i / STEPS, time, 1.5) * height);
      }
      const fade = ctx.createLinearGradient(0, 0, width, 0);
      fade.addColorStop(0, `rgba(${ribbon.color}, ${scene.from})`);
      fade.addColorStop(0.45, `rgba(${ribbon.color}, ${scene.from + (scene.to - scene.from) * 0.4})`);
      fade.addColorStop(1, `rgba(${ribbon.color}, ${scene.to})`);
      ctx.strokeStyle = fade;
      for (let s = 0; s <= scene.strands; s++) {
        const k = s / scene.strands;
        const rim = s === 0 || s === scene.strands;
        ctx.globalAlpha = rim ? 0.6 : 0.1;
        ctx.lineWidth = rim ? 1.6 : Math.max(2, height / 90);
        ctx.beginPath();
        for (let i = 0; i <= STEPS; i++) ctx.lineTo((i / STEPS) * width, a[i] + (b[i] - a[i]) * k);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function drawFold(fold) {
      ctx.fillStyle = fold.color;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let i = 0; i <= STEPS; i++) ctx.lineTo((i / STEPS) * width, wave(fold, i / STEPS, time) * height);
      ctx.lineTo(width, height);
      ctx.fill();
    }

    function drawSparks() {
      ctx.fillStyle = "#ffe3ec";
      for (const s of sparks) {
        ctx.globalAlpha = (0.25 + 0.25 * Math.sin(time * 0.9 + s.phase)) * (0.3 + 0.7 * s.x);
        ctx.beginPath();
        ctx.arc(s.x * width, ((((s.y - time * 0.006) % 1) + 1) % 1) * height, s.size, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      scene.ribbons.forEach(drawRibbon);
      if (scene.folds) scene.folds.forEach(drawFold);
      drawSparks();
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (now - last < 30) return; // about 30 pictures a second is plenty
      const step = Math.min(now - last, 100) / 1000;
      last = now;
      if (hero.classList.contains("paused")) return;
      time += step;
      draw();
    }

    new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      draw();
    }).observe(canvas);

    if (!hero) return;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      if (visible) frame = requestAnimationFrame(tick);
      else cancelAnimationFrame(frame);
    }).observe(canvas);
  }

  document.querySelectorAll("canvas[data-waves]").forEach(start);
})();
