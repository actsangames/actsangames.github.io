/* The Christmas Special's ribbons of light, behind the banner's text.
   They hold still while the carousel is paused or the banner is out of view. */
(() => {
  "use strict";

  const canvas = document.querySelector(".waves");
  const hero = document.getElementById("featured");
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return;

  const STRANDS = 34;
  const STEPS = 48;
  // Each ribbon is a sheet of fine strands between two waving edges.
  const RIBBONS = [
    { y: 0.60, height: 0.17, phase: 0.0, speed: 0.34, color: "238, 46, 155" },
    { y: 0.68, height: 0.14, phase: 2.1, speed: -0.27, color: "255, 60, 120" },
    { y: 0.52, height: 0.20, phase: 4.0, speed: 0.21, color: "190, 40, 160" },
  ];
  const SPARKS = Array.from({ length: 16 }, (_, i) => ({
    x: (i * 0.618) % 1, y: (i * 0.377 + 0.1) % 1, size: 0.7 + (i % 4) * 0.35, phase: i * 1.7,
  }));

  let width = 0;
  let height = 0;
  let time = 9;
  let last = 0;
  let frame = 0;
  let visible = false;

  function edge(ribbon, u, t, side) {
    const p = ribbon.phase + side * 1.5;
    return ribbon.y + ribbon.height * (Math.sin(u * 4.6 + t * ribbon.speed + p) + 0.55 * Math.sin(u * 2.3 - t * ribbon.speed * 0.7 + p * 2));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const ribbon of RIBBONS) {
      const a = [];
      const b = [];
      for (let i = 0; i <= STEPS; i++) {
        a.push(edge(ribbon, i / STEPS, time, 0) * height);
        b.push(edge(ribbon, i / STEPS, time, 1) * height);
      }
      const fade = ctx.createLinearGradient(0, 0, width, 0);
      fade.addColorStop(0, `rgba(${ribbon.color}, .1)`);
      fade.addColorStop(0.45, `rgba(${ribbon.color}, .45)`);
      fade.addColorStop(1, `rgba(${ribbon.color}, 1)`);
      ctx.strokeStyle = fade;
      for (let s = 0; s <= STRANDS; s++) {
        const k = s / STRANDS;
        const rim = s === 0 || s === STRANDS;
        ctx.globalAlpha = rim ? 0.6 : 0.1;
        ctx.lineWidth = rim ? 1.6 : Math.max(2, height / 90);
        ctx.beginPath();
        for (let i = 0; i <= STEPS; i++) ctx.lineTo((i / STEPS) * width, a[i] + (b[i] - a[i]) * k);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#ffe3ec";
    for (const s of SPARKS) {
      ctx.globalAlpha = (0.25 + 0.25 * Math.sin(time * 0.9 + s.phase)) * (0.3 + 0.7 * s.x);
      ctx.beginPath();
      ctx.arc(s.x * width, ((((s.y - time * 0.006) % 1) + 1) % 1) * height, s.size, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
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

  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    if (visible) frame = requestAnimationFrame(tick);
    else cancelAnimationFrame(frame);
  }).observe(canvas);
})();
