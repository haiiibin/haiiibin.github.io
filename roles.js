// Career progress holds public task IDs only. It never reads file contents or form fields.
(() => {
  "use strict";
  const guide=window.harbourGuide;
  if(!guide||document.documentElement.classList.contains("professional"))return;
  const $=s=>document.querySelector(s), book=$("#field-notes"), home=$(".atlas-start");
  const t=(en,cn)=>document.documentElement.lang.startsWith("zh")?cn:en;
  const roles=[
    [1,t("Beacon Point","灯塔岬"),t("Financial analyst","财务分析师"),t("Which sales count toward growth?","谁贡献了新增收入？"),
      ["reconcile",t("Apply the internal sales adjustment","抵销集团内部销售"),"writing/optum-revenue/#reconcile"],
      ["growth",t("Solve the revenue growth question","答对收入增长贡献题"),"writing/optum-revenue/#growth"]],
    [2,t("Honey Mill","蜂蜜磨坊"),t("Data analyst","数据分析师"),t("Why don’t the sales totals match?","销售总额为什么对不上？"),
      ["clean",t("Remove duplicates and trim spaces","去掉重复订单并清理空格"),"writing/sales-cleanup/#sales-demo"],
      ["sample",t("Run the sample in CSV Health Check","用内置示例做一次数据体检"),"tools/csv-health-check/"]],
    [0,t("Cedar Library","雪松图书馆"),t("Research analyst","行业研究员"),t("What makes two figures comparable?","怎样让两个数字能放在一起比较？"),
      ["company",t("Compare a different company or metric","切换公司、指标或财年"),"research/#companies"],
      ["sector",t("Change an industry, economy or year","切换行业、经济体或年份"),"research/#industries"]],
    [3,t("Market Pier","贸易码头"),t("Market strategist","市场策略师"),t("Could a snowboard rental shop grow?","单板租赁店还有多大增长空间？"),
      ["size",t("Change a market sizing assumption","修改一项市场规模假设"),"tools/market-sizing/"],
      ["matrix",t("Pick a scenario outside the centre","选择一个非基准的矩阵格子"),"tools/sensitivity-analysis/"]],
    [5,t("Signal Observatory","信号山天文台"),t("AI researcher","AI 研究员"),t("When should a debate change the vote?","哪种证据会改变投票结果？"),
      ["vote",t("Change an independent vote","改变一位独立评审的投票"),"lab/#agents"],
      ["evidence",t("Change the evidence in the debate","改变正反双方的论据条件"),"lab/#agents"]],
    [4,t("Snowcap Lodge","雪峰小屋"),t("Route planner","路线规划师"),t("How much does winter add to bus costs?","冬季校车一年多花多少钱？"),
      ["winter",t("Apply the winter walking limit","切换到冬季步行限制"),"bus"],
      ["cost",t("Work out the annual cost increase","算出全年新增成本"),"quiz"]]
  ];
  const tasks=roles.flatMap(r=>[r[4][0],r[5][0]]);
  const key="allen.careers.v1";
  let memory={},canSave=true,selected=0,returnTo,watchBus=false;
  function load(){
    try{memory=JSON.parse(localStorage.getItem(key)||"{}")||{}}catch{canSave=false}
    const active=Number.isInteger(memory.active)&&roles[memory.active]?memory.active:null;
    memory={active,done:tasks.filter(k=>Array.isArray(memory.done)&&memory.done.includes(k))};
    ["reconcile","clean","winter"].forEach((k,i)=>{
      if(guide.state().shells[i]&&!memory.done.includes(k))memory.done.push(k);
    });
  }
  load();
  selected=memory.active??0;
  function save(){
    try{localStorage.setItem(key,JSON.stringify(memory))}catch{canSave=false}
  }
  const has=k=>memory.done.includes(k),score=r=>Number(has(r[4][0]))+Number(has(r[5][0]));
  const levels=[t("Explorer","探索者"),t("Apprentice","见习"),t("Specialist","专精")];
  const atlas=document.createElement("dialog");
  atlas.id="careers";atlas.setAttribute("aria-labelledby","atlas-title");
  atlas.innerHTML=`
    <header class="atlas-head">
      <div><small>HARBOUR ISLAND</small><h2 id="atlas-title">${t("Career quests","职业挑战")}</h2></div>
      <button class="atlas-theme" aria-label="${t("Switch day or night","切换昼夜")}"></button>
      <button class="atlas-close" aria-label="${t("Close","关闭")}">×</button>
    </header>
    <div class="atlas-layout">
      <div class="atlas-scene" role="group" aria-label="${t("Choose a location","选择地点")}">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path id="career-route" d="M18 68 Q28 97 49 80 T82 62 Q97 45 80 23 Q65 10 48 34 Q40 47 19 23" vector-effect="non-scaling-stroke"/>
          <use href="#career-route" vector-effect="non-scaling-stroke"/>
        </svg>
      </div>
      <div class="atlas-role">
        <div class="role-meta"><span></span><b></b></div>
        <h3></h3>
        <button class="role-friend"><canvas aria-hidden="true"></canvas><span></span></button>
        <p class="role-prompt"></p>
        <div class="role-list"></div>
        <div class="atlas-quiz" hidden>
          <p>${t("Annual cost rises from $1,728,000 to $2,112,500. By how much?","全年成本从 $1,728,000 增至 $2,112,500，相差多少？")}</p>
          <button>$384,500</button><button>$394,500</button><small role="status"></small>
        </div>
        <button class="badge-save" hidden>${t("Save my badge ↓","保存职业徽章 ↓")}</button>
      </div>
    </div>
    <footer class="atlas-foot"><div class="role-stamps"></div><span></span></footer>`;
  document.body.append(atlas);
  const by=q=>atlas.querySelector(q), quiz=by(".atlas-quiz"), pins=[],stamps=[];
  const completedLabel=t("Completed","已完成");
  function linkButton(cls,label,parent){
    const b=document.createElement("button");
    b.type="button";b.className=cls;b.textContent=label;parent.append(b);
    return b;
  }
  roles.forEach(([friend,place,title],i)=>{
    const pin=linkButton("atlas-pin","",by(".atlas-scene"));
    const [x,y]=[[18,68],[49,80],[82,62],[80,23],[48,34],[19,23]][i];
    pin.style.left=x+"%";pin.style.top=y+"%";
    pin.innerHTML="<canvas aria-hidden='true'></canvas><span>"+place+"</span><b></b>";
    pin.onclick=()=>choose(i);pins.push(pin);
    const stamp=linkButton("role-stamp","",by(".role-stamps"));
    stamp.innerHTML="<canvas aria-hidden='true'></canvas>";
    stamp.onclick=()=>choose(i);stamps.push(stamp);
  });
  const openLabel=t("Career quests","职业挑战");
  const guideLink=linkButton("role-guide",openLabel+" ↗",book.querySelector(".souvenirs"));
  const exit=$(".return-path");
  const back=exit?linkButton("role-back",openLabel,exit):null;
  const notice=linkButton("role-note","",document.body);notice.hidden=true;
  let timeout;
  function choose(id){
    selected=id;
    quiz.hidden=true;quiz.querySelector("small").textContent="";
    render();
  }
  function open(from,id=memory.active??selected){
    if(atlas.open)return;
    if(book.open){watchBus=false;book.close()}
    returnTo=from;
    choose(id);
    atlas.showModal();atlas.scrollTop=0;
    by(".atlas-close").focus({preventScroll:true});
    notice.hidden=true;
  }
  function refresh(){
    const completed=roles.filter(r=>score(r)===2).length;
    const id=memory.active??selected;
    if(home){
      home.hidden=false;
      guide.draw(home.querySelector("canvas"),roles[id][0]);
      home.querySelector("small").textContent=memory.active===null?t("Six friends, twelve tasks","六位伙伴，十二个任务"):roles[id][2]+" · "+score(roles[id])+"/2";
      home.querySelector("b").textContent=completed+"/6 ↗";
    }
    guideLink.textContent=openLabel+" · "+completed+"/6 ↗";
    if(back)back.textContent=openLabel+" · "+completed+"/6";
    if(atlas.open)render();
    const badge=book.querySelector(".role-profile");
    if(badge)badge.textContent=label(+badge.dataset.role);
  }
  function label(i){return roles[i][2]+" · "+levels[score(roles[i])]+" ↗"}
  function render(){
    const st=guide.state(),role=roles[selected],done=score(role);
    let count=0;
    roles.forEach(([id,place,title],i)=>{
      const pin=pins[i],stamp=stamps[i],progress=score(roles[i]),complete=progress===2;
      if(complete)count++;
      for(const b of [pin,stamp]){
        guide.draw(b.querySelector("canvas"),id);
        b.setAttribute("aria-pressed",String(i===selected));
        b.classList.toggle("earned",complete);
        b.setAttribute("aria-label",place+" / "+title+" "+progress+"/2");
        b.title=place+" · "+title+" "+progress+"/2";
      }
      pin.querySelector("b").textContent=complete?"✓":progress?"1":"";
    });
    by(".atlas-theme").textContent=st.night?"☀":"☾";
    by(".role-meta span").textContent="0"+(selected+1)+" / "+role[1];
    by(".role-meta b").textContent=levels[done]+" "+done+"/2";
    by(".atlas-role h3").textContent=role[2];
    guide.draw(by(".role-friend canvas"),role[0]);
    by(".role-friend span").textContent=st.names[role[0]]+" ↗";
    by(".role-prompt").textContent=role[3];
    const list=by(".role-list");list.replaceChildren();
    for(const [task,title,dest] of role.slice(4)){
      const el=document.createElement(dest==="quiz"||dest==="bus"?"button":"a");
      if(el.tagName==="A")el.href=window.portfolioLink(dest);
      el.dataset.job=task;
      el.classList.toggle("done",has(task));
      el.innerHTML="<b>"+(has(task)?"✓":"○")+"</b><span>"+title+"</span><i>↗</i>";
      if(has(task))el.setAttribute("aria-label",completedLabel+" · "+title);
      if(dest==="quiz")el.disabled=!has("winter");
      el.onclick=()=>{
        memory.active=selected;save();
        if(dest==="bus"){watchBus=true;atlas.close();guide.open(returnTo,2)}
        else if(dest==="quiz"){quiz.hidden=false;quiz.querySelector("button").focus()}
        else atlas.close();
      };
      list.append(el);
    }
    by(".badge-save").hidden=done!==2;
    by(".atlas-foot span").textContent=canSave&&st.canSave?
      count+"/6 "+t("badges","枚徽章")+" · "+t("Saved on this device","保存在本机"):t("Progress lasts for this page","进度仅在当前页面有效");
  }
  function earn(id){
    if(!tasks.includes(id)||has(id))return;
    const i=roles.findIndex(r=>r.slice(4).some(a=>a[0]===id));
    memory.done.push(id);memory.active=i;save();refresh();
    if(book.open||atlas.open)return;
    clearTimeout(timeout);
    notice.textContent="✓ "+roles[i][2]+" · "+(score(roles[i])===2?t("Badge earned","获得徽章"):"1/2")+" ↗";
    notice.hidden=false;
    timeout=setTimeout(()=>notice.hidden=true,4700);
  }
  by(".atlas-close").onclick=()=>atlas.close();
  by(".atlas-theme").onclick=()=>window.portfolioTheme.flip();
  by(".role-friend").onclick=()=>{atlas.close();guide.meet(returnTo,roles[selected][0])};
  atlas.addEventListener("close",()=>{
    if(!book.open&&returnTo?.isConnected&&!returnTo.hidden)returnTo.focus({preventScroll:true});
  });
  atlas.addEventListener("click",e=>{
    const r=atlas.getBoundingClientRect();
    if(e.target===atlas&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))atlas.close();
  });
  book.addEventListener("close",()=>{if(watchBus){watchBus=false;open(returnTo,5)}});
  quiz.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{
    if(i===0&&has("winter")){
      earn("cost");quiz.hidden=true;by(".badge-save").focus();
    }else quiz.querySelector("small").textContent=t("Subtract the regular cost from the winter cost.","用冬季成本减去平时的成本，再试一次。");
  });
  by(".badge-save").onclick=()=>{
    const canvas=document.createElement("canvas"),c=canvas.getContext("2d"),st=guide.state();
    canvas.width=960;canvas.height=540;
    const dark=st.night,ink=dark?"#fff7df":"#143e45";
    c.fillStyle=dark?"#11273d":"#fff9e9";c.fillRect(0,0,960,540);
    c.fillStyle=dark?"#28445d":"#d4eee1";c.beginPath();c.arc(737,233,178,0,7);c.fill();
    c.drawImage(pins[selected].querySelector("canvas"),554,50,366,366);
    c.fillStyle=ink;
    const line=(txt,y,font)=>{c.font=font;c.fillText(txt,58,y,505)};
    line("HARBOUR ISLAND    /    0"+(selected+1),84,"bold 24px monospace");
    line(roles[selected][2],195,"bold 60px Georgia");
    line(roles[selected][1]+" · "+st.names[roles[selected][0]],254,"600 29px system-ui");
    line(t("Both missions complete","已完成两项任务"),324,"600 24px system-ui");
    line("Allen Yu   /   haiiibin.github.io",412,"600 23px system-ui");
    const coast=document.createElement("canvas");
    window.portfolioArt.harbour(coast,dark,false,true,false,2,false);
    c.imageSmoothingEnabled=false;c.drawImage(coast,0,450,960,260);
    const a=document.createElement("a");a.download="harbour-career-0"+(selected+1)+".png";
    a.href=canvas.toDataURL();a.click();
  };
  [home,back,guideLink,notice].forEach(b=>{if(b)b.onclick=()=>open(b===guideLink||b===notice?home||back||$(".guide-key"):b)});
  window.addEventListener("portfolio:encounter",event=>{
    const i=roles.findIndex(r=>r[0]===event.detail);
    if(i<0)return;
    const b=linkButton("role-profile",label(i),book.querySelector(".profile .type"));
    b.dataset.role=i;b.onclick=()=>open(home||back||$(".guide-key"),i);
  });
  window.addEventListener("portfolio:check",e=>{
    const i=[0,1,1,2][e.detail];
    if(window.portfolioCases.results().earned[i])earn(["reconcile","clean","winter"][i]);
  });
  window.addEventListener("portfolio:job",e=>earn(e.detail));
  $(".picks button")?.addEventListener("click",()=>earn("growth"));
  document.querySelectorAll(".votes select").forEach(b=>b.addEventListener("change",()=>earn(b.id==="evidence"?"evidence":"vote")));
  let sample=false;
  $("#try-sample")?.addEventListener("click",()=>sample=true);
  window.addEventListener("portfolio:file",()=>{
    if(sample&&window.csvTotals?.sample){sample=false;earn("sample")}
  });
  window.addEventListener("portfolio:clear-roles",()=>{
    memory={active:null,done:[]};selected=0;notice.hidden=true;
    try{localStorage.removeItem(key)}catch{}
    refresh();
  });
  for(const ev of ["portfolio:theme","portfolio:art","portfolio:progress"])window.addEventListener(ev,refresh);
  window.addEventListener("storage",e=>{if(e.key===key||e.key===null){load();refresh()}});
  window.addEventListener("pageshow",()=>{if(canSave)load();refresh()});
  function direct(){
    const match=location.hash.match(/^#roles(?:\/([1-6]))?$/);
    if(!match)return;
    open(home||back||$(".guide-key"),match[1]?Number(match[1])-1:memory.active??0);
    history.replaceState(null,"",location.pathname+location.search);
  }
  refresh();direct();window.addEventListener("hashchange",direct);
})();
