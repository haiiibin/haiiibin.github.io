// The island reads the notebook, but never awards friendships, stars or XP.
(() => {
  "use strict";
  const $=s=>document.querySelector(s);
  const guide=window.harbourGuide, bay=$(".home-world .vista"), dock=$(".chat-dock");
  if(!bay||!guide||!dock)return;
  const t=(en,zh)=>document.documentElement.lang.startsWith("zh")?zh:en;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const btn=(cls,html)=>{
    const b=document.createElement("button");
    b.type="button";b.className=cls;b.innerHTML=html;return b;
  };
  const stars=()=>Number(bay.dataset.stars)||0;
  // Build the overlay once, when a visitor actually lights the first landmark.
  function drawLandmarks(){
    const scene=document.createElement("div");
    scene.className="coast-life";
    scene.setAttribute("aria-hidden","true");
    const spokes=Array.from({length:10},(_,i)=>'<g transform="rotate('+36*i+')"><path d="M-2 3V-37H2V3" fill="#643820" stroke="#372633" stroke-width="1.5"/><path d="M-1-9V-34" stroke="#de9a53" stroke-width="1.6"/><path d="M-7-39H6V-34H-7Z" fill="#a25e34" stroke="#462831" stroke-width="2"/></g>').join("");
    scene.innerHTML='<svg viewBox="0 0 1366 574" preserveAspectRatio="none" width="100%" height="100%">'+
      '<defs><linearGradient id="coast-light"><stop stop-color="#ffec96" stop-opacity="0"/><stop offset="1" stop-color="#fff4c0"/></linearGradient><radialGradient id="coast-lamp"><stop stop-color="#fff"/><stop offset=".37" stop-color="#fff4a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffc33e" stop-opacity="0"/></radialGradient></defs>'+
      '<g class="coast-beacon"><path class="coast-ray" fill="url(#coast-light)" d="M617 226L417 145V244L617 234Z"/><circle cx="618" cy="230" r="29" fill="url(#coast-lamp)"/><path d="M606 235v-9h23v9Z" fill="#fff5a9" opacity=".85"/>'+
      '<g class="coast-glint" fill="#fff7c1"><path d="M595 417h32v2h-32zm-26 8h23v2h-23zm18 10h34v2h-34zm-35 8h14v2h-14zm9 17h23v2h-23zm25-8h20v2h-20z"/></g></g>'+
      '<g class="coast-mill"><g transform="translate(1266 376) skewY(-6) scale(.78 1)"><g class="coast-wheel"><circle r="34" fill="#291f27" fill-opacity=".77" stroke="#613928" stroke-width="5"/>'+spokes+'<circle r="33" fill="none" stroke="#cf8851" stroke-width="2"/><circle r="8" fill="#b16b32" stroke="#362736" stroke-width="3"/><circle r="4" fill="#f6c171"/></g></g>'+
      '<path class="coast-wash" d="M1261 381l-3 24-11 11h42l-13-11-5-24Z" fill="#90ecff" opacity=".6"/><g class="coast-foam" fill="#eaffff"><path d="M1246 412h5v4h-5zm8-9h3v5h-3zm13 3h5v6h-5zm9-9h4v4h-4zm8 14h6v5h-6zm11-5h3v3h-3z"/></g></g>'+
      '<g class="coast-link"><path d="M596 89L670 66 732 87 783 65 842 48 897 57" fill="none" stroke="#fff9c6" stroke-opacity=".84" stroke-width="1.5" stroke-dasharray="3 4"/><g fill="#fff8a9"><circle cx="670" cy="66" r="3"/><circle cx="732" cy="87" r="3"/><circle cx="842" cy="48" r="3"/></g></g>'+
      '<g class="coast-link small-sky"><path d="M690 110L765 73 826 89 897 63 965 72 1025 58 1106 88" fill="none" stroke="#fff9c6" stroke-opacity=".85" stroke-width="2" stroke-dasharray="4 5"/><g fill="#fff8a9"><circle cx="765" cy="73" r="4"/><circle cx="826" cy="89" r="4"/><circle cx="1025" cy="58" r="4"/></g></g>'+
      '<g class="coast-route"><path d="M711 142L864 115 935 108" stroke="#213950" stroke-width="2.5" fill="none"/><g stroke="#294052" stroke-width="4"><path d="M713 140v30m-10-28h21m210-36v40m-10-38h21"/></g>'+
      '<g class="coast-car"><path d="M0 0v13m-7-13H7" fill="none" stroke="#23384c" stroke-width="4"/><path d="M-14 13H14L18 19V38L13 42H-13L-18 38V19Z" fill="#e8553c" stroke="#1d2c42" stroke-width="3"/><path d="M-14 19h12v12h-12zm16 0h12v12H2z" fill="#fcf0c6" stroke="#572e2c" stroke-width="2"/><path d="M-14 37h27" stroke="#ffbc4d" stroke-width="2"/></g></g>'+
      '<g class="coast-finish" transform="translate(852 90)"><path d="M0 10V-17" stroke="#16384b" stroke-width="3"/><path d="M0-17L24-11 0-4Z" fill="#ffcc46" stroke="#592f30" stroke-width="2"/></g></svg>';
    bay.prepend(scene);
    return scene;
  }
  let landmarks;
  const passIcon='<svg viewBox="0 0 24 20" width="22" height="19" aria-hidden="true"><path d="M1 18 10 2l5 9 3-5 5 12Z" fill="#65b3bb" stroke="#183b50" stroke-width="1.8" stroke-linejoin="round"/><path d="m6 10 4-7 4 7-4-2z" fill="#fff"/></svg>';
  const peak=btn("peak-key",'<span aria-hidden="true">✦</span>');
  const shortcut=btn("peak-pass",passIcon+'<span></span>');
  const route=btn("peak-route",passIcon+'<span></span>');
  bay.append(peak);
  $(".region.peak").append(shortcut);
  $(".st-finale")?.after(route);
  for(const b of [peak,shortcut,route]){
    b.setAttribute("aria-haspopup","dialog");
    b.onclick=()=>window.snowcap.open(b);
  }
  function landscape(){
    const s=guide.state(),n=stars(),best=window.snowcap.best();
    const discovered=n===3||best!==null;
    bay.classList.toggle("beacon-on",n>=1||s.skills[0]||s.shells[0]);
    bay.classList.toggle("mill-on",n>=2||s.skills[1]||s.shells[1]);
    bay.classList.toggle("lift-on",discovered);
    bay.classList.toggle("sky-linked",n===3||s.skills[2]||s.shells[2]);
    bay.classList.toggle("summit-flag",best!==null&&best>=5);
    if(!landmarks&&bay.matches(".beacon-on,.mill-on,.lift-on,.sky-linked"))landmarks=drawLandmarks();
    shortcut.hidden=route.hidden=!discovered;
    const invitation=t("Ride Snowcap Pass","去雪山滑单板");
    peak.title=discovered?invitation:t("A glint on the summit","山顶有什么在发光");
    peak.setAttribute("aria-label",peak.title);
    shortcut.querySelector("span").textContent=best===null?t("Snowboard","滑单板"):t("Best ","最佳 ")+best+"/8";
    route.querySelector("span").textContent=invitation+" ↗";
  }
  // The companion takes the avatar position on small screens.
  const pet=btn("trail-pal",'<canvas aria-hidden="true"></canvas><i aria-hidden="true">!</i>');
  const tip=document.createElement("aside");
  tip.className="pal-tip";tip.id="pal-tips";tip.hidden=true;
  tip.innerHTML='<div><b></b><button class="pal-close" type="button">×</button></div><p></p><div><button class="pal-act" type="button"></button><button class="pal-meet" type="button"></button><button class="pal-nap" type="button"></button></div>';
  const ui=s=>tip.querySelector(s);
  const resume=btn("pal-resume",t("Bring a friend","叫上伙伴"));
  $(".expedition").after(resume);
  pet.setAttribute("aria-controls",tip.id);pet.setAttribute("aria-expanded","false");
  ui(".pal-close").setAttribute("aria-label",t("Close hint","收起提示"));
  ui(".pal-nap").textContent=t("Rest","休息");
  pet.hidden=true;
  const compact=matchMedia("(max-width:1279px)");
  function placePet(){
    if(compact.matches)$(".topbar .brand").before(pet);
    else dock.prepend(pet);
  }
  dock.append(tip);
  placePet();
  window.portfolioWatchMedia(compact,()=>{dismiss();placePet();queue()});
  const restKey="allen.pal-rest.v1";
  const resting=()=>{try{return localStorage.getItem(restKey)==="1"}catch{return false}};
  let rest=resting(),pal=-1,buddy=guide.state().buddy,frame=0,stopTimer,current=-1,previousY=scrollY;
  const list=["#career","#writing","#how-i-work","#open-source","#project-map","#skills",".site-footer"].map($);
  function sleep(value){
    rest=value;
    try{if(value)localStorage.setItem(restKey,"1");else localStorage.removeItem(restKey)}catch{}
    update();
  }
  function dismiss(restore=false){
    tip.hidden=true;pet.setAttribute("aria-expanded","false");
    if(restore)pet.focus({preventScroll:true});
  }
  function hint(){
    const state=guide.state();
    const tasks=[
      [t("Each stop has a stamp. Which one shall we visit?","每一站都有一枚印章。一起去地图上看看？"),t("Journey map","经历地图"),()=>{if($(".map-page").hidden)$(".map-toggle").click();$(".map-page").scrollIntoView({block:"center"})}],
      [t("The lighthouse keeps two sets of numbers. Let's reconcile them.","灯塔有两本账，我们去找找差额从哪儿来。"),t("Check the ledger","核对账本"),()=>guide.open(pet,0)],
      [t("Two copies of one sale? I can show you the order.","好像有一笔订单重复了。一起查一下？"),t("Check orders","查订单"),()=>guide.open(pet,1)],
      [t("Pick a tool to see how it works.","想亲手试试这些工具？去实验室看看。"),t("Visit the lab","去实验室"),()=>location.assign("lab/")],
      [stars()===3?t("The gondola is running. Last one down buys cocoa!","缆车开了。最后滑到山脚的请喝热可可！"):t("Psst. There's a snowboard trail behind the summit.","悄悄告诉你，山顶后面藏着一条单板雪道。"),t("Ride the slope","去滑雪"),()=>window.snowcap.open(pet)],
      [t("Five voices, but only three votes. Want to find out why?","五个智能体，为什么只能投三票？"),t("AI challenge","AI 挑战"),()=>$(".skill-party .skill-task").click()],
      [t("We made it to the post office. Want to leave a note?","我们到邮局啦。想给 Allen 留句话吗？"),t("Write a note","写留言"),()=>$(".write-letter").click()]
    ];
    const [copy,label,act]=tasks[Math.max(current,0)];
    ui("b").textContent=state.names[pal];ui("p").textContent=copy;
    ui(".pal-act").textContent=label+" →";ui(".pal-act").onclick=()=>{dismiss(true);act()};
    ui(".pal-meet").textContent=state.friends[pal]?t("Visit","图鉴"):t("Meet","结识");
  }
  pet.onclick=()=>{
    if(!tip.hidden)return dismiss(true);
    hint();tip.hidden=false;pet.setAttribute("aria-expanded","true");
    tip.style.setProperty("--pal-y",Math.max(96,pet.getBoundingClientRect().top+50)+"px");
    ui(".pal-act").focus({preventScroll:true});
  };
  ui(".pal-meet").onclick=()=>{dismiss(true);guide.meet(pet,pal)};
  ui(".pal-nap").onclick=()=>{dismiss();sleep(true)};
  ui(".pal-close").onclick=()=>dismiss(true);
  resume.onclick=()=>{sleep(false);$(".guide-key").click()};
  document.addEventListener("pointerdown",e=>{if(!tip.hidden&&!tip.contains(e.target)&&!pet.contains(e.target))dismiss()});
  document.addEventListener("keydown",e=>{if(!tip.hidden&&e.key==="Escape"){e.preventDefault();dismiss(true)}});
  tip.addEventListener("focusout",e=>{if(e.relatedTarget&&!tip.contains(e.relatedTarget)&&e.relatedTarget!==pet)dismiss()});
  // Read positions only when the layout changes, never once per landmark per scroll.
  let bounds=[],endY=0,lesson=null;
  function measure(){
    const y=scrollY;
    bounds=list.map(el=>{
      const r=el.getBoundingClientRect();
      return {top:r.top+y,height:Math.max(1,r.height)};
    });
    const game=$(".st-game")?.getBoundingClientRect();
    lesson=game&&{top:game.top+y,bottom:game.bottom+y};
    endY=document.documentElement.scrollHeight;
    queue();
  }
  const changes=new ResizeObserver(measure);
  for(const el of [...list,$(".wrap"),$("#top"),$(".harbour-belt")])changes.observe(el);
  // The hunt moves one game between chapters, even when their heights match.
  for(const area of document.querySelectorAll("#writing .region,#how-i-work .region,#skills .region"))changes.observe(area);
  function track(){
    frame=0;
    const delta=scrollY-previousY;previousY=scrollY;
    if(!bounds.length)return;
    const limit=scrollY+innerHeight*.42;
    let at=-1;
    for(let i=0;i<bounds.length&&bounds[i].top<=limit;i++)at=i;
    if(scrollY+innerHeight>=endY-8)at=list.length-1;
    const visible=!rest&&at>=0&&!(lesson&&lesson.top<scrollY+innerHeight*.75&&lesson.bottom>scrollY+innerHeight*.28);
    if(pet.hidden===visible)pet.hidden=!visible;
    if(!visible){if(current!==-1)dismiss();current=-1;return}
    const moved=current!==at;
    if(!reduced.matches&&!compact.matches){
      const r=bounds[at];
      const fraction=Math.min(1,Math.max(0,(limit-r.top)/r.height));
      pet.style.setProperty("--height",Math.round(innerHeight*(.64-.18*Math.sin(Math.PI*fraction)))+"px");
    }else if(pet.style.getPropertyValue("--height"))pet.style.removeProperty("--height");
    if(moved){current=at;pet.dataset.area=String(at);dismiss()}
    if(!tip.hidden&&Math.abs(delta)>3)dismiss();
    if(!tip.hidden)return;
    if(reduced.matches)return;
    if(!compact.matches&&(moved||Math.abs(delta)>1)){
      const offset=Math.min(44,Math.abs(delta)*.65+7)*Math.sign(delta);
      pet.style.setProperty("--lag",offset+"px");
      pet.classList.add("following");
      clearTimeout(stopTimer);
      stopTimer=setTimeout(()=>{pet.style.setProperty("--lag","0px");pet.classList.remove("following")},165);
    }
    if(moved)pet.querySelector("canvas").animate([{translate:"0 5px"},{translate:"0 -12px",rotate:"-6deg"},{translate:"0 0"}],{duration:440,easing:"ease-out"});
  }
  function queue(){if(!frame)frame=requestAnimationFrame(track)}
  function update(){
    const s=guide.state();
    if(s.buddy!==buddy){
      buddy=s.buddy;
      rest=buddy<0&&s.friends.some(Boolean);
      try{if(rest)localStorage.setItem(restKey,"1");else localStorage.removeItem(restKey)}catch{}
    }
    pal=s.buddy>=0?s.buddy:Number(s.night);
    guide.draw(pet.querySelector("canvas"),pal);
    pet.title=t("Ask ","问问 ")+s.names[pal];pet.setAttribute("aria-label",pet.title);
    if(!tip.hidden)hint();
    resume.hidden=!rest;
    landscape();queue();
  }
  window.addEventListener("scroll",queue,{passive:true});
  window.addEventListener("resize",measure);
  window.addEventListener("storage",e=>{if(e.key===restKey||!e.key){rest=resting();update()}});
  window.addEventListener("portfolio:clear-roles",()=>sleep(false));
  window.addEventListener("pageshow",e=>{if(e.persisted){rest=resting();update();measure()}});
  for(const ev of ["portfolio:progress","portfolio:stars","portfolio:snow"])window.addEventListener(ev,update);
  update();
  if(location.hash==="#snowcap")window.snowcap.open(peak);
  window.addEventListener("hashchange",()=>{if(location.hash==="#snowcap")window.snowcap.open(peak)});
})();
