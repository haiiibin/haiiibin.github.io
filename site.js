(() => {
  "use strict";
  // Navigation
  const nav = document.querySelector(".topbar");
  const menu = nav.querySelector(".menu-btn");
  function closeMenu(){ menu.setAttribute("aria-expanded","false"); }
  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
  });
  document.addEventListener("click", e => {
    if(!nav.contains(e.target) || e.target.closest("a")) closeMenu();
  });
  nav.addEventListener("keydown", e => {
    if(e.key === "Escape" && menu.getAttribute("aria-expanded") === "true"){
      closeMenu(); menu.focus();
    }
  });
  nav.addEventListener("focusout", e => { if(!nav.contains(e.relatedTarget)) closeMenu(); });

  // ---- Theme toggle: warm light <-> dark (saved only when the user chooses) ----
  (function themeToggle(){
    const btn = document.getElementById("themeBtn");
    if(!btn) return;
    const root = document.documentElement;
    const paint = t => {
      btn.textContent = t === "dark" ? "☀" : "☾";
      btn.setAttribute("aria-label", t === "dark" ? "Switch to warm light theme" : "Switch to dark theme");
    };
    paint(root.getAttribute("data-theme") || "light");
    btn.addEventListener("click", () => {
      const t = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", t);
      paint(t);
      try { localStorage.setItem("theme", t); } catch(e){}
      if(window.__particlesRecolor) window.__particlesRecolor();
    });
  })();

  const toggle = document.querySelector("#include-eliminations");
  if (toggle) {
    const fmt = new Intl.NumberFormat("en-US");
    const total = [101957,19417,154726].reduce((a,b)=>a+b,0);
    toggle.hidden = false;
    function render(include) {
      toggle.setAttribute("aria-pressed", String(include));
      toggle.firstElementChild.textContent = include ? "✓ Eliminations included" : "Apply eliminations";
      document.querySelector("#calc-label").textContent = include ? "Reported Optum revenue" : "Before eliminations";
      document.querySelector("#calc-total").textContent = fmt.format(total - (include ? 5480 : 0));
      document.querySelector("#check-result").textContent = include ? "The subtotal now matches the 10-K." : "The sum exceeds the reported subtotal by $5,480 million.";
    }
    toggle.addEventListener("click",()=>render(toggle.getAttribute("aria-pressed")!=="true"));
    render(false);
  }
  const demo = document.querySelector("#sales-demo");
  if (demo) {
    const buttons = [...demo.querySelectorAll("button")];
    const amount = cents => (cents / 100).toLocaleString("en-CA",{minimumFractionDigits:2,maximumFractionDigits:2});
    for (const button of buttons) {
      button.hidden = false;
      button.addEventListener("click",()=>{
        button.setAttribute("aria-pressed",String(button.getAttribute("aria-pressed")!=="true"));
        const [dedup,trim] = buttons.map(b=>b.getAttribute("aria-pressed")==="true");
        const all = amount(352374 - (dedup ? 30500 : 0));
        const east = amount(35490 + (trim ? 6630 : 0));
        demo.querySelector("#sales-total").textContent = all;
        demo.querySelector("#east-total").textContent = east;
        demo.querySelector("#sales-result").textContent = (dedup ? 20 : 21) + " rows · Total " + all + " · East " + east;
      });
    }
  }

})();
