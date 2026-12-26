// Harbour Island only. Each radar value comes from the work visitors can open.
(() => {
  "use strict";
  const root = document.querySelector("#skills .skills-grid");
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const zh = document.documentElement.lang.startsWith("zh");
  const t = (en, cn) => zh ? cn : en;
  const roles = {
    analyst:t("Data Analyst","数据分析师"),
    scientist:t("Data Scientist","数据科学家"),
    business:t("Business Analyst","商业分析师")
  };
  // These role tags suggest examples to explore. They are not hiring benchmarks.
  const work = [
    ["lab/#agents",t("Five AI agents","五个智能体的投票"),["ai","finance"],["scientist","business"]],
    ["health_service_10k",t("Healthcare competitors · Word2Vec","医疗同行识别 · Word2Vec"),["research","data","ai"],["analyst","business","scientist"]],
    ["tools/market-sizing/",t("Market sizing","市场规模估算"),["research","models"],["business"]],
    ["research/#industries",t("Industry comparisons","行业数据对比"),["research","data"],["analyst","business"]],
    ["writing/optum-revenue/#reconcile",t("Optum revenue","Optum 收入核对"),["finance","research"],["analyst","business"]],
    ["#acb-mcp",t("Cost base calculator · MCP","持仓成本计算 · MCP"),["finance","automation"],["analyst"]],
    ["tools/sensitivity-analysis/",t("Sensitivity analysis","敏感性分析"),["models","finance"],["scientist","business"]],
    ["yvr_energy",t("YVR energy forecast","温哥华机场能耗预测"),["models","data"],["analyst","scientist"]],
    ["school_bus_optimization",t("School bus routes","校车路线优化"),["models"],["scientist","business"]],
    ["tools/csv-health-check/",t("CSV Health Check","数据体检"),["data","automation"],["analyst","scientist"]],
    ["#vlog-pipeline",t("Vlog captions · Whisper","视频字幕 · Whisper"),["automation","ai"],["scientist"]],
    ["#profiler-mcp","Data Profiler MCP",["automation","ai"],["analyst","scientist"]],
    ["how-i-work/#check-a-file",t("Sales cleanup","清理销售数据"),["data"],["analyst","business"]]
  ];
  const axes = [
    ["ai","AI / MCP"], ["data",t("Data","数据")],
    ["models",t("Modeling","建模")], ["finance",t("Finance","财务")],
    ["research",t("Research","研究")], ["automation",t("Automation","自动化")]
  ].map(([key,label]) => ({key,label,items:work.filter(item => item[2].includes(key))}));
  const max = Math.max(...axes.map(axis => axis.items.length));
  const svg = $("#radar"), toggle = $(".radar-overview button"), chips = $("#radarChips");
  const note = $("#radarNote"), hint = note.textContent, list = $(".skill-projects");
  let role = null, active = null;
  const filtered = axis => axis.items.filter(item => !role || item[3].includes(role));
  const count = n => zh ? n+" 个项目" : n+(n===1?" project":" projects");
  const ns = "http://www.w3.org/2000/svg";
  const point = (i,r) => {
    const a = i * 2 * Math.PI / axes.length;
    return [230+Math.sin(a)*r,152-Math.cos(a)*r];
  };
  function shape(tag,attrs,parent=svg) {
    const node = document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    parent.append(node);
    return node;
  }
  const outline = get => axes.map((axis,i)=>point(i,104*get(axis)/max).join(",")).join(" ");
  for(let ring=1;ring<=max;ring++) shape("polygon",{class:"rdr-ring",points:outline(()=>ring)});
  axes.forEach((_,i)=>{
    const [x2,y2]=point(i,104);
    shape("line",{class:"rdr-spoke",x1:230,y1:152,x2,y2});
  });
  shape("polygon",{class:"rdr-me-fill",points:outline(a=>a.items.length)});
  const overlay = shape("polygon",{class:"rdr-arch"});
  const nodes = axes.map((axis,i)=>{
    const [x,y] = point(i,104*axis.items.length/max);
    const [lx,ly] = point(i,i%3===0?135:125);
    const g = shape("g",{class:"rdr-axis",role:"button",tabindex:0,"aria-controls":"skill-projects"});
    shape("circle",{class:"rdr-hit",cx:x,cy:y,r:19,fill:"transparent"},g);
    shape("path",{class:"rdr-star",transform:"translate("+x+" "+y+")",d:"M0 -8 L2.5 -2.5 8 0 2.5 2.5 0 8 -2.5 2.5 -8 0 -2.5 -2.5Z"},g);
    const anchor = i===0||i===3?"middle":i<3?"start":"end";
    shape("rect",{x:lx-(anchor==="middle"?57:anchor==="end"?114:0),y:ly-21,width:114,height:42,fill:"transparent"},g);
    const label=shape("text",{class:"rdr-axis-label",x:lx,y:ly+5,"text-anchor":anchor},g);
    g.addEventListener("click",()=>{
      active=active===axis?null:axis;
      renderRadar();
      if(!active)return;
      const dock=document.querySelector(".chat-dock")?.getBoundingClientRect();
      const bottom=dock?.height?Math.min(innerHeight,dock.top):innerHeight;
      const bounds=list.getBoundingClientRect();
      if(bounds.bottom>bottom-12)list.scrollIntoView({block:"nearest",behavior:"instant"});
    });
    g.addEventListener("keydown",e=>{
      if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)g.dispatchEvent(new Event("click"))}
    });
    return {g,label};
  });
  function renderRadar(){
    overlay.setAttribute("points",role?outline(a=>filtered(a).length):"");
    overlay.style.display=role?"":"none";
    $("#roleLegend").hidden=!role;
    $("#roleLabel").textContent=role?roles[role]+t(" examples","示例"):"";
    for(const button of chips.children) {
      const on=button.dataset.role===role;
      button.setAttribute("aria-pressed",String(on));
      button.classList.toggle("on",on);
    }
    axes.forEach((axis,i)=>{
      const {g,label}=nodes[i], n=filtered(axis).length;
      const total=axis.items.length;
      label.textContent=axis.label+" "+(role?n+"/":"")+total;
      g.setAttribute("aria-pressed",String(axis===active));
      g.setAttribute("aria-label",axis.label+" · "+count(total)+(role?" · "+roles[role]+" "+count(n):""));
    });
    list.replaceChildren();
    if(!active){
      note.textContent=role?t("The dashed line shows projects tagged for this role. Select a skill.","虚线表示适合该岗位的示例项目数。点选技能查看。"):hint;
      return;
    }
    const items=filtered(active);
    note.textContent=active.label+" · "+(role?roles[role]+" · ":"")+count(items.length);
    if(!items.length)note.textContent+=t(". Clear the role to see all examples.","。取消岗位筛选可查看全部案例。");
    for(const [dest,name] of items){
      const link=document.createElement("a");
      link.textContent=name+" →";
      if(document.getElementById(dest)?.matches(".proj")){
        link.href="#"+dest;
        link.dataset.project=dest;
        link.setAttribute("aria-haspopup","dialog");
        link.setAttribute("aria-controls","panel");
      }else link.href=window.portfolioLink(dest);
      list.append(link);
    }
  }
  for(const [key,name] of Object.entries(roles)){
    const button=document.createElement("button");
    button.type="button";button.className="tl-chip";button.dataset.role=key;
    button.textContent=name;
    button.onclick=()=>{role=role===key?null:key;renderRadar()};
    chips.append(button);
  }
  toggle.onclick=()=>{
    chips.hidden=!chips.hidden;
    toggle.setAttribute("aria-expanded",String(!chips.hidden));
    if(chips.hidden){role=null;renderRadar()}
  };
  list.id="skill-projects";
  renderRadar();
  $(".radar-col").hidden=false;

  // The same three challenges are available to both visitors in a habitat.
  const guide = window.harbourGuide;
  if(!guide?.train || !window.HTMLDialogElement) return;
  const tasks = [
    {
      situation:t("Optum’s businesses report $276.10B in total. The consolidated figure is $270.62B. One division sold $5.48B of services to another. What should you do?",
        "Optum 各部门的收入合计为 2,761 亿美元，合并收入为 2,706.2 亿美元。其中一个部门向另一个部门提供了 54.8 亿美元的服务。合并时怎么处理？"),
      options:[t("Add the internal sale","加上这笔内部收入"),t("Remove the internal sale once","抵销这笔内部收入一次"),t("Keep every sale","保留所有部门收入")],
      answer:1,
      hint:t("Would a sale between two Optum teams bring in money from an outside customer?","两个部门之间的交易，给集团带来了外部客户的收入吗？"),
      why:t("$276.10B minus $5.48B gives $270.62B. The subtotal already accounts for the internal sale.","2,761 亿减去 54.8 亿，正好是 2,706.2 亿美元。合并后无需再次扣减。"),
      action:t("Check the filing","查看财报核对过程")
    },
    {
      situation:t("The sample totals CAD 3,523.74. Order 1015 for CAD 305 was imported twice. Another row has a space after “East”. Which fix reduces total sales to CAD 3,218.74?",
        "样本销售总额为 3,523.74 加元。305 加元的订单 1015 导入了两次，另一行的 East 后面多了空格。哪一步能把总额调回 3,218.74 加元？"),
      options:[t("Remove one copy of order 1015","只移除一条重复的 1015 订单"),t("Trim the space after East","清理 East 后面的空格"),t("Delete both copies of order 1015","删除两条 1015 订单")],
      answer:0,
      hint:t("East affects the region total. How many copies of the real order should remain?","空格只影响分地区统计。真实订单应该保留几次？"),
      why:t("One sale was counted twice. Removing the extra row subtracts CAD 305. Trimming East only changes how sales are grouped.","同一笔销售被算了两次。移除重复行后，总额减少 305 加元。清理空格只改变地区归类。"),
      action:t("Try the sales file","动手核对销售表")
    },
    {
      situation:t("Two agents must argue opposite sides. Both have credible evidence. Three more reach independent conclusions. Whose views count in the vote?",
        "两个智能体分别负责正反方辩论，双方都能拿出可信证据。另三个智能体独立判断。这一轮该计算谁的票？"),
      options:[t("All five agents","全部五个智能体"),t("The two assigned advocates","指定的正反方"),t("The three independent reviewers","三位独立评审")],
      answer:2,
      hint:t("Two agents were assigned a position before they saw the evidence.","有两个智能体在看到证据之前就已经被指定了立场。"),
      why:t("The two advocates test the argument. Here, the three independent judgments determine the tally. Try changing the evidence in the lab.","正反方负责检验论据。这一轮只计三位独立评审的票。去实验室改变证据条件，看看结果怎么变。"),
      action:t("Try the voting lab","试试投票实验")
    }
  ];
  // Habitat IDs stay stable when the visible cards are reordered.
  const cards=tasks.map((_,i)=>root.querySelector('.skill-party [data-resident="'+i+'"]').closest("article"));
  const modal=document.createElement("dialog");
  modal.id="skill-challenge";
  modal.setAttribute("aria-labelledby","challenge-title");
  modal.setAttribute("aria-describedby","challenge-situation");
  modal.innerHTML='<header><canvas aria-hidden="true"></canvas><div><small></small><b></b></div><button type="button" class="challenge-close" autofocus>×</button></header>'+
    '<h2 id="challenge-title"></h2><p id="challenge-situation"></p><div class="challenge-choices"></div>'+
    '<p class="challenge-reply" role="status"></p><footer><a></a><button class="challenge-visit" type="button" hidden></button></footer>';
  document.body.append(modal);
  const get=sel=>modal.querySelector(sel);
  const choices=get(".challenge-choices"), feedback=get(".challenge-reply"), visit=get(".challenge-visit");
  const close=get(".challenge-close");
  close.setAttribute("aria-label",t("Close challenge","关闭挑战"));
  close.onclick=()=>modal.close();
  modal.addEventListener("click",e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
  });
  let entry, resident, current;
  function updateXP(){
    const state=guide.state();
    cards.forEach((card,i)=>{
      card.querySelector(".skill-xp").hidden=!state.skills[i];
      const friend=card.querySelector(".wild");
      friend.title=state.names[i*2+Number(state.night)]+t(" · Skill challenge"," · 技能挑战");
      friend.setAttribute("aria-label",friend.title);
    });
    if(modal.open){
      guide.draw(get("canvas"),resident);
      if(!state.skills[current]&&choices.hidden)modal.close();
    }
  }
  function finish(i,fresh){
    const state=guide.state(), name=state.names[resident];
    const award=fresh?"+1 XP":t("Completed · 1 XP","已完成 · 1 XP");
    get("header b").textContent=name+" · "+award;
    choices.hidden=true;
    feedback.className="challenge-reply correct";
    feedback.textContent=tasks[i].why;
    visit.hidden=false;
    visit.textContent=(!state.friends[resident]?t("Meet ","结识 "):state.evolved[resident]?t("Visit ","查看 "):t("Evolve ","进化 "))+name+" →";
    if(fresh)visit.focus({preventScroll:true});
    if(!state.canSave)feedback.textContent+=t(" Progress lasts for this page only."," 本次进度仅在当前页面有效。");
  }
  visit.onclick=()=>{modal.close();guide.meet(entry,resident)};
  function play(i,link,trigger){
    const item=tasks[i], state=guide.state();
    current=i; entry=trigger;
    resident=i*2+Number(state.night);
    guide.draw(get("canvas"),resident);
    get("header small").textContent=cards[i].querySelector("h3").textContent;
    get("header b").textContent=state.names[resident]+" · "+t("Earn 1 XP","挑战得 1 XP");
    get("h2").textContent=link.textContent.replace(" →","");
    get("#challenge-situation").textContent=item.situation;
    get("footer a").href=link.href;
    get("footer a").textContent=item.action+" →";
    feedback.className="challenge-reply";
    feedback.textContent=t("One correct answer unlocks evolution for both day and night friends.","答对即可为这对昼夜精灵解锁进化。");
    choices.replaceChildren();
    choices.hidden=false;visit.hidden=false;
    visit.textContent=(state.friends[resident]?t("Visit ","查看 "):t("Meet ","结识 "))+state.names[resident]+" →";
    item.options.forEach((label,j)=>{
      const option=document.createElement("button");
      option.type="button";option.textContent=label;
      option.onclick=()=>{
        if(j!==item.answer){
          option.classList.add("missed");
          feedback.textContent=item.hint;
          return;
        }
        finish(i,guide.train(i));
      };
      choices.append(option);
    });
    if(state.skills[i])finish(i,false);
    modal.showModal();
    modal.scrollTop=0;
  }
  cards.forEach((card,i)=>{
    const link=card.querySelector(".skill-task"), friend=card.querySelector(".wild");
    function start(e){
      if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
      e.preventDefault();play(i,link,e.currentTarget);
    }
    link.setAttribute("aria-haspopup","dialog");
    link.setAttribute("aria-controls",modal.id);
    link.addEventListener("click",start);
    friend.onclick=start;
    friend.setAttribute("aria-controls",modal.id);
    friend.setAttribute("aria-describedby","skill-"+i);
    link.id="skill-"+i;
  });
  window.addEventListener("portfolio:progress",updateXP);
  updateXP();
})();
