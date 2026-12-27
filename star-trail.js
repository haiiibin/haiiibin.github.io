// Three optional encounters on the existing island. The notebook owns all skills and evolutions.
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const guide = window.harbourGuide, bay = $(".vista");
  if (!guide || !bay || !$(".home-world")) return;
  const cn = document.documentElement.lang.startsWith("zh");
  const t = (en,zh) => cn ? zh : en;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const key = "allen.star-trail.v1";
  const places = ["#writing","#how-i-work","#skills"].map(s=>$(s+" .region"));
  if (places.some(el=>!el)) return;
  const titles = [t("Lighthouse","海角灯塔"),t("Watermill","水车工坊"),t("Observatory","山顶天文台")];
  const clues = [
    t("A star landed on the little boat. Drag the light onto its sail.","星星落在小船上了。拖动灯光，照亮它的帆。"),
    t("One order was packed twice. Open the crates and match the two order numbers.","有笔订单装了两次。翻开木箱，找出相同的订单号。"),
    t("Start with the golden star. Tap or trace the lights as they glow.","从金色星星开始，跟着亮光点按，或一笔连起来。")
  ];
  const wins = [
    t("The boat made it! A second star washed up by the watermill.","小船靠岸了！船长说，水车边也捞到了一颗星。"),
    t("Order 1015 appeared twice. The last star is above the observatory.","找到了，1015 号装了两次。最后一颗在天文台上空！"),
    t("All three are here. Let's send them home!","三颗星都找齐了。一起送它们回到天上吧！")
  ];
  const star = '<svg aria-hidden="true" viewBox="0 0 24 24" class="st-star"><path d="M10 1h4v4h2v3h7v5h-3v2h-2v3h1v5h-4v-2h-3v-1h-1v1H8v2H4v-5h1v-3H3v-2H1V8h7V5h2Z" fill="#542f2a"/><path d="M11 3h2v4h2v3h6v2h-3v2h-2v3h1v3h-2v-1h-2v-1h-3v1H8v1H6v-3h1v-3H5v-2H3v-2h6V7h2Z" fill="#ffcc35"/><path d="M11 6h2v4h-2v2H6v-1h4V9h1Z" fill="#fffac3"/><path d="M8 14h2v2H8zm6 0h2v2h-2Z" fill="#673619"/></svg>';
  const button = (cls,html) => {
    const el=document.createElement("button");
    el.type="button"; el.className=cls; el.innerHTML=html;
    return el;
  };
  const entry=button("st-invite",star+"<span></span>");
  const sky=document.createElement("div");
  sky.className="st-sky";
  sky.setAttribute("aria-hidden","true");
  bay.append(sky,entry);
  const previous = $(".welcome");
  const frame = document.createElement("div");
  frame.className="st-game";
  frame.setAttribute("role","region");
  frame.setAttribute("aria-labelledby","st-location");
  frame.innerHTML='<div class="st-stage"><div class="st-field"></div><div class="st-tools"><div class="st-location" id="st-location"><small></small><strong></strong></div><div class="st-meter">'+star.repeat(3)+'</div><button class="st-exit" type="button">×</button></div></div>'+
    '<div class="st-speech"><button type="button" class="st-help"><canvas aria-hidden="true"></canvas><i aria-hidden="true">?</i></button><div class="st-copy"><b></b><span role="status"></span></div><button type="button" class="st-next" hidden></button></div>';
  const q = s=>frame.querySelector(s);
  const field=q(".st-field"), next=q(".st-next"), message=q(".st-copy span"), close=q(".st-exit");
  close.setAttribute("aria-label",t("Pause and return to the island","暂停并返回小岛"));
  close.title=close.getAttribute("aria-label");
  const helper = q(".st-help");
  let help, speaker;
  helper.onclick=()=>{
    if(level<0)return;
    if(found>level){guide.meet(helper,speaker);return}
    if(!motion.matches)q("canvas").animate([{transform:"translateY(0)"},{transform:"translateY(-8px) rotate(-8deg)"},{transform:"translateY(0)"}],{duration:340});
    help();
  };
  const read = () => {
    try {
      const saved=Number(localStorage.getItem(key));
      if(Number.isInteger(saved)&&saved>=0&&saved<=3) return saved;
    } catch {}
    return 0;
  };
  let found=read(), level=-1, replay=false;
  let original=null;
  const save = () => {try {localStorage.setItem(key,String(found))} catch {}};
  function refresh(){
    const state=guide.state();
    // A replay never rolls back permanent changes to the harbour.
    const earned=String(replay?3:found);
    if(bay.dataset.stars!==earned){
      bay.dataset.stars=earned;
      window.dispatchEvent(new Event("portfolio:stars"));
    }
    const remain=found>0 && found<3;
    entry.querySelector("span").textContent=found===3?(state.night?t("Meteors","看流星"):t("Bloom!","放花火")):
      remain?t("Resume ","继续 ")+found+"/3":t("Star hunt","找星星");
    entry.setAttribute("aria-label",found===3?entry.textContent:remain?t("Continue star hunt","继续海岛寻星")+ " "+found+"/3":t("Find the three lost stars","陪我找回三颗星星"));
    if(sky.dataset.count!==String(found)){
      sky.dataset.count=String(found);
      sky.innerHTML=star.repeat(found);
    }
    if(level<0)return;
    const id=state.buddy>=0?state.buddy:level*2+Number(state.night);
    speaker=id;
    guide.draw(q("canvas"),id);
    helper.querySelector("i").textContent=found>level?"♥":"?";
    helper.title=(found>level?t("Visit ","查看 "):t("Get a hint from ","向伙伴求助 · "))+state.names[id];
    helper.setAttribute("aria-label",helper.title);
    q(".st-copy b").textContent=state.names[id];
    q(".st-meter").setAttribute("aria-label",t("Stars found ","已找到星星 ")+found+"/3");
    [...q(".st-meter").children].forEach((s,i)=>s.classList.toggle("on",i<found));
    q(".st-meter").setAttribute("role","img");
  }
  function pop(parent,x,y,count=15){
    if(motion.matches)return;
    for(let i=0;i<count;i++){
      const bit=document.createElement("i");
      bit.className="st-fleck";
      bit.style.left=x+"px"; bit.style.top=y+"px";
      bit.style.background=["#ffef92","#fffdf8","#6ff9e6","#ff907a","#ffcf52"][i%5];
      parent.append(bit);
      const angle=Math.PI*2*i/count, r=27+(i*43)%55;
      const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
      const anim=bit.animate([{transform:"translate(0,0)"},{transform:"translate("+dx+"px,"+dy+"px)",opacity:1,offset:.65},{transform:"translate("+dx*1.22+"px,"+(dy*1.22+22)+"px)",opacity:0}],{duration:610+i%6*52,easing:"ease-out"});
      anim.onfinish=()=>bit.remove();
    }
  }
  function award(origin){
    if(level<0||found!==level)return;
    const p=origin.getBoundingClientRect(), b=frame.getBoundingClientRect();
    const x=p.left+p.width/2-b.left,y=p.top+p.height/2-b.top;
    ++found;
    if(!replay)save();
    refresh();
    frame.classList.add("st-won");
    message.textContent=wins[level];
    next.textContent=[t("To the mill ↓","去水车工坊 ↓"),t("To the stars ↓","去天文台 ↓"),t("Send them home ↑","点亮海港 ↑")][level];
    next.hidden=false;
    pop(frame,x,y);
    if(!motion.matches){
      const pickup=document.createElement("div");
      pickup.className="st-pickup"; pickup.innerHTML=star;
      frame.append(pickup);
      const r=q(".st-meter").children[level].getBoundingClientRect();
      pickup.animate([{transform:"translate("+(x-25)+"px,"+(y-25)+"px) scale(.3)"},{offset:.4,transform:"translate("+(x-25)+"px,"+(y-82)+"px) scale(1.4)"},{transform:"translate("+(r.left-b.left-13)+"px,"+(r.top-b.top-13)+"px) scale(.45)"}],{duration:850,easing:"ease-in-out",fill:"forwards"}).onfinish=()=>pickup.remove();
    }
    next.focus({preventScroll:true});
    const rect=frame.getBoundingClientRect();
    if(rect.height<innerHeight-174 && (rect.top<74 || rect.bottom>innerHeight-88))center();
    else if(next.getBoundingClientRect().bottom>innerHeight-85)next.scrollIntoView({block:"center",behavior:"instant"});
  }
  function clear(){
    if(original)original.hidden=false;
    original=null;level=-1;
    frame.remove();
    frame.querySelectorAll(".st-fleck,.st-pickup").forEach(node=>node.remove());
    field.replaceChildren();
  }
  function go(){
    ++festivalId;
    clear();
    if(found===3) return home(true);
    level=found;original=places[level];
    frame.dataset.step=level;
    q(".st-location small").textContent="0"+(level+1)+" / 03";
    q(".st-location strong").textContent=titles[level];
    message.textContent=clues[level];
    next.hidden=true;
    frame.classList.remove("st-won");
    original.hidden=true; original.after(frame);
    refresh();
    [lighthouse,mill,observatory][level]();
    const focus=field.querySelector("input,button");
    focus.setAttribute("aria-describedby","st-tip");
    message.id="st-tip";
    focus.focus({preventScroll:true});
    center();
  }
  function center(){
    const r=frame.getBoundingClientRect();
    const top=$(".topbar").offsetHeight+10, end=innerHeight-94;
    const offset=Math.max(top,top+(end-top-r.height)/2);
    scrollBy({top:r.top-offset,behavior:"instant"});
  }
  function home(celebrate=false){
    clear();
    if(replay){found=3;replay=false}
    refresh();
    scrollTo({top:0,behavior:"instant"});
    entry.focus({preventScroll:true});
    if(celebrate)festival(true);
  }
  close.onclick=()=>home();
  next.onclick=()=>found===3?home(true):go();
  frame.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();home()}});
  entry.onclick=()=>{
    if(previous && !previous.hidden)$(".explore").click();
    if(level>=0){
      if(found===3)return home(true);
      (next.hidden?field.querySelector("input,button[tabindex='0'],button"):next).focus({preventScroll:true});
      return center();
    }
    if(found===3)return festival(false);
    go();
  };
  const finale=document.createElement("div");
  finale.className="st-finale";
  finale.hidden=true;
  finale.setAttribute("role","status");
  const again=button("st-replay",t("Play again","再玩一次"));
  const finaleCopy=document.createElement("span");
  finale.append(finaleCopy,again);
  $(".hero-copy").append(finale);
  again.onclick=()=>{finale.hidden=true;found=0;replay=true;go()};
  let festivalId=0;
  function festival(first){
    const session=++festivalId;
    const night=guide.state().night;
    finale.hidden=false;
    finaleCopy.textContent=first?t("All three stars are home!","三颗星都回家了！"):night?t("A meteor shower!","今晚有流星雨！"):t("The harbour is celebrating!","海港在放花火！");
    if(motion.matches)return;
    for(let i=0;i<10;i++){
      setTimeout(()=>{
        if(session!==festivalId||level!==-1)return;
        const x=(.36+(i*31)%59/100)*bay.clientWidth;
        const y=(.08+(i*17)%38/100)*bay.clientHeight;
        if(!night)return pop(sky,x,y,26);
        const tail=document.createElement("i");
        tail.className="st-meteor";
        tail.style.left=x+"px";tail.style.top=y+"px";
        sky.append(tail);
        tail.animate([{transform:"translate(85px,-58px) rotate(-33deg)",opacity:0},{opacity:1,offset:.23},{transform:"translate(-160px,100px) rotate(-33deg)",opacity:0}],{duration:1100,easing:"ease-in"}).onfinish=()=>tail.remove();
      },i*235);
    }
  }
  function lighthouse(){
    const target=12+Math.floor(Math.random()*24);
    field.innerHTML='<div class="st-pan"></div><svg class="st-beam" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="st-glass" x1="100%" x2="0%" y1="0%" y2="100%"><stop stop-color="#fffce4"/><stop stop-color="#ffdd61" stop-opacity=".48" offset=".76"/><stop stop-color="#f8ffab" stop-opacity=".23" offset="1"/></linearGradient></defs><polygon fill="url(#st-glass)"/><ellipse cy="78" rx="7.1" ry="2.7" fill="#fffab9" opacity=".9"/></svg>'+
      '<i class="st-lens"></i><div class="st-sail" aria-hidden="true"><svg viewBox="0 0 38 31" shape-rendering="crispEdges"><path fill="#14293c" d="M17 1h2v3h2v2h2v3h2v2h2v3h2v2h2v3h-2v1H19v2h15v-2h3v4h-2v2h-2v2h-3v2H7v-2H4v-2H2v-3H0v-2h16v-1H6v-4h2v-2h2v-3h2V9h2V6h3z"/><path fill="#fff5cb" d="M16 8v10H8v-2h2v-2h2v-3h2V8zm3-2h2v3h2v2h2v3h2v2h2v2H19z"/><path fill="#f3793b" d="M18 1h9v3h-9zM4 24h29v2h-3v2H7v-2H4z"/><path fill="#fff" d="M2 23h32v1H2zM12 16h4v2h-6zM20 11h2v6h-2z"/></svg></div>'+
      '<div class="st-rail"><input class="st-aim" type="range" min="0" max="100" step="1" value="88"></div>';
    const input=q(".st-aim"),ship=q(".st-sail"), light=q(".st-beam polygon");
    const at=v=>11+v*.54;
    ship.insertAdjacentHTML("beforeend",star);
    ship.style.left=at(target)+"%";
    const shore=q(".st-beam");
    const ray=e=>{
      const r=shore.getBoundingClientRect();
      input.value=((e.clientX-r.left)*100/r.width-11)/.54;
      aim();
    };
    shore.onpointerdown=e=>{
      if(found!==0||e.button!==0)return;
      shore.setPointerCapture(e.pointerId);ray(e);
    };
    shore.onpointermove=e=>{if(shore.hasPointerCapture(e.pointerId)&&found===0)ray(e)};
    shore.onpointerup=e=>{if(shore.hasPointerCapture(e.pointerId)&&found===0)release()};
    help=()=>{
      input.value=target+15;aim();
      message.textContent=t("Follow the star above the red flag. Move the light a little to the left.","看红旗上面的星星。我帮你挪近了，再往左一点。");
      input.focus({preventScroll:true});
    };
    input.setAttribute("aria-label",t("Aim the light at the sailboat","让光束对准小船"));
    function aim(){
      const n=Number(input.value),x=at(n),d=n-target;
      light.setAttribute("points","82.2,37.7 83.1,38.8 "+(x+7)+",78 "+(x-7)+",78");
      q(".st-beam ellipse").setAttribute("cx",x);
      const exact=Math.abs(d)<=6;
      ship.classList.toggle("lit",exact);
      const dir=exact?t("On target. Release to guide the boat.","对准了，松手引航。"):d>0?t("Move left","向左移"):t("Move right","向右移");
      input.setAttribute("aria-valuetext",n+" · "+dir);
      input.parentElement.classList.toggle("aligned",exact);
    }
    function release(){
      if(found!==level || level!==0)return;
      const diff=Number(input.value)-target;
      if(Math.abs(diff)>6){
        message.textContent=diff>0?t("The beam is too far right. Slide it left.","光束偏右了，再往左一点。"):t("Almost! A little more to the right.","差一点，再往右一点。");
        return;
      }
      input.value=target;aim();input.disabled=true;
      award(ship);
      if(!motion.matches){
        ship.animate([{left:ship.style.left},{left:"60%"}],{duration:1800,delay:300,easing:"ease-in-out",fill:"forwards"});
        q(".st-beam").animate([{opacity:1},{opacity:0}],{duration:800,delay:360,fill:"forwards"});
      }
    }
    input.oninput=aim;
    input.onchange=release;
    input.onkeyup=e=>{if(e.key==="Enter"||e.key===" ")release()};
    aim();
  }
  function mill(){
    field.innerHTML='<div class="st-shed"></div><div class="st-crates"></div>';
    const manifest=[1015,1015,1026,1038,1009,1043];
    for(let i=manifest.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [manifest[i],manifest[j]]=[manifest[j],manifest[i]];
    }
    const wood='<svg viewBox="0 0 40 34" shape-rendering="crispEdges" aria-hidden="true"><path fill="#301e28" d="M4 1h32v2h2v3h2v24h-2v3H2v-3H0V6h2V3h2z"/><path fill="#9d4e2d" d="M2 8h36v22H2z"/><path fill="#ffca73" d="M5 3h30v2h2v2H3V5h2z"/><path fill="#bd6738" d="M3 9h34v4H3zm0 6h34v5H3zm0 7h34v5H3z"/><path fill="#e9a451" d="M3 8h34v3H3zm0 19h34v3H3zm0-15h4v14H3zm30 0h4v14h-4z"/><path fill="#ffe494" d="M4 8h32v1H4zm0 19h32v1H4z"/><path fill="#6c3322" d="M5 10h2v2H5zm28 0h2v2h-2zM5 26h2v2H5zm28 0h2v2h-2z"/><path fill="#853a27" d="M16 3h8v5h-8zM9 13h22v13H9z"/><path fill="#fff0b2" d="M10 13h20v11H10z"/></svg>';
    const node=q(".st-crates");
    let open=[];
    const crates=manifest.map((item,i)=>{
      const box=button("st-box",wood+"<span>?</span>");
      function reveal(on){
        box.classList.toggle("open",on);
        box.querySelector("span").textContent=on?String(item):"?";
        box.setAttribute("aria-label",t("Crate ","木箱 ")+(i+1)+(on?" · "+item:""));
        box.setAttribute("aria-pressed",String(on));
      }
      reveal(false);
      box.onclick=()=>{
        if(found!==level)return;
        if(open.length===2){for(const prev of open)crates[prev].reveal(false);open=[]}
        if(open.includes(i))return;
        reveal(true);open.push(i);
        if(open.length===1){
          message.textContent=item+t(". Let's check another crate."," 号。再翻开一只看看。");
        }else if(manifest[open[0]]!==item){
          message.textContent=t("Different numbers! Remember their spots and try another pair.","订单号不一样，记住位置，再选一对试试。");
        }else{
          for(const crate of crates)crate.box.disabled=true;
          award(box);
        }
      };
      node.append(box);return {box,reveal};
    });
    help=()=>{
      open.forEach(i=>crates[i].reveal(false));
      const first=manifest.indexOf(1015);
      open=[first];
      crates[first].reveal(true);
      message.textContent=t("I found 1015. Look for one more crate with that number.","我帮你找到一只了，另一只也是 1015 号。");
      crates[first].box.focus({preventScroll:true});
    };
  }
  function observatory(){
    field.innerHTML='<div class="st-dome"></div><div class="st-chart"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#fffbd4" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.25"/><line stroke="#ffdc66" stroke-dasharray="2 3" stroke-width=".8"/></svg></div>';
    const chart=q(".st-chart"), thread=q(".st-chart polyline"), hint=q(".st-chart line");
    const pts=[[50,12],[75,87],[10,40],[90,40],[25,87]];
    let at=0;
    const markers=pts.map(([x,y],i)=>{
      const m=button("st-node",star);
      m.style.left=x+"%";m.style.top=y+"%";
      m.setAttribute("aria-label",t("Star ","星星 ")+(i+1)+"/5");
      m.onclick=()=>touch(i);
      chart.append(m);
      return m;
    });
    function paint(){
      markers.forEach((m,i)=>{
        m.classList.toggle("lit",i<at);m.classList.toggle("now",i===at);
        m.tabIndex=at===i?0:-1;
        m.setAttribute("aria-disabled",String(i!==at));
      });
      thread.setAttribute("points",pts.slice(0,at).concat(at===5?[pts[0]]:[]).map(a=>a.join(",")).join(" "));
      if(at>0&&at<5){
        ["x1","y1","x2","y2"].forEach((name,i)=>hint.setAttribute(name,[...pts[at-1],...pts[at]][i]));
      } else hint.setAttribute("opacity","0");
      if(at>0&&at<5)hint.setAttribute("opacity","1");
    }
    function touch(i){
      if(at===5||found!==2)return;
      if(i!==at){
        if(i>at)message.textContent=t("Look for the star with a gold ring.","找一找，哪颗星周围有金色光圈？");
        return;
      }
      const keyboard=markers[i].matches(":focus-visible");
      at++;paint();
      if(at===5)award(markers[i]);
      else{
        if(keyboard)markers[at].focus({preventScroll:true});
        message.textContent=at+"/5 · "+t("Follow the golden light.","跟着金光，连到下一颗。");
      }
    }
    help=()=>{
      const preview=thread.cloneNode();
      preview.setAttribute("points",[...pts,pts[0]].map(a=>a.join(",")).join(" "));
      preview.setAttribute("stroke-dasharray","1 3");
      preview.setAttribute("opacity",".55");
      preview.setAttribute("stroke-width",".65");
      if(!chart.querySelector(".st-preview")){
        preview.classList.add("st-preview");
        thread.before(preview);
      }
      markers[at].focus({preventScroll:true});
      message.textContent=t("I've traced the star for you. Follow the gold ring.","我画出了星星的轮廓。跟着金色光圈点下去。");
    };
    chart.onpointerdown=e=>{
      if(e.button!==0||!markers.includes(e.target.closest("button")))return;
      const i=markers.indexOf(e.target.closest("button"));
      if(i!==at)return;
      chart.setPointerCapture(e.pointerId);
      touch(at);
    };
    chart.onpointermove=e=>{
      if(!chart.hasPointerCapture(e.pointerId)||at>=5)return;
      const r=markers[at].getBoundingClientRect();
      if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<28)touch(at);
    };
    paint();
  }
  window.addEventListener("portfolio:progress",refresh);
  window.addEventListener("portfolio:theme",()=>{
    festivalId++;
    if(!finale.hidden)finaleCopy.textContent=t("All three stars are home!","三颗星都回家了！");
  });
  window.addEventListener("portfolio:clear-roles",()=>{
    clear();finale.hidden=true;replay=false;found=0;
    try{localStorage.removeItem(key)}catch{}
    refresh();
  });
  function syncTrail(){
    const count=read();
    if(count===(replay?3:found))return;
    clear();replay=false;found=count;finale.hidden=found!==3;
    if(found===3)finaleCopy.textContent=t("All three stars are home!","三颗星都回家了！");
    refresh();
  }
  window.addEventListener("storage",e=>{if(e.key===key||e.key===null)syncTrail()});
  window.addEventListener("pageshow",e=>{if(e.persisted)syncTrail();refresh()});
  refresh();
  if(found===3){finale.hidden=false;finaleCopy.textContent=t("All three stars are home!","三颗星都回家了！")}
  if(location.hash==="#star-trail")entry.click();
})();
