(() => {
  "use strict";
  const professional = document.documentElement.classList.contains("professional");
  const base = new URL("./",document.currentScript.src);
  // Older embedded engines expose only the MediaQueryList listener API.
  window.portfolioWatchMedia = (query, listener) => {
    if(query.addEventListener) query.addEventListener("change",listener);
    else query.addListener(listener);
  };
  // Some embedded browsers can render the site but have no native modal dialog.
  window.portfolioDialog = () => {
    const box=document.createElement("dialog");
    if(typeof box.showModal==="function")return box;
    box.classList.add("fallback-dialog");
    box.setAttribute("role","dialog");
    box.setAttribute("aria-modal","true");
    box.tabIndex=-1;
    if(!("open" in box))Object.defineProperty(box,"open",{get:()=>box.hasAttribute("open")});
    const shade=document.createElement("div");
    shade.className="dialog-shade";
    let previous;
    function cancel(){
      if(box.dispatchEvent(new Event("cancel",{cancelable:true})))box.close();
    }
    shade.onclick=cancel;
    box.showModal=()=>{
      if(box.open)return;
      previous=document.activeElement;
      document.documentElement.classList.add("dialog-open");
      box.before(shade);
      box.setAttribute("open","");
      box.focus({preventScroll:true});
    };
    box.close=()=>{
      if(!box.open)return;
      box.removeAttribute("open");
      shade.remove();
      if(!document.querySelector(".fallback-dialog[open]"))document.documentElement.classList.remove("dialog-open");
      previous?.focus({preventScroll:true});
      box.dispatchEvent(new Event("close"));
    };
    box.addEventListener("keydown",e=>{
      if(e.key==="Escape"){e.stopPropagation();cancel()}
      if(e.key!=="Tab")return;
      const targets=[...box.querySelectorAll("a[href],button,input,textarea,select,[tabindex]")]
        .filter(el=>el.tabIndex>=0&&!el.disabled&&el.getClientRects().length);
      const start=targets[0]||box, end=targets[targets.length-1]||box;
      if(e.target===box||e.target===(e.shiftKey?start:end)){
        e.preventDefault();(e.shiftKey?end:start).focus();
      }
    });
    return box;
  };

  // Resolve shared links from the site root, including links created after page load.
  window.portfolioLink = path => {
    if(path.startsWith("#") && document.getElementById(path.slice(1))) return path;
    const url = new URL(path, base);
    if(url.origin === base.origin && professional){
      if(url.pathname === base.pathname || url.pathname === base.pathname+"index.html"){
        url.pathname = base.pathname+"professional/";
      }else{
        url.pathname = url.pathname.replace(/index[.]html$/, "");
        url.searchParams.set("view","professional");
      }
    }
    return url.href;
  };

  // Navigation
  const nav = document.querySelector(".topbar");
  const menu = nav.querySelector(".menu-btn");
  if(!menu.hasAttribute("aria-label"))menu.setAttribute("aria-label",menu.textContent.trim());
  let deferredFit=false;
  function closeMenu(){
    menu.setAttribute("aria-expanded","false");
    if(deferredFit)fitNavigation();
  }
  // A hidden menu button need not lose focus when iPad Split View changes size.
  window.portfolioWatchMedia(matchMedia("(max-width:660px)"),closeMenu);
  window.addEventListener("pageshow",closeMenu);
  // A WebView can increase text size independently of the width in CSS pixels.
  // Measure only when the available space, font metrics or visible controls change.
  const bar=nav.querySelector(".tb-in");
  function fitNavigation(){
    deferredFit=menu.getAttribute("aria-expanded")==="true";
    if(deferredFit)return;
    nav.classList.remove("crowded");
    const guide=bar.querySelector(".guide-key");
    if(bar.scrollWidth>bar.clientWidth+1 || bar.offsetHeight>82 ||
       (guide && guide.scrollWidth>guide.clientWidth+2)) nav.classList.add("crowded");
  }
  document.addEventListener("DOMContentLoaded",()=>{
    fitNavigation();
    if(!window.ResizeObserver){
      window.addEventListener("resize",fitNavigation);
      return;
    }
    const sizes=new WeakMap();
    let pending=0;
    const watch=new ResizeObserver(entries=>{
      let changed=false;
      for(const {target,contentRect} of entries){
        const last=sizes.get(target);
        if(last && (last.width!==contentRect.width || last.height!==contentRect.height))changed=true;
        if(target===bar && !nav.classList.contains("crowded") && bar.offsetHeight>82)changed=true;
        sizes.set(target,contentRect);
      }
      if(changed && !pending)pending=requestAnimationFrame(()=>{pending=0;fitNavigation()});
    });
    watch.observe(bar);
    bar.querySelectorAll(".locale,.ask-compact,.brand,.navlinks").forEach(el=>watch.observe(el));
  },{once:true});
  menu.addEventListener("click", () => {
    if(menu.getAttribute("aria-expanded")==="true")closeMenu();
    else menu.setAttribute("aria-expanded","true");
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

  if(professional && document.querySelector(".reading")){
    const switcher = document.createElement("a");
    switcher.className = "island-link";
    nav.querySelector("#themeBtn").before(switcher);
    const islandArticle = () => {
      const url = new URL(location.href);
      url.searchParams.delete("view");
      switcher.href = url;
    };
    islandArticle();
    window.addEventListener("hashchange", islandArticle);
    switcher.replaceChildren(nav.querySelector(".mark canvas"),"Harbour Island");
    const brand = nav.querySelector(".brand");
    brand.textContent = "AY";
    brand.setAttribute("aria-label","Allen Yu, back to portfolio");
    nav.querySelector('.navlinks a[href$="#career"]').textContent = "Experience";
    document.querySelectorAll('a[href*="index.html"]:not(.island-link),.tool-item').forEach(link => {
      link.href = window.portfolioLink(link.href);
    });
  }

  const guide = nav.querySelector(".island-link canvas");
  if(guide){
    const draw = () => window.portfolioArt?.dot(guide,document.documentElement.dataset.theme==="dark");
    window.addEventListener("portfolio:theme", draw);
    window.addEventListener("DOMContentLoaded", draw, {once:true});
  }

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
    function change(t,save=true){
      root.setAttribute("data-theme", t);
      paint(t);
      if(save) try { localStorage.setItem("theme", t); } catch(e){}
      if(window.__particlesRecolor) window.__particlesRecolor();
      window.dispatchEvent(new Event("portfolio:theme"));
    }
    const flip = () => change(root.dataset.theme === "dark" ? "light" : "dark");
    btn.addEventListener("click", flip);
    window.portfolioTheme = { change, flip };
    window.addEventListener("storage", event => {
      if(event.key === "theme" && ["dark","light"].includes(event.newValue)) change(event.newValue,false);
    });
  })();

  // Both article controls and the field notebook use the same numbers and switches.
  const checks = [false,false,false,false];
  const fmt = new Intl.NumberFormat("en-US");
  const money = new Intl.NumberFormat("en-CA",{minimumFractionDigits:2,maximumFractionDigits:2});
  function results(){
    const [eliminate, dedup, trim, winter] = checks;
    const revenue = 101957 + 19417 + 154726 - (eliminate ? 5480 : 0);
    const annual = winter ? 2112500 : 1728000;
    return {
      revenue:fmt.format(revenue), billions:(revenue/1000).toFixed(2),
      all:money.format((352374 - (dedup ? 30500 : 0))/100),
      east:money.format((35490 + (trim ? 6630 : 0))/100),
      annual:fmt.format(annual), extra:fmt.format(annual-1728000),
      earned:[eliminate,dedup && trim,winter]
    };
  }
  const toggle = document.querySelector("#include-eliminations");
  const demo = document.querySelector("#sales-demo");
  const inputs = [toggle,...document.querySelectorAll("#sales-demo button")];
  function render(){
    const data = results();
    inputs.forEach((el,i)=>{ if(el) el.setAttribute("aria-pressed",String(checks[i])); });
    if(toggle){
      toggle.firstElementChild.textContent = checks[0] ? "✓ Eliminations included" : "Apply eliminations";
      document.querySelector("#calc-label").textContent = checks[0] ? "Reported Optum revenue" : "Before eliminations";
      document.querySelector("#calc-total").textContent = data.revenue;
      document.querySelector("#check-result").textContent = checks[0] ? "The subtotal now matches the 10-K." : "The sum exceeds the reported subtotal by $5,480 million.";
    }
    if(demo){
      demo.querySelector("#sales-total").textContent = data.all;
      demo.querySelector("#east-total").textContent = data.east;
      demo.querySelector("#sales-result").textContent = (checks[1] ? 20 : 21) + " rows · Total " + data.all + " · East " + data.east;
    }
  }
  function flip(i){
    checks[i] = !checks[i];
    render();
    window.dispatchEvent(new CustomEvent("portfolio:check",{detail:i}));
  }
  inputs.forEach((el,i)=>{
    if(!el)return;
    el.hidden=false;
    el.addEventListener("click",()=>flip(i));
  });
  window.portfolioCases = {checks, results, flip, render, reset(){checks.fill(false); render();}};
  render();
})();
