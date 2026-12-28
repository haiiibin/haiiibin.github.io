// Shared by the island and professional home pages.
(function(){
  "use strict";

  const nav = document.querySelector(".topbar");
  const topics = {
    forecasting: "Forecasting",
    optimization: "Optimization",
    research: "Market research"
  };
  const projects = [...document.querySelectorAll("#pmYears .proj")];
  const projectName = project => project.querySelector("h3 b").textContent;

  // ---- Tooltip ----
  const tip = document.getElementById("tip");
  let tipSize;
  function tlTip(title, dates, gist, ev){
    tip.innerHTML = '<div class="t-name">'+title+'</div><div class="t-meta">'+dates+'</div>'+(gist?'<div class="t-meta" style="margin-top:3px">'+gist+'</div>':'');
    tipSize=tip.getBoundingClientRect();
    tip.style.opacity = 1; moveTip(ev);
  }
  function moveTip(ev){
    if(!tipSize)return;
    const pad=14; let x=ev.clientX+pad, y=ev.clientY+pad;
    const r=tipSize;
    if(x+r.width>window.innerWidth-8) x=ev.clientX-r.width-pad;
    if(y+r.height>window.innerHeight-8) y=ev.clientY-r.height-pad;
    x=Math.max(8,x); y=Math.max(8,y);
    tip.style.transform="translate("+x+"px,"+y+"px)";
  }
  function hideTip(){ tipSize=null; tip.style.opacity=0; }

  // ---- Detail panel ----
  const panel = document.getElementById("panel");
  let lastTrigger = null;
  function esc(s){ return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
  function selectNode(id, trigger){
    if(!panel.classList.contains("open")) lastTrigger = trigger || document.activeElement;
    const project = document.getElementById(id);
    const related = projects.filter(p => p !== project);
    panel.innerHTML =
      '<div class="panel-head"><button class="close" aria-label="Close">×</button>' +
      '<div class="p-type">'+esc(topics[project.dataset.topic])+'</div></div>' +
      '<div class="p-name" id="panelTitle">'+esc(projectName(project))+'</div>' +
      '<div class="p-date">'+esc(project.dataset.date)+'</div>';
    panel.append(project.querySelector(".proj-body").cloneNode(true));
    if(id === "school_bus_optimization" && document.querySelector("#field-notes")){
      panel.insertAdjacentHTML("beforeend", '<button type="button" class="field-link" data-field-case="2" aria-haspopup="dialog">Compare winter costs in Field notes →</button>');
    }
    const links = related.map(p =>
      '<li tabindex="0" role="button" data-goto="'+p.id+'"><span class="d"></span>'+esc(projectName(p))+'</li>'
    ).join("");
    panel.insertAdjacentHTML("beforeend", '<h4>Other projects</h4><ul class="p-links">'+links+'</ul>');
    panel.setAttribute("aria-labelledby","panelTitle");
    panel.classList.add("open"); panel.setAttribute("aria-hidden", "false");
    panel.querySelector(".close").onclick = closePanel;
    panel.querySelectorAll("[data-goto]").forEach(li => {
      const go = () => selectNode(li.getAttribute("data-goto"), lastTrigger);
      li.onclick = go;
      li.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); go(); } };
    });
    document.querySelector("main").inert = true;
    nav.inert = true;
    panel.scrollTop = 0;
    panel.querySelector(".close").focus();
  }
  function closePanel(){
    if(!panel.classList.contains("open")) return;
    panel.classList.remove("open");
    document.querySelector("main").inert = false;
    nav.inert = false;
    if(lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    panel.setAttribute("aria-hidden", "true");
    lastTrigger = null;
  }
  window.addEventListener("keydown", e => { if(e.key === "Escape" && !document.querySelector("dialog[open]")) closePanel(); });
  document.addEventListener("pointerdown", e => { if(!panel.contains(e.target) && !document.querySelector("dialog[open]")) closePanel(); });
  // Focus trap: keep Tab within the open panel
  panel.addEventListener("keydown", e => {
    if(e.key !== "Tab" || !panel.classList.contains("open") || document.querySelector("dialog[open]")) return;
    const f = panel.querySelectorAll('button, a[href], [tabindex="0"]');
    if(!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  });

  // Use the same project descriptions for the map, detail panel and printed page.
  projects.forEach(project => {
    const heading = project.querySelector("h3");
    const button = document.createElement("button");
    button.className = "pm-chip";
    button.type = "button";
    button.setAttribute("aria-haspopup","dialog");
    button.setAttribute("aria-controls","panel");
    button.append(...heading.childNodes);
    heading.append(button);
    button.addEventListener("pointerenter", e => {
      if(e.pointerType === "mouse") tlTip(topics[project.dataset.topic], project.dataset.date, "View project details", e);
    });
    button.addEventListener("pointermove", moveTip);
    button.addEventListener("pointerleave", hideTip);
    button.addEventListener("click", () => { hideTip(); selectNode(project.id, button); });
    project.classList.add("enhanced");
  });

  const chipWrap = document.getElementById("pmChips");
  for(const [topic,label] of Object.entries({all:"All", ...topics})){
    const matches = projects.filter(p => topic === "all" || p.dataset.topic === topic);
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = topic === "all" ? "tl-chip on" : "tl-chip";
    chip.setAttribute("aria-pressed",String(topic === "all"));
    chip.textContent = topic === "research" ? "Research" : label;
    chip.addEventListener("click", () => {
      for(const item of chipWrap.children){
        item.setAttribute("aria-pressed",String(item === chip));
        item.classList.toggle("on",item === chip);
      }
      projects.forEach(p => { p.hidden = !matches.includes(p); });
      document.querySelectorAll(".pm-year").forEach(row => {
        row.hidden = !row.querySelector(".proj:not([hidden])");
      });
      announce(label + ", " + matches.length + (matches.length === 1 ? " project" : " projects"));
    });
    chipWrap.append(chip);
  }

  // Keep the project links usable without JavaScript and across map filters.
  document.querySelectorAll("#skills a[data-project], .selected-work a[data-project]").forEach(link => {
    const id = link.dataset.project;
    if (!projects.some(project => project.id === id)) return;
    link.setAttribute("aria-haspopup","dialog");
    link.setAttribute("aria-controls","panel");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      selectNode(id, link);
    });
  });

  // Radar links are created after a visitor picks a skill.
  document.querySelector(".skill-projects")?.addEventListener("click", event => {
    const link = event.target.closest("a[data-project]");
    if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (!projects.some(project => project.id === link.dataset.project)) return;
    event.preventDefault();
    selectNode(link.dataset.project,link);
  });

  // ---- Accessible live announcements ----
  const srRegion = document.getElementById("sr");
  function announce(msg){ if(srRegion){ srRegion.textContent = ""; srRegion.textContent = msg; } }

  // ---- Click-to-copy email (mailto stays as href for right-click / middle-click) ----
  document.querySelectorAll("a.copy-email").forEach(a => {
    const email = a.getAttribute("href").replace(/^mailto:/, "");
    a.title = "Click to copy";
    a.addEventListener("click", e => {
      if(!navigator.clipboard) return;            // no async clipboard -> let the mailto fire
      e.preventDefault();
      const original = email;
      navigator.clipboard.writeText(email).then(() => {
        a.textContent = "Copied ✓";
        announce("Email address copied to clipboard");
        setTimeout(() => { a.textContent = original; }, 1500);
      }).catch(() => { window.location.href = a.getAttribute("href"); });
    });
  });

  // Highlight the section near the top of the viewport.
  (function scrollSpy(){
    const links = [...nav.querySelectorAll('.navlinks a[href^="#"]')];
    const sections = links.map(a => document.querySelector(a.hash));
    let current=null, tops=[], maxY=0, pending=false;
    function measure(){
      const y=scrollY;
      tops=sections.map(section=>section.getBoundingClientRect().top+y);
      maxY=document.documentElement.scrollHeight-4;
      markSection();
    }
    function markSection(){
      pending=false;
      if(!tops.length)return;
      const bottom = innerHeight+scrollY>=maxY;
      const boundary = scrollY+Math.max(80,innerHeight*.28);
      let next = null;
      tops.forEach((top,i)=>{if(top<=boundary)next=links[i]});
      if (bottom) next = links[links.length - 1];
      if (current === next) return;
      if (current) current.removeAttribute("aria-current");
      if (next) next.setAttribute("aria-current","true");
      current = next;
    }
    window.addEventListener("scroll",()=>{
      if(!pending){pending=true;requestAnimationFrame(markSection)}
    },{passive:true});
    const layout=new ResizeObserver(measure);
    for(const el of [...sections,document.body,document.querySelector("main")])if(el)layout.observe(el);
    window.addEventListener("resize",measure);
    window.addEventListener("pageshow",measure);
  })();
})();
