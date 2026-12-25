// The snowboarder and the weather control operate the same local effect.
(() => {
  const scene = document.querySelector(".panorama");
  const snow = scene.querySelector("#snow");
  const ctx = snow.getContext("2d");
  if (!ctx) return;
  const controls = document.querySelectorAll('[aria-controls="snow"]');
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
    for (const control of controls) {
      if (control.hasAttribute("aria-pressed")) control.setAttribute("aria-pressed", String(active));
      control.querySelector("span").textContent = active ? "Clear skies" : "Let it snow";
    }
    scene.dispatchEvent(new Event("weatherchange"));
    refresh();
  }

  snow.width = 1280;
  snow.height = 640;
  for (const control of controls) {
    control.hidden = false;
    control.addEventListener("click", toggle);
  }
  reduced.addEventListener("change", refresh);
  window.addEventListener("portfolio:theme", refresh);
  document.addEventListener("visibilitychange", refresh);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(scene);
})();

// Visitors share their artwork and biographies with the island. Previews never change the notebook.
(() => {
  const art = window.portfolioArt;
  const card = document.querySelector("#sighting");
  if (!art?.friends || !card.showModal) return;
  const scene = document.querySelector(".panorama");
  const portrait = card.querySelector(".specimen canvas");
  const preview = card.querySelector(".preview-form");
  const meet = card.querySelector(".meet-friend");
  let selected, evolved;

  function paintCard() {
    const [name, type, story] = art.friends[selected];
    const [next, nextStory, accent] = art.forms[selected];
    const number = String(selected + 1).padStart(2, "0");
    card.style.setProperty("--tint", accent);
    card.querySelector(".field-number").textContent = "No. " + number + " · " + type;
    card.querySelector("#friend-name").textContent = evolved ? next : name;
    card.querySelector("#friend-note").textContent = evolved ? nextStory : story;
    art.creature(portrait, selected, false, evolved);
    preview.textContent = evolved ? "Show " + name : "Preview evolution";
    meet.href = "../#field-notes/friend/" + number;
  }

  function visitor(place, id) {
    const button = scene.querySelector(place);
    button.hidden = id == null;
    if (button.hidden) return;
    const name = art.friends[id][0];
    button.setAttribute("aria-label", "Discover " + name);
    button.querySelector("span").textContent = name;
    art.creature(button.querySelector("canvas"), id);
    button.onclick = () => {
      selected = id;
      evolved = false;
      paintCard();
      card.showModal();
      card.scrollTop = 0;
    };
  }

  function populate() {
    const night = document.documentElement.dataset.theme === "dark";
    visitor(".tower", night ? 5 : 2);
    visitor(".shore", night ? 1 : 0);
    visitor(".powder", scene.querySelector("#snow").hidden ? null : night ? 3 : 4);
  }

  preview.onclick = () => {
    evolved = !evolved;
    paintCard();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      portrait.animate([{opacity:0, transform:"scale(.78)"}, {opacity:1, transform:"scale(1.07)"}, {transform:"scale(1)"}], {duration:380, easing:"ease-out"});
    }
  };
  card.querySelector(".dismiss").onclick = () => card.close();
  card.addEventListener("click", event => {
    const r = card.getBoundingClientRect();
    if (event.target === card && (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom)) card.close();
  });
  meet.addEventListener("click", () => card.close());
  scene.addEventListener("weatherchange", populate);
  window.addEventListener("portfolio:theme", populate);
  window.addEventListener("portfolio:art", () => {
    populate();
    if (card.open) paintCard();
  });
  populate();
})();
