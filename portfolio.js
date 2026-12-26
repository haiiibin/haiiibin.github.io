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
  function tlTip(title, dates, gist, ev){
    tip.innerHTML = '<div class="t-name">'+title+'</div><div class="t-meta">'+dates+'</div>'+(gist?'<div class="t-meta" style="margin-top:3px">'+gist+'</div>':'');
    tip.style.opacity = 1; moveTip(ev);
  }
  function moveTip(ev){
    const pad=14; let x=ev.clientX+pad, y=ev.clientY+pad;
    const r=tip.getBoundingClientRect();
    if(x+r.width>window.innerWidth-8) x=ev.clientX-r.width-pad;
    if(y+r.height>window.innerHeight-8) y=ev.clientY-r.height-pad;
    x=Math.max(8,x); y=Math.max(8,y);
    tip.style.left=x+"px"; tip.style.top=y+"px";
  }
  function hideTip(){ tip.style.opacity=0; }

  // ---- Detail panel ----
  const panel = document.getElementById("panel");
  let lastTrigger = null;
  function esc(s){ return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
  function selectNode(id, trigger){
    if(!panel.classList.contains("open")) lastTrigger = trigger || document.activeElement;
    const project = document.getElementById(id);
    const related = projects.filter(p => p !== project);
    panel.innerHTML =
      '<button class="close" aria-label="Close">×</button>' +
      '<div class="p-type">'+esc(topics[project.dataset.topic])+'</div>' +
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

  // Skills radar and role comparisons
  (function buildRadar(){
    const svg = document.getElementById("radar");
    if(!svg) return;
    const NS = "http://www.w3.org/2000/svg";
    // Self-assessment on a five-point scale with illustrative role profiles.
    const AX = [
      {k:"Programming",  full:"Programming & Data Science"},
      {k:"Viz & BI",     full:"Visualization & BI"},
      {k:"ML & Opt.",  full:"Machine Learning & Optimization"},
      {k:"AI tools",   full:"AI & Automation"},
      {k:"Finance",      full:"Finance & Quantitative"},
      {k:"Research", full:"Research & Communication"},
      {k:"Data eng.",    full:"Data Engineering & Cloud"}
    ];
    const ME = [5,5,4,4,4,4,3.5];
    const ARCH = {
      "Data Analyst":     [4,5,2,2,3,4,2],
      "Data Scientist":   [5,3,5,3,2,3,4],
      "Business Analyst": [3,4,1,2,4,5,1]
    };
    const CX=230, CY=165, R=110, LR=130, MAX=5, N=AX.length;
    const ang = i => -Math.PI/2 + i*2*Math.PI/N;
    const pt = (i,v) => [CX + Math.cos(ang(i))*R*(v/MAX), CY + Math.sin(ang(i))*R*(v/MAX)];
    const poly = vals => vals.map((v,i)=>pt(i,v).join(",")).join(" ");
    let activeArch = null;
    const note = document.getElementById("radarNote");
    const hint = note.textContent;
    const legend = document.getElementById("roleLegend");
    const roleLabel = document.getElementById("roleLabel");
    const examples = [
      ["Explore the airport forecast","yvr_energy"],
      ["Compare sales totals","how-i-work/index.html#check-a-file"],
      ["Try the school bus model","school_bus_optimization"],
      ["See how five AI agents vote","how-i-work/index.html#challenge-an-idea"],
      ["Reconcile Optum’s revenue","writing/optum-revenue/index.html"],
      ["Compare healthcare companies","health_service_10k"],
      ["Inspect the sales data","how-i-work/index.html#check-a-file"]
    ];
    function pointToExample(i){
      const box=document.querySelector(".skill-path"),link=box.querySelector("a");
      box.hidden=i===undefined;
      if(box.hidden)return;
      const [label,to]=examples[i], project=document.getElementById(to);
      link.textContent=label;
      link.href=project?"#project-map":window.portfolioLink(to);
      link.onclick=project?e=>{e.preventDefault();selectNode(to,link)}:null;
    }
    function describeAxis(i){
      const comparison = activeArch ? " · "+activeArch+" "+ARCH[activeArch][i]+"/5" : "";
      return AX[i].full+" · My score "+ME[i]+"/5"+comparison;
    }

    function render(){
      let s = "";
      for(let r=1;r<=MAX;r++) s += '<polygon class="rdr-ring" points="'+AX.map((_,i)=>pt(i,r).join(",")).join(" ")+'"/>';
      AX.forEach((a,i)=>{
        const [x,y]=pt(i,MAX);
        s += '<line class="rdr-spoke" x1="'+CX+'" y1="'+CY+'" x2="'+x+'" y2="'+y+'"/>';
        const lx=CX+Math.cos(ang(i))*LR, ly=CY+Math.sin(ang(i))*LR;
        const c=Math.cos(ang(i)), sn=Math.sin(ang(i));
        const anchor = c>0.3 ? "start" : (c<-0.3 ? "end" : "middle");
        const dy = sn>0.3 ? "0.85em" : (sn<-0.3 ? "-0.35em" : "0.32em");
        s += '<text class="rdr-axis-label" x="'+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="'+anchor+'" dy="'+dy+'">'+esc(a.k)+'</text>';
      });
      if(activeArch) s += '<polygon class="rdr-arch" points="'+poly(ARCH[activeArch])+'"/>';
      s += '<polygon class="rdr-me-fill" points="'+poly(ME)+'"/>';
      AX.forEach((a,i)=>{ const [x,y]=pt(i,ME[i]); s += '<circle class="rdr-me-dot" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="3.5"/>'; });
      svg.innerHTML = s;
      legend.hidden = !activeArch;
      roleLabel.textContent = activeArch ? activeArch + " (illustrative)" : "";
      note.textContent = activeArch ? "Select a point to compare scores or the same role to clear it." : hint;
      pointToExample({"Data Analyst":1,"Data Scientist":0,"Business Analyst":4}[activeArch]);
      AX.forEach((a,i)=>{
        const [x,y]=pt(i,ME[i]);
        const hit=document.createElementNS(NS,"circle");
        hit.setAttribute("cx",x); hit.setAttribute("cy",y); hit.setAttribute("r",16);
        hit.setAttribute("fill","transparent"); hit.setAttribute("class","rdr-hit");
        hit.setAttribute("role","button"); hit.setAttribute("tabindex","0");
        hit.setAttribute("aria-label",describeAxis(i));
        const show = () => { note.textContent = describeAxis(i);pointToExample(i); };
        hit.addEventListener("pointerenter",show);
        hit.addEventListener("focus",show);
        hit.addEventListener("click",show);
        hit.addEventListener("keydown",e => {
          if(e.key === "Enter" || e.key === " "){ e.preventDefault(); show(); }
        });
        svg.appendChild(hit);
      });
    }
    render();

    const wrap = document.getElementById("radarChips");
    const chips=[];
    Object.keys(ARCH).forEach(name=>{
      const c=document.createElement("button");
      c.className="tl-chip"; c.type="button";
      c.setAttribute("aria-pressed","false");
      c.innerHTML="<b>"+name+"</b>";
      c.addEventListener("click",()=>{
        const off = activeArch===name;
        chips.forEach(x=>{ x.classList.remove("on"); x.setAttribute("aria-pressed","false"); });
        activeArch = off ? null : name;
        if(!off){ c.classList.add("on"); c.setAttribute("aria-pressed","true"); }
        render();
      });
      wrap.appendChild(c); chips.push(c);
    });
  })();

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
    let current = null;
    function markSection(){
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const boundary = Math.max(80, window.innerHeight * 0.28);
      let next = null;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= boundary) next = links[i];
      });
      if (bottom) next = links[links.length - 1];
      if (current === next) return;
      if (current) current.removeAttribute("aria-current");
      if (next) next.setAttribute("aria-current","true");
      current = next;
    }
    window.addEventListener("scroll", markSection, {passive:true});
    window.addEventListener("resize", markSection);
    document.addEventListener("toggle", markSection, true);
    chipWrap.addEventListener("click", markSection);
    markSection();
  })();
})();
