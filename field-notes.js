(() => {
  "use strict";
  const art = window.portfolioArt, cases = window.portfolioCases;
  const dock = document.querySelector(".chat-dock");
  if (!dock || !art || !cases || !document.createElement("canvas").getContext("2d")) return;
  const base = new URL("./", document.currentScript.src);
  const book = document.createElement("dialog");
  book.id = "field-notes";
  book.setAttribute("aria-label", "Field notes and harbour friends");
  book.innerHTML = `
  <section class="folio" aria-label="Allen Yu’s field notes" lang="en">
    <header class="mast">
      <div class="tabs" role="group" aria-label="Notebook views">
        <button class="read-notes" type="button" aria-pressed="true">Field notes</button>
        <button class="dex" type="button" aria-pressed="false">Friends <span>0/6</span></button>
      </div>
      <div class="inventory">
        <button class="clock" type="button" aria-label="Switch to night">
          <svg class="moon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.6 14.2A9.1 9.1 0 0 1 9.8 3.4a9 9 0 1 0 10.8 10.8Z"/></svg>
          <svg class="sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>
        </button>
        <button class="quit" type="button" aria-label="Close field notes">×</button>
      </div>
    </header>
    <div class="panorama">
      <canvas class="water" width="300" height="84" role="img" aria-label="A pixel-art Vancouver harbour with snowy mountains, a lighthouse and a wooden pier"></canvas>
      <button type="button" class="scout">
        <canvas class="brush" width="44" height="21" aria-hidden="true"></canvas>
        <span>Search grass</span>
      </button>
      <button type="button" class="sidekick" hidden><canvas width="28" height="28" aria-hidden="true"></canvas></button>
      <button type="button" class="dot" aria-controls="dot-hint" aria-expanded="false" aria-label="Ask Dot the sea otter for a hint">
        <canvas class="sprite" width="40" height="36" aria-hidden="true"></canvas><span class="dot-mark" aria-hidden="true">?</span>
      </button>
      <button type="button" class="tide-egg" aria-label="Check the egg"><canvas width="24" height="24" aria-hidden="true"></canvas></button>
      <div id="dot-hint" class="tip" hidden><b>DOT</b><span></span></div>
      <div class="toast" role="status" hidden></div>
    </div>
    <div class="cases">
    <div class="nav" role="group" aria-label="Choose a field note">
      <button type="button" aria-pressed="true"><span>01</span>Optum</button>
      <button type="button" aria-pressed="false"><span>02</span>Sales file</button>
      <button type="button" aria-pressed="false"><span>03</span>Bus routes</button>
    </div>
    <div class="entry">
      <div class="type"></div>
      <h2></h2>
      <p class="story" aria-live="polite"></p>
      <div class="totals">
        <div class="numbers" aria-live="polite">
          <div><span></span><strong></strong></div>
          <div><span></span><strong></strong></div>
        </div>
        <div class="actions">
          <button type="button" aria-pressed="false"></button>
          <button type="button" aria-pressed="false" hidden></button>
        </div>
      </div>
      <div class="case-foot">
        <a class="source"></a>
        <div class="inventory">
          <div class="finds" aria-hidden="true"><canvas width="15" height="13"></canvas><canvas width="15" height="13"></canvas><canvas width="15" height="13"></canvas></div>
          <span class="count" aria-live="polite"></span>
        </div>
      </div>
    </div>
    </div>
    <div class="friends" hidden>
      <div class="guide-list">
        <p class="type">Harbour wildlife</p>
        <h2>Who lives here?</h2>
        <p class="story">Each field note has a daytime visitor and a night visitor. Choose a silhouette to visit its habitat.</p>
        <div class="species"></div>
        <div class="case-foot">
          <span class="local-note"></span>
          <button type="button" class="erase">Clear progress</button>
        </div>
        <div class="confirm-erase" hidden>
          <span>Clear shells, friends and your companion on this device?</span>
          <button type="button" class="erase-yes">Clear all</button>
          <button type="button" class="erase-no">Keep them</button>
        </div>
      </div>
      <div class="encounter" hidden>
        <div class="portrait"><canvas width="28" height="28" aria-hidden="true"></canvas></div>
        <div class="profile">
          <div class="type"></div>
          <h2></h2>
          <p class="story"></p>
          <div class="actions">
            <button class="befriend" type="button"></button>
            <button class="secondary" type="button">View friends</button>
          </div>
        </div>
      </div>
    </div>
  </section>`;
  document.body.append(book);
  function caseData(){
    const [e,d,t,w]=cases.checks, values=cases.results();
   return [
     {type:'Financial analysis · FY2025',name:'Where did $5.48 billion go?',text:e?'One Optum business can sell to another. Removing $5.48B in internal sales brings the total back to the reported $270.62B.':'Optum’s three businesses add up to $276.10B. The annual report shows $270.62B. Can you make the two agree?',tip:'Look for a sale from one Optum business to another.',values:[[e?'After eliminations':'Sum of businesses','$'+values.billions+'B'],['Reported','$270.62B']],actions:[[e?'Undo adjustment':'Apply eliminations',e]]},
     {type:'Data quality · Sample in CAD',name:'Which edit changes total sales?',text:d&&t?'Removing the duplicate cuts sales by $305. Trimming a space moves $66.30 into East and leaves total sales unchanged.':d?'The duplicate accounted for $305. Now check what a space after “East” does to the regional total.':t?'East gains $66.30 while sales stay the same. Order 1015 still appears twice.':'Order 1015 appears twice. A different row has an extra space after “East”. Try each fix and watch the two totals.',tip:'One edit changes the row count. The other changes the group.',values:[['All sales','$'+values.all],['East','$'+values.east]],actions:[[d?'Restore row':'Remove duplicate',d],[t?'Restore space':'Trim space',t]]},
     {type:'Optimization · Precomputed scenarios',name:'What if fewer students can walk?',text:w?'Winter limits mean more students need a bus. The model’s minimum annual cost rises by $384,500 for the same 2,000 students.':'A school closes and 2,000 students need new placements. What happens to bus costs if each area limits how many students can walk in winter?',tip:'The students still need to get to school. Who now needs a bus?',values:[['Annual cost','$'+values.annual],['Change',(w?'+$':'$')+values.extra]],actions:[[w?'Remove winter limits':'Apply winter limits',w]]}
   ];
  }

  const $ = selector => book.querySelector(selector);
  const all = selector => [...book.querySelectorAll(selector)];
  const tabs = all(".nav button"), actions = all(".entry .actions button");
  const shells = all(".finds canvas"), water = $(".water"), dot = $(".sprite");
  const title = ["Optum","Sales file","Bus routes"];
  const links = [
    ["Read the analysis →","writing/optum-revenue/index.html"],
    ["Inspect the sample →","how-i-work/index.html#check-a-file"],
    ["See the model ↗","https://github.com/haiiibin/school-bus-route-optimization"]
  ];
  const shellNames = ["Tide","Coral","Frost"];
  // Each case has one daytime resident and one nocturnal resident.
  const friends = [
    ["Budskip","Meadow","It hides its ears among the leaves. Count the pairs of footprints to spot it.","Offer a clover"],
    ["Moondrift","Tide","It glides along the line where two moonlit currents meet.","Share a pearl"],
    ["Pipbee","Bloom","This little pollinator visits every flower twice, even the ones it just left.","Offer nectar"],
    ["Lumibell","Glow","Its violet bell lights up whenever a stray star falls into the bay.","Hold up a lantern"],
    ["Puffpeak","Alpine","Its springy fleece catches the first snow of the year. It hops home along the safest path.","Offer a berry"],
    ["Duskquill","Sky","It remembers a route by the pattern of lights below. A new streetlamp can fool it.","Whistle softly"]
  ];
  const key = "allen.field-notes.v1";
  const night = () => document.documentElement.dataset.theme === "dark";
  const localCase = document.querySelector("#sales-demo") ? 1 : 0;
  let index=localCase, view="notes", selected=0, hint=false, timer, opener;
  let canSave=true, frameId, frameTime=0, previousWidth;
  const empty=()=>({shells:[false,false,false],friends:Array(6).fill(false),buddy:-1});
  function read(){
    try {
      const s=JSON.parse(localStorage.getItem(key));
      const valid=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(b=>typeof b==="boolean");
      if(s&&valid(s.shells,3)&&valid(s.friends,6)&&Number.isInteger(s.buddy)&&(s.buddy===-1||s.friends[s.buddy]))return s;
    } catch {canSave=false;}
    return empty();
  }
  let progress=read();
  function save(){
    try {localStorage.setItem(key,JSON.stringify(progress));} catch {canSave=false;}
    paintOutside();
  }
  const count=arr=>arr.filter(Boolean).length;
  const lit=()=>progress.shells.every(Boolean);
  const crown=()=>lit()&&progress.friends.every(Boolean);
  const visitor=()=>index*2+Number(night());
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const newButton=(name,html)=>{
    const b=document.createElement("button");
    b.type="button"; b.className=name; b.innerHTML=html;
    return b;
  };
  function bindOpener(b,id){
    b.setAttribute("aria-haspopup","dialog");
    b.setAttribute("aria-controls","field-notes");
    b.addEventListener("click",()=>openBook(b,id));
  }

  const badge=newButton("field-badge",'<canvas width="40" height="36" aria-hidden="true"></canvas><span>Explore field notes</span>');
  badge.setAttribute("aria-label","Explore field notes with Dot");
  bindOpener(badge);
  dock.prepend(badge);
  dock.setAttribute("aria-label","Field notes, questions and messages");
  dock.querySelector(".chat-badge")?.remove();
  const hero=document.querySelector("header#top");
  let island;
  if(hero){
    island=newButton("field-island",'<canvas width="114" height="52" aria-hidden="true"></canvas><span>Field notes <b>↗</b></span>');
    bindOpener(island);
    hero.append(island);
    const projects=document.querySelector("#open-source .section-title");
    const link=newButton("field-link","Explore field notes →");
    bindOpener(link);
    projects.after(link);
  }
  document.querySelector("#panel")?.addEventListener("click",e=>{
    const btn=e.target.closest("[data-field-case]");
    if(btn)openBook(btn,Number(btn.dataset.fieldCase));
  });
  const article=document.querySelector("#sales-demo")||document.querySelector("#include-eliminations")?.closest("figure");
  let saved;
  if(article){
    saved=newButton("field-saved",'<canvas width="15" height="13" aria-hidden="true"></canvas><span></span>');
    saved.setAttribute("aria-live","polite");
    bindOpener(saved,localCase);
    article.after(saved);
  }
  function paintOutside(){
    const b=progress.buddy, canvas=badge.querySelector("canvas");
    canvas.width=b<0?40:28;canvas.height=b<0?36:28;
    if(b<0)art.dot(canvas,night(),false,null,crown());else art.creature(canvas,b);
    badge.setAttribute("aria-label","Explore field notes with "+(b<0?"Dot":friends[b][0]));
    if(island){
      const resident=document.createElement("canvas");
      resident.width=resident.height=28;
      art.creature(resident,b===-1?Number(night()):b);
      art.islet(island.querySelector("canvas"),night(),resident,crown());
    }
    if(saved){
      saved.hidden=!progress.shells[localCase];
      if(!saved.hidden){
        art.shells(shells,progress.shells,night());
        const c=saved.querySelector("canvas").getContext("2d");
        c.clearRect(0,0,15,13);c.drawImage(shells[localCase],0,0);
        saved.querySelector("span").textContent=shellNames[localCase]+" shell · "+(canSave?"Saved to field notes":"In field notes")+" →";
      }
    }
  }
  function hop(el){
    if(reduce.matches)return;
    el.classList.remove("hop");
    void el.offsetWidth;
    el.classList.add("hop");
  }
  function clearHint(){
    clearTimeout(timer);
    hint=false;$(".toast").hidden=true;$(".confirm-erase").hidden=true;
  }
  function say(text){
    clearTimeout(timer);$(".toast").hidden=false;$(".toast").textContent=text;
    timer=setTimeout(()=>{$(".toast").hidden=true},2800);
  }

  // Animate a short scene on entry or a change of light, then leave it still.
  function landscape(animate=false){
    cancelAnimationFrame(frameId);
    if(!book.open)return;
    const small=water.clientWidth<520, n=night(), winter=index===2&&cases.checks[3];
    const sketch=t=>art.harbour(water,n,winter,lit(),small,t);
    previousWidth=small;
    if(!animate||reduce.matches){sketch(frameTime);return;}
    const start=performance.now();
    frameTime=0;sketch(0);
    function frame(now){
      const t=(now-start)/1000;
      if(!book.open||document.hidden||reduce.matches)return;
      if(t-frameTime>=1/12){frameTime=Math.min(3.7,t);sketch(frameTime);}
      if(t<3.7)frameId=requestAnimationFrame(frame);
    }
    frameId=requestAnimationFrame(frame);
  }
  function drawSearch(){
    const canvas=$(".brush"),c=canvas.getContext("2d");
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    c.clearRect(0,0,44,21);
    if(night()){
      for(let i=0;i<7;i++){
        const x=4+i*6,y=6+(i*7)%10;
        rect(x-3,y-4,7,8,"#83f8de33");rect(x-1,y-2,3,5,"#6bf1e6");
        rect(x-2,y,5,1,"#bdffdd");rect(x,y-1,1,3,"#fff6ae");
      }
    }else{
      for(let i=0;i<12;i++){
        const x=i*3+4,h=6+(7*i)%11,dir=i%2?1:-1;
        for(let k=0;k<h;k++){
          const x1=x+dir*Math.floor(k/4);
          rect(x1,20-k,3,1,"#225d4a");rect(x1,20-k,2,1,k>h*.6?"#d0ee6a":"#7ebb4e");
        }
        if(i%4===1)rect(x,18-h,3,3,"#ffbe65");
      }
    }
    $(".scout span").textContent=night()?"Follow lights":"Search grass";
    $(".scout").setAttribute("aria-label",$(".scout span").textContent+" · "+title[index]);
  }
  function paintCase(){
    const item=caseData()[index], got=progress.shells;
    $(".entry .type").textContent=item.type;
    $(".entry h2").textContent=item.name;
    $(".entry .story").textContent=item.text;
    tabs.forEach((el,j)=>{
      el.setAttribute("aria-pressed",String(index===j));el.classList.toggle("done",got[j]);
      el.querySelector("span").textContent=got[j]?"✓":"0"+(j+1);
    });
    all(".numbers div").forEach((el,j)=>{
      el.querySelector("span").textContent=item.values[j][0];
      el.querySelector("strong").textContent=item.values[j][1];
    });
    actions.forEach((el,j)=>{
      el.hidden=!item.actions[j];
      if(el.hidden)return;
      const [label,on]=item.actions[j];el.textContent=label;el.setAttribute("aria-pressed",String(on));
    });
    const link=$(".source");
    link.textContent=links[index][0];link.href=new URL(links[index][1],base).href;
    link.target=index===2?"_blank":"_self";link.rel="noopener";
    $(".count").textContent=count(got)+"/3";
    $(".count").setAttribute("aria-label",count(got)+" of 3 shells collected");
    $(".tip span").textContent=view==="notes"?item.tip:"Look in each habitat twice. The moon and sun switch visitors.";
  }

  const slots=friends.map((friend,j)=>{
    const b=newButton("species-slot",'<canvas width="28" height="28" aria-hidden="true"></canvas><strong></strong><small></small>');
    $(".species").append(b);
    b.addEventListener("click",()=>{
      index=Math.floor(j/2);
      if(!progress.friends[j]&&night()!==Boolean(j%2)) window.portfolioTheme.flip();
      meet(j);
    });
    return b;
  });
  function paintFriends(){
    $(".dex span").textContent=count(progress.friends)+"/6";
    $(".local-note").textContent=canSave?"Saved on this device":"Progress lasts for this page only";
    $(".guide-list h2").textContent=crown()?"Dot earned the harbour crown!":count(progress.friends)===6?"All six friends found!":"Who lives here?";
    $(".guide-list .story").textContent=crown()?"All three shells and all six friends are here. Pick a companion to join you.":count(progress.friends)===6?"Find three shells in Field notes to earn Dot’s crown.":"Each note has a day and a night visitor. Pick a silhouette to explore its habitat.";
    slots.forEach((el,j)=>{
      const known=progress.friends[j], on=progress.buddy===j;
      el.classList.toggle("chosen",on);
      el.querySelector("strong").textContent=known?friends[j][0]:title[Math.floor(j/2)];
      el.querySelector("small").textContent=(on?"✓ Companion":(j%2?"Night":"Day")+" · 0"+(j+1));
      art.creature(el.querySelector("canvas"),j,!known);
    });
    const [name,kind,story,offer]=friends[selected], known=progress.friends[selected];
    $(".profile .type").textContent="No. 0"+(selected+1)+" · "+kind+" · "+(selected%2?"Night":"Day");
    $(".profile h2").textContent=known?name:"You found "+name+"!";
    $(".profile .story").textContent=story;
    $(".befriend").textContent=!known?offer:progress.buddy===selected?"Travel with Dot":"Bring along";
    art.creature($(".portrait canvas"),selected);
  }
  function paint(animate=false){
    const n=night(), notes=view==="notes", buddy=progress.buddy;
    $(".moon").toggleAttribute("hidden",n);$(".sun").toggleAttribute("hidden",!n);
    $(".clock").setAttribute("aria-label",n?"Switch to day":"Switch to night");
    $(".clock").title=n?"Switch to day":"Switch to night";
    $(".read-notes").setAttribute("aria-pressed",String(notes));
    $(".dex").setAttribute("aria-pressed",String(!notes));
    $(".cases").hidden=!notes;$(".friends").hidden=notes;
    $(".guide-list").hidden=view!=="list";$(".encounter").hidden=view!=="meet";
    $(".tip").hidden=!hint;
    $(".dot").setAttribute("aria-expanded",String(hint));
    $(".dot").setAttribute("aria-label",hint?"Hide Dot’s hint":"Ask Dot for a hint");
    $(".dot-mark").textContent=hint?"×":progress.shells[index]?"✓":"?";
    $(".sidekick").hidden=buddy===-1||hint;
    if(buddy>=0){
      $(".sidekick").setAttribute("aria-label","Visit "+friends[buddy][0]);
      art.creature($(".sidekick canvas"),buddy);
    }
    $(".scout").hidden=hint;
    water.setAttribute("aria-label",n?"Moonlit harbour with northern lights and glowing water":"Sunny Vancouver harbour with a sailboat and seaplane");
    art.shells(shells,progress.shells,n);
    art.dot(dot,n,hint,progress.shells[index]?shells[index]:null,crown());
    art.hatch($(".tide-egg canvas"),count(progress.shells),n);
    $(".tide-egg").setAttribute("aria-label",lit()?"Greet Tillo the hermit crab":"Check the egg, "+count(progress.shells)+" of 3 shells");
    paintCase();paintFriends();drawSearch();landscape(animate);
  }
  function switchTo(next){
    clearHint();view=next;paint();book.scrollTop=0;
  }
  function meet(id){
    selected=id;switchTo("meet");hop($(".portrait canvas"));
    $(".befriend").focus({preventScroll:true});
    if($(".befriend").getBoundingClientRect().bottom>book.getBoundingClientRect().bottom)$(".befriend").scrollIntoView({block:"nearest"});
  }
  function openBook(from,id){
    if(book.open)return;
    opener=from;
    if(id!==undefined)index=id;
    clearHint();view="notes";
    book.showModal();book.scrollTop=0;
    paint(true);$(".quit").focus({preventScroll:true});
  }

  tabs.forEach((el,j)=>el.addEventListener("click",()=>{index=j;switchTo("notes")}));
  actions.forEach((el,j)=>el.addEventListener("click",()=>cases.flip([0,1,3][index]+j)));
  window.addEventListener("portfolio:check",event=>{
    const id=[0,1,1,2][event.detail];
    const earned=!progress.shells[id]&&cases.results().earned[id];
    if(earned){progress.shells[id]=true;save()}
    if(!book.open)return;
    clearHint();paint(id===2);
    if(earned){
      hop(dot);hop($(".tide-egg canvas"));
      say(crown()?"Harbour crown earned!":lit()?"Tillo hatched! Lighthouse lit.":"+ "+shellNames[id]+" shell");
    }
  });
  $(".clock").onclick=()=>window.portfolioTheme.flip();
  window.addEventListener("portfolio:theme",()=>{
    paintOutside();
    if(!book.open)return;
    clearHint();if(view==="meet")selected=visitor();paint(true);
  });
  $(".read-notes").onclick=()=>switchTo("notes");
  $(".dex").onclick=()=>switchTo("list");
  $(".scout").onclick=()=>meet(visitor());
  $(".sidekick").onclick=()=>meet(progress.buddy);
  $(".secondary").onclick=()=>{switchTo("list");slots[selected].focus({preventScroll:true})};
  $(".befriend").onclick=()=>{
    if(!progress.friends[selected]){
      progress.friends[selected]=true;save();paint();hop($(".portrait canvas"));
      say(crown()?"Harbour crown earned!":friends[selected][0]+" joined your guide!");
      return;
    }
    progress.buddy=progress.buddy===selected?-1:selected;
    save();switchTo("notes");
    const b=progress.buddy===-1?$(".dot"):$(".sidekick");
    b.focus({preventScroll:true});hop(b.querySelector("canvas"));
    say((progress.buddy===-1?"Dot":friends[selected][0])+" is with you!");
  };
  $(".tide-egg").onclick=()=>{
    hop($(".tide-egg canvas"));
    if(hint){hint=false;paint()}
    say(lit()?(night()?"Tillo wears the moon.":"Tillo carries the sun."):["Find 3 shells to hatch me!","1/3 · A little crack!","2/3 · One more shell!"][count(progress.shells)]);
  };
  $(".dot").onclick=()=>{const next=!hint;clearHint();hint=next;paint();hop(dot)};
  $(".erase").onclick=()=>{$(".confirm-erase").hidden=false;$(".erase-no").focus()};
  $(".erase-no").onclick=()=>{$(".confirm-erase").hidden=true;$(".erase").focus()};
  $(".erase-yes").onclick=()=>{
    progress=empty();cases.reset();
    try {localStorage.removeItem(key)} catch {}
    paintOutside();switchTo("list");$(".dex").focus();
  };
  window.addEventListener("storage",e=>{
    if(e.key!==key)return;
    progress=read();if(!e.newValue)cases.reset();paintOutside();
    if(book.open)paint();
  });
  window.addEventListener("pageshow",()=>{
    if(!canSave)return;
    progress=read();paintOutside();if(book.open)paint();
  });
  book.addEventListener("cancel",e=>{
    if(!$(".confirm-erase").hidden){e.preventDefault();$(".erase-no").click();}
    else if(hint){e.preventDefault();clearHint();paint();$(".dot").focus();}
  });
  $(".quit").onclick=()=>book.close();
  book.addEventListener("click",e=>{
    if(e.target!==book)return;
    const r=book.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)book.close();
  });
  book.addEventListener("close",()=>{
    cancelAnimationFrame(frameId);clearHint();
    if(opener?.isConnected)opener.focus({preventScroll:true});

  });
  $(".source").addEventListener("click",()=>{if(index!==2)book.close()});
  new ResizeObserver(()=>{
    if(book.open && (water.clientWidth<520)!==previousWidth)landscape();
  }).observe(water);
  function direct(){
    const m=location.hash.match(/^#field-notes(?:\/(day|night))?$/);
    if(!m)return;
    if(m[1])window.portfolioTheme.change(m[1]==="day"?"light":"dark",false);
    openBook(badge,localCase);
    try { history.replaceState(null,"",location.pathname+location.search); } catch {}
  }
  paintOutside();direct();
  window.addEventListener("hashchange",direct);
})();
