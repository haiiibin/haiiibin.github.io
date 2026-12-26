(() => {
  const link = document.querySelector(".locale");
  if (!link) return;
  const original = new URL(link.href);
  function sync() {
    const target = new URL(original);
    if (new URLSearchParams(location.search).get("view") === "professional") {
      target.searchParams.set("view", "professional");
    }
    target.hash = location.hash;
    if(window.portfolioResultURL)window.portfolioResultURL(target);
    link.href = target;
  }
  sync();
  ["hashchange","popstate","pageshow","portfolio:file"].forEach(name => window.addEventListener(name, sync));
  link.addEventListener("click", sync);
  if (document.documentElement.lang !== "en" || !navigator.language.startsWith("zh")) return;
  const welcome = document.querySelector(".welcome .hero-actions");
  if (!welcome) return;
  const hint = document.createElement("a");
  hint.href = original.href;
  hint.className = "locale-hint";
  hint.lang = "zh-Hans";
  hint.textContent = "用中文逛小岛 →";
  welcome.after(hint);
})();
