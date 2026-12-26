// The snow stays off until someone selects the rider.
(() => {
  const scene = document.querySelector(".panorama");
  const snow = scene.querySelector("#snow");
  const ctx = snow.getContext("2d");
  if (!ctx) return;
  const rider = scene.querySelector(".snowboarder");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const flakes = Array.from({length: 134}, () => ({
    x: Math.random(), y: Math.random(), depth: Math.random(), phase: Math.random() * Math.PI * 2
  }));
  let active = false, visible = true, frame, previous = 0;

  function draw(now) {
    const dt = Math.min((now - previous) / 1000, .05);
    previous = now;
    const w = snow.width, h = snow.height;
    ctx.clearRect(0, 0, w, h);
    const dark = document.documentElement.dataset.theme === "dark";
    for (const f of flakes) {
      const speed = .07 + f.depth * .17;
      f.y = (f.y + speed * dt) % 1;
      f.x = (f.x + (Math.sin(now / 1420 + f.phase) - .8) * speed * dt * .24 + 1) % 1;
      const r = (.0012 + f.depth * .0023) * w;
      ctx.fillStyle = !dark && f.y < .29 ? "#6d99b8" : "#fffffc";
      ctx.globalAlpha = .48 + f.depth * .5;
      ctx.beginPath();
      ctx.arc(f.x * w, f.y * h, r, 0, 2 * Math.PI);
      ctx.fill();
    }
    if (!reduced.matches) frame = requestAnimationFrame(draw);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    if (!active || !visible || document.hidden) return;
    previous = performance.now();
    draw(previous);
  }

  function toggle() {
    active = !active;
    snow.hidden = !active;
    rider.setAttribute("aria-pressed", String(active));
    rider.querySelector("span").textContent = active ? "Clear skies" : "Let it snow";
    refresh();
  }

  snow.width = 1280;
  snow.height = 640;
  rider.hidden = false;
  rider.addEventListener("click", toggle);
  reduced.addEventListener("change", refresh);
  window.addEventListener("portfolio:theme", refresh);
  document.addEventListener("visibilitychange", refresh);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(scene);
})();
