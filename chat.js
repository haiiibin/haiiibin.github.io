(() => {
  "use strict";
  const base = new URL("./", document.currentScript.src);
  const professional = document.documentElement.classList.contains("professional");
  const recipient = "haibiny123@gmail.com";
  const work = "how-i-work/index.html";
  const article = "writing/optum-revenue/index.html";
  const repo = "https://github.com/haiiibin/";
  const line = body => '<svg viewBox="0 0 24 24" aria-hidden="true">'+body+'</svg>';
  const icon = {
    ask:line('<path d="M21 11.5c0 4.5-4 8-9 8-1.2 0-2.5-.2-3.6-.6L3 21l1.4-5a7.5 7.5 0 0 1-1.4-4.5c0-4.4 4-8 9-8s9 3.6 9 8Z"/><path d="M8 11.5h.2m3.7 0h.2m3.7 0h.2" stroke-width="2.5"/>'),
    mail:line('<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'),
    close:line('<path d="M6 6l12 12M18 6 6 18"/>'),
    up:line('<path d="M12 20V4m-7 7 7-7 7 7"/>')
  };
  const dock = document.createElement("aside");
  dock.className = "chat-dock";
  dock.setAttribute("aria-label","Ask or contact Allen");
  dock.innerHTML = '<button type="button" class="chat-ask" aria-haspopup="dialog" aria-controls="conversation"><span class="chat-badge">'+icon.ask+'</span><span>Ask about Allen<span class="more">’s work</span>…</span><kbd aria-hidden="true">/</kbd></button>'+
    '<button type="button" class="chat-mail" aria-haspopup="dialog" aria-controls="conversation">'+icon.mail+'<span>Message<span class="more"> Allen</span></span></button>';
  const box = window.portfolioDialog();
  box.id = "conversation";
  box.setAttribute("aria-label","Portfolio guide and messages");
  box.innerHTML = `
    <div class="chat-head">
      <button type="button" id="ask-view" aria-controls="qa" aria-pressed="true">Ask about Allen</button>
      <button type="button" id="mail-view" aria-controls="letter" aria-pressed="false">Message Allen</button>
      <button type="button" class="x" aria-label="Close conversation"></button>
    </div>
    <div class="conversation-body" id="qa">
      <div class="chat-scroll">
        <div class="bubbles" role="log" aria-label="Questions and answers" aria-live="polite"></div>
        <div class="suggest" aria-label="Questions to try"></div>
      </div>
      <form class="compose" autocomplete="off">
        <input type="text" placeholder="Ask a question…" aria-label="Question about Allen" maxlength="300" required enterkeyhint="send">
        <button type="submit" class="primary" aria-label="Ask question"></button>
      </form>
      <div class="chat-note"><span>Automated answers from this site. Questions stay on this device.</span><button type="button" class="quiet" id="reset-qa">Clear chat</button></div>
    </div>
    <form class="letter" id="letter" method="post" hidden>
      <p class="bubble">What would you like to talk about? Leave your email so Allen can reply.</p>
      <label class="field">Your message<textarea rows="4" name="message" maxlength="2000" placeholder="Hi Allen, I’d love to chat about…" required></textarea></label>
      <label class="field">Your email<input type="email" autocomplete="email" maxlength="254" name="email" placeholder="you@example.com" required></label>
      <input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" hidden>
      <div class="letter-bottom">
        <small>Only your email and message go to <a href="https://formsubmit.co/privacy.pdf" target="_blank" rel="noreferrer">FormSubmit</a> for delivery. It keeps submissions for 30 days.</small>
        <button type="submit" class="primary">Send message</button>
      </div>
      <p class="letter-status" role="status" aria-live="polite"></p>
    </form>`;
  if(professional){
    dock.querySelector(".chat-ask").setAttribute("aria-label","Ask about Allen or send a message");
    dock.querySelector(".chat-mail").setAttribute("aria-label","Message Allen");
    document.querySelector("#themeBtn").before(dock);
  }else (document.querySelector(".chat-space")||document.body).append(dock);
  document.body.append(box);
  const $ = selector => box.querySelector(selector);
  const chat = $("#qa"), form = $("#letter"), input = $(".compose input"), log = $(".bubbles");
  const logArea = $(".chat-scroll"), suggestions = $(".suggest"), message = form.elements.message;
  const send = $(".letter-bottom button"), status = $(".letter-status");
  $(".x").innerHTML = icon.close;
  $(".compose button").innerHTML = icon.up;

  // The guide matches public topics locally. Only the separate contact form uses a network request.
  const facts = [
    ["sensitivity",/sensitivity|what[ -]if|敏感性|情景分析|敏感度/,
      "Choose two assumptions to compare 25 possible annual revenue outcomes. Select any cell to see the change from the base case.",
      "选择两个变量，对比 25 种年收入结果。点选任一格就能查看与基准的差额。","tools/sensitivity-analysis/","Open sensitivity analysis"],
    ["sizing",/market siz|addressable market|\btam\b|市场规模|市场估算|市场测算/,
      "Start with customer spending or an annual market total. Adjust reach, market share and growth to estimate TAM, SAM and SOM.",
      "可以从客户消费或市场年总额起算，调整覆盖率、预计份额和增长率，估算 TAM、SAM 和 SOM。","tools/market-sizing/","Open market sizing"],
    ["research-library",/research library|industry data|company data|excel model|研究库|行业数据|公司数据|模型库|财报库/,
      "Compare six companies using their annual filings, explore World Bank industry data and download a market sizing model.",
      "可以对照六家公司的年报，查世界银行的行业数据，也可以下载市场规模模型。","research/","Open research library"],
    ["toolbox",/business tools|toolbox|tool library|工具箱|工具库|商业工具/,
      "Estimate a market, test assumptions in a sensitivity table, or check a spreadsheet in this browser.",
      "可以在浏览器里估算市场、做敏感性分析，或检查自己的表格。","tools/","Open the tool library"],
    ["lab",/\blab\b|interactive demo|playground|实验室|互动演示|在线体验/,
      "Try the voting rules, change a weighted average, cut a short storyboard or check the sales file. All four demos run in your browser.",
      "你可以试试智能体投票、加权平均成本、剪辑分镜和销售数据清洗。四个演示都直接在浏览器里运行。","lab/","Open the lab"],
    ["island",/harbour island|evol(ve|ution)|passport|shell|postcard|collect.*stamp|island trail|field guide|meet.*friend|budskip|moondrift|pipbee|lumibell|puffpeak|duskquill|精灵|进化|明信片|集章|贝壳|护照/,
      "Open Journey map under Experience and choose a stop to meet a friend. Collect six stamps for a postcard. Solve the three Field notes puzzles to earn shells for evolution.",
      "在“经历”里点“经历地图”，选一个地标就能盖章、结交精灵。完成 Field notes 的三个小任务可以获得进化用的贝壳。六站走完，就能带走一张有随行伙伴的明信片。","#career","Explore the island"],

    ["contact",/contact|联系方式|reach (him|you|allen)|get in touch|collaborat|email|e-mail|linkedin|send (a )?message|say hi|联系|留言|邮箱|合作|发消息/,
      "Use Message Allen to send a note with your reply email. Your questions here stay private. You can also connect on LinkedIn.",
      "点 Message Allen 可以给 Allen 留言并留下回复邮箱。问答内容不会随留言发送。你也可以通过 LinkedIn 联系他。","https://www.linkedin.com/in/haiiibin","LinkedIn"],
    ["current",/current (role|employer|company|job)|work(s|ing)? (now|today|currently)|where (do(es)?|is) .*work|现任|目前.*(工作|公司|职)|现在.*(工作|哪家|公司|上班)|现雇主/,
      "Allen hasn’t listed a current employer here. His most recent public role was People Analyst at Electronic Arts, ending in December 2026.",
      "Allen 没有在网站上列出现雇主。最近一段公开经历是艺电（Electronic Arts）的 People Analyst，已于 2026 年 12 月结束。","#career","Experience"],
    ["airport",/airport|yvr|arima|energy|forecast|mape|预测|机场|能耗/,
      "Allen used 14 years of monthly energy data to forecast demand at Vancouver International Airport. His seasonal ARIMA model had a 1.7% mean absolute percentage error on held-out months.",
      "Allen 用温哥华国际机场 14 年的月度能源数据预测需求。季节性 ARIMA 模型在留出的测试月份上，平均绝对百分比误差为 1.7%。","#project-map","Project map"],
    ["bus",/school bus|\bbus(es)?\b|routing|optimi[sz]|gurobi|校车|优化|路线/,
      "A school closure put 2,000 students in need of new routes. Allen modeled how capacity, travel limits and winter restrictions affect the cost of transporting them.",
      "项目模拟了学校关闭后 2,000 名学生的重新分配。Allen 用数学规划比较了容量、通勤时间和冬季道路限制对校车成本的影响。","#project-map","Project map"],
    ["hca",/competitor|competit(ive|ion)|healthcare (mapping|analysis|research|project)|hospital|\bhca\b|market research|nlp|similarity|医疗|医院|竞品|竞争|市场研究/,
      "Allen compared 5,481 historical 10-K filings from 358 healthcare firms to find potential peers for HCA Healthcare. Similar language gives a shortlist. Services and geography still need checking.",
      "Allen 比较了 358 家医疗企业的 5,481 份历史年报，为 HCA Healthcare 寻找潜在竞对。文本相似度只用于初筛，还要核对服务和地域。","#project-map","Project map"],
    ["edgar",/edgar|10[ -]?k|optum|reconcil|segment|revenue|5[.]48|54[.]8|filing|年报|财报|收入|抵销|核数/,
      "Allen added a revenue breakdown tool to EdgarTools. In Optum’s FY2025 results, removing $5.48B of internal sales brings the sum of its businesses from $276.10B to the reported $270.62B.",
      "Allen 为 EdgarTools 增加了收入拆分核对工具。Optum 2025 财年三块业务合计 2,761 亿美元，抵销 54.8 亿美元内部交易后，正好是年报里的 2,706.2 亿美元。",article,"Optum analysis"],
    ["filecheck",/csv health|check (my|a) (file|csv)|excel file|upload|检查文件|本地检查|自己的文件|检查表格|数据体检|上传/,
      "Check a CSV, TSV or Excel workbook locally for missing values, duplicate records and outliers. Your file stays in the browser.",
      "可以在浏览器本地检查 CSV、TSV 和 Excel 文件里的缺失值、重复记录和异常数值。文件不上传。","tools/csv-health-check/","CSV Health Check"],
    ["profiler",/profil|csv|data quality|clean(ing)? data|duplicate|sales file|数据质量|清洗|重复|销售文件/,
      "Data Profiler checks tabular files for issues such as duplicate rows, missing values and padded text. Try the sample to see why removing a duplicate changes total sales while trimming a space only changes the grouping.",
      "Data Profiler 检查表格中的重复行、缺失值和多余空格。示例里去重会改变总销售额，去掉地区名称末尾的空格只会改变分组。","writing/sales-cleanup/","Sales example"],
    ["acb",/\bacb\b|tax|capital gain|cost base|税|成本基/,
      "Allen’s Canadian Cost Base Calculator reads trading records and calculates adjusted cost base and capital gains. It flags potential superficial losses for review.",
      "Allen 的加拿大成本基数工具读取交易记录，计算调整后成本和资本利得，并标出可能需要复核的表面亏损。",repo+"acb-tax-mcp","ACB on GitHub"],
    ["vlog",/vlog|video|footage|film|hobbies|hobby|free time|爱好|视频|剪辑|兴趣/,
      "Vlog Pipeline turns phone footage into a first cut. It detects scenes, supports Chinese subtitles and lets you choose which clips stay in a local web app.",
      "Vlog Pipeline 把手机素材剪成初稿，能检测场景、添加中文字幕，还可以在本地网页里选择要保留的片段。",repo+"vlog-pipeline","Vlog Pipeline"],
    ["agents",/agent|votes?|voting|invest|workflow|buffett|munger|burry|bull|bear|how (do|does) (you|he|allen) (use ai|work)|智能体|投资|投票|研究流程|工作流|芒格|巴菲特/,
      "Five agents review an investment idea. Three give independent views. Two argue opposite sides, so their assigned positions normally don’t count as votes. Allen looks for evidence that could change the conclusion.",
      "五个角色一起研究一个投资想法。三位独立判断，另两位分别负责看多和看空，指定立场通常不计票。关键是找出什么证据会改变结论。",work+"#challenge-an-idea","Voting rules"],
    ["education",/education|degree|school|universit|study|studied|college|major|ubc|mban|学位|学历|本科|硕士|毕业|大学|专业/,
      "Allen earned a Master of Business Analytics at UBC Sauder in 2025 and a BA in Economics with a minor in Commerce at UBC in 2024.",
      "Allen 2025 年在 UBC 尚德商学院获得商业分析硕士学位，2024 年在 UBC 获得经济学学士学位，辅修商科。","#career","Education"],
    ["career",/\bea\b|electronic arts|norsat|redteam|experience|background|career|work(ed)? (at|for)|work history|previous|past (jobs|roles)|worked|resume|jobs?|经历|背景|艺电|履历|做过什么|在哪工作|工作经验/,
      "Allen worked in workforce reporting and internal AI tools at Electronic Arts, and in marketing analytics and automation at Norsat. Earlier roles included research support at UBC and consulting at Redteam Projects.",
      "Allen 在艺电（Electronic Arts）做人力数据报告和内部 AI 工具，在 Norsat 做营销分析与自动化。更早还有 UBC 的研究支持和 Redteam Projects 的咨询经历。","#career","Experience"],
    ["skills",/skill|stack|language|python|sql|technolog|power bi|machine learning|\bml\b|擅长|技能|技术栈|编程|机器学习/,
      "Allen uses financial modeling and market research to compare companies, Python and SQL to analyze data, and AI agents to test investment ideas.",
      "Allen 用财务建模与市场研究比较企业，用 Python 和 SQL 分析数据，也用 AI 智能体检验投资想法。","#skills","Skills and examples"],
    ["writing",/writing|writ(e|ten)|essay|article|blog|文章|写作|博客/,
      "Start with the Optum analysis. It shows how a $5.48B adjustment changes the revenue calculation, then asks which figure actually belongs in a market estimate.",
      "可以先读 Optum 案例。文章解释了 54.8 亿美元的内部抵销，接着讨论估算市场规模时该选哪个收入数字。",article,"Read the article"],
    ["projects",/projects?|portfolio|open[ -]?source|github|built|build|tools?|mcp|\bai\b|做了什么|作品|项目|开源|工具|人工智能/,
      "Allen’s open-source projects cover data quality, investment research, Canadian cost base and video editing. He’s also contributed to EdgarTools, Darts, PuLP and yahoo-finance-mcp.",
      "Allen 的开源项目覆盖数据质量、投资研究、加拿大成本基数计算和视频剪辑。他也为 EdgarTools、Darts、PuLP 和 yahoo-finance-mcp 贡献过代码。","#open-source","Open source"],
    ["location",/location|based|where .*live|vancouver|城市|哪里人|所在地|温哥华/,
      "Allen’s portfolio lists Vancouver, Canada.","网站上列出的城市是加拿大温哥华。","#top","Profile"],
    ["intro",/^(hello|hey|hi|你好|嗨)(\b|$|[！。，])|who (is|are)|introduce|haibin yu|allen yu|^allen$|about (you|him|allen)|what (do you|does (he|allen)) do|介绍|你是谁|他是谁/,
      "Allen Yu works across strategy, analytics and AI. He builds open-source tools to check data, studies financial filings and writes about how he tests business assumptions.",
      "Allen Yu 关注战略、数据分析和 AI，做开源数据工具、研究公开财报，也写自己如何验证商业假设。","#career","About Allen"]
  ];
  const en = {
    lab:"Try the lab", island:"How do I meet the friends?", intro:"Who is Allen?", career:"What’s his background?", education:"Where did he study?",
    projects:"What has he built?", edgar:"Why the $5.48B gap?", agents:"How do the five agents vote?",
    profiler:"Check a sales file", airport:"Airport forecasting", skills:"Which skills does he use?",
    hca:"Healthcare competitors", bus:"School bus routes", vlog:"Vlog Pipeline", acb:"Cost base calculator"
  };
  const zh = {
    lab:"在线体验", island:"怎么遇见精灵？", intro:"介绍一下 Allen", career:"他有哪些工作经历？", education:"他的学历是什么？",
    projects:"他做过哪些项目？", edgar:"Optum 的收入差额怎么来的？", agents:"五个智能体如何投票？",
    profiler:"销售数据清洗", airport:"机场预测", skills:"他擅长什么？", hca:"医疗行业竞品", bus:"校车优化",
    vlog:"视频剪辑", acb:"成本基数工具"
  };
  const next = {
    projects:["lab","profiler","agents","edgar","vlog","acb"], career:["education","skills","projects"],
    education:["airport","bus","hca"], skills:["airport","hca","agents"], edgar:["hca","agents","profiler"],
    agents:["edgar","profiler","projects"], intro:["career","projects","agents"], airport:["bus","hca","projects"]
  };
  let lastTopic, opener;
  function bubble(text,visitor=false) {
    const item = document.createElement("p");
    item.className = visitor ? "bubble visitor" : "bubble";
    item.textContent = text;
    log.append(item);
    return item;
  }
  function prompts(topics, chinese=false) {
    suggestions.replaceChildren();
    for (const key of topics) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = (chinese ? zh : en)[key];
      button.onclick=()=>ask(button.textContent,key);
      suggestions.append(button);
    }
  }
  function scrollToReply() {
    const reply=log.lastElementChild;
    const room=logArea.clientHeight;
    const bottom=logArea.scrollHeight-room;
    const top=reply.getBoundingClientRect().top-logArea.getBoundingClientRect().top+logArea.scrollTop-6;
    logArea.scrollTop=Math.min(bottom,top);
  }
  function reset() {
    log.replaceChildren();
    input.value = "";
    lastTopic = null;
    if(professional){
      bubble("What would you like to know about Allen’s experience, projects or writing?");
      prompts(["career","projects","education","edgar"]);
    }else{
      bubble("I’m Dot, the harbour otter. I can help you find a project, follow Allen’s career or meet the island’s friends.");
      prompts(["projects","career","island","agents"]);
    }
  }
  function linkIn(answer,href,label) {
    const link = document.createElement("a");
    link.href = href;
    if (link.origin!==base.origin) {
      link.target="_blank"; link.rel="noopener noreferrer";
    }
    link.textContent = label+(link.target ? " ↗" : " →");
    link.addEventListener("click",()=>{ if (!link.target) box.close(); });
    answer.append(link);
  }
  function ask(text,topic) {
    const cn = /[\u3400-\u9fff]/u.test(text);
    const q = text.toLowerCase().replace(/[’]/g,"'").replace("5.48b","5.48");
    const follow = lastTopic && /^(tell me more|more|source|link|show me|details|还有呢|细说|详细点|看源码|展开)[.?!。！？ ]*$/.test(q);
    const fact = facts.find(([id,match])=> topic ? id===topic : follow ? id===lastTopic : match.test(q));
    bubble(text,true);
    if (fact) {
      const [key,,english,chinese,url,title] = fact;
      const item = bubble(follow ? (cn?"可以从这里继续看。":"Here’s where to explore that in more detail.") : cn?chinese:english);
      const path = key==="education" && professional ? "#education" : url;
      const target = key==="island" && professional ? new URL("#career",base) : window.portfolioLink(path);
      linkIn(item,target,cn && !url.startsWith("http") ? "查看相关内容" : title);
      lastTopic=key;
      prompts(next[key] || ["career","projects","agents"],cn);
    } else {
      bubble(cn?"公开资料里没有这个问题的答案。可以试试下面的话题，或点 Message Allen 直接给他留言。":"I couldn’t match that to Allen’s public portfolio. Try one of these topics, or use Message Allen to ask him directly.");
      prompts(["intro","projects","education"],cn);
      lastTopic=null;
    }
    while(log.children.length>25) log.firstElementChild.remove();
    scrollToReply();
  }
  const note=$(".chat-note span"), fullNote=note.textContent;
  const briefNote=document.documentElement.lang.startsWith("zh")?"仅在本机问答":"On-device Q&A";
  let fitFrame=0;
  function fit() {
    if(!box.open) return;
    const v=window.visualViewport;
    const height=Math.floor(v?.height || window.innerHeight);
    const bottom=Math.max(0,Math.round(window.innerHeight-height-(v?.offsetTop || 0)));
    const short=height<430;
    if(box.classList.contains("short")!==short){
      box.classList.toggle("short",short);
      note.textContent=short?briefNote:fullNote;
      note.title=short?fullNote:"";
    }
    box.style.bottom="calc("+(bottom+(short?6:12))+"px + env(safe-area-inset-bottom))";
    box.style.maxHeight="min(630px, calc("+(height-(short?12:30))+"px - env(safe-area-inset-bottom)))";
  }
  function queueFit(){
    if(box.open && !fitFrame)fitFrame=requestAnimationFrame(()=>{fitFrame=0;fit()});
  }
  function open(mail,trigger) {
    if (!box.open) opener=trigger || document.activeElement;
    chat.hidden=mail; form.hidden=!mail;
    $("#ask-view").setAttribute("aria-pressed",String(!mail));
    $("#mail-view").setAttribute("aria-pressed",String(mail));
    if(!box.open) box.showModal();
    fit();
    if(mail) {
      if(send.disabled) $(".x").focus();
      else message.focus({preventScroll:true});
    } else {
      input.focus({preventScroll:true});
      scrollToReply();
    }
  }
  const home=document.querySelector(".chat-space");
  if(!professional && (home||document.querySelector("main.reading"))){
    const trigger=document.createElement("button");
    trigger.className="ask-compact";
    trigger.type="button";
    trigger.setAttribute("aria-label","Ask or message Allen");
    trigger.setAttribute("aria-haspopup","dialog");
    trigger.setAttribute("aria-controls","conversation");
    trigger.innerHTML=icon.ask;
    trigger.onclick=()=>open(false,trigger);
    document.querySelector("#themeBtn").before(trigger);
    if(home){
      trigger.hidden=true;
      // Observe the entire region below the header, including the dock on short screens.
      const watch=new IntersectionObserver(([e])=>{
        trigger.hidden=e.intersectionRatio>.7 || e.boundingClientRect.top>70;
      },{rootMargin:"-60px 0px 1500px",threshold:[0,.7,1]});
      watch.observe(home);
    }else document.querySelector(".reading .site-footer").before(dock);
  }
  reset();
  dock.querySelector(".chat-ask").onclick=e=>open(false,e.currentTarget);
  dock.querySelector(".chat-mail").onclick=e=>open(true,e.currentTarget);
  document.querySelector(".write-letter")?.addEventListener("click",e=>open(true,e.currentTarget));
  $("#ask-view").onclick=()=>open(false);
  $("#mail-view").onclick=()=>open(true);
  $(".x").onclick=()=>box.close();
  $("#reset-qa").onclick=()=>{reset();input.focus()};
  box.addEventListener("close",()=>{if(opener?.focus)opener.focus({preventScroll:true})});
  box.addEventListener("click",event=>{
    if(event.target!==box)return;
    const rect=box.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)box.close();
  });
  document.addEventListener("keydown",event=>{
    if(event.key!=="/" || event.isComposing || event.altKey||event.metaKey||event.ctrlKey||
      event.target.matches("input,textarea,select,[contenteditable=true]")||document.querySelector("dialog[open],#panel.open"))return;
    event.preventDefault();
    // A keyboard shortcut should return to the link or control the reader left.
    const trigger=document.activeElement;
    if(trigger && trigger!==document.body) open(false,trigger);
    else {
      const compact=document.querySelector(".ask-compact");
      open(false,compact?.getClientRects().length ? compact : dock.querySelector(".chat-ask"));
    }
  });
  (window.visualViewport || window).addEventListener("resize",queueFit);
  window.visualViewport?.addEventListener("scroll",queueFit);
  window.addEventListener("pageshow",queueFit);
  $(".compose").addEventListener("submit",e=>{
    e.preventDefault();
    const text=input.value.trim();
    if(!text)return;
    input.value="";
    ask(text);
    input.focus({preventScroll:true});
  });

  // Never serialize the guide transcript. Only an explicit submission sends a note.
  const email=form.elements.email;
  form.addEventListener("keydown",e=>{
    if (e.key==="Enter" && e.target===email && !e.isComposing) {
      e.preventDefault();
      send.focus();
    }
  });
  const pending = flag => {
    send.disabled=flag;
    email.readOnly=message.readOnly=flag;
    send.textContent=flag ? "Sending…" : "Send message";
    form.setAttribute("aria-busy",String(flag));
  };
  function fallback(reason) {
    status.textContent=reason+" Your draft is still here. You can also email ";
    const anchor=document.createElement("a");
    anchor.href="mailto:"+recipient+"?subject=Portfolio%20message&body="+encodeURIComponent(message.value);
    anchor.textContent=recipient;
    status.append(anchor,".");
  }
  form.addEventListener("input",()=>{status.replaceChildren();message.setCustomValidity("")});
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(send.disabled||form.elements._honey.value)return;
    if(!message.value.trim()){
      message.setCustomValidity("Please add a message.");
      message.reportValidity();return;
    }
    pending(true);status.replaceChildren();
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),18000);
    try {
      const result=await fetch("https://formsubmit.co/ajax/"+recipient,{
        method:"POST",credentials:"omit",redirect:"error",referrerPolicy:"origin",
        signal:abort.signal,headers:{"Content-Type":"application/json",Accept:"application/json"},
        body:JSON.stringify({email:email.value.trim(),message:message.value.trim(),_subject:"Message from Allen Yu’s portfolio",_honey:""})
      });
      const data=await result.json();
      if(result.ok && (data.success===true || data.success==="true")) {
        form.reset();
        status.textContent="Thanks! FormSubmit accepted your message for Allen.";
      } else if(/activat/i.test(String(data.message))) {
        fallback("The inbox is waiting for activation. Delivery is unconfirmed.");
      } else fallback("The service didn’t confirm your message.");
    } catch {
      fallback("Couldn’t confirm delivery. Check your connection.");
    } finally {
      clearTimeout(timer);pending(false);
      if (box.open && !form.hidden) form.scrollTop=form.scrollHeight;
    }
  });
})();
