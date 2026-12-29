(() => {
  "use strict";
  const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
  const zh=document.documentElement.lang.startsWith("zh");
  const t=(en,cn)=>zh?cn:en;
  const professional=document.documentElement.classList.contains("professional");
  const night=()=>document.documentElement.dataset.theme==="dark";
  const art=window.portfolioArt, cases=window.portfolioCases;
  const params=new URLSearchParams(location.search);
  const picks=all(".picks button"), scope=$("scope-choice");
  const votes=all(".votes select"), units=$("units"), clips=all(".clips button");
  const selected=el=>el.getAttribute("aria-pressed")==="true";
  const press=(el,on)=>el.setAttribute("aria-pressed",String(on));
  const options={
    external:[t("$100.917B","1,009.17 亿美元"),t("External customers only. Check the services and geography before sizing a market.","仅包含外部客户。估算市场规模前，还要核对服务范围和地区。")],
    optum:[t("$270.620B","2,706.20 亿美元"),t("Optum after internal eliminations. This still includes sales to other group companies.","已抵销 Optum 内部交易，仍含对集团其他公司的销售。")],
    group:[t("$447.567B","4,475.67 亿美元"),t("UnitedHealthcare plus Optum, less $167.956B of transactions between them.","UnitedHealthcare 和 Optum 合计，再抵销两者之间 1,679.56 亿美元的交易。")]
  };
  function answer(i){
    picks.forEach((el,j)=>press(el,i===j));
    $("growth-reveal").hidden=false;
    const feedback=[
      t("Exactly. Divide the increase in external sales by the total increase.","答对了。用外部客户的收入增量除以全部收入增量。"),
      t("37.3% is the share of 2025 revenue. For growth, compare the two year-over-year changes.","37.3% 是外部客户占 2025 年总收入的比例。计算增长贡献要比较两项增量。"),
      t("96.6% came from affiliated customers. Investment and other income fell, offsetting 5.9% of net growth.","96.6% 来自关联客户。投资及其他收入下降，抵消了相当于净增额 5.9% 的收入。")
    ];
    $("growth-tip").textContent=feedback[i]+" 1,636 ÷ 17,663 = 9.3%";
  }
  if($("pick-file"))art.creature(document.createElement("canvas"),2);
  if(scope){
    $("growth-reveal").hidden=true;
    picks.forEach((el,i)=>el.onclick=()=>answer(i));
    const draw=()=>art.dot(document.querySelector(".tip-line canvas"),night(),true);
    draw();
    window.addEventListener("portfolio:theme",draw);
    if(/^[012]$/.test(params.get("pick")))answer(Number(params.get("pick")));
    if(params.get("adjust")==="1")cases.checks[0]=true;
    if(Object.prototype.hasOwnProperty.call(options,params.get("scope")))scope.value=params.get("scope");
    scope.onchange=()=>{
      const [value,note]=options[scope.value];
      $("scope-value").textContent=value;
      $("scope-note").textContent=note;
    };
    scope.onchange();
  }
  if($("sales-demo") && /^[01]{2}$/.test(params.get("sales"))){
    [...params.get("sales")].forEach((v,i)=>cases.checks[i+1]=v==="1");
  }
  cases.render();
  if(units){
    const v=params.get("votes"),qty=params.get("qty"),cut=params.get("clips");
    if(/^[012]{4}$/.test(v))votes.forEach((el,i)=>el.value=String(Number(v[i])-1));
    if(/^(0|[1-9]\d?0)$/.test(qty)&&Number(qty)<=400)units.value=qty;
    if(/^[01]{3}$/.test(cut))clips.forEach((el,i)=>press(el,cut[i]==="1"));
    window.dispatchEvent(new Event("portfolio:restore"));
  }
  // Only public controls have a URL representation. No file, header or count is encoded.
  window.portfolioResultURL=url=>{
    const put=(key,val,initial)=>{if(val!==initial)url.searchParams.set(key,val)};
    if(scope){
      put("pick",picks.findIndex(selected),-1);
      put("adjust",Number(cases.checks[0]),0);
      put("scope",scope.value,"external");
    }
    if($("sales-demo"))put("sales",cases.checks.slice(1,3).map(Number).join(""),"00");
    if(units){
      put("votes",votes.map(el=>Number(el.value)+1).join(""),"2021");
      put("qty",units.value,"100");
      put("clips",clips.map(el=>Number(selected(el))).join(""),"111");
    }
    if($("pick-file"))url.hash=window.csvTotals?.sample?"sample":"";
    window.marketModel?.apply(url);
    return url;
  };
  function resultLink(kind){
    const url=new URL(document.querySelector("link[rel=canonical]").href);
    if(professional)url.searchParams.set("view","professional");
    if(kind!=="csv")url.hash=kind==="sales"?($("check-a-file")?"check-a-file":"sales-demo"):kind;
    return window.portfolioResultURL(url).href;
  }
  const island=document.querySelector(".island-link");
  if(island)island.addEventListener("click",()=>{
    const url=new URL(location.pathname,location.origin);
    url.hash=location.hash;
    island.href=window.portfolioResultURL(url);
  });

  function summary(kind){
    if(window.marketModel)return window.marketModel.summary();
    if(kind==="reconcile")return [0,t("Optum · FY2025","Optum · 2025 财年"),"$"+cases.results().billions+"B",
      cases.checks[0]?t("Reported revenue after eliminations","抵销内部交易后的披露收入"):t("Sum of the three businesses","三项业务的收入合计"),
      t("$276.10B less $5.48B in internal sales = $270.62B","三项合计 2,761 亿，减去内部销售 54.8 亿美元")];
    if(kind==="growth")return [0,t("Optum · FY2025","Optum · 2025 财年"),"9.3%",
      t("of revenue growth came from external customers","新增收入来自集团外部客户"),
      t("$1.636B of $17.663B net growth · UHG 10-K","净增 176.63 亿美元，外部客户贡献 16.36 亿 · 集团年报")];
    if(kind==="scope")return [0,t("Revenue · FY2025","收入 · 2025 财年"),$("scope-value").textContent,
      scope.selectedOptions[0].textContent,t("UnitedHealth Group · 2025 Form 10-K","联合健康集团 · 2025 年 10-K 年报")];
    if(kind==="sales")return [1,t("Sales cleanup","销售数据清洗"),"CAD "+cases.results().all,
      (cases.checks[1]?20:21)+t(" sample rows · East CAD "," 行示例数据 · 东区 CAD ")+cases.results().east,
      (cases.checks[1]?t("Duplicate removed","已去重"):t("Duplicate kept","保留重复行"))+"   /   "+(cases.checks[2]?t("Space trimmed","已清理空格"):t("Space kept","保留空格"))];
    if(kind==="agents"){
      const calls=votes.slice(0,3).map(el=>Number(el.value));
      if(Number(votes[3].value))calls.push(Number(votes[3].value));
      return [4,t("AI research · simulation","AI 研究 · 模拟投票"),calls.filter(n=>n===1).length+" / "+calls.length,
        t("positive signals in the final tally","最终计入的看多信号比例"),$("vote-result").textContent];
    }
    if(kind==="cost")return [3,t("Average cost","平均成本"),"CAD "+$("avg").textContent,
      t("Weighted average per unit","每单位加权平均成本"),$("formula").textContent];
    if(kind==="cut")return [5,t("Harbour storyboard","海港分镜"),clips.filter(selected).reduce((n,b)=>n+Number(b.dataset.duration),0)+t(" seconds"," 秒"),
      t("Selected scenes","选中的镜头"),clips.map((el,i)=>selected(el)?[t("Harbour","海港"),t("Snowboard","单板滑雪"),t("Night","夜景")][i]:"").filter(Boolean).join("   /   ")||t("No shots selected","未选镜头")];
    const d=window.csvTotals;
    return [1,t("CSV Health Check","CSV 数据体检")+(d.sample?t(" · Sample"," · 示例"):""),
      d.rows.toLocaleString("en-US")+t(" rows"," 行")+" × "+d.columns+t(" cols"," 列"),
      t("Missing cells ","缺失值 ")+d.missing+t("   /   Duplicate rows ","   /   重复行 ")+d.duplicates,
      t("Stray spaces ","多余空格 ")+d.spaces+t("   /   Numeric outliers ","   /   异常数值 ")+d.outliers];
  }
  const dialog=window.portfolioDialog();
  dialog.id="result-card";
  dialog.setAttribute("aria-labelledby","result-title");
  dialog.innerHTML='<header><h2 id="result-title"></h2><button type="button" class="close"></button></header><canvas width="1200" height="630" role="img"></canvas><p></p><footer><a download></a><button type="button" class="copy"></button><button type="button" class="share" hidden></button></footer><small role="status"></small>';
  document.body.append(dialog);
  const q=s=>dialog.querySelector(s), save=q("a"), card=q("canvas"), note=q("small"), send=q(".share");
  q(".close").textContent=t("Close","关闭");
  q(".close").onclick=()=>dialog.close();
  save.textContent=t("Save PNG","保存 PNG");
  send.textContent=t("Share image","分享图片");
  let active="",revision=0;
  dialog.onclose=()=>{
    active="";revision++;
    save.removeAttribute("href");
    q(".copy").onclick=send.onclick=null;
    card.width=1200;
    card.removeAttribute("aria-label");
    note.textContent="";
  };
  function drawCard(){
    const serial=++revision;
    const kind=active,url=resultLink(kind);
    const [id,title,metric,line,sub]=summary(kind);
    const local=kind==="csv"&&!window.csvTotals.sample;
    const dark=night(),ink=dark?"#fff7df":"#12374a",accent=dark?"#81e7cd":"#136861";
    const c=card.getContext("2d"),scene=document.createElement("canvas"),sprite=document.createElement("canvas");
    c.fillStyle=dark?"#11273d":"#fff9ea";c.fillRect(0,0,1200,630);
    art.harbour(scene,dark,false,true,false,2,false);
    c.imageSmoothingEnabled=false;
    c.drawImage(scene,0,395,1200,327);
    const write=(str,x,y,font,color,w=740)=>{
      c.fillStyle=color;c.font=font;c.fillText(str,x,y,w);
    };
    write(title,60,68,"bold 32px system-ui",accent);
    write(metric,54,179,"bold 94px Georgia, serif",ink);
    write(line,60,241,"600 30px system-ui",ink);
    write(sub,60,293,"500 26px system-ui",ink);
    write("Allen Yu   /   haiiibin.github.io",60,362,"600 24px system-ui",accent);
    // Private files use the sprite already loaded by the checker, even when offline.
    art.creature(sprite,kind==="csv"||kind==="sales"?(dark?3:2):kind==="growth"||kind==="scope"||kind==="reconcile"?(dark?1:0):id,false,!local);
    c.imageSmoothingEnabled=sprite.width>28;
    c.imageSmoothingQuality="high";
    c.drawImage(sprite,818,26,348,348);
    card.setAttribute("aria-label",[title,metric,line,sub].join(". "));
    $("result-title").textContent=title;
    q("p").textContent=window.marketModel?t("Anyone with the link can see all active assumptions.","收到链接的人可以看到全部生效的假设。"):local?t("The image shows totals only. The link opens an empty checker.","图片只含汇总数字。链接打开的是空白检查器。"):t("The link restores this example and its settings.","打开链接即可还原当前示例和设置。");
    save.download="allen-yu-"+kind+".png";save.href=card.toDataURL("image/png");
    q(".copy").textContent=local?t("Copy tool link","复制工具链接"):t("Copy result link","复制结果链接");
    q(".copy").onclick=async()=>{
      try{await navigator.clipboard.writeText(url);note.textContent=t("Link copied","链接已复制")}
      catch{note.textContent=url}
    };
    send.hidden=true;
    if(navigator.share&&navigator.canShare&&window.File)card.toBlob(blob=>{
      if(!blob||serial!==revision)return;
      const data={files:[new File([blob],save.download,{type:"image/png"})],title};
      if(!navigator.canShare(data))return;
      send.hidden=false;
      send.onclick=async()=>{
        try{await navigator.share(data)}
        catch(e){if(e.name!=="AbortError")note.textContent=t("Save the PNG to share it.","请先保存 PNG 再分享。")}
      };
    });
  }
  all("[data-result]").forEach(b=>b.onclick=()=>{
    active=b.dataset.result;
    drawCard();
    dialog.showModal();
  });
  window.addEventListener("portfolio:art",()=>{if(active && dialog.open)drawCard()});
})();
