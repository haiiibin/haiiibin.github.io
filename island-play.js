// The friends on the shore share what they find. The field guide owns their identities.
(() => {
  "use strict";
  const bay = document.querySelector(".home-world .vista");
  const guide = window.harbourGuide;
  if (!bay || !guide) return;
  const group = [".fly",".ridge",".leader"].map(s => bay.querySelector(s));
  const cn = document.documentElement.lang.startsWith("zh");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const text = (en,zh) => cn ? zh : en;
  const icon = content => '<svg viewBox="0 0 20 20" aria-hidden="true" shape-rendering="crispEdges">'+content+'</svg>';
  const heart = icon('<path fill="#402443" d="M4 2h5v2h2V2h5v2h2v2h2v5h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2v-2H0V6h2V4h2z"/><path fill="#ff5976" d="M4 4h4v2h4V4h4v2h2v5h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2V6h2z"/><path fill="#fff4ce" d="M5 5h3v2H5v3H3V7h2z"/><path fill="#cb2455" d="M14 11h2v2h-2v2h-2v2H9v-2h3v-2h2z"/>');
  const glint = icon('<path fill="#ffce46" d="M8 0h4v6h2v2h6v4h-6v2h-2v6H8v-6H6v-2H0V8h6V6h2z"/><path fill="#fffce3" d="M9 4h2v5h5v2h-5v5H9v-5H4V9h5z"/>');
  // Budskip, Moondrift, Pipbee, Lumibell, Puffpeak and Duskquill each carry a different gift.
  const gifts = [
    [text("a clover","四叶草"),'<path fill="#407328" stroke="#183d39" stroke-width="2" d="M9 9h2v7h3v2h-4v-2H9z"/><path fill="#8ddf56" stroke="#183d39" stroke-width="1.6" d="M8 9H4V7H2V3h3V1h4v2h2V1h4v2h3v4h-2v2h-4v2h4v4h-2v2h-3v-2H9v2H5v-2H3v-4h5z"/><path fill="#efffc6" d="M5 3h3v2H5zM12 4h2v2h-2z"/>'],
    [text("a pearl","珍珠"),'<circle cx="10" cy="10" r="8" fill="#95d9ff" stroke="#302654" stroke-width="2"/><circle cx="9" cy="8" r="5" fill="#ecfcff"/><path fill="#cb9bff" d="M5 13h8v-2h3v3h-2v2H7v-1H5z"/>'],
    [text("a daisy","小雏菊"),'<path fill="#fff7de" stroke="#562937" stroke-width="1.6" d="M7 1h6v5h4v2h2v5h-5v4h-2v2H8v-2H6v-4H1V8h2V6h4z"/><path fill="#ffab13" d="M7 7h6v6H7z"/><path fill="#fff680" d="M7 7h3v3H7z"/>'],
    [text("a lantern","小灯笼"),'<path fill="#ffc8f1" stroke="#382154" stroke-width="2" d="M7 2h6v3h3v3h2v6h-2v2H4v-2H2V8h2V5h3Z"/><path fill="#995ae1" d="M5 4h10v2H5zM5 14h10v2H5zM9 16h2v4H9z"/><path fill="#fff795" d="M7 7h6v6H7z"/>'],
    [text("a snowball","雪球"),'<path fill="#d2f1ff" stroke="#254376" stroke-width="2" d="M6 2h8v2h2v2h2v8h-2v2h-2v2H6v-2H4v-2H2V6h2V4h2Z"/><path fill="#fff" d="M6 4h7v3h2v3h-3v2H4V7h2z"/><path fill="#87bce0" d="M9 14h5v-3h2v3h-2v2H9z"/>'],
    [text("a golden feather","金羽毛"),'<path fill="#ffca49" stroke="#3e2949" stroke-width="1.6" d="M16 1h3v6h-2v3h-4v2h2v2h-3v2H6l-3 3-2-2 3-3V9h2V6h2v2h1V4h4V2h3z"/><path fill="none" stroke="#fff6b2" stroke-width="2" d="M5 15 15 5"/>']
  ].map(([name,art])=>[name,icon(art)]);
  const play = document.createElement("button");
  play.type="button";
  play.className="cove-play";
  play.innerHTML=heart+'<span>'+text("Play together","一起玩")+'</span>';
  play.setAttribute("aria-label",text("Play together. Pass gifts around the island.","一起玩，让三只精灵互相送礼物"));
  const layer=document.createElement("div");
  layer.className="cove-stage";
  layer.setAttribute("aria-hidden","true");
  const spoken=document.createElement("span");
  spoken.className="sr-only";
  spoken.setAttribute("role","status");
  bay.append(play,layer,spoken);

  let visible=true, drag=null, timer, ambient, next=0;
  const animations=new Set();
  const unavailable=()=>!visible||document.hidden||document.querySelector("dialog[open],#panel.open");
  const id=button=>Number(button.dataset.friend);
  const measure=()=>{
    const box=bay.getBoundingClientRect();
    return group.map(button=>{
      const r=button.getBoundingClientRect();
      return {x:r.left-box.left+r.width/2,y:r.top-box.top+r.height*.29,size:r.height};
    });
  };
  function stop(){
    clearTimeout(timer);clearTimeout(ambient);
    for(const motion of animations)motion.cancel();
    animations.clear();layer.replaceChildren();
    for(const b of group)b.classList.remove("cove-target");
    delete bay.dataset.playing;
  }
  function animate(el,keys,duration,delay=0,easing="ease-out"){
    const a=el.animate(keys,{duration,delay,easing,fill:"both"});
    animations.add(a);
    a.onfinish=()=>{animations.delete(a);a.cancel();if(el.parentElement===layer)el.remove()};
  }
  function token(art,kind=""){
    const item=document.createElement("i");
    item.className="cove-item "+kind;
    item.innerHTML=art;
    layer.append(item);
    return item;
  }
  const pose=(x,y,s=1,a=0)=>"translate3d("+x+"px,"+y+"px,0) translate(-50%,-50%) rotate("+a+"deg) scale("+s+")";
  function arc(art,a,b,delay,night,height){
    const rise=Math.min(height*.26,Math.max(32,Math.abs(b.x-a.x)*.41));
    const path=Array.from({length:17},(_,i)=>{
      const u=i/16;
      const x=a.x+(b.x-a.x)*u;
      const y=a.y+(b.y-a.y)*u-4*rise*u*(1-u);
      return {transform:pose(x,y,.78+.4*Math.sin(Math.PI*u),Math.sign(b.x-a.x)*(u-.5)*76),opacity:i===0||i===16?0:1};
    });
    animate(token(art,"gift"),path,650,delay,"linear");
    for(let i=0;i<5;i++){
      const star=path[3+i*2].transform;
      animate(token(glint,night?"spark moon":"spark"),[
        {transform:star+" scale(.1)",opacity:0},{transform:star,opacity:1},
        {transform:star+" translateY(12px) scale(.2)",opacity:0}
      ],320,delay+125+i*80);
    }
  }
  function hop(i,dir,delay,catching,height){
    const power=catching?1:.6;
    const h=Math.min(32,height*.085)*power;
    const el=group[i].querySelector("canvas");
    const move=(x,y,r)=>"translate3d("+x+"px,"+y+"px,0) rotate("+r+"deg)";
    animate(el,[
      {transform:"none"},{transform:move(-dir*h*.15,3,-dir*4),offset:.19},
      {transform:move(dir*h*.5,-h,dir*9),offset:.48},
      {transform:move(dir*h*.26,0,-dir*3),offset:.81},{transform:"none"}
    ],430,delay,"ease-in-out");
  }
  function share(order,kind){
    if(unavailable())return;
    stop();
    const points=measure(),state=guide.state(),height=bay.clientHeight;
    const ids=order.map(i=>id(group[i])),names=ids.map(j=>state.names[j]);
    const captions=[];
    bay.dataset.playing=kind;
    for(let k=0;k<order.length-1;k++){
      const i=order[k],j=order[k+1],a=points[i],b=points[j];
      const [name,art]=gifts[ids[k]];
      captions.push(cn?names[k]+" 把"+name+"送给了 "+names[k+1]:names[k]+" gave "+names[k+1]+" "+name);
      const dir=Math.sign(b.x-a.x),delay=k*1020;
      if(reduced.matches){
        const icon=token(art,"gift");
        icon.style.transform=pose(a.x,a.y-a.size*.37);
        group[j].classList.add("cove-target");
        continue;
      }
      hop(i,dir,delay,false,height);
      arc(art,a,b,delay+160,state.night,height);
      hop(j,-dir,delay+585,true,height);
      const y=b.y-b.size*.39;
      animate(token(heart,"thanks"),[
        {opacity:0,transform:pose(b.x,y,.35)},
        {opacity:1,transform:pose(b.x,y-13,1.16),offset:.34},
        {opacity:0,transform:pose(b.x,y-28,.85)}
      ],710,delay+762);
    }
    if(kind!=="greeting")spoken.textContent=captions.join(cn?"。":". ")+ (cn?"。":".");
    timer=setTimeout(stop,reduced.matches?1900:(order.length-2)*1020+1520);
  }
  function relay(){
    const first=next++%3,delta=guide.state().night?2:1;
    share([0,1,2,3].map(k=>(first+k*delta)%3),"relay");
  }
  play.title=text("Tap for a relay or drag from one friend to another.","点爱心接力，也可以把礼物从一只精灵拖给另一只。");
  play.onclick=relay;
  function greet(){
    if(reduced.matches||unavailable()||drag||bay.dataset.playing)return;
    clearTimeout(ambient);
    ambient=setTimeout(()=>{if(!drag&&!reduced.matches)share(guide.state().night?[1,0]:[0,2],"greeting")},580);
  }
  document.querySelector(".explore")?.addEventListener("click",greet);
  window.addEventListener("portfolio:theme",()=>{cancelDrag();stop();greet()});

  // Tap still opens a portrait. Dragging horizontally passes a gift to a chosen neighbour.
  function cancelDrag(){
    if(!drag)return;
    const {source,pointer}=drag;
    drag=null;
    if(source.hasPointerCapture(pointer))source.releasePointerCapture(pointer);
    stop();
  }
  for(const [i,button] of group.entries()){
    let suppressClick=false;
    button.addEventListener("pointerdown",e=>{
      if(e.button!==0||!e.isPrimary||drag)return;
      stop();
      suppressClick=false;
      button.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,pointer:e.pointerId,source:button,to:-1};
    });
    button.addEventListener("pointermove",e=>{
      if(!drag||drag.pointer!==e.pointerId||drag.source!==button)return;
      const x=e.clientX,y=e.clientY;
      if(!drag.item){
        if(Math.hypot(x-drag.x,y-drag.y)<8)return;
        drag.rect=bay.getBoundingClientRect();
        drag.points=measure();
        drag.item=token(gifts[id(button)][1],"gift");
        bay.dataset.playing="pass";
      }
      const dx=x-drag.rect.left,dy=y-drag.rect.top;
      drag.item.style.transform=pose(dx,dy-14);
      const target=drag.points.findIndex((p,j)=>j!==i&&Math.hypot(dx-p.x,dy-p.y-p.size*.2)<Math.max(34,p.size*.7));
      if(drag.to!==target){
        group[drag.to]?.classList.remove("cove-target");
        drag.to=target;
        group[target]?.classList.add("cove-target");
      }
    });
    button.addEventListener("click",e=>{
      if(!suppressClick||!e.detail)return;
      suppressClick=false;
      e.preventDefault();e.stopImmediatePropagation();
    },true);
    button.addEventListener("pointerup",e=>{
      if(drag?.source!==button||drag.pointer!==e.pointerId)return;
      const {item,to}=drag;drag=null;
      if(!item)return;
      // Suppress only the synthetic click following this drag.
      suppressClick=true;
      if(to>=0)share([i,to,i],"exchange");else stop();
    });
    for(const ev of ["lostpointercapture","pointercancel"])button.addEventListener(ev,cancelDrag);
  }
  const pause=()=>{if(unavailable()){cancelDrag();stop()}};
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    bay.classList.toggle("offshore",!visible);
    pause();
  }).observe(bay);
  document.addEventListener("visibilitychange",pause);
  document.addEventListener("beforetoggle",e=>{if(e.newState==="open"&&e.target.tagName==="DIALOG"){cancelDrag();stop()}},true);
  window.addEventListener("resize",()=>{cancelDrag();stop()});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&bay.dataset.playing){cancelDrag();stop()}
  });
  reduced.addEventListener("change",()=>{cancelDrag();stop()});
  window.addEventListener("portfolio:clear-roles",()=>{cancelDrag();stop();next=0});
})();
