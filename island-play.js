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
  const unavailable=()=>!visible||document.hidden||document.querySelector("dialog[open],#panel.open,.menu-btn[aria-expanded=true]");
  const id=button=>Number(button.dataset.friend);
  const measure=()=>{
    const box=bay.getBoundingClientRect();
    return group.map(button=>{
      const r=button.getBoundingClientRect();
      return {x:r.left-box.left+r.width/2,y:r.top-box.top+r.height*.29,size:r.height};
    });
  };
  function stop(){
    clearTimeout(timer);clearTimeout(ambient);clearTimeout(hideNote);
    putBack();closeTicket();
    note.hidden=true;
    delete bay.dataset.scene;
    for(const motion of animations)motion.cancel();
    animations.clear();layer.replaceChildren();
    for(const b of group)b.classList.remove("cove-target");
    delete bay.dataset.playing;
    schedule();
  }
  function animate(el,keys,duration,delay=0,easing="ease-out"){
    const transient=el.classList.contains("cove-item");
    const a=el.animate(keys,{duration,delay,easing,fill:transient?"both":"none"});
    animations.add(a);
    a.onfinish=()=>{animations.delete(a);a.cancel();if(transient)el.remove()};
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
    timer=setTimeout(()=>finish(kind,ids,order),reduced.matches?1500:(order.length-2)*1020+1520);
  }
  // A completed, visitor-initiated exchange counts once per pair, in either direction.
  const note=document.createElement("span");
  note.className="cove-note";
  note.hidden=true;
  bay.append(note);
  let hinted=false,hideNote,idle,turn=0;
  const friends=()=>[[0,1],[1,2],[2,0]].filter(([a,b])=>guide.friendship(id(group[a]),id(group[b]))===3);
  function tell(message){
    clearTimeout(hideNote);
    note.textContent=message;
    note.hidden=false;
    spoken.textContent=message;
    hideNote=setTimeout(()=>{note.hidden=true},3400);
  }
  function finish(kind,ids,order){
    stop();
    if(kind==="greeting"){schedule(5700);return}
    if(unavailable())return;
    if(order.some((slot,i)=>id(group[slot])!==ids[i]))return;
    const earned=guide.reward(ids);
    if(kind==="exchange")try{localStorage.setItem("allen.island-stop.v1","gifts")}catch{}
    const level=guide.friendship(ids[0],ids[1]);
    if(earned.length){
      const names=guide.state().names;
      const pair=earned[0].map(n=>group.findIndex(b=>id(b)===n));
      const who=earned[0].map(n=>names[n]).join(cn?" 和 ":" & ");
      tell(earned.length>1?text("New friends! Beach ball unlocked.","新朋友们解锁了沙滩排球！"):
        who+text(" are friends!"," 成为好友啦！"));
      if(!reduced.matches)perform("volley",pair);
    }else if(kind==="relay"&&!hinted){
      hinted=true;
      tell(text("Drag between friends to trade gifts","从一只精灵拖到另一只，互送礼物"));
    }else if(level<3){
      tell("♥".repeat(level)+"♡".repeat(3-level)+text("  "+(3-level)+" more to be friends","  再送 "+(3-level)+" 次成为好友"));
    }else if(kind==="exchange"&&!reduced.matches){
      perform("volley",order.slice(0,2));
    }else{
      tell(text("♥ Best friends","♥ 好友一起玩"));
    }
  }

  // Short, self-contained sequences. Positions are measured once per scene.
  const ball=icon('<circle cx="10" cy="10" r="9" fill="#fff8d5" stroke="#183944" stroke-width="2"/><path fill="#ff794f" d="M2 10Q3 2 10 2L9 8Q5 8 2 10M9 8Q16 5 18 11Q16 18 10 18Q14 12 9 8"/><path fill="#18bdb2" d="M9 8Q5 13 10 18Q3 17 2 10Q5 8 9 8"/><circle cx="9" cy="8" r="2" fill="#ffcd43"/>');
  const fish=icon('<path fill="#ffb64e" stroke="#143545" stroke-width="1.5" d="M1 4 7 8Q13 2 19 10Q14 18 7 12L1 16 3 10Z"/><path fill="#fff2c2" d="M8 11H16L13 13H9Z"/><path fill="#173846" d="M14 8h2v2h-2z"/>');
  const zed=icon('<path fill="#fff7c2" stroke="#243052" stroke-linejoin="round" stroke-width="1.6" d="M3 2H17V6L9 14H17V18H3V14L11 6H3Z"/>');
  const shift=(x,y,r=0,s=1)=>"translate3d("+x+"px,"+y+"px,0) rotate("+r+"deg) scale("+s+")";
  function perform(scene,pair){
    if(reduced.matches||unavailable()||drag||bay.dataset.playing)return;
    clearTimeout(idle);
    const p=measure(),w=bay.clientWidth,h=bay.clientHeight,small=matchMedia("(max-width:720px)").matches;
    const lift=Math.min(h*.08,34);
    const motion=(i,frames,ms)=>animate(group[i],frames.map(([offset,x,y,r,s])=>({offset,transform:shift(x,y,r,s)})),ms,0,"ease-in-out");
    const scatter=(at,count,delay)=>{
      for(let i=0;i<count;i++){
        const side=i%2?1:-1;
        animate(token(glint,"spark"),[
          {opacity:0,transform:pose(at.x,at.y,.35)},
          {opacity:1,transform:pose(at.x+side*(6+i*3),at.y-lift,1.1),offset:.4},
          {opacity:0,transform:pose(at.x+side*(12+i*5),at.y-lift*.6,.35)}
        ],560,delay+60*i);
      }
    };
    bay.dataset.scene=scene;
    let duration=3500;
    if(scene==="volley"){
      const [a,b]=pair;
      for(let pass=0;pass<4;pass++){
        const [from,to]=pass%2?[b,a]:[a,b];
        const d=Math.sign(p[to].x-p[from].x);
        hop(from,d,pass*810,false,h);
        arc(ball,p[from],p[to],pass*810+145,guide.state().night,h);
      }
      hop(a,1,3020,true,h);
      scatter(p[a],5,3220);
      duration=4160;
    }else if(scene==="chase"){
      const a=p[0],b=p[2],dx=b.x-a.x,dy=b.y-a.y;
      const route=[[0,0,0,0],[.19,dx*.54,-lift,9],[.41,dx*.95,dy*.30,12],[.55,dx*.58,dy*.36,-6],[.77,-dx*.3,dy*.35,-14],[1,0,0,0]];
      motion(0,route,3600);
      motion(2,[[0,0,0],[.27,-dx*.08,-lift*.4,-9],[.52,-dx*.19,-lift,6],[.75,-dx*.05,0,-6],[1,0,0]],3600);
      animate(token(glint,"firefly"),route.map(([offset,x,y])=>({
        offset,transform:pose(a.x+x+lift*.65,a.y+y-lift*.8,1.1,offset*280),
        opacity:offset===0||offset===1?0:1
      })),3230,0,"ease-in-out");
      duration=3680;
    }else if(scene==="fishing"){
      const a=p[1],len=Math.min(a.size*1.28,a.x*.68);
      const rod=token('<svg viewBox="0 0 100 80"><path d="M98 68Q56 22 13 13" stroke="#173343" stroke-width="6" fill="none"/><path d="M98 68Q56 22 13 13" stroke="#ffc65c" stroke-width="3" fill="none"/><path d="M13 13V65" stroke="#fff" stroke-width="2" fill="none"/><path fill="#ff5844" stroke="#16394c" stroke-width="2" d="M8 60h10v10H8z"/><path fill="#fff" d="M9 65h8v4H9z"/></svg>',"rod");
      rod.style.width=len+"px";
      const cast=pose(a.x-len*.78,a.y-len*.22);
      animate(rod,[{opacity:0,transform:cast+" rotate(25deg)"},{opacity:1,transform:cast,offset:.15},{transform:cast+" rotate(-4deg)",offset:.55},{opacity:1,transform:cast,offset:.63},{opacity:0,transform:cast+" rotate(30deg)",offset:.84},{opacity:0,transform:cast}],3600,0,"linear");
      const x=a.x-len*1.15,y=a.y+len*.03;
      animate(token(fish,"catch"),[{opacity:0,transform:pose(x,y,.4,-40)},{opacity:1,transform:pose(x,y-lift*.9,.91,-35),offset:.25},{opacity:1,transform:pose(x+len*.42,y-2*lift,1.14,8),offset:.52},{opacity:1,transform:pose(x+len*.72,y-lift*1.85,1.1,30),offset:.71},{opacity:0,transform:pose(a.x,a.y,.72,60)}],1120,2200,"linear");
      scatter({x,y},4,2190);
      hop(1,-1,2710,true,h);
      duration=3650;
    }else if(scene==="nap"){
      const a=p[2];
      motion(2,[[0,0,0],[.2,0,a.size*.09,12,.94],[.43,0,a.size*.05,10,.98],[.66,0,a.size*.1,12,.94],[.87,0,a.size*.05,10,.98],[1,0,0]],4100);
      for(let i=0;i<3;i++){
        const x=a.x-a.size*.26,y=a.y-a.size*.18;
        animate(token(zed,"snooze"),[{opacity:0,transform:pose(x,y,.46)},{opacity:1,transform:pose(x-12,y-lift,.8,-7),offset:.44},{opacity:0,transform:pose(x-20,y-lift*2,1.18,8)}],1710,550+i*670);
      }
      duration=4200;
    }else{
      // Settle along the shore beneath the lighthouse. Keep landmark buttons clear.
      const center=w*(small ? .166 : .472),horizon=h*(small ? .662 : .68);
      const gap=w*(small ? .099 : .058);
      for(let i=0;i<3;i++){
        const dx=center+[0,-gap,gap][i]-p[i].x;
        const dy=horizon+(i===0?-lift*.83:0)-p[i].y;
        motion(i,[[0,0,0],[.15,dx*.57,dy*.58-lift,-7,.9],[.28,dx,dy,-6,.77],[.53,dx,dy-4,7,.77],[.73,dx,dy,4,.77],[.86,dx*.45,dy*.55-lift,7,.9],[1,0,0]],5600);
      }
      for(let i=0;i<3;i++){
        const x=w*(small ? .78 : .86)-i*w*.084,y=h*(.07+i*.043);
        const meteor=token('<svg viewBox="0 0 80 20"><path fill="#c2fbff" d="M0 9 79 1 19 12 4 13Z"/><path fill="#fff4ac" d="m10 0 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></svg>',"meteor");
        animate(meteor,[{opacity:0,transform:pose(x,y,.5,-16)},{opacity:1,transform:pose(x-.09*w,y+.055*h,1,-16),offset:.45},{opacity:0,transform:pose(x-.25*w,y+.15*h,.6,-16)}],1130,1410+i*620,"ease-in");
      }
      duration=5670;
    }
    timer=setTimeout(stop,duration);
  }
  function schedule(wait=13500){
    clearTimeout(idle);
    if(unavailable()||reduced.matches||drag||bay.dataset.playing||bay.dataset.scene)return;
    idle=setTimeout(()=>{
      if(unavailable()||drag||bay.dataset.playing||bay.dataset.scene)return;
      if(bay.querySelector(":focus-visible")||(matchMedia("(hover:hover)").matches&&bay.querySelector(".wild:hover")))return schedule();
      const pairs=friends();
      const choices=guide.state().night?["stargaze","nap","chase"]:["fishing","chase","nap"];
      if(pairs.length)choices.splice(1,0,"volley");
      const scene=choices[turn++%choices.length];
      perform(scene,pairs.length?pairs[turn%pairs.length]:null);
    },wait);
  }

  // One letter at a time. This activity doesn't write to the visitor's notebook.
  const bottle=document.createElement("button");
  bottle.type="button";
  bottle.className="tide-bottle";
  bottle.title=text("Message in a bottle","捞起漂流瓶");
  bottle.setAttribute("aria-label",bottle.title);
  bottle.setAttribute("aria-expanded","false");
  bottle.innerHTML='<svg viewBox="0 0 34 32" aria-hidden="true" shape-rendering="crispEdges">'+
    '<path fill="#173550" d="M19 1h8v3h3v7h-3v4h-3v7h-3v3h-3v3H6v-3H3V14h3v-3h3V8h7V5h3z"/>'+
    '<path fill="#ed9752" d="M21 3h5v3h2v3h-4V7h-3z"/><path fill="#5bdadf" d="M18 7h3v3h4v3h-3v8h-3v2h-3v3H7v-3H5v-8h3v-3h3v-2h7z"/>'+
    '<path fill="#fff9cc" d="M7 17h3v-3h3v-2h4v3h3v3h-3v3h-3v2h-4v-3H7z"/><path fill="#ed5254" d="M11 16h5v4h-5z"/>'+
    '<path fill="#fff" d="M9 12h4v2H9zm-3 3h2v4H6zm12-7h2v2h-2zM27 17h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/>'+
    '<path fill="#1b6880" d="M0 26h24v3H0zM8 30h11v2H8z"/><path fill="#d4fffc" d="M0 25h8v2H0zm12 2h10v2H12zM5 29h5v2H5z"/></svg>';
  const letter=document.createElement("div");
  letter.id="tide-letter";
  letter.className="cove-note tide-letter";
  letter.hidden=true;
  letter.innerHTML='<span></span><button type="button" aria-label="'+text("Put the letter back","放回漂流瓶")+'">×</button>';
  bay.append(bottle,letter);
  bottle.setAttribute("aria-controls",letter.id);
  let recipient=null,letters=0;
  function putBack(){
    if(!recipient)return;
    recipient.classList.remove("tide-friend");
    recipient.removeAttribute("aria-describedby");
    recipient=null;
    letter.hidden=true;
    bottle.setAttribute("aria-expanded","false");
  }
  function cancelLetter(){
    stop();
    bottle.focus({preventScroll:true});
  }
  letter.lastElementChild.onclick=cancelLetter;
  bottle.onclick=e=>{
    if(recipient){cancelLetter();return}
    if(unavailable()||drag)return;
    stop();
    const state=guide.state();
    const first=group.findIndex(b=>id(b)===state.buddy);
    recipient=group[((first<0?1:first)+letters)%3];
    const n=id(recipient),name=state.names[n],gift=gifts[n];
    const clue=text("Give "+gift[0]+" to "+name,"点 "+name+"，送出"+gift[0]);
    letter.firstElementChild.innerHTML=gift[1];
    letter.firstElementChild.append(clue);
    letter.hidden=false;
    recipient.classList.add("tide-friend");
    recipient.setAttribute("aria-describedby","tide-letter");
    bottle.setAttribute("aria-expanded","true");
    bay.dataset.playing="letter";
    spoken.textContent=clue;
    if(!e.detail)recipient.focus({preventScroll:true});
  };

  // The orca rises through the waterline. Only the whale and spray move, never the map.
  function breach(night,slot){
    const box=bay.getBoundingClientRect(),start=bottle.getBoundingClientRect();
    const w=box.width,h=box.height,small=matchMedia("(max-width:720px)").matches;
    const scale=Math.min(small ? w*.147 : w*.067,130);
    const x=w*(small ? .145 : .421),y=h*(small ? .794 : .805);
    const n=id(group[slot]),name=guide.state().names[n];
    const from={x:start.left-box.left+start.width/2,y:start.top-box.top+start.height/2};
    const p=measure()[slot];
    const sky=night?"#a5a4ff":"#183957",belly=night?"#fff1bd":"#e6ffff";
    const whale=token('<svg viewBox="0 0 58 36" shape-rendering="crispEdges">'+
      '<path fill="#12263f" d="M0 19h6v2h3v3h3v-4h3v-3h4v-4h4V9h-2V5h-2V2h6v2h4v3h3v4h11v2h5v2h4v3h3v3h3v6h-3v3h-5v2h-8v2H28v-2h-7v-2h-5v-2h-6v3H6v2H0v-5h4v-3H2v-3H0Z"/>'+
      '<path fill="'+sky+'" d="M3 21h3v2h3v3h5v-5h3v-2h4v-4h5V9h-2V5h2v2h3v6h13v2h5v2h4v3h3v3h2v3h-3v2H28v-2H16v1H9v2H5v2H2v-2h4v-5H3z"/>'+
      '<path fill="'+belly+'" d="M30 19h3v-2h7v4h-3v2h-7zM17 26h7v2h13v-2h16v2h-4v2h-8v2H29v-2h-7v-2h-5z"/>'+
      '<path fill="#0e1e39" d="M42 21h4v4h-4zM26 26h9v4h-3v4h-4v2h-6v-3h2v-3h2zM49 24h6v2h-6z"/>'+
      '<path fill="#80d6f5" d="M20 17h4v2h-4zm8-4h8v2h-8z"/><path fill="white" d="M42 21h2v2h-2z"/></svg>',"orca");
    whale.style.width=scale+"px";
    const skyArt=night
      ? '<path d="M5 43 14 21 36 14 57 4 79 18 92 37" fill="none" stroke="#abeaff" stroke-width="1.5"/>'+
        [[5,43],[14,21],[36,14],[57,5],[79,18],[92,37]].map(([u,v])=>
          '<path fill="#fff4b7" transform="translate('+u+' '+v+')" d="M0-5 1.5-1.5 5 0 1.5 1.5 0 5-1.5 1.5-5 0-1.5-1.5Z"/>').join("")
      : ["#ff8270","#ffe483","#68ebcd"].map((c,i)=>
        '<path fill="none" stroke-width="3" stroke="'+c+'" d="M'+(3+i*3)+' 50a'+(47-i*3)+' '+(47-i*3)+' 0 0 1 '+(94-i*6)+' 0"/>').join("");
    const arcLight=token('<svg viewBox="0 0 100 50">'+skyArt+'</svg>',"sea-bow");
    const bow=pose(x,y-scale*.47);
    arcLight.style.width=scale*1.91+"px";
    const message=night?text(name+" called the moon orca!",name+" 唤来了月光鲸！"):
      text(name+" spotted an orca!",name+" 发现了虎鲸！");
    tell(message);
    bay.dataset.scene="orca";
    if(reduced.matches){
      whale.style.transform=pose(x,y-scale*.38,1,-8);
      arcLight.style.transform=bow;
    }else{
      arc(gifts[n][1],from,p,0,night,h);
      hop(slot,-1,445,true,h);
      // The friend on the shoreline jumps at the splash, after the whale has passed.
      for(const [i,delay] of [[0,1070],[2,1340],[1,2240]])hop(i,-1,delay,true,h);
      const jump=Array.from({length:25},(_,i)=>{
        const u=i/24;
        return {transform:pose(x+scale*(u-.5)*1.25,y+scale*(.39-3.85*u*(1-u)),1,-43+u*89),opacity:i===0||i===24?0:1};
      });
      const surface=document.createElement("div");
      surface.className="tide-surface";
      layer.append(surface);
      surface.append(whale);
      animate(whale,jump,1760,720,"linear");
      animate(arcLight,[{opacity:0,transform:bow+" scale(.35)"},{opacity:.92,transform:bow,offset:.32},
        {opacity:.94,transform:bow,offset:.7},{opacity:0,transform:bow}],2160,565);
      for(const side of [-1,1]){
        const sx=x+side*scale*.43,when=side<0?710:2130;
        const ring=token("","sea-ring");
        ring.style.width=scale*.86+"px";
        animate(ring,[{opacity:0,transform:pose(sx,y,.25)},{opacity:1,transform:pose(sx,y,.6),offset:.2},
          {opacity:0,transform:pose(sx,y,1.28)}],790,when);
        for(let k=-1;k<=1;k++){
          const rise=scale*(k===0 ? .52 : .34),dx=scale*k*.31;
          animate(token(glint,night?"spark moon":"spark spray"),[
            {opacity:0,transform:pose(sx,y,.4)},{opacity:1,transform:pose(sx+dx*.54,y-rise,1.1),offset:.42},
            {opacity:0,transform:pose(sx+dx,y,.3)}],620,when+(k+1)*44);
        }
      }
    }
    timer=setTimeout(stop,3300);
  }

  // Compare local calendar dates, not elapsed hours. DST can make a day 23 or 25 hours.
  const balloon=document.createElement("button");
  balloon.type="button";
  balloon.className="sky-ride";
  balloon.setAttribute("aria-expanded","false");
  balloon.innerHTML='<svg aria-hidden="true" viewBox="0 0 36 46" shape-rendering="crispEdges">'+
    '<path fill="#203146" d="M12 1h12v2h5v3h3v4h2v12h-2v4h-3v3h-3v3h-2v6h-1v6h-2v1h-6v-1h-2v-6h-1v-6h-2v-3H7v-3H4v-4H2V10h2V6h3V3h5z"/>'+
    '<path fill="var(--silk)" d="M12 3h12v2h5v3h2v4h1v9h-2v4h-3v3h-3v2H12v-2H9v-3H6v-4H4v-9h1V8h2V5h5z"/>'+
    '<path fill="#fff1b0" d="M13 4h3v2h-2v5h-1v9h1v5h1v4h-2v-3h-2v-3H9v-5H8v-7h2V7h3zM20 4h3v3h3v4h2v7h-1v5h-2v3h-2v3h-2v-4h1v-5h1v-9h-1V6h-2z"/>'+
    '<path fill="#21183d" opacity=".27" d="M31 13h1v8h-2v4h-3v3h-3v2H12v-2H9v-3H6v-4h5v2h13v-2h4v-4h3z"/>'+
    '<path fill="#fff" d="M7 10h2v3H7zm4-4h3v2h-3z"/><path fill="#ffce4c" d="M4 16h28v2H4zM14 30h8v2h-8zM15 39h6v4h-6z"/>'+
    '<path fill="#8c4f31" d="M14 39h2v4h-2zm2 3h6v1h-6z"/><path fill="#ffe882" d="M14 33h8v4h-8z"/><path fill="#ff822c" d="M17 34h2v4h-2z"/></svg>';
  const air=document.createElement("div");
  air.className="sky-weather";
  air.setAttribute("aria-hidden","true");
  bay.prepend(air);
  bay.append(balloon);

  // Seven sails, six pilots, five skies and eight routes move on different cycles.
  const sails=["#ff664b","#23bdb2","#b388fb","#f98a33","#599bfd","#f05d94","#5dc977"];
  const seasons=[["Snow flurries","细雪"],["Cherry blossoms","樱花雨"],["Summer seeds","蒲公英"],["Maple breeze","枫叶风"]];
  const skies=["season","gold","rain","mist","fair"];
  let dateKey,midnight,forecast,pilot,ticket;
  const lights='<path fill="#512c49" d="M4 0h6v2h2v3h2v7h-2v3h-2v2H8v3H6v-3H4v-2H2v-3H0V5h2V2h2z"/><path fill="#ff875a" d="M4 3h6v2h2v7h-2v2H4v-2H2V5h2z"/><path fill="#ffe480" d="M5 4h4v9H5zM6 17h2v3H6z"/>';
  const wing='<path d="M0 0h4v2h3v2h2V2h3V0h4v2h-3v2h-3v2H6V4H3V2H0z"/>';
  const starlet='<path d="M4 0h2v3h2v1h2v2H7v1H6v3H4V7H3V6H0V4h2V3h2z"/>';
  const cloud='<path fill="#fff" d="M0 13h5v-3h7V7h5V3h6V0h11v3h5v4h4v2h9v3h6v2H0z"/><path fill="#c6e0fc" d="M13 13v-3h5V8h4v4h8v-2h5V7h4v4h6v2z"/>';
  function skyArt(kind,season){
    const flake=[
      '<path d="M4 0h2v3h2V2h2v2H7v2h3v2H8V7H6v3H4V7H2v1H0V6h3V4H0V2h2v1h2z"/>',
      '<path fill="#ff8ab1" d="M0 2h4V0h5v5H7v3H2V6H0z"/><path fill="#ffdfec" d="M1 2h3v2h3V1H4v2H1z"/>',
      '<path d="M0 1h3v2h1V0h2v3h1V1h3v2H8v2H6v5H4V5H2V3H0z"/>',
      '<path fill="#e86731" d="M0 3h3V0l3 3 4-2-1 5H6v2H4v2H3V7H1z"/><path fill="#ffbf42" d="M1 4h4V2h1v4H2z"/>'
    ][season];
    const motif=(body,w,h,cls,x,y,delay)=>
      '<svg viewBox="0 0 '+w+' '+h+'" class="'+cls+'" style="left:'+x+'%;top:'+y+'%;animation-delay:-'+delay+'s" shape-rendering="crispEdges">'+body+'</svg>';
    if(kind==="season"||kind==="rain"){
      const drop=kind==="rain"?'<path fill="#dcfaff" d="M6 0h2v4H6v4H4v4H2V8h2V4h2z"/>':flake;
      return Array.from({length:9},(_,i)=>motif(drop,10,12,"sky-flake",3+(i*31)%94,4+(i*17)%46,i*1.7)).join("");
    }
    if(kind==="mist")return [[5,27],[44,21],[74,32]].map(([x,y],i)=>motif(cloud,58,14,"sky-cloud",x,y,i*4)).join("");
    if(kind==="gold"){
      const flock=[0,1,2].map(i=>'<g transform="translate('+i*19+' '+[11,2,8][i]+')">'+wing+'</g>').join("");
      return motif(flock,55,18,"sky-flock",24,12,0)+motif(cloud,58,14,"sky-cloud",78,16,2)+
        [[9,15],[28,8],[83,14]].map(([x,y],i)=>motif(lights,14,20,"sky-lantern",x,y,i*1.6)).join("");
    }
    return [[12,13],[36,8],[55,26],[73,8],[85,31]].map(([x,y],i)=>motif(starlet,10,10,"sky-glint",x,y,i*.9)).join("");
  }
  function calendar(){
    clearTimeout(midnight);
    if(document.hidden)return;
    const now=new Date(),year=now.getFullYear(),month=now.getMonth(),day=now.getDate();
    const next=new Date(year,month,day+1);
    midnight=setTimeout(calendar,Math.max(1000,next-now+80));
    const key=Date.UTC(year,month,day)/86400000;
    if(key===dateKey)return;
    dateKey=key;
    const season=Math.floor((month+1)%12/3),weather=key%skies.length,kind=skies[weather];
    forecast=[
      [seasons[season],["Sunset","晚霞"],["Sunshower","太阳雨"],["Sea mist","海雾"],["Clear","晴空"]][weather],
      [["Moonlight","月色"],["Lanterns","灯火"],["Night rain","夜雨"],["Sea mist","夜雾"],["Starlight","星夜"]][weather]
    ];
    pilot=(key+3)%6;
    bay.parentElement.dataset.sky=kind;
    air.innerHTML=skyArt(kind,season);
    balloon.style.setProperty("--silk",sails[(key+3)%sails.length]);
    balloon.setAttribute("aria-label",text("Today's balloon route","今日热气球航线"));
    balloon.title=balloon.getAttribute("aria-label");
  }
  calendar();
  document.addEventListener("visibilitychange",calendar);
  window.addEventListener("pageshow",calendar);
  window.addEventListener("pagehide",()=>clearTimeout(midnight));

  function closeTicket(){
    if(!ticket)return;
    ticket.remove();ticket=null;
    balloon.setAttribute("aria-expanded","false");
  }
  function routes(night){
    return [
      [text("A bottle washed up at the pier.","码头漂来一封信，看看谁在等它。"),text("Open bottle","捞漂流瓶"),".tide-bottle"],
      [text("Who gets a vote on the AI team?","五位 AI 队友，谁有投票权？"),text("Try the puzzle","试一题"),"#skill-2"],
      [text("Three friends packed gifts for each other.","三只精灵都带了礼物，来接力吧。"),text("Pass gifts","传礼物"),".cove-play"],
      [text("Where did Allen study and work?","沿着山路，看看 Allen 在哪儿读书和工作。"),text("Explore map","看经历地图"),".map-toggle"],
      [text("A sale was counted twice. Can you spot it?","同一笔订单算了两次，帮我找找？"),text("Check the books","对账去"),"#skill-1"],
      [text("Choose a job with an island friend.","挑个精灵搭档，一起试试新职业。"),text("Pick a role","选职业"),".atlas-start"],
      [bay.dataset.stars==="3"?text("All three stars are home. Time to celebrate!","星星都回家了，去看庆典吧！"):
        text("Three stars are hiding on the island.","有三颗星星藏在岛上，陪我找找？"),text("Follow the stars","去看星星"),".st-invite"],
      [night?text("Moonlight on the slopes. Race me down?","月光照亮了雪道，要比一场吗？"):
        text("Eight gates to the harbour. Ride with me?","穿过八道旗门，跟我滑到海边吧。"),text("Hit the slopes","去滑单板"),".peak-key"]
    ];
  }
  function board(){
    if(unavailable()||drag)return;
    if(ticket){stop();return}
    stop();
    calendar();
    clearTimeout(idle);
    const s=guide.state(),date=new Date();
    const [invitation,label,selector]=routes(s.night)[dateKey%8];
    const day=cn?(date.getMonth()+1)+"月"+date.getDate()+"日":date.toLocaleDateString("en-CA",{month:"short",day:"numeric"});
    const weather=forecast[Number(s.night)][Number(cn)];
    bay.dataset.playing="flight";
    balloon.setAttribute("aria-expanded","true");
    ticket=document.createElement("div");
    ticket.setAttribute("role","group");
    ticket.className="sky-pass";
    ticket.setAttribute("aria-label",balloon.title);
    ticket.innerHTML='<button class="sky-close" type="button" aria-label="'+text("Close ticket","收起机票")+'">×</button>'+
      '<div class="sky-date"></div><div class="sky-body"><canvas aria-hidden="true"></canvas><div><b></b><p></p></div></div>'+
      '<button class="sky-go" type="button"></button>';
    const find=selector=>ticket.querySelector(selector);
    find(".sky-date").textContent=text("ISLAND AIR","海岛航线")+" · "+day+" · "+weather;
    guide.draw(find("canvas"),pilot);
    find("b").textContent=s.names[pilot];
    find("p").textContent=invitation;
    find(".sky-go").textContent=label+" →";
    find(".sky-close").onclick=()=>{stop();balloon.focus({preventScroll:true})};
    find(".sky-go").onclick=()=>{
      stop();
      balloon.focus({preventScroll:true});
      const action=document.querySelector(selector);
      if(!action)return;
      if(selector===".map-toggle"){
        if(action.getAttribute("aria-expanded")!=="true")action.click();
        action.focus({preventScroll:true});
        document.getElementById("career").scrollIntoView({block:"start"});
      }else action.click();
    };
    bay.append(ticket);
    spoken.textContent=[find(".sky-date").textContent,s.names[pilot],invitation].join(" · ");
    find(".sky-go").focus({preventScroll:true});
    if(!reduced.matches){
      animate(ticket,[{opacity:0,transform:"translateY(-7px) scale(.96)"},{opacity:1,transform:"none"}],180);
      const waving=group.findIndex(b=>id(b)===pilot);
      hop(waving<0?2:waving,1,20,false,bay.clientHeight);
    }
  }
  balloon.onclick=board;
  document.addEventListener("pointerdown",e=>{
    if(ticket&&!ticket.contains(e.target)&&!balloon.contains(e.target))stop();
  },true);
  document.addEventListener("focusin",e=>{
    if(ticket&&!ticket.contains(e.target)&&!balloon.contains(e.target))stop();
  });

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
  window.addEventListener("portfolio:theme",()=>{cancelDrag();stop();turn=0;greet()});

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
      suppressClick=false;
      if(recipient)return;
      stop();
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
      if(recipient){
        e.preventDefault();e.stopImmediatePropagation();
        if(button!==recipient){
          recipient.focus({preventScroll:true});
          spoken.textContent=letter.firstElementChild.textContent;
          if(!reduced.matches)hop(group.indexOf(recipient),1,0,false,bay.clientHeight);
          return;
        }
        stop();letters++;
        breach(guide.state().night,i);
        return;
      }
      if(!suppressClick||!e.detail)return;
      suppressClick=false;
      e.preventDefault();e.stopImmediatePropagation();
    },true);
    button.addEventListener("pointerup",e=>{
      if(drag?.source!==button||drag.pointer!==e.pointerId)return;
      const {item,to}=drag;drag=null;
      if(!item){schedule();return}
      // Suppress only the synthetic click following this drag.
      suppressClick=true;
      if(to>=0)share([i,to,i],"exchange");else stop();
    });
    for(const ev of ["lostpointercapture","pointercancel"])button.addEventListener(ev,cancelDrag);
  }
  function watch(){
    const resting=!!unavailable();
    bay.classList.toggle("at-rest",resting);
    if(resting){cancelDrag();stop()}
    else schedule(7400);
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    watch();
  }).observe(bay);
  document.addEventListener("visibilitychange",watch);
  document.addEventListener("toggle",event=>{if(event.target.tagName==="DIALOG")watch()},true);
  document.addEventListener("close",watch,true);
  const menu=document.querySelector(".menu-btn");
  if(menu)new MutationObserver(watch).observe(menu,{attributes:true,attributeFilter:["aria-expanded"]});
  document.addEventListener("beforetoggle",e=>{
    if(e.newState==="open"&&e.target.tagName==="DIALOG"){cancelDrag();stop()}
  },true);
  window.addEventListener("pageshow",watch);
  // A phone's address bar can resize the viewport without moving the island.
  let size;
  new ResizeObserver(([entry])=>{
    const {width,height}=entry.contentRect;
    if(size&&(size.width!==width||size.height!==height)){cancelDrag();stop()}
    size={width,height};
  }).observe(bay);
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&ticket){stop();balloon.focus({preventScroll:true});return}
    if(e.key==="Escape"&&recipient){cancelLetter();return}
    if(e.key==="Escape"&&(bay.dataset.playing||bay.dataset.scene||!note.hidden)){cancelDrag();stop()}
  });
  reduced.addEventListener("change",()=>{
    // Media changes may arrive after a new, already static delivery has begun.
    if(animations.size){stop();return}
    if(reduced.matches)clearTimeout(ambient);
    schedule();
  });
  window.addEventListener("portfolio:clear-roles",()=>{cancelDrag();stop();next=turn=letters=0;hinted=false});
})();
