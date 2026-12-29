(() => {
  "use strict";
  if(document.documentElement.classList.contains("professional")) return;
  const art = window.portfolioArt, cases = window.portfolioCases;
  const dock = document.querySelector(".chat-dock");
  if (!dock || !art || !cases || !document.createElement("canvas").getContext("2d")) return;
  const base = new URL("./", document.currentScript.src);
  const book = window.portfolioDialog();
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
      <button type="button" class="shell-path" hidden></button>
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
        <div class="guide-heading">
          <p class="type">Harbour wildlife</p>
          <button class="show-guide" type="button">Evolution guide <span></span> ↗</button>
        </div>
        <h2>Who lives here?</h2>
        <p class="story">Each field note has a daytime visitor and a night visitor. Choose a silhouette to visit its habitat.</p>
        <div class="species"></div>
        <div class="souvenirs">
          <a class="tide-clue" href="#"></a>
          <button class="inkfin" type="button" hidden><canvas width="28" height="18" aria-hidden="true"></canvas>Inkfin · Secret postcard</button>
          <button class="certificate" type="button" hidden>Save explorer certificate ↓</button>
          <span class="cert-hint"></span>
        </div>
        <div class="case-foot">
          <span class="local-note"></span>
          <button type="button" class="erase">Clear progress</button>
        </div>
        <div class="confirm-erase" hidden>
          <span>Clear all island progress on this device, including friends, evolutions, stamps, shells, XP, badges, stars and your snowboarding record?</span>
          <button type="button" class="erase-yes">Clear all</button>
          <button type="button" class="erase-no">Keep them</button>
        </div>
      </div>
      <div class="evolution-guide" hidden>
        <div class="guide-heading">
          <button class="guide-back" type="button">← Friends</button>
          <span class="type guide-tally"></span>
        </div>
        <h2>Evolution guide</h2>
        <p class="story">Befriend a visitor, then earn its shell or 1 XP from Skills. Day and night friends share both.</p>
        <div class="lineages"></div>
      </div>
      <div class="encounter" hidden>
        <div class="portrait">
          <span class="orbit" aria-hidden="true"></span>
          <canvas width="28" height="28" aria-hidden="true"></canvas>
          <span class="rays" aria-hidden="true"></span>
        </div>
        <div class="profile">
          <div class="type"></div>
          <h2></h2>
          <p class="story"></p>
          <div class="friendships" hidden></div>
          <div class="growth" hidden>
            <canvas width="15" height="13" aria-hidden="true"></canvas>
            <span></span>
            <button class="evolve" type="button"></button>
          </div>
          <div class="actions">
            <button class="befriend" type="button"></button>
            <button class="secondary" type="button">View friends</button>
            <button class="souvenir" type="button">Save postcard ↓</button>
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
    ["Inspect the sample →","writing/sales-cleanup/"],
    ["See the model ↗","https://github.com/haiiibin/school-bus-route-optimization"]
  ];
  const shellNames = ["Tide","Coral","Frost"];
  const {friends, forms} = art;
  const key = "allen.field-notes.v1";
  const bondKey="allen.island-bonds.v1";
  const pair=(a,b)=>a<b?String(a)+b:String(b)+a;
  const limit=3;
  // Keep only the fifteen possible pairs, independent of form, language and notebook XP.
  function readBonds(){
    const scores={};
    try{
      const saved=JSON.parse(localStorage.getItem(bondKey));
      for(let a=0;a<6;a++)for(let b=a+1;b<6;b++){
        const k=pair(a,b),v=saved?.[k];
        if(Number.isInteger(v)&&v>0&&v<=limit)scores[k]=v;
      }
    }catch{}
    return scores;
  }
  let scores=readBonds();
  const friendship=(a,b)=>scores[pair(a,b)]||0;
  function reward(ids){
    const earned=[],seen=new Set();
    for(let i=1;i<ids.length;i++){
      const a=ids[i-1],b=ids[i],k=pair(a,b);
      if(a===b||!friends[a]||!friends[b]||seen.has(k)||scores[k]===limit)continue;
      seen.add(k);
      scores[k]=friendship(a,b)+1;
      if(scores[k]===limit)earned.push([a,b]);
    }
    if(seen.size)try{localStorage.setItem(bondKey,JSON.stringify(scores))}catch{}
    return earned;
  }
  function showBonds(id){
    const box=$(".friendships"),cn=document.documentElement.lang.startsWith("zh");
    box.replaceChildren();
    friends.forEach((_,other)=>{
      const level=friendship(id,other);
      if(!level)return;
      const tag=document.createElement("span"),mark=document.createElement("b");
      mark.textContent="♥".repeat(level)+"♡".repeat(limit-level);
      mark.setAttribute("aria-hidden","true");
      const name=displayName(other);
      const label=level===limit?(cn?"好友 · "+name:"Best friends · "+name):name+" "+level+"/"+limit;
      tag.append(mark,label);
      box.append(tag);
    });
    box.hidden=!box.childElementCount;
  }
  const night = () => document.documentElement.dataset.theme === "dark";
  const localCase = document.querySelector("#sales-demo") ? 1 : 0;
  let index=localCase, view="notes", selected=0, hint=false, timer, opener, fromGuide=false;
  let canSave=true, frameId, frameTime=0, previousWidth;
  const habitat=id=>Math.floor(id/2);
  const empty=()=>({skills:[false,false,false],shells:[false,false,false],friends:Array(6).fill(false),buddy:-1,
    lab:false,stamps:Array(6).fill(false),evolved:Array(6).fill(false),original:Array(6).fill(false)});
  function read(){
    let raw;
    try {raw=localStorage.getItem(key);} catch {canSave=false;return empty();}
    try {
      const s=JSON.parse(raw);
      const valid=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(b=>typeof b==="boolean");
      // Existing notebooks have no form fields. Unlocking and wearing a form are independent.
      if(s&&valid(s.shells,3)&&valid(s.friends,6)){
        const {shells,friends}=s;
        const skills=valid(s.skills,3)?s.skills:[false,false,false];
        const buddy=Number.isInteger(s.buddy)&&friends[s.buddy]?s.buddy:-1;
        const evolved=friends.map((met,j)=>met&&(shells[habitat(j)]||skills[habitat(j)])&&s.evolved?.[j]===true);
        const original=evolved.map((unlocked,j)=>unlocked&&s.original?.[j]===true);
        const stamps=valid(s.stamps,6)?s.stamps:Array(6).fill(false);
        return {skills,shells,friends,buddy,evolved,original,stamps,lab:s.lab===true};
      }
    } catch { /* A damaged record should not disable future saves. */ }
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
  const complete=()=>progress.evolved.every(Boolean);
  const visitor=()=>index*2+Number(night());
  const grown=id=>progress.evolved[id]&&!progress.original[id];
  const ready=id=>progress.friends[id]&&(progress.shells[habitat(id)]||progress.skills[habitat(id)])&&!progress.evolved[id];
  const displayName=id=>(grown(id)?forms:friends)[id][0];
  const drawFriend=(canvas,id)=>art.creature(canvas,id,false,grown(id));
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
    if(b<0){
      canvas.width=40;canvas.height=36;
      art.dot(canvas,night(),false,null,crown());
    }else drawFriend(canvas,b);
    badge.setAttribute("aria-label","Explore field notes with "+(b<0?"Dot":displayName(b)));
    window.dispatchEvent(new Event("portfolio:progress"));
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
    if(!book.open||view==="evolution")return;
    const small=water.clientWidth<520, n=night(), winter=index===2&&cases.checks[3];
    const sketch=t=>art.harbour(water,n,winter,lit(),small,t,complete());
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
    const target=[selected,visitor(),index*2,index*2+1].find(j=>habitat(j)===index&&ready(j));
    const path=$(".shell-path");
    path.hidden=target===undefined;
    if(!path.hidden){
      const reward=got[index]?shellNames[index]+" shell ready · Evolve ":"1 XP · Evolve ";
      path.textContent="✦ "+reward+friends[target][0]+" →";
      path.onclick=()=>meet(target);
    }
    $(".tip span").textContent=view==="notes"?item.tip:"Look in each habitat twice. The moon and sun switch visitors.";
  }

  function visit(id){
    if(!progress.friends[id]&&night()!==Boolean(id%2))window.portfolioTheme.change(id%2?"dark":"light",false);
    meet(id);
  }
  const slots=friends.map((friend,j)=>{
    const b=newButton("species-slot",'<canvas width="28" height="28" aria-hidden="true"></canvas><strong></strong><small></small>');
    b.style.setProperty("--accent",forms[j][2]);
    $(".species").append(b);
    b.onclick=()=>visit(j);
    return b;
  });
  const pairs=friends.map(([name],j)=>{
    const b=newButton("lineage",`
      <span class="lineage-meta"><span>${j%2?"Night":"Day"} · ${shellNames[habitat(j)]} shell</span><span class="pair-status"></span></span>
      <canvas aria-hidden="true" width="28" height="28"></canvas>
      <span class="arrow" aria-hidden="true">→</span>
      <canvas aria-hidden="true" width="28" height="28"></canvas>
      <strong>${name}</strong><strong>${forms[j][0]}</strong>`);
    b.style.setProperty("--accent",forms[j][2]);
    b.onclick=()=>visit(j);
    $(".lineages").append(b);
    return b;
  });
  function paintGuide(){
    $(".guide-tally").textContent=count(progress.evolved)+"/6 evolved";
    pairs.forEach((el,j)=>{
      const [first,second]=el.querySelectorAll("canvas");
      art.creature(first,j);
      art.creature(second,j,false,true);
      const state=el.querySelector(".pair-status");
      state.textContent=progress.evolved[j]?"✓ Evolved":ready(j)?"✦ Ready":progress.friends[j]?"Shell or XP":"Meet ↗";
      state.classList.toggle("unlocked",progress.evolved[j]||ready(j));
    });
  }
  const bonusReady=()=>progress.shells[0]&&progress.shells[1]&&progress.lab;
  const certificateReady=()=>complete()&&progress.stamps.every(Boolean);
  function keepsakes(){
    const article=!progress.shells[0]?["Read the Optum case and apply eliminations","writing/optum-revenue/"]:
      !progress.shells[1]?["Fix both errors in the sales file","writing/sales-cleanup/"]:
      ["Try an experiment in the lab","lab/"];
    $(".tide-clue").href=new URL(article[1],base).href;
    $(".tide-clue").textContent="Secret visitor · "+article[0]+" →";
    $(".tide-clue").hidden=bonusReady();
    $(".inkfin").hidden=!bonusReady();
    $(".certificate").hidden=!certificateReady();
    $(".cert-hint").hidden=certificateReady();
    $(".cert-hint").textContent="Explorer certificate · "+count(progress.stamps)+"/6 stops · "+count(progress.evolved)+"/6 evolutions";
  }
  window.addEventListener("portfolio:experiment",()=>{
    if(!progress.lab){progress.lab=true;save()}
  });
  function souvenir(kind,id){
    window.dispatchEvent(new CustomEvent("portfolio:postcard",{detail:{kind,id}}));
  }
  $(".souvenir").onclick=()=>souvenir("friend",selected);
  $(".certificate").onclick=()=>{if(certificateReady())souvenir("certificate")};
  $(".inkfin").onclick=()=>{if(bonusReady())souvenir("secret")};
  function paintFriends(){
    $(".dex span").textContent=count(progress.friends)+"/6";
    if(view==="evolution"){paintGuide();return;}
    if(view==="list"){
      keepsakes();
      $(".local-note").textContent=canSave?"Saved on this device":"Progress lasts for this page only";
      $(".show-guide span").textContent=count(progress.evolved)+"/6";
      $(".guide-list h2").textContent=complete()?"All six friends evolved!":crown()?"Dot earned the harbour crown!":count(progress.friends)===6?"All six friends found!":"Who lives here?";
      $(".guide-list .story").textContent=complete()?"Look above the mountains for a rainbow by day and a crown of six stars by night.":progress.friends.some((_,j)=>ready(j))?"Choose a friend marked ✦ Ready to evolve it. You can switch forms anytime.":"Befriend a visitor and earn its shell or 1 XP from Skills to unlock a new form.";
      slots.forEach((el,j)=>{
        const known=progress.friends[j], on=progress.buddy===j;
        el.classList.toggle("chosen",on);
        el.classList.toggle("known",known);
        el.classList.toggle("ready",ready(j));
        el.querySelector("strong").textContent=known?displayName(j):title[habitat(j)];
        el.querySelector("small").textContent=ready(j)?"✦ Ready":on?"✓ Companion":progress.evolved[j]?"✓ Evolved":(j%2?"Night":"Day")+" · 0"+(j+1);
        art.creature(el.querySelector("canvas"),j,!known,grown(j));
      });
    }
    if(view!=="meet")return;
    const [name,kind,story,offer]=friends[selected], known=progress.friends[selected];
    const [next,nextStory,accent]=forms[selected], evolved=progress.evolved[selected];
    const place=habitat(selected), shell=shellNames[place]+" shell";
    $(".encounter").style.setProperty("--accent",accent);
    $(".portrait").classList.toggle("grown",grown(selected));
    $(".profile .type").textContent="No. 0"+(selected+1)+" · "+kind+" · "+(selected%2?"Night":"Day");
    $(".profile h2").textContent=known?displayName(selected):"You found "+name+"!";
    $(".profile .story").textContent=grown(selected)?nextStory:story;
    showBonds(selected);
    $(".befriend").textContent=!known?offer:progress.buddy===selected?"Travel with Dot":"Bring along";
    $(".secondary").textContent=fromGuide?"Back to guide":"View friends";
    $(".growth").hidden=!known;
    $(".souvenir").hidden=!known;
    if(known){
      const icon=$(".growth canvas").getContext("2d");
      icon.clearRect(0,0,15,13);icon.drawImage(shells[place],0,0);
      $(".growth").classList.toggle("ready",ready(selected));
      $(".growth span").textContent=evolved?(grown(selected)?"Evolved form":"Original form"):ready(selected)?(progress.skills[place]?"✦ 1 XP":shell+" ready"):"Needs a "+shell+" or 1 XP";
      $(".evolve").textContent=evolved?"Use "+(grown(selected)?name:next):ready(selected)?"Evolve into "+next:"Visit "+title[place]+" →";
    }
    drawFriend($(".portrait canvas"),selected);
    window.dispatchEvent(new CustomEvent("portfolio:encounter",{detail:selected}));
  }
  function paint(animate=false){
    const n=night(), notes=view==="notes", buddy=progress.buddy;
    $(".moon").toggleAttribute("hidden",n);$(".sun").toggleAttribute("hidden",!n);
    $(".clock").setAttribute("aria-label",n?"Switch to day":"Switch to night");
    $(".clock").title=n?"Switch to day":"Switch to night";
    $(".read-notes").setAttribute("aria-pressed",String(notes));
    $(".dex").setAttribute("aria-pressed",String(!notes));
    $(".cases").hidden=!notes;$(".friends").hidden=notes;
    $(".panorama").hidden=view==="evolution";
    $(".evolution-guide").hidden=view!=="evolution";
    $(".guide-list").hidden=view!=="list";$(".encounter").hidden=view!=="meet";
    $(".tip").hidden=!hint;
    $(".dot").setAttribute("aria-expanded",String(hint));
    $(".dot").setAttribute("aria-label",hint?"Hide Dot’s hint":"Ask Dot for a hint");
    $(".dot-mark").textContent=hint?"×":progress.shells[index]?"✓":"?";
    $(".sidekick").hidden=buddy===-1||hint;
    if(buddy>=0){
      $(".sidekick").setAttribute("aria-label","Visit "+displayName(buddy));
      drawFriend($(".sidekick canvas"),buddy);
    }
    $(".scout").hidden=hint;
    const sky=complete()?(n?", with six stars forming a crown":", with a rainbow over the mountains"):"";
    water.setAttribute("aria-label",(n?"Moonlit harbour with northern lights and glowing water":"Sunny Vancouver harbour with a sailboat and seaplane")+sky);
    art.shells(shells,progress.shells,n);
    art.dot(dot,n,hint,progress.shells[index]?shells[index]:null,crown());
    art.hatch($(".tide-egg canvas"),count(progress.shells),n);
    $(".tide-egg").setAttribute("aria-label",lit()?"Greet Tillo the hermit crab":"Check the egg, "+count(progress.shells)+" of 3 shells");
    paintCase();paintFriends();drawSearch();landscape(animate);
  }
  function switchTo(next){
    $(".portrait").classList.remove("bloom");
    clearHint();view=next;paint();book.scrollTop=0;
  }
  function keepVisible(el){
    if(!el.hidden&&el.getBoundingClientRect().bottom>book.getBoundingClientRect().bottom){
      el.scrollIntoView({block:"nearest"});
    }
  }
  function meet(id){
    index=habitat(id);selected=id;fromGuide=view==="evolution";
    switchTo("meet");hop($(".portrait canvas"));
    $(ready(id)?".evolve":".befriend").focus({preventScroll:true});
    keepVisible($(".befriend"));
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
      keepVisible($(".shell-path"));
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
  $(".show-guide").onclick=()=>{switchTo("evolution");$(".guide-back").focus({preventScroll:true})};
  $(".guide-back").onclick=()=>{switchTo("list");$(".show-guide").focus()};
  $(".scout").onclick=()=>meet(visitor());
  $(".sidekick").onclick=()=>meet(progress.buddy);
  $(".secondary").onclick=()=>{
    switchTo(fromGuide?"evolution":"list");
    (fromGuide?pairs:slots)[selected].focus();
  };
  $(".evolve").onclick=()=>{
    if(view!=="meet"||!progress.friends[selected])return;
    index=habitat(selected);
    if(!progress.shells[index]&&!progress.skills[index]){
      switchTo("notes");actions[0].focus();
      return;
    }
    const first=ready(selected);
    if(first)progress.evolved[selected]=true;
    else progress.original[selected]=!progress.original[selected];
    save();clearHint();paint();
    const portrait=$(".portrait");
    portrait.classList.remove("bloom");
    $(".portrait canvas").classList.remove("hop");
    if(first&&!reduce.matches){
      void portrait.offsetWidth;
      portrait.classList.add("bloom");
    }
    const bonus=first&&complete()?(night()?" · Star crown unlocked!":" · Rainbow unlocked!"):"";
    say((first?friends[selected][0]+" evolved into "+displayName(selected)+"!":"Switched to "+displayName(selected))+bonus);
  };
  $(".befriend").onclick=()=>{
    if(!progress.friends[selected]){
      progress.friends[selected]=true;save();paint();hop($(".portrait canvas"));
      keepVisible($(".befriend"));
      say(crown()?"Harbour crown earned!":friends[selected][0]+" joined your guide!");
      return;
    }
    progress.buddy=progress.buddy===selected?-1:selected;
    save();switchTo("notes");
    const b=progress.buddy===-1?$(".dot"):$(".sidekick");
    b.focus({preventScroll:true});hop(b.querySelector("canvas"));
    say((progress.buddy===-1?"Dot":displayName(selected))+" is with you!");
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
    scores={};progress=empty();cases.reset();window.dispatchEvent(new Event("portfolio:clear-roles"));
    // The notebook also opens on articles and tools, where the island scripts are absent.
    try {
      for(const slot of [key,bondKey,"allen.island-stop.v1","allen.star-trail.v1","allen.snowcap.best.v1","allen.pal-rest.v1"])localStorage.removeItem(slot);
    } catch {}
    paintOutside();switchTo("list");$(".dex").focus();
  };
  window.addEventListener("storage",e=>{
    if(e.key===bondKey||e.key===null){
      scores=readBonds();
      if(book.open&&view==="meet")showBonds(selected);
    }
    if(e.key!==key&&e.key!==null)return;
    progress=read();if(!e.newValue)cases.reset();paintOutside();
    if(book.open)paint();
  });
  window.addEventListener("pageshow",e=>{
    if(!e.persisted||!canSave)return;
    scores=readBonds();progress=read();paintOutside();if(book.open)paint();
  });
  window.addEventListener("portfolio:art",()=>{
    paintOutside();
    if(book.open){
      paintFriends();
      if(progress.buddy>=0)drawFriend($(".sidekick canvas"),progress.buddy);
    }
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
    const m=location.hash.match(/^#field-notes(?:\/(day|night|evolution|list|friend\/(\d+)))?$/);
    if(!m)return;
    const friend=Number(m[2])-1;
    if(m[2]&&!friends[friend])return;
    if(["day","night"].includes(m[1]))window.portfolioTheme.change(m[1]==="day"?"light":"dark",false);
    openBook(badge,m[2]?habitat(friend):localCase);
    if(m[2])visit(friend);
    if(["list","evolution"].includes(m[1]))switchTo(m[1]);
    try { history.replaceState(null,"",location.pathname+location.search); } catch {}
  }
  // The trail, project pages and guide share one notebook and one set of portraits.
  window.harbourGuide={
    // A notebook contains only primitive fields and flat arrays of flags.
    state:()=>({...progress,skills:progress.skills.slice(),shells:progress.shells.slice(),
      friends:progress.friends.slice(),stamps:progress.stamps.slice(),evolved:progress.evolved.slice(),
      original:progress.original.slice(),canSave,night:night(),names:friends.map((_,id)=>displayName(id))}),
    draw:drawFriend,friendship,reward,
    // One completion per habitat. Shells and career badges keep their own rules.
    train(id){
      if(!Number.isInteger(id)||id<0||id>=progress.skills.length||progress.skills[id])return false;
      progress.skills[id]=true;
      save();
      return true;
    },
    stamp(id){
      if(!Number.isInteger(id)||id<0||id>=friends.length||progress.stamps[id])return;
      progress.stamps[id]=true;save();
    },
    open(from,mode){
      if(book.open)return;
      const id=Number(mode);
      openBook(from,Number.isInteger(id)&&id>=0&&id<3?id:undefined);
      if(["evolution","list"].includes(mode))switchTo(mode);
    },
    meet(from,id){
      if(book.open||!friends[id])return;
      openBook(from,habitat(id));
      visit(id);
    }
  };
  paintOutside();direct();
  window.addEventListener("hashchange",direct);
})();
