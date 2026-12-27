// A downhill run over the harbour. All coordinates and artwork are drawn locally.
(() => {
  "use strict";
  const guide=window.harbourGuide;
  if(!guide||!document.querySelector(".home-world"))return;
  const zh=document.documentElement.lang.startsWith("zh"), t=(en,cn)=>zh?cn:en;
  const motion=matchMedia("(prefers-reduced-motion: reduce)"),key="allen.snowcap.best.v1";
  function read(){
    try{
      const v=localStorage.getItem(key);
      if(v!==null&&/^[0-8]$/.test(v))return Number(v);
    }catch{}
    return null;
  }
  // Keep the run available offline after page load. Build canvases only on the first visit.
  let best=read(),game;
  window.addEventListener("portfolio:clear-roles",()=>{
    best=null;
    game?.clear();
    try{localStorage.removeItem(key)}catch{}
    window.dispatchEvent(new Event("portfolio:snow"));
  });
  function syncBest(){
    const saved=read();
    if(saved===best)return;
    best=saved;
    game?.sync();
    window.dispatchEvent(new Event("portfolio:snow"));
  }
  window.addEventListener("storage",e=>{if(e.key===key||e.key===null)syncBest()});
  window.addEventListener("pageshow",e=>{if(e.persisted)syncBest()});
  window.snowcap={
    best:()=>best,
    open(trigger){
      if(document.querySelector("dialog[open]"))return;
      game??=createRun();
      game.open(trigger);
    }
  };
  function createRun(){
    const dialog=document.createElement("dialog");
    dialog.id="snowcap-run";dialog.setAttribute("aria-labelledby","snowcap-title");
    dialog.innerHTML='<div class="sc-header"><div><span>HARBOUR ISLAND &nbsp; / &nbsp; NORTH SHORE</span><h2 id="snowcap-title">'+t("Snowcap Pass","雪峰山口")+'</h2></div><div class="sc-actions"><button class="sc-pause" hidden></button><button class="sc-close" aria-label="'+t("Close trail","离开雪道")+'">×</button></div></div>'+
      '<div class="sc-mountain"><canvas class="sc-slope" role="img" aria-label="'+t("Snowboard slalom overlooking Vancouver","俯瞰温哥华海湾的单板回转雪道")+'"></canvas><div class="sc-hud"><span class="sc-count"></span><div class="sc-dots" aria-hidden="true"></div><span class="sc-best"></span></div><div class="sc-call" hidden></div>'+
      '<div class="sc-pad" hidden><button data-dir="-1" aria-label="'+t("Steer left","向左转")+'">‹</button><button data-dir="1" aria-label="'+t("Steer right","向右转")+'">›</button></div></div>'+
      '<div class="sc-footer"><canvas class="sc-pal" aria-hidden="true"></canvas><div class="sc-say"><b></b><span role="status"></span></div><div class="sc-controls"><button class="sc-mode"></button><button class="sc-start"></button></div></div>';
    document.body.append(dialog);
    const q=s=>dialog.querySelector(s), view=q(".sc-slope"), ctx=view.getContext("2d",{alpha:false});
    const start=q(".sc-start"),mode=q(".sc-mode"),pause=q(".sc-pause"),pad=q(".sc-pad"),say=q(".sc-say span"),call=q(".sc-call");
    const land=document.createElement("canvas"),actor=document.createElement("canvas");
    const total=8, half=.285, pitch=34;
    const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),fit=v=>clamp(v,-1,1);
    const gateZ=i=>pitch*(i+1);
    let w,h,skyline,night=false,from=null,scene="ready",practice=motion.matches,run=0;
    let position=0,speed=0,yaw=0,distance=0,held=0,target=null,gate=0,score=0,combo=0;
    let results=[],course=[],trail=[],frames=0,stamp=0,tick=0,pulse=0,drag=null;
    let c=ctx;
    const box=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};
    function shape(color,...v){
      c.fillStyle=color;c.beginPath();c.moveTo(Math.round(v[0]),Math.round(v[1]));
      for(let i=2;i<v.length;i+=2)c.lineTo(Math.round(v[i]),Math.round(v[i+1]));
      c.closePath();c.fill();
    }
    function line(color,x,y,a,b,size=1){
      c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
    }
    function oval(color,x,y,rx,ry){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
    }
    function grad(top,end,colors){
      const g=c.createLinearGradient(0,top,0,end);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
    }
    function random(seed){
      return ()=>{seed=seed*16807%2147483647;return seed/2147483647};
    }
    function backdrop(){
      land.width=w+60;land.height=h;
      c=land.getContext("2d");const W=land.width,H=skyline,rand=random(7619);
      box(0,0,W,h,grad(0,H,night?["#061436","#183b76","#3b77a7","#67c3c3"]:["#338bc6","#67c9eb","#ffdfa4","#ffbc88"]));
      if(night){
        for(let i=0;i<115;i++){
          const x=rand()*W,y=rand()*H*.84;
          box(x,y,i%14===0?2:1,1,i%3===0?"#fff4c1":"#aceaff");
        }
        for(let i=0;i<W;i+=2){
          const ridge=H*(.35+.105*Math.sin(i*.031)+.057*Math.cos(i*.057));
          const low=ridge-H*(.26+rand()*.1);
          box(i,low,2,ridge-low,grad(low,ridge,["#38ffc800","#3bffd226","#74ffc655","#b2ffe30a"]));
        }
      }else{
        for(let i=0;i<23;i++){
          const x=W*rand(),y=H*(.25+rand()*.44);
          box(x,y,12+rand()*43,2,"#fffad775");box(x+4,y-2,rand()*22,2,"#fffadc99");
        }
      }
      const sx=W*.716,sy=H*.42,r=H*.105;
      const halo=c.createRadialGradient(sx,sy,1,sx,sy,r*3.2);
      halo.addColorStop(0,night?"#baf5ff85":"#fffac8");halo.addColorStop(1,"#fff9cf00");
      oval(halo,sx,sy,r*3.2,r*3.2);oval("#fffad6",sx,sy,r,r);
      if(night)oval("#244b7e",sx+r*.36,sy-r*.24,r*.83,r*.83);
      // Distant ridges, with separate illuminated rock faces.
      for(let j=0;j<2;j++){
        const base=H*(j===0?.82:.91);
        for(let x=-42;x<W+60;){
          const size=H*(.25+rand()*.31),peak=x+size*(.65+rand()*.7);
          const top=base-size*(Math.abs(peak/W-.5)+.56);
          const left=night?["#32568a","#234475"][j]:["#98bbcf","#608fb3"][j];
          const right=night?["#254578","#122d59"][j]:["#719cc2","#3b6f99"][j];
          const snow=night?["#96bddb","#a9d6f2"][j]:["#edf9ff","#fff9eb"][j];
          shape(left,x-size*.24,base,peak-size*.5,top+size*.32,peak,top,peak+size,base);
          shape(right,peak,top,peak+size*.35,top+size*.21,peak+size*1.54,base,peak-size*.25,base,peak+size*.05,top+size*.4);
          shape(snow,peak-size*.68,top+size*.43,peak,top,peak+size*.35,top+size*.21,peak+size*.61,top+size*.39,peak+size*.25,top+size*.28,peak+size*.13,top+size*.37,peak,top+size*.11,peak-size*.26,top+size*.4,peak-size*.27,top+size*.24);
          x+=size*(.82+rand()*.62);
        }
      }
      const shore=H*.86;
      box(0,shore,W,H-shore+2,grad(shore,H,night?["#21547c","#396f9e"]:["#fcd5ae","#5fadc9"]));
      for(let i=0;i<W*.24;i++)box(rand()*W,shore+rand()*H*.14,rand()*12+1,1,night?"#9cdbff5e":"#fffbe6aa");
      for(let i=0;i<78;i++){
        const x=W*(.34+rand()*.28),height=(.016+rand()*.084)*H;
        box(x,shore-height,2+rand()*4,height+1,night?"#102641":"#416a86");
        if(i%3===0)box(x+1,shore-height+1,1,2,"#ffe2a3");
      }
      box(W*.475,shore-H*.15,2,H*.15,"#294962");box(W*.475-3,shore-H*.125,8,3,night?"#ffba73":"#325770");
      for(let i=0;i<W;i+=2){
        const factor=Math.abs(i/W-.5);
        const size=Math.pow(factor,2)*H*(.47+rand()*.85);
        box(i,H-size,2,size+2,night?"#12324e":"#22617a");
      }
      c=ctx;
    }
    function pine(x,y,s,type){
      if(x< -s*.4||x>w+s*.4)return;
      c.save();c.translate(Math.round(x),Math.round(y));c.scale(s/48,s/48);
      const base=night?"#0d2140":"#113c50",green=night?"#143b54":"#175c5c";
      const blue=night?"#5689bb":"#90c1d9",light=night?"#addafa":"#fbffff";
      box(-2,-16,4,17,base);
      for(let j=3;j>=0;j--){
        const n=6+j*2.5+type,k=-48+j*9;
        shape(base,0,k,-n-1,k+15,-n*.45,k+15,-n*.65,k+19,0,k+16,n*.53,k+20,n*.4,k+16,n,k+18);
        shape(green,0,k,-n,k+15,-n*.1,k+12,n*.6,k+15);
        shape(blue,0,k-1,-n,k+12,-n*.5,k+10,-n*.34,k+13,-1,k+10,n*.68,k+14,n*.55,k+11,n*.94,k+12);
        shape(light,0,k-1,-n,k+12,-n*.58,k+9,-n*.41,k+10,0,k+6,n*.45,k+10);
      }
      c.restore();
    }
    function gem(x,y,r){
      const x0=Math.round(x),y0=Math.round(y);
      c.save();c.translate(x0,y0);c.scale(r/9,r/9);
      shape("#714420",0,-11,3,-4,10,-3,5,2,6,9,0,6,-6,9,-5,2,-10,-3,-3,-4);
      shape("#ffbd27",0,-9,2,-3,8,-2,4,1,5,7,0,4,-5,7,-4,1,-8,-2,-2,-3);
      shape("#fff5ae",0,-8,1,-2,-4,0,-7,-2,-2,-2);
      box(-2,-3,2,4,"#fffde9");c.restore();
    }
    function rider(x,y,s,lean){
      const dark="#111b2e",yellow="#ffe624",gold="#c4900c";
      c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
      if(lean<-.05)c.scale(-1,1);
      const bend=Math.abs(lean);
      oval(night?"#15336983":"#356ba05c",3,2,28,4);
      c.save();c.rotate(-.055-bend*.12);
      shape("#141e32",-25,-4,-19,-2,17,-3,24,-6,28,-5,26,-1,21,1,-19,3,-25,1,-28,-3);
      line("#6fc3d6",-21,2,21,0,1);
      c.restore();
      const hip=4*bend,waist=-22+3*bend;
      // The knees flex independently above fixed boot centres; shoulders follow the edge.
      shape(dark,hip-9,waist-2,hip+8,waist-2,17,-13,14,-4,6,-4,7,-11,hip,-15,-7,-9,-8,-3,-17,-3,-15,-14);
      shape("#2b4154",hip-9,waist,-2,-16,-12,-12,-14,-6,-14,-14);
      shape("#2e4154",5,-17,12,-15,14,-11,11,-8,11,-13);
      for(const a of [-13,11]){
        box(a-4,-7,9,6,dark);box(a-3,-6,7,4,"#b8d5e1");box(a-3,-6,5,2,"#f9f6ee");
        box(a-5,-3,12,2,"#f4f4ed");box(a-1,-4,2,3,"#63738c");
      }
      c.translate(hip,waist);c.rotate(.046+bend*.46);
      shape(dark,-7,-21,6,-22,12,-18,16,-11,24,-7,24,-1,12,-5,9,-8,11,1,-10,2,-10,-8,-15,-4,-23,-4,-24,-10,-16,-13,-13,-19);
      shape(yellow,-9,-19,6,-20,11,-17,15,-10,21,-8,19,-4,12,-7,8,-12,9,-1,-9,0,-8,-11,-15,-6,-20,-6,-20,-10,-15,-11);
      shape(gold,-10,-12,-7,-9,-8,-2,9,-4,9,-1,-9,0);
      shape("#fffca0",7,-19,11,-17,15,-10,12,-11);
      box(-24,-10,5,6,dark);box(20,-7,6,6,dark);
      shape("#102034",-8,-19,0,-22,7,-18,6,-6,4,-4,-7,-5,-9,-9);
      shape("#344453",-6,-17,1,-19,5,-17,3,-14,-6,-14);
      box(-6,-12,9,6,"#1c2c3b");box(-5,-10,5,1,"#597080");
      shape("#ffef58",-9,-22,-4,-25,6,-25,10,-21,6,-17,-5,-17);
      c.translate(0,-26);c.rotate(-.3*bend);
      shape(dark,-9,-2,-7,-7,-3,-10,4,-10,9,-6,10,1,7,7,0,9,-7,6,-9,3);
      shape("#303c50",-7,-3,-5,-7,-2,-8,4,-8,7,-6,3,-6,-2,-7);
      box(-8,0,15,2,"#546073");box(-6,0,3,1,"#efe5cb");
      shape("#0c1228",2,-3,10,-3,11,2,8,5,3,4);
      shape("#9c75ed",3,-2,10,-2,9,2,6,3,4,2);box(5,-1,4,1,"#f2b7fd");box(4,0,2,2,"#5f68d8");
      c.restore();
    }
    function project(x,gap){
      const k=30/(30+gap);
      return [w*(.5+(x-position*.24)*.44*k),skyline+(h*.809-skyline)*k,k];
    }
    function drawGate(i){
      const gap=gateZ(i)-distance;
      if(gap>164||gap< -9)return;
      const [x,y,k]=project(course[i],gap),width=w*.44*half*k;
      const size=Math.min(h*.243,w*.21)*k;
      const color=results[i]===true?"#12a481":i%2?"#1462bd":"#dc3c35";
      const lw=Math.max(1,size*.05);
      for(const side of [-1,1]){
        const px=x+side*width;
        line("#4284b26b",px,y,px-size*.38,y+size*.04,lw*.75);
        box(px-lw*.5,y-size,lw,size,"#19374e");
        box(px-lw*.42,y-size*.92,lw*.69,size*.9,"#fff5cf");
        for(let n=0;n<3;n++)box(px-lw*.45,y-size*(.19+n*.19),lw*.95,lw*1.6,color);
        const tip=px+side*.36*size,low=y-size*.66;
        shape(color,px,y-size,tip,y-size*.95,tip-side*size*.09,y-size*.82,tip,y-size*.69,px,low);
        line("#fff2db",px,y-size*.87,tip-side*size*.12,y-size*.85,Math.max(1,lw*.7));
        oval(color,px,y-size,lw*.9,lw*.9);
      }
      if(i>=gate){
        oval("#ffcc545e",x,y-1,Math.max(1,width*.77),k*3);
        const r=Math.max(3,Math.min(12,size*.17));
        gem(x,y-size*.53+(practice||motion.matches?0:Math.sin(tick*3)*k*1.5),r);
      }
    }
    function draw(){
      if(!dialog.open||!w)return;
      c=ctx;c.imageSmoothingEnabled=false;
      c.drawImage(land,-30-Math.round(position*9),0);
      const slope=night?["#5b91c3","#8eb8e5","#bad4f5"]:["#afe1ef","#f3fcff","#fffdf4"];
      box(0,skyline,w,h-skyline,grad(skyline,h,slope));
      const l=project(-1.05,-10),r=project(1.05,-10);
      const bank=night?"#335b966e":"#73b4d671";
      shape(bank,0,skyline,w*.49,skyline,l[0],l[1],0,h);
      shape(bank,w,skyline,w*.51,skyline,r[0],r[1],w,h);
      for(let i=0;i<90;i++){
        const gap=((i*17.13+400-distance)%92)-8;
        const a=project(((i*67)%109-54)/44,gap),b=project(((i*67)%109-54)/44,gap+1.2);
        line(i%3===0?"#ffffff99":"#41729c2e",a[0],a[1],b[0],b[1],Math.max(.6,a[2]));
      }
      // Far trees first. Ridges move slowly while the nearby tree line passes quickly.
      for(let i=32;i>=0;i--){
        const index=Math.floor(distance/6.5)+i-1,gap=index*6.5-distance;
        if(gap< -10)continue;
        for(const side of [-1,1]){
          const n=(index+100)*73+side*37;
          const [px,py,k]=project(side*(1.09+Math.abs(n%19)*.021),gap);
          const size=Math.min(h*.5,w*.42)*k*(.7+Math.abs(n%7)*.081);
          oval(bank,px,py,size*.32,size*.05);
          pine(px,py,size,n%2);
        }
      }
      // The final banner becomes visible beyond the last pair of poles.
      const end=gateZ(total-1)+19-distance;
      if(end<95&&end>=0){
        const [x,y,k]=project(0,end),len=w*.78*k,ht=h*.28*k;
        box(x-len/2,y-ht,3,ht,"#223a56");box(x+len/2,y-ht,3,ht,"#223a56");
        for(let i=0;i<24;i++)for(let j=0;j<3;j++)box(x-len/2+len*i/24,y-ht+j*ht*.085,len/24+1,ht*.09+1,(i+j)%2===0?"#1a344d":"#fff7de");
      }
      for(let i=total-1;i>=0;i--)drawGate(i);
      const [rx,ry]=project(position,0);
      if(!practice){
        for(let j=0;j<trail.length-1;j++){
          const a=trail[j],b=trail[j+1];
          if(a[1]<distance-8.7)continue;
          const u=project(a[0],a[1]-distance),v=project(b[0],b[1]-distance);
          line(night?"#6897cc":"#a3c9df",u[0],u[1],v[0],v[1],2);
          line("#faffff",u[0]+2,u[1],v[0]+2,v[1],1.7);
        }
      }
      const scale=Math.min(h/285,w/218);
      rider(rx,ry,scale,yaw);
      if(scene==="running"&&!practice&&Math.abs(yaw)>.18){
        for(let i=0;i<21;i++){
          const p=(tick*2+i*.37)%1;
          box(rx-Math.sign(yaw)*(11+p*(19+i%8))*scale,ry+(p*11-Math.sin(p*Math.PI)*(i%7)*1.8)*scale,1+i%2,1+i%2,"#ffffffed");
        }
      }
      const side=position>.42?-1:1, sz=Math.round(25*scale);
      c.imageSmoothingEnabled=true;
      c.drawImage(actor,Math.round(rx+side*38*scale-sz*.5),Math.round(ry-43*scale+(motion.matches||practice?0:Math.sin(tick*3)*2)),sz,sz);
      c.imageSmoothingEnabled=false;
      for(let i=0;i<42;i++){
        const y=((i*47)+(practice?0:tick*(9+i%8)))%h;
        box((i*139+Math.sin(i)*34+w)%w,y,i%6?1:2,i%6?1:2,"#ffffffad");
      }
    }
    function resize(){
      if(!dialog.open)return;
      const bounds=view.getBoundingClientRect();
      w=view.width=Math.max(200,Math.round(bounds.width*.68));
      h=view.height=Math.max(158,Math.round(bounds.height*.68));
      skyline=Math.round(h*.37);backdrop();draw();
    }
    function updatePal(){
      const s=guide.state(),id=s.buddy>=0?s.buddy:4+Number(s.night);
      night=s.night;guide.draw(actor,id);guide.draw(q(".sc-pal"),id);
      q(".sc-say b").textContent=s.names[id];
      if(dialog.open)resize();
    }
    function hud(){
      q(".sc-count").textContent="★ "+score+" / "+total;
      q(".sc-best").textContent=best===null?t("Goal 5","目标 5"):t("Best ","最佳 ")+best;
      q(".sc-dots").innerHTML=Array.from({length:total},(_,i)=>'<i class="'+(results[i]===true?"hit":results[i]===false?"miss":i===gate?"here":"")+'"></i>').join("");
    }
    const routeHint=()=>t("Gate ","第 ")+(gate+1)+t(" · "," 道旗门 · ")+(course[gate]<-.26?t("Left","左侧"):course[gate]>.26?t("Right","右侧"):t("Centre","中间"));
    function controls(){
      const on=scene==="running",paused=scene==="paused",finished=scene==="finished";
      dialog.dataset.state=scene;
      pause.hidden=!on||practice;pause.textContent=t("Pause","暂停");
      pad.hidden=!on;start.hidden=on&&!practice;
      mode.hidden=on||paused;
      mode.textContent=practice?t("Switch to downhill","切换速降"):t("Untimed mode","逐旗练习");
      start.textContent=paused?t("Resume","继续滑行"):finished?t("Ride again","再滑一次"):on?t("Pass gate","过旗"):t("Drop in","出发");
      if(!finished)say.textContent=paused?t("Your run is paused.","已暂停，雪道还在等你。"):
        on?(practice?routeHint()+t(". Pick a lane, then pass.", "。左右选道，再点过旗。"):t("Drag to carve or hold ← →. Ride between the flags!","拖动转弯，或按住左右键。穿过两面旗！")):
        practice?t("No timer. Choose a lane for each gate. Five stars earn a summit flag.","不限时，逐次选道。八道旗门中通过五道，山顶就会升旗。"):
        t("Carve between the flags. Collect five stars to raise the summit flag.","穿过旗门收集星星。八道里通过五道，就能在山顶升旗。");
      hud();
    }
    function stop(){
      cancelAnimationFrame(frames);frames=0;held=0;drag=null;target=null;stamp=0;
    }
    function reset(){
      stop();scene="ready";score=gate=combo=tick=pulse=position=speed=0;yaw=.17;
      distance=8;results=[];trail=[];call.hidden=true;
      const gates=[-.46,.13,.58,-.22,-.62,.18,.59,-.39];
      const header=q(".sc-header span");
      if(practice){
        header.textContent=t("NORTH SHORE  /  PRACTICE","北岸雪山 · 逐旗练习");
        course=gates.map(x=>(run%2?-1:1)*(x<-.26?-.56:x>.26?.56:0));
      }else{
        // Every timed retry on this local date has the same gates. Never move them mid-run.
        const now=new Date(),month=now.getMonth(),date=now.getDate();
        const day=Date.UTC(now.getFullYear(),month,date)/86400000;
        const label=zh?(month+1)+"月"+date+"日":now.toLocaleDateString("en-US",{month:"short",day:"numeric"});
        header.textContent=t("NORTH SHORE  /  ","今日雪道 · ")+label;
        if(day%4>=2)gates.reverse();
        course=gates.map((x,i)=>x*(day%2?-1:1)*(1-((day+i*3)%7)*.02));
      }
      controls();draw();
    }
    function finish(){
      stop();scene="finished";call.hidden=false;
      const before=best;
      best=Math.max(score,best??0,read()??0);
      try{localStorage.setItem(key,String(best))}catch{}
      const high=score>=5;
      call.textContent=high?t("Summit flag raised!","山顶升旗！"):t("Finish!","抵达终点！");
      controls();
      say.textContent=t("You cleared ","你穿过了 ")+score+t(" of 8 gates. "," / 8 道旗门。")+
        (high?t("Look for your flag above the harbour.","回海港看看，雪峰上有一面属于你的旗。"):t("Aim for five to leave your flag.","再试试，通过五道就能留下你的旗。"));
      if(before!==null&&score>before)call.textContent=t("New personal best!","新的个人纪录！");
      window.dispatchEvent(new Event("portfolio:snow"));
      draw();start.focus({preventScroll:true});
    }
    function pass(){
      const good=Math.abs(course[gate]-position)<=half;
      results.push(good);score+=Number(good);combo=good?combo+1:0;gate++;
      pulse=.72;call.hidden=false;
      call.textContent=good?combo>1?t("Streak × ","连过 × ")+combo:"★ +1":t("Missed","擦肩而过");
      hud();
      if(gate===total&&practice)return finish();
      if(practice){distance=gateZ(gate)-21;controls();draw()}
    }
    function step(time){
      if(scene!=="running"||practice)return;
      const dt=stamp?Math.min(.065,(time-stamp)/1000):0;stamp=time;tick+=dt;
      if(pulse>0){pulse-=dt;if(pulse<=0)call.hidden=true}
      const desired=target===null?held*1.18:clamp((target-position)*8,-1.66,1.66);
      speed+=(desired-speed)*(1-Math.exp(-12*dt));
      position=fit(position+speed*dt);
      yaw+=(fit(speed*.91)-yaw)*(1-Math.exp(-9*dt));
      distance+=(11.8+gate*.5)*dt;
      trail.push([position,distance]);
      while(trail.length>1&&trail[0][1]<distance-10)trail.shift();
      if(gate<total&&distance>=gateZ(gate))pass();
      if(distance>=gateZ(total-1)+17)return finish();
      draw();frames=requestAnimationFrame(step);
    }
    function pauseRun(){
      if(scene!=="running"||practice)return;
      stop();scene="paused";call.hidden=false;call.textContent=t("Paused","暂停中");
      controls();start.focus({preventScroll:true});
    }
    function launch(){
      if(scene==="running"){if(practice)pass();return}
      if(scene==="finished"){run++;reset()}
      call.hidden=true;scene="running";
      if(practice)distance=gateZ(gate)-21;
      controls();draw();
      if(!practice){frames=requestAnimationFrame(step);pause.focus({preventScroll:true})}
    }
    function steer(dir){
      if(scene!=="running")return;
      target=null;
      if(practice){
        position=clamp(position+dir*.56,-.56,.56);yaw=dir*.43;
        say.textContent=routeHint()+t(". Your lane: ","。当前")+(position<0?t("left","左道"):position>0?t("right","右道"):t("centre","中道"));
        call.hidden=true;draw();
      }else held=dir;
    }
    function aim(e){
      const r=view.getBoundingClientRect();
      const x=fit(((e.clientX-r.left)/r.width-.5)/.3344);
      if(practice){
        position=x<-.28?-.56:x>.28?.56:0;call.hidden=true;draw();
      }else{target=x;held=0}
    }
    view.onpointerdown=e=>{
      if(e.button!==0||scene!=="running")return;
      view.setPointerCapture(e.pointerId);drag=e.pointerId;aim(e);
    };
    view.onpointermove=e=>{if(drag===e.pointerId&&scene==="running")aim(e)};
    view.onlostpointercapture=()=>{drag=null};
    for(const b of pad.children){
      b.onpointerdown=e=>{if(e.button===0){b.setPointerCapture(e.pointerId);steer(+b.dataset.dir)}};
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{held=0};
      b.onclick=e=>{
        if(e.detail===0){
          steer(+b.dataset.dir);
          if(!practice){held=0;target=fit(position+Number(b.dataset.dir)*.45)}
        }
      };
    }
    const keyDir=e=>({ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1})[e.code];
    dialog.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(keyDir(e)){
        e.preventDefault();
        if(!e.repeat)steer(keyDir(e));
      }else if(e.code==="KeyP"&&!e.repeat){
        if(scene==="running")pauseRun();else if(scene==="paused")launch();
      }
    };
    dialog.onkeyup=e=>{if(keyDir(e)===held)held=0};
    start.onclick=launch;pause.onclick=pauseRun;
    mode.onclick=()=>{practice=!practice;reset();start.focus({preventScroll:true})};
    q(".sc-close").onclick=()=>dialog.close();
    dialog.onclose=()=>{
      stop();scene="ready";
      if(location.hash==="#snowcap"){
        try{history.replaceState(history.state,"",location.pathname+location.search)}catch{}
      }
      from?.focus({preventScroll:true});
    };
    dialog.onclick=e=>{if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    }};
    window.addEventListener("blur",pauseRun);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseRun()});
    motion.addEventListener("change",()=>{if(motion.matches)pauseRun()});
    new ResizeObserver(resize).observe(view);
    window.addEventListener("portfolio:progress",()=>{if(dialog.open)updatePal()});
    return {
      clear(){if(dialog.open)dialog.close();run=0},
      sync(){if(dialog.open){if(best===null)reset();else hud()}},
      open(trigger){
        from=trigger;practice=motion.matches;
        reset();dialog.showModal();updatePal();start.focus({preventScroll:true});
      }
    };
  }
})();
