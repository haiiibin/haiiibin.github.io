(() => {
  "use strict";
  if(document.documentElement.classList.contains("professional")) return;
  const art = window.portfolioArt, cases = window.portfolioCases;
  const dock = document.querySelector(".chat-dock");
  if (!dock || !art || !cases || !document.createElement("canvas").getContext("2d")) return;
  const base = new URL("./", document.currentScript.src);
  const book = window.portfolioDialog();
  book.id = "field-notes";
  book.setAttribute("aria-label", "探索笔记与海港伙伴");
  book.innerHTML = `
  <section class="folio" aria-label="Allen Yu 的探索笔记" lang="zh-Hans">
    <header class="mast">
      <div class="tabs" role="group" aria-label="笔记本视图">
        <button class="read-notes" type="button" aria-pressed="true">探索笔记</button>
        <button class="dex" type="button" aria-pressed="false">伙伴 <span>0/6</span></button>
      </div>
      <div class="inventory">
        <button class="clock" type="button" aria-label="切换到夜间">
          <svg class="moon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.6 14.2A9.1 9.1 0 0 1 9.8 3.4a9 9 0 1 0 10.8 10.8Z"/></svg>
          <svg class="sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>
        </button>
        <button class="quit" type="button" aria-label="关闭探索笔记">×</button>
      </div>
    </header>
    <div class="panorama">
      <canvas class="water" width="300" height="84" role="img" aria-label="像素画里的温哥华港、雪山、灯塔和木码头"></canvas>
      <button type="button" class="scout">
        <canvas class="brush" width="44" height="21" aria-hidden="true"></canvas>
        <span>搜索草丛</span>
      </button>
      <button type="button" class="sidekick" hidden><canvas width="28" height="28" aria-hidden="true"></canvas></button>
      <button type="button" class="dot" aria-controls="dot-hint" aria-expanded="false" aria-label="向海獭 Dot 要提示">
        <canvas class="sprite" width="40" height="36" aria-hidden="true"></canvas><span class="dot-mark" aria-hidden="true">?</span>
      </button>
      <button type="button" class="tide-egg" aria-label="看看这颗蛋"><canvas width="24" height="24" aria-hidden="true"></canvas></button>
      <div id="dot-hint" class="tip" hidden><b>DOT</b><span></span></div>
      <div class="toast" role="status" hidden></div>
    </div>
    <div class="cases">
    <div class="nav" role="group" aria-label="选择一篇探索笔记">
      <button type="button" aria-pressed="true"><span>01</span>Optum</button>
      <button type="button" aria-pressed="false"><span>02</span>销售数据</button>
      <button type="button" aria-pressed="false"><span>03</span>校车路线</button>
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
          <p class="type">海港生灵</p>
          <button class="show-guide" type="button">进化图鉴 <span></span> ↗</button>
        </div>
        <h2>这里住着谁？</h2>
        <p class="story">每篇笔记都有白天与夜间的访客。选择剪影，前往它的栖息地。</p>
        <div class="species"></div>
        <div class="souvenirs">
          <a class="tide-clue" href="#"></a>
          <button class="inkfin" type="button" hidden><canvas width="28" height="18" aria-hidden="true"></canvas>Inkfin · 隐藏明信片</button>
          <button class="certificate" type="button" hidden>保存探险家证书 ↓</button>
          <span class="cert-hint"></span>
        </div>
        <div class="case-foot">
          <span class="local-note"></span>
          <button type="button" class="erase">清除进度</button>
        </div>
        <div class="confirm-erase" hidden>
          <span>清除这台设备上的全部海岛进度吗？精灵、进化记录、印章、贝壳、经验、徽章、星星和滑雪成绩都会清除。</span>
          <button type="button" class="erase-yes">全部清除</button>
          <button type="button" class="erase-no">保留进度</button>
        </div>
      </div>
      <div class="evolution-guide" hidden>
        <div class="guide-heading">
          <button class="guide-back" type="button">← 伙伴</button>
          <span class="type guide-tally"></span>
        </div>
        <h2>进化图鉴</h2>
        <p class="story">先结识精灵，再获得对应贝壳或完成技能挑战拿到 1 XP。昼夜伙伴共享贝壳和经验。</p>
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
            <button class="secondary" type="button">查看伙伴</button>
            <button class="souvenir" type="button">保存明信片 ↓</button>
          </div>
        </div>
      </div>
    </div>
  </section>`;
  document.body.append(book);
  function caseData(){
    const [e,d,t,w]=cases.checks, values=cases.results();
   return [
     {type:'财务分析 · 2025 财年',name:'54.8 亿美元去哪了？',text:e?'Optum 各部门会互相销售服务。抵销 54.8 亿美元的内部销售后，总额恰好回到披露的 2,706.2 亿美元。':'三项业务合计 2,761 亿美元，年报却写着 2,706.2 亿美元。怎么让两个数对上？',tip:'找找看，有没有一项业务卖给另一项业务的收入？',values:[[e?'抵销后':'三项业务合计','$'+values.billions+'B'],['披露值','$270.62B']],actions:[[e?'撤销抵销':'计入抵销项',e]]},
     {type:'数据质量 · 加元样本',name:'哪项修正会改变销售总额？',text:d&&t?'删除重复订单后总额少了 305 加元。去掉空格后，66.30 加元重新计入 East，总额不变。':d?'重复记录多算了 305 加元。再看看 East 后面的空格怎样影响地区合计。':t?'East 增加了 66.30 加元，销售总额没变。订单 1015 仍出现了两次。':'订单 1015 重复了一次。另一行的 East 后面多了一个空格。分别修正，看看两个合计怎么变。',tip:'一项会改变行数，另一项会改变分组。',values:[['销售总额','$'+values.all],['East','$'+values.east]],actions:[[d?'恢复记录':'删除重复项',d],[t?'恢复空格':'去掉空格',t]]},
     {type:'优化 · 预先计算的情境',name:'如果能步行上学的学生变少呢？',text:w?'冬季有更多学生需要乘车。同样是 2,000 名学生，模型算出的最低年成本增加了 384,500 美元。':'一所学校关闭，2,000 名学生需要重新分配学校。如果冬季各区限制步行人数，校车成本会怎么变？',tip:'大家都要去上学，现在谁需要改坐校车？',values:[['年成本','$'+values.annual],['变化',(w?'+$':'$')+values.extra]],actions:[[w?'取消冬季限制':'加入冬季限制',w]]}
   ];
  }

  const $ = selector => book.querySelector(selector);
  const all = selector => [...book.querySelectorAll(selector)];
  const tabs = all(".nav button"), actions = all(".entry .actions button");
  const shells = all(".finds canvas"), water = $(".water"), dot = $(".sprite");
  const title = ["Optum","销售数据","校车路线"];
  const links = [
    ["阅读分析 →","writing/optum-revenue/index.html"],
    ["查看样本 →","writing/sales-cleanup/"],
    ["查看模型 ↗","https://github.com/haiiibin/school-bus-route-optimization"]
  ];
  const shellNames = ["潮汐","珊瑚","霜雪"];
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

  const badge=newButton("field-badge",'<canvas width="40" height="36" aria-hidden="true"></canvas><span>打开探索笔记</span>');
  badge.setAttribute("aria-label","和 Dot 一起探索");
  bindOpener(badge);
  dock.prepend(badge);
  dock.setAttribute("aria-label","探索笔记、问答和留言");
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
    badge.setAttribute("aria-label","一起探索 · "+(b<0?"Dot":displayName(b)));
    window.dispatchEvent(new Event("portfolio:progress"));
    if(saved){
      saved.hidden=!progress.shells[localCase];
      if(!saved.hidden){
        art.shells(shells,progress.shells,night());
        const c=saved.querySelector("canvas").getContext("2d");
        c.clearRect(0,0,15,13);c.drawImage(shells[localCase],0,0);
        saved.querySelector("span").textContent=shellNames[localCase]+"贝壳 · "+(canSave?"已存入探索笔记":"已记入笔记")+" →";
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
    $(".scout span").textContent=night()?"跟随微光":"搜索草丛";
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
    $(".count").setAttribute("aria-label",count(got)+" / 3 枚贝壳");
    const target=[selected,visitor(),index*2,index*2+1].find(j=>habitat(j)===index&&ready(j));
    const path=$(".shell-path");
    path.hidden=target===undefined;
    if(!path.hidden){
      const reward=got[index]?shellNames[index]+"贝壳已就绪 · 进化 ":"1 XP · 进化 ";
      path.textContent="✦ "+reward+friends[target][0]+" →";
      path.onclick=()=>meet(target);
    }
    $(".tip span").textContent=view==="notes"?item.tip:"每个栖息地都去两次。切换太阳和月亮，就会遇到不同的访客。";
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
      <span class="lineage-meta"><span>${j%2?"夜间":"白天"} · ${shellNames[habitat(j)]}贝壳</span><span class="pair-status"></span></span>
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
    $(".guide-tally").textContent=count(progress.evolved)+"/6 已进化";
    pairs.forEach((el,j)=>{
      const [first,second]=el.querySelectorAll("canvas");
      art.creature(first,j);
      art.creature(second,j,false,true);
      const state=el.querySelector(".pair-status");
      state.textContent=progress.evolved[j]?"✓ 已进化":ready(j)?"✦ 可进化":progress.friends[j]?"贝壳或经验":"去认识 ↗";
      state.classList.toggle("unlocked",progress.evolved[j]||ready(j));
    });
  }
  const bonusReady=()=>progress.shells[0]&&progress.shells[1]&&progress.lab;
  const certificateReady=()=>complete()&&progress.stamps.every(Boolean);
  function keepsakes(){
    const article=!progress.shells[0]?["阅读 Optum 案例并计入抵销项","writing/optum-revenue/"]:
      !progress.shells[1]?["修正销售数据里的两处错误","writing/sales-cleanup/"]:
      ["在实验室试一项互动","lab/"];
    $(".tide-clue").href=new URL(article[1],base).href;
    $(".tide-clue").textContent="神秘访客 · "+article[0]+" →";
    $(".tide-clue").hidden=bonusReady();
    $(".inkfin").hidden=!bonusReady();
    $(".certificate").hidden=!certificateReady();
    $(".cert-hint").hidden=certificateReady();
    $(".cert-hint").textContent="探险家证书 · "+count(progress.stamps)+"/6 站 · "+count(progress.evolved)+"/6 次进化";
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
      $(".local-note").textContent=canSave?"已保存在这台设备上":"进度只在本页有效";
      $(".show-guide span").textContent=count(progress.evolved)+"/6";
      $(".guide-list h2").textContent=complete()?"六位伙伴都进化了！":crown()?"Dot 获得了海港王冠！":count(progress.friends)===6?"六位伙伴都找到了！":"这里住着谁？";
      $(".guide-list .story").textContent=complete()?"白天看看山上的彩虹，夜里找找六颗星星组成的王冠。":progress.friends.some((_,j)=>ready(j))?"点选标有“✦ 可进化”的伙伴即可进化，随时可以切换形态。":"结识精灵后，获得对应贝壳或在技能挑战中拿到 1 XP 即可进化。";
      slots.forEach((el,j)=>{
        const known=progress.friends[j], on=progress.buddy===j;
        el.classList.toggle("chosen",on);
        el.classList.toggle("known",known);
        el.classList.toggle("ready",ready(j));
        el.querySelector("strong").textContent=known?displayName(j):title[habitat(j)];
        el.querySelector("small").textContent=ready(j)?"✦ 可进化":on?"✓ 同行中":progress.evolved[j]?"✓ 已进化":(j%2?"夜间":"白天")+" · 0"+(j+1);
        art.creature(el.querySelector("canvas"),j,!known,grown(j));
      });
    }
    if(view!=="meet")return;
    const [name,kind,story,offer]=friends[selected], known=progress.friends[selected];
    const [next,nextStory,accent]=forms[selected], evolved=progress.evolved[selected];
    const place=habitat(selected), shell=shellNames[place]+"贝壳";
    $(".encounter").style.setProperty("--accent",accent);
    $(".portrait").classList.toggle("grown",grown(selected));
    $(".profile .type").textContent="No. 0"+(selected+1)+" · "+kind+" · "+(selected%2?"夜间":"白天");
    $(".profile h2").textContent=known?displayName(selected):"你发现了 "+name+"!";
    $(".profile .story").textContent=grown(selected)?nextStory:story;
    showBonds(selected);
    $(".befriend").textContent=!known?offer:progress.buddy===selected?"和 Dot 同行":"带上它";
    $(".secondary").textContent=fromGuide?"返回图鉴":"查看伙伴";
    $(".growth").hidden=!known;
    $(".souvenir").hidden=!known;
    if(known){
      const icon=$(".growth canvas").getContext("2d");
      icon.clearRect(0,0,15,13);icon.drawImage(shells[place],0,0);
      $(".growth").classList.toggle("ready",ready(selected));
      $(".growth span").textContent=evolved?(grown(selected)?"进化形态":"初始形态"):ready(selected)?(progress.skills[place]?"✦ 1 XP":shell+"已就绪"):"还需要"+shell+"或 1 XP";
      $(".evolve").textContent=evolved?"切换为 "+(grown(selected)?name:next):ready(selected)?"进化为 "+next:"去看看 "+title[place]+" →";
    }
    drawFriend($(".portrait canvas"),selected);
    window.dispatchEvent(new CustomEvent("portfolio:encounter",{detail:selected}));
  }
  function paint(animate=false){
    const n=night(), notes=view==="notes", buddy=progress.buddy;
    $(".moon").toggleAttribute("hidden",n);$(".sun").toggleAttribute("hidden",!n);
    $(".clock").setAttribute("aria-label",n?"切换到白天":"切换到夜间");
    $(".clock").title=n?"切换到白天":"切换到夜间";
    $(".read-notes").setAttribute("aria-pressed",String(notes));
    $(".dex").setAttribute("aria-pressed",String(!notes));
    $(".cases").hidden=!notes;$(".friends").hidden=notes;
    $(".panorama").hidden=view==="evolution";
    $(".evolution-guide").hidden=view!=="evolution";
    $(".guide-list").hidden=view!=="list";$(".encounter").hidden=view!=="meet";
    $(".tip").hidden=!hint;
    $(".dot").setAttribute("aria-expanded",String(hint));
    $(".dot").setAttribute("aria-label",hint?"隐藏 Dot 的提示":"向 Dot 要提示");
    $(".dot-mark").textContent=hint?"×":progress.shells[index]?"✓":"?";
    $(".sidekick").hidden=buddy===-1||hint;
    if(buddy>=0){
      $(".sidekick").setAttribute("aria-label","去看看 "+displayName(buddy));
      drawFriend($(".sidekick canvas"),buddy);
    }
    $(".scout").hidden=hint;
    const sky=complete()?(n?"，六颗星组成王冠":"，山顶升起彩虹"):"";
    water.setAttribute("aria-label",(n?"月光下的海港，极光与发光的海面":"晴朗的温哥华港、帆船和水上飞机")+sky);
    art.shells(shells,progress.shells,n);
    art.dot(dot,n,hint,progress.shells[index]?shells[index]:null,crown());
    art.hatch($(".tide-egg canvas"),count(progress.shells),n);
    $(".tide-egg").setAttribute("aria-label",lit()?"和寄居蟹 Tillo 打个招呼":"看看这颗蛋，已获得 "+count(progress.shells)+" / 3 枚贝壳");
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
      say(crown()?"获得海港王冠！":lit()?"Tillo 破壳了！灯塔亮了。":"+ "+shellNames[id]+"贝壳");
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
    const bonus=first&&complete()?(night()?" · 已解锁星冠！":" · 已解锁彩虹！"):"";
    say((first?friends[selected][0]+" 进化为 "+displayName(selected)+"!":"已切换为 "+displayName(selected))+bonus);
  };
  $(".befriend").onclick=()=>{
    if(!progress.friends[selected]){
      progress.friends[selected]=true;save();paint();hop($(".portrait canvas"));
      keepVisible($(".befriend"));
      say(crown()?"获得海港王冠！":friends[selected][0]+" 已加入图鉴！");
      return;
    }
    progress.buddy=progress.buddy===selected?-1:selected;
    save();switchTo("notes");
    const b=progress.buddy===-1?$(".dot"):$(".sidekick");
    b.focus({preventScroll:true});hop(b.querySelector("canvas"));
    say((progress.buddy===-1?"Dot":displayName(selected))+" 和你同行！");
  };
  $(".tide-egg").onclick=()=>{
    hop($(".tide-egg canvas"));
    if(hint){hint=false;paint()}
    say(lit()?(night()?"Tillo 戴着月亮。":"Tillo 背着太阳。"):["找到三枚贝壳就能孵化我！","1/3 · 蛋壳裂开了一点！","2/3 · 还差一枚贝壳！"][count(progress.shells)]);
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
