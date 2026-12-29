(() => {
  "use strict";
  const $=id=>document.getElementById(id), zh=document.documentElement.lang.startsWith("zh");
  const t=(en,cn)=>zh?cn:en, metric=$("metric"), period=$("period");
  const codes={
    "NV.IND.MANF.ZS":t("Manufacturing","制造业"),
    "NV.SRV.TOTL.ZS":t("Services","服务业"),
    "NV.AGR.TOTL.ZS":t("Agriculture, forestry and fishing","农林渔业")
  };
  const labels={sales:t("Revenue","营业收入"),margin:t("Operating margin","营业利润率"),growth:t("Revenue growth","收入同比增速"),income:t("Operating income","营业利润")};
  const firms={AAPL:"Apple",AMZN:"Amazon",GOOGL:"Alphabet",META:"Meta",MSFT:"Microsoft",NVDA:"NVIDIA"};
  const markets={USA:t("United States","美国"),CHN:t("China","中国"),CAN:t("Canada","加拿大"),JPN:t("Japan","日本"),GBR:t("United Kingdom","英国")};
  const dom=(tag,text,cls)=>{
    const node=document.createElement(tag);
    if(text!=null)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  };
  const link=(url,title)=>{const a=dom("a",title);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a};
  const unlock=id=>window.dispatchEvent(new CustomEvent("portfolio:job",{detail:id}));
  const dataURL="/research/data.json?v=atlas1";
  const sections=["companies","industries","models"];
  let data,industry=false,section,rows=[],year,subject,selection,active,request=0;
  const fetched=new Map(), state={companies:{metric:"sales",id:"AAPL"},industries:{metric:Object.keys(codes)[0],id:"CHN"}};
  const options=(el,items,selected)=>{
    el.replaceChildren(...Object.entries(items).map(([id,name])=>new Option(name,id,false,id===selected)));
  };
  const number=(x,n=1)=>x.toLocaleString(zh?"zh-CN":"en-US",{minimumFractionDigits:n,maximumFractionDigits:n});
  function fmt(v){
    if(v==null)return t("No data","暂无数据");
    return industry||["margin","growth"].includes(metric.value)?number(v,2)+"%":number(v/amountScale,2);
  }
  const amount=()=>!industry&&["sales","income"].includes(metric.value);
  const amountScale=zh?1e8:1e9;
  const units=()=>industry?t("Value added as % of GDP","增加值占 GDP 比例"):labels[metric.value]+(amount()?t(" (USD billions)","（亿美元）"):"");
  const indicatorURL=()=> "https://data.worldbank.org/indicator/"+metric.value;
  const date=y=>industry?y:"FY"+y;
  function buildRows(){
    const m=metric.value;
    if(industry){
      active=fetched.get(m)||data.industries[m];
      rows=Object.entries(markets).map(([id,name])=>({id,name,points:Object.entries(active.series[id]).map(([y,v])=>({year:+y,value:v,url:indicatorURL()}))}));
    }else{
      rows=Object.entries(firms).map(([id,name])=>({id,name,points:data.firms[id].map((p,i,history)=>{
        const old=history[i-1],growth=old&&p.year===old.year+1?(p.sales/old.sales-1)*100:null;
        const margin=p.income/p.sales*100;
        return {...p,growth,margin,value:({growth,margin,...p})[m]};
      })}));
    }
    const years=[...new Set(rows.flatMap(r=>r.points.filter(p=>p.value!=null).map(p=>p.year)))].sort((a,b)=>b-a);
    const common=years.find(y=>rows.every(r=>r.points.some(p=>p.year===y&&p.value!=null)));
    const prev=state[section].year;
    const pick=prev==="latest"||years.includes(+prev)?prev:String(common||"latest");
    period.replaceChildren(new Option(t("Latest by row","各自最新"),"latest"),...years.map(y=>new Option(date(y)+(y===common?t(" · All"," · 齐全"):""),y)));
    period.value=pick;
    $("csv").disabled=false;
    render();
  }
  function render(){
    year=period.value;
    const group=rows.map(row=>({...row,p:year==="latest"?row.points.slice().reverse().find(p=>p.value!=null):row.points.find(p=>p.year===+year)}))
      .sort((a,b)=>(b.p?.value??-Infinity)-(a.p?.value??-Infinity));
    const signed=group.some(r=>r.p?.value<0);
    const scale=Math.max(...group.map(r=>Math.abs(r.p?.value||0)),1);
    $("compare").replaceChildren(dom("h3",units()));
    for(const row of group){
      const p=row.p, button=dom("button",null,"benchmark"), val=p?.value;
      button.type="button";button.dataset.code=row.id;
      button.setAttribute("aria-pressed",String(row.id===state[section].id));
      const id=dom("span",row.name);
      id.append(dom("small",industry?row.id+" / "+(p?.year||year):row.id+" / "+(p?.end||date(year))));
      const rail=dom("span",null,"rail"), bar=dom("i");
      if(signed)rail.classList.add("signed");
      bar.style.width=Math.abs(val??0)/scale*(signed?50:100)+"%";
      if(val<0)bar.className="decline";
      rail.append(bar);
      button.append(id,rail,dom("strong",fmt(val)));
      button.onclick=()=>{
        if(state[section].id===row.id)return;
        state[section].id=row.id;
        render();
        $("compare").querySelector('[aria-pressed=true]').focus({preventScroll:true});
        unlock(industry?"sector":"company");
      };
      $("compare").append(button);
    }
    subject=group.find(x=>x.id===state[section].id);
    selection=group;
    historyPanel();
    $("basis-note").textContent=industry?
      t("Each percentage is the sector’s value added divided by GDP. The three series do not cover the entire economy. Reporting years vary. Missing observations remain blank in the export.","各行业增加值除以当年 GDP。三类行业未覆盖全部经济活动。各地披露时间不同，导出文件中的缺失值留空。"):
      t("Consolidated amounts from each fiscal year’s original 10-K. Fiscal year ends differ. Operating margin divides operating income by revenue. Growth compares revenue with the prior fiscal year.","按各财年首次提交的 10-K 合并报表统计。各公司财年截止日不同。营业利润率为营业利润除以收入，收入增速按相邻财年计算。");
    const sources=$("provenance");
    if(industry)sources.replaceChildren(link(indicatorURL(),"World Bank / WDI · "+metric.value),"  /  ",link("https://creativecommons.org/licenses/by/4.0/","CC BY 4.0"),t(" · Selected observations, rounded for display."," · 选取部分观测值，页面显示时四舍五入。"));
    else sources.replaceChildren(link("https://www.sec.gov/search-filings/edgar-application-programming-interfaces","SEC EDGAR / Company Facts"),t(" · 10-K links appear in each company’s history."," · 点击公司，在历年数据中查看 10-K 原文。"));
    status();
  }
  function historyPanel(){
    const pane=$("history"), points=subject.points.filter(p=>p.value!=null);
    const top=dom("div",null,"history-head");
    top.append(dom("h3",subject.name),dom("span",industry?codes[metric.value]:labels[metric.value]));
    const plot=dom("div",null,"year-bars");
    const negative=points.some(p=>p.value<0);
    if(negative)plot.classList.add("signed");
    const peak=Math.max(...points.map(p=>Math.abs(p.value)),1);
    const table=dom("table");table.createCaption().textContent=subject.name+" / "+units();
    const head=table.createTHead().insertRow();
    const headers=industry?[t("Year","年份"),t("GDP share","占 GDP 比例")]:[t("FY end","财年截止"),t("Revenue ($M)","收入（百万美元）"),t("Op. income ($M)","营业利润（百万美元）"),t("Report","报告")];
    headers.forEach(v=>head.append(dom("th",v)));
    const body=table.createTBody();
    const first=Math.min(...rows.flatMap(r=>r.points.filter(p=>p.value!=null).map(p=>p.year)));
    const last=Math.max(...rows.flatMap(r=>r.points.map(p=>p.year)));
    for(let y=first;y<=last;y++){
      const p=points.find(p=>p.year===y);
      const btn=dom("button"),bar=dom("i");
      btn.type="button";btn.disabled=!p;btn.setAttribute("aria-pressed",String(subject.p?.year===y));
      btn.title=date(y)+" / "+fmt(p?.value);
      btn.setAttribute("aria-label",btn.title);
      bar.style.height=p?Math.max(2,Math.abs(p.value)/peak*64)+"px":"0";
      if(p?.value<0)bar.className="decline";
      btn.append(dom("small",p?(p.value<0?"−":"")+number(Math.abs(p.value)/(amount()?amountScale:1),1):"·"),bar,dom("small",String(y).slice(-2)));
      btn.onclick=()=>{period.value=String(y);period.onchange();$("history").querySelector('[aria-pressed=true]')?.focus({preventScroll:true})};
      if(negative){
        const col=dom("span",null,"signed-plot");
        col.append(bar);
        btn.insertBefore(col,btn.lastChild);
      }
      plot.append(btn);
    }
    const detail=dom("details");
    detail.open=pane.querySelector("details")?.open||false;
    detail.append(dom("summary",industry?t("Annual values","逐年数据"):t("Annual figures and original filings","逐年数据和原始年报")),table);
    for(const p of [...subject.points].reverse()){
      const row=body.insertRow();
      if(industry){row.insertCell().textContent=p.year;row.insertCell().textContent=fmt(p.value)}
      else{
        row.insertCell().textContent=p.end;
        row.insertCell().textContent=number(p.sales/1e6,0);
        row.insertCell().textContent=number(p.income/1e6,0);
        row.insertCell().append(link(p.url,"10-K ↗"));
      }
    }
    const caption=dom("div",date(first)+t(" to "," 至 ")+date(last)+(amount()?t(" · USD billions"," · 亿美元"):industry?t(" · % of GDP"," · 占 GDP 比例（%）"):" · %"),"chart-unit");
    pane.replaceChildren(top,caption,plot,detail);
  }
  function status(){
    $("status").textContent=industry?
      (active.message||t("Saved data","站内快照"))+" · WDI "+active.updated:
      t("SEC filings checked ","SEC 年报核对日期 ")+data.asOf;
  }
  async function sync(){
    const id=++request, code=metric.value;
    const saved=fetched.get(code)||data.industries[code];
    $("sync").disabled=true;
    $("status").textContent=t("Checking World Bank…","正在核对世界银行数据…")+" · "+saved.updated;
    const now=new Date().getFullYear(), controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),9000);
    try{
      const url="https://api.worldbank.org/v2/country/"+Object.keys(markets).join(";")+"/indicator/"+code+"?format=json&date=2018:"+now+"&per_page=1000";
      const res=await fetch(url,{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"});
      if(!res.ok)throw Error();
      const [meta,observations]=await res.json();
      if(meta.pages!==1||String(meta.sourceid)!=="2"||!/^\d{4}-\d\d-\d\d$/.test(meta.lastupdated)||meta.lastupdated<saved.updated)throw Error();
      const series=Object.fromEntries(Object.keys(markets).map(k=>[k,{}]));
      for(const obs of observations){
        const {date:y,value:v,countryiso3code:k}=obs;
        if(!Object.prototype.hasOwnProperty.call(markets,k)||obs.indicator.id!==code||!/^\d{4}$/.test(y)||+y<2018||+y>now)throw Error();
        if(v===null)continue;
        if(!Number.isFinite(v)||v<0||v>100||Object.prototype.hasOwnProperty.call(series[k],y))throw Error();
        series[k][y]=v;
      }
      if(Object.keys(markets).some(k=>Object.keys(series[k]).length<3||Math.max(...Object.keys(series[k]))<Math.max(...Object.keys(saved.series[k]))))throw Error();
      if(request!==id)return;
      fetched.set(code,{updated:meta.lastupdated,series,message:t("Checked with World Bank","已与世界银行核对")});
      buildRows();
    }catch{
      if(request===id){
        active.message=t("No update. Using saved data","未获取更新，沿用已有数据");status();
      }
    }finally{clearTimeout(timer);if(request===id)$("sync").disabled=false}
  }
  function show(){
    request++;
    section=sections.includes(location.hash.slice(1))?location.hash.slice(1):"companies";
    industry=section==="industries";
    for(const a of document.querySelectorAll(".shelves a")){
      if(a.hash==="#"+section)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    }
    $("dataset").hidden=section==="models";$("model-list").hidden=section!=="models";
    if(section==="models"||!data)return;
    $("collection").textContent=industry?t("Industry shares of GDP","行业增加值占 GDP 比例"):t("Company financials","公司财报");
    $("metric-name").textContent=industry?t("Industry","行业"):t("Metric","指标");
    $("year-name").textContent=industry?t("Year","年份"):t("Fiscal year","财年");
    $("sync").hidden=!industry;$("sync").disabled=false;
    options(metric,industry?codes:labels,state[section].metric);
    buildRows();
    if(industry&&!fetched.has(metric.value))sync();
  }
  metric.onchange=()=>{state[section].metric=metric.value;show();unlock(industry?"sector":"company")};
  period.onchange=()=>{state[section].year=period.value;render();unlock(industry?"sector":"company")};
  $("sync").onclick=sync;
  $("csv").onclick=()=>{
    const list=industry?[["economy","indicator","year","value_added_pct_gdp","wdi_updated","source","license"]]:
      [["ticker","fiscal_year","period_start","period_end","revenue_usd","operating_income_usd","margin_pct","revenue_growth_pct","revenue_tag","filed","source","checked"]];
    for(const {id,p} of selection){
      const y=p?.year||year;
      list.push(industry?[id,metric.value,y,p?.value,active.updated,indicatorURL(),"CC BY 4.0"]:
        [id,y,p?.start,p?.end,p?.sales,p?.income,p?.margin,p?.growth,p?.tag,p?.filed,p?.url,data.asOf]);
    }
    const a=dom("a");
    a.download="allen-yu-"+metric.value+"-"+year+".csv";
    a.href=URL.createObjectURL(new Blob([list.map(row=>row.join(",")).join("\r\n")+"\r\n"],{type:"text/csv;charset=utf-8"}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  window.addEventListener("hashchange",show);
  show();
  fetch(dataURL).then(r=>{if(!r.ok)throw Error();return r.json()}).then(json=>{data=json;show()})
    .catch(()=>{$("status").textContent=t("Data unavailable. Reload to retry or download the snapshot below.","数据加载失败，请刷新重试或下载下方快照。")});
})();
