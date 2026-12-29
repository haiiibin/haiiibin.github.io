(() => {
  "use strict";
  const guide=window.harbourGuide, art=window.portfolioArt;
  if(!guide||!art)return;
  const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
  const root=new URL("./",document.currentScript.src);
  const count=items=>items.filter(Boolean).length;
  const shellNames=["Tide","Coral","Frost"];
  const glyphs={
    briefcase:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 12q10 4 20 0m-10 1v3"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5zM12 1v3m0 16v3M1 12h3m16 0h3"/>',
    bag:'<path d="M9 6V3h6v3M5 10a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v11H5zM5 13H3v6h2m14-6h2v6h-2M9 10h6m-7 5h8v6H8z"/>',
    book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l3 .5M6 13l3 .5M15 9.5l3-.5"/>',
    stamp:'<path d="M3 16h18v4H3zM6 16v-3l4-2-1-5a3 3 0 1 1 6 0l-1 5 4 2v3M5 22h14"/>',
    star:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',
    letter:'<path d="M2 5h20v14H2zM2 6l10 8L22 6"/>'
  };
  all("[data-icon]").forEach(i=>{
    i.setAttribute("aria-hidden","true");
    i.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20">'+glyphs[i.dataset.icon]+'</svg>';
  });

  // Only greet a visitor arriving at the front door. Section and guide links go straight through.
  const welcome=$(".welcome");
  const lastStop="allen.island-stop.v1";
  const remember=stop=>{
    try{localStorage.setItem(lastStop,stop)}catch{}
  };
  // Only remember island locations. Never store visited URLs, text, or contact information.
  if(welcome)document.addEventListener("click",e=>{
    const match=e.target.closest(".st-invite,.st-game,.peak-key,.peak-pass,.peak-route,#snowcap-run,.atlas-start,#careers,#skills,#skill-challenge,#project-map,#writing,#how-i-work,#open-source,.cove-play");
    if(!match)return;
    if(match.matches(".st-invite,.st-game"))remember("stars");
    else if(match.matches(".peak-key,.peak-pass,.peak-route,#snowcap-run"))remember("snow");
    else if(match.matches(".atlas-start,#careers"))remember("quests");
    else if(match.matches("#skills,#skill-challenge"))remember("skills");
    else if(match.matches(".cove-play"))remember("gifts");
    else remember(match.id);
  },true);
  function destination(s){
    let last="";
    try{last=localStorage.getItem(lastStop)||""}catch{}
    const cn=welcome.lang==="zh"||document.documentElement.lang.startsWith("zh");
    const pick=(en,zh,selector)=>[cn?zh:en,()=>$(selector)?.click()];
    const paths={
      stars:pick("Star hunt","继续寻星",".st-invite"),
      snow:pick("Snowcap","去雪山",".peak-key"),
      quests:pick("Quests","职业挑战",".atlas-start"),
      gifts:pick("Play together","一起玩",".cove-play")
    };
    if(Object.prototype.hasOwnProperty.call(paths,last))return paths[last];
    if(/^stop-[0-5]$/.test(last)){
      const n=s.stamps.findIndex(v=>!v);
      return pick(n<0?"Revisit":"Next stop",n<0?"重游小岛":"下一站","#"+(n<0?last:"stop-"+n)+" .trail-stop");
    }
    if(["skills","project-map","writing","how-i-work","open-source"].includes(last)){
      return [cn?"接着逛":"Continue",()=>{location.hash=last}];
    }
    if(["1","2"].includes($(".vista").dataset.stars))return paths.stars;
    return paths.gifts;
  }
  let returning=false;
  function greet(){
    if(!welcome||location.hash||$("dialog[open]"))return;
    const key="harbour.welcome.v1";
    try{
      returning=guide.state().buddy>=0&&localStorage.getItem("allen.pal-rest.v1")!=="1";
      if(sessionStorage.getItem(key)&&!returning)return;
      sessionStorage.setItem(key,"seen");
    }catch{
      if(performance.getEntriesByType("navigation")[0]?.type!=="navigate")return;
    }
    if(navigator.language.startsWith("zh")){
      welcome.lang="zh";
      $("#welcome-question").textContent="想先看看什么？";
      $(".explore span").textContent="随便看看";
      $(".view-resume span").textContent="看职业履历";
    }
    welcome.hidden=false;
    $(".explore").onclick=event=>{
      welcome.hidden=true;
      $(".start").focus({preventScroll:true});
      // The star trail also dismisses the welcome programmatically.
      if(returning&&event.isTrusted&&guide.state().buddy>=0){
        destination(guide.state())[1]();
        return;
      }
      const vista=$(".vista");
      vista.classList.add("greeted");
      $(".vista .ridge canvas").addEventListener("animationend",()=>vista.classList.remove("greeted"),{once:true});
    };
    window.addEventListener("pageshow",event=>{
      if(event.persisted)welcome.hidden=true;
    });
  }

  const party=$(".party");
  if(party)for(let i=0;i<6;i++)party.append(document.createElement("canvas"));
  all("[data-book]").forEach(button=>{
    button.setAttribute("aria-haspopup","dialog");
    button.setAttribute("aria-controls","field-notes");
    button.onclick=()=>guide.open(button,button.dataset.book);
  });
  all(".wild").forEach(button=>{
    button.setAttribute("aria-haspopup","dialog");
    button.onclick=()=>guide.meet(button,Number(button.dataset.friend));
  });
  const brand=$(".brand .mark canvas"), mail=$(".post-office canvas");
  const dot=document.createElement("canvas");
  dot.width=40;dot.height=36;dot.setAttribute("aria-hidden","true");
  $(".chat-head").prepend(dot);
  const icons=[0,1,2].map(()=>{const c=document.createElement("canvas");c.width=15;c.height=13;return c});
  function paintShell(el,index){
    el.getContext("2d").clearRect(0,0,15,13);
    el.getContext("2d").drawImage(icons[index],0,0);
  }

  // Travel order follows the map from the lighthouse up to the mountain.
  // The visible résumé stays in reverse chronological order.
  const stops=[
    ["Beacon Point",1,31,85],
    ["Honey Mill",2,67,73],
    ["Cedar Library",0,26,57],
    ["Clocktower Hall",3,72,44],
    ["Signal Hill",5,30,29],
    ["Snowcap Lodge",4,69,16]
  ];
  const trail=$(".trail-map"), rows=all(".career li").reverse(), pins=[];
  let selected=-1, passport, postcardImage, postcardReady=false;
  const nextStop=state=>state.stamps.findIndex(earned=>!earned);
  // A portrait links back to its stop, including when opened from a long-form article.
  window.addEventListener("portfolio:encounter",event=>{
    const id=stops.findIndex(([,friend])=>friend===event.detail);
    if(id<0)return;
    const link=document.createElement("a");
    link.className="home-stop";
    link.textContent=stops[id][0];
    link.href=trail?"#stop-"+id:new URL("index.html#stop-"+id,root).href;
    link.setAttribute("aria-label","Visit "+stops[id][0]+" on Allen’s journey");
    link.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      if(!trail)return;
      e.preventDefault();
      const book=$("#field-notes");
      book.addEventListener("close",()=>{
        $("#panel.open .close")?.click();
        if(location.hash!==link.hash)history.pushState(null,"",link.hash);
        followStop();
      },{once:true});
      book.close();
    };
    $("#field-notes .profile .type").append(" · ",link);
  });
  function followStop(){
    const m=location.hash.match(/^#stop-([0-5])$/);
    if(!m||!trail)return;
    const id=Number(m[1]);
    arrive(id,"row");
    rows[id].querySelector(".trail-stop").focus({preventScroll:true});
  }
  function arrive(id,source){
    selected=id;
    remember("stop-"+id);
    if(guide.state().stamps[id])renderTrail(guide.state());
    else guide.stamp(id);
    const focus=source==="pin"?$(".map-page"):rows[id];
    const r=focus.getBoundingClientRect();
    if(r.bottom>innerHeight-95||r.top<70)focus.scrollIntoView({block:source==="pin"?"end":"center"});
  }
  function showMap(open){
    $(".map-page").hidden=!open;
    $(".map-toggle").setAttribute("aria-expanded",String(open));
    $(".map-toggle span").textContent=open?"Close":"Journey map";
    $(".map-toggle").setAttribute("aria-label",open?"Close island map":"Open island map and passport");
  }
  function drawMap(){
    const toggle=$(".map-toggle");
    toggle.onclick=()=>{
      const open=$(".map-page").hidden;
      showMap(open);
      if(open && $(".map-page").getBoundingClientRect().bottom>innerHeight-95){
        $("#career").scrollIntoView({block:"start"});
      }
    };
    $(".map-tag.academy").onclick=event=>{
      if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)showMap(true);
    };
    $('.navlinks a[href="#career"]').onclick=event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      showMap(false);
      selected=-1;
      renderTrail(guide.state());
    };
    showMap(false);
    rows.forEach((row,id)=>{
      const [place,friend,x,y]=stops[id];
      const pin=document.createElement("button");
      pin.type="button";pin.className="map-pin";
      pin.style.setProperty("--x",x+"%");pin.style.setProperty("--y",y+"%");
      pin.innerHTML='<span>'+(id+1)+'</span>';
      pin.setAttribute("aria-controls","stop-"+id);
      pin.onclick=()=>arrive(id,"pin");
      trail.append(pin);pins.push(pin);
      row.id="stop-"+id;
      const select=document.createElement("button");
      select.type="button";select.className="trail-stop";
      select.innerHTML='<span class="seal" aria-hidden="true"><canvas></canvas><b>'+(id+1)+'</b></span>';
      const heading=row.querySelector(".c-head"), gist=row.querySelector(".c-gist");
      const role=heading.querySelector(".c-role").textContent;
      const info=document.createElement("span");
      info.className="c-head";info.append(...heading.childNodes);
      select.append(info);
      select.onclick=()=>{
        if(selected!==id)return arrive(id,"row");
        selected=-1;
        renderTrail(guide.state());
      };
      const extra=document.createElement("div");extra.className="at-stop";extra.hidden=true;
      const encounter=document.createElement("button");
      encounter.type="button";
      extra.append(gist,encounter);
      encounter.onclick=()=>guide.meet(encounter,friend);
      row.replaceChildren(select,extra);
      select.setAttribute("aria-controls","at-"+id);extra.id="at-"+id;
      pin.title=place+" · "+role;
    });
    $(".passport").onclick=openPassport;
    $(".stop-preview button").onclick=e=>guide.meet(e.currentTarget,stops[selected][1]);
    $(".next-port").onclick=()=>{
      const id=nextStop(guide.state());
      if(id===-1)openPassport();
      else arrive(id,"pin");
    };
    $(".start").onclick=event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      showMap(true);
      const id=nextStop(guide.state());
      if(id<0)return;
      selected=id;guide.stamp(id);
      if(matchMedia("(max-width:1100px)").matches){
        event.preventDefault();
        if(location.hash!=="#career")history.pushState(null,"","#career");
        $(".map-page").scrollIntoView({block:"end"});
        $(".next-port").focus({preventScroll:true});
      }
    };
    createPassport();
  }
  function renderTrail(state){
    const n=count(state.stamps), next=nextStop(state);
    $(".passport b").textContent=n+"/6";
    $(".passport span").textContent=n===6?"Postcard":"Passport";
    $(".start span").textContent=n===6?"My journey":n?"Continue journey":"Start journey";
    $(".stop-label").textContent=selected<0?"Harbour Island":'Stop '+(selected+1)+' · Stamp collected';
    $(".stop-at").textContent=selected<0?(n===6?"All six stops visited":"Choose a landmark"):stops[selected][0];
    $(".next-port").textContent=next===-1?"View postcard":n?"Next stop":"Start at the pier";
    $(".stop-preview").hidden=selected<0;
    if(selected>=0){
      const id=stops[selected][1], row=rows[selected];
      const role=row.querySelector(".c-role").cloneNode(true);
      $(".stop-preview b").replaceChildren(...role.childNodes);
      $(".stop-preview div > span").textContent=row.querySelector(".c-date").textContent;
      $(".stop-preview button span").textContent=(state.friends[id]?"Visit ":"Meet ")+state.names[id];
      guide.draw($(".stop-preview canvas"),id);
    }
    pins.forEach((pin,id)=>{
      const row=rows[id], [,friend]=stops[id], here=id===selected, stamped=state.stamps[id];
      pin.classList.toggle("stamped",stamped);
      pin.setAttribute("aria-pressed",String(here));
      pin.setAttribute("aria-label",pin.title+(stamped?", visited":""));
      row.classList.toggle("stamped",stamped);
      row.querySelector(".trail-stop").setAttribute("aria-expanded",String(here));
      row.querySelector(".seal b").textContent=stamped?"✓":id+1;
      guide.draw(row.querySelector("canvas"),friend);
      row.querySelector(".at-stop").hidden=!here;
      row.querySelector(".at-stop button").textContent=(state.friends[friend]?"Visit ":"Meet ")+state.names[friend];
    });
    if(passport.open)renderPassport(state);
  }
  function createPassport(){
    passport=window.portfolioDialog();
    passport.classList.add("passport-book");passport.setAttribute("aria-labelledby","passport-title");
    passport.innerHTML=`
      <div class="passport-in">
        <div class="book-head"><span class="kicker">Harbour Island</span><button class="dismiss" aria-label="Close passport">×</button></div>
        <h2 id="passport-title" class="world-title">My passport</h2>
        <p class="pass-note"></p>
        <div class="pass-grid"></div>
        <div class="souvenir" hidden>
          <canvas width="1536" height="1024" aria-label="Sunset at Harbour Island with your travelling companion" role="img"></canvas>
          <div class="pass-foot"><span role="status"></span><button class="save-post" type="button">Save postcard</button></div>
        </div>
      </div>`;
    document.body.append(passport);
    passport.querySelector(".dismiss").onclick=()=>passport.close();
    passport.addEventListener("click",e=>{if(e.target===passport)passport.close()});
    stops.forEach(([place],id)=>{
      const stamp=document.createElement("button");
      stamp.type="button";
      stamp.innerHTML='<canvas aria-hidden="true"></canvas><strong>'+place+'</strong><span></span>';
      stamp.onclick=()=>{passport.close();arrive(id,"row");rows[id].querySelector("button").focus({preventScroll:true})};
      passport.querySelector(".pass-grid").append(stamp);
    });
    $(".save-post").onclick=()=>{
      if(!postcardReady)return;
      const a=document.createElement("a");
      a.download="harbour-island.png";a.href=$(".souvenir canvas").toDataURL("image/png");a.click();
    };
  }
  function openPassport(){
    passport.showModal();passport.scrollTop=0;renderPassport(guide.state());
  }
  function renderPassport(state){
    const n=count(state.stamps),done=n===6;
    $("#passport-title").textContent=done?"A sunset to take home":"My passport";
    $(".pass-note").textContent=done?"All six stamps collected. Change your companion in the field guide to make another postcard.":
      n+" of 6 stops visited. Collect all six stamps for a sunset postcard."+(state.canSave?"":" Progress lasts for this page only.");
    all(".pass-grid button").forEach((button,id)=>{
      guide.draw(button.querySelector("canvas"),stops[id][1]);
      button.classList.toggle("earned",state.stamps[id]);
      button.querySelector("span").textContent=state.stamps[id]?"✓ Visited":"Visit stop "+(id+1);
    });
    $(".souvenir").hidden=!done;
    if(!done)return;
    $(".save-post").disabled=true;
    if(!postcardImage){
      postcardImage=new Image();
      postcardImage.onload=()=>{postcardReady=true;if(passport.open)renderPassport(guide.state())};
      postcardImage.onerror=()=>{
        $(".pass-foot span").textContent="The picture didn’t load. Reopen your passport to try again.";
        postcardImage=null;
      };
      postcardImage.src=new URL("sunset.webp",root).href;
    }
    if(!postcardReady)return;
    const paper=$(".souvenir canvas"), c=paper.getContext("2d"), b=state.buddy;
    const traveller=document.createElement("canvas");
    if(b===-1){
      traveller.width=40;traveller.height=36;art.dot(traveller,false,false,null,true);
    }else guide.draw(traveller,b);
    const name=b===-1?"Dot":state.names[b];
    c.drawImage(postcardImage,0,0,paper.width,paper.height);
    c.fillStyle="#fff1c6";c.font="italic 48px Georgia,serif";c.fillText("Greetings from",74,102);
    c.font="bold 86px Georgia,serif";c.fillText("Harbour Island",70,194);
    c.fillStyle="#38183075";c.beginPath();c.ellipse(1160,916,125,17,0,0,Math.PI*2);c.fill();
    c.imageSmoothingEnabled=b!==-1;
    const height=280*traveller.height/traveller.width;
    c.drawImage(traveller,1020,925-height,280,height);
    c.strokeStyle="#ffefc4";c.lineWidth=10;c.strokeRect(9,9,1518,1006);
    $(".pass-foot span").textContent="Travelling with "+name;
    $(".save-post").disabled=false;
  }
  function paint(){
    const state=guide.state(), n=count(state.friends), time=Number(state.night);
    if(welcome&&!welcome.hidden){
      const canvas=welcome.querySelector("canvas");
      if(returning&&state.buddy>=0){
        guide.draw(canvas,state.buddy);
        const name=state.names[state.buddy];
        const cn=welcome.lang==="zh"||document.documentElement.lang.startsWith("zh");
        $("#welcome-question").textContent=cn?name+" 在等你！":name+" missed you!";
        $(".explore span").textContent=destination(state)[0];
        welcome.classList.add("reunion");
      }else{
        art.dot(canvas,state.night,true);
        if(returning){welcome.hidden=true;returning=false}
      }
    }
    for(const c of [brand,mail,dot])if(c)art.dot(c,state.night,false,null,n===6&&count(state.shells)===3);
    $(".guide-key b").textContent=n+"/6";
    $(".guide-key").setAttribute("aria-label","Field guide, "+n+" of 6 friends");
    // Day and night visitors swap habitats. Keep the chosen companion on the main path.
    const lineup=[time,2+time,4+time];
    if(state.buddy!==-1){
      const pos=Math.floor(state.buddy/2);lineup[pos]=lineup[0];lineup[0]=state.buddy;
    }
    all(".wild").forEach(button=>{
      const region=Number(button.dataset.resident);
      const id=button.closest(".vista")?lineup[region]:region*2+time;
      guide.draw(button.querySelector("canvas"),id);
      button.dataset.friend=id;
      const trait=button.closest(".skill-party article")?.querySelector(".trait");
      if(trait)trait.textContent=state.names[id]+" · "+art.friends[id][1];
      button.title=(state.friends[id]?"Visit ":"Meet ")+state.names[id];
      button.setAttribute("aria-label",button.title);
    });
    art.shells(icons,[true,true,true],state.night);
    all(".quest").forEach(q=>{
      const id=Number(q.dataset.book);
      paintShell(q.querySelector("canvas"),id);
      q.querySelector("span").textContent=(state.shells[id]?"✓ ":"Earn ")+shellNames[id]+" shell";
      q.classList.toggle("collected",state.shells[id]);
    });
    if(trail){
      if(selected>=0&&!state.stamps[selected])selected=-1;
      all(".party canvas").forEach((canvas,j)=>{
        guide.draw(canvas,j);canvas.classList.toggle("known",state.friends[j]);
        canvas.title=state.names[j];
      });
      $(".party-count").textContent=n+"/6 friends";
      paintShell($(".shell-count canvas"),0);
      $(".shell-count span").textContent=count(state.shells)+"/3 shells";
      renderTrail(state);
    }
  }
  if(trail)drawMap();
  document.documentElement.classList.add("island-ready");
  window.addEventListener("portfolio:progress",paint);
  greet();
  delete document.documentElement.dataset.arrival;
  paint();
  if(trail){
    window.addEventListener("hashchange",followStop);
    followStop();
  }
})();
