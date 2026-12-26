// Both calculators use the same annual revenue model. A URL fragment carries
// only active numeric assumptions, units and (for a grid) the selected cell.
(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const root=$("business-model"), grid=root.dataset.tool==="sensitivity";
  const cn=document.documentElement.lang.startsWith("zh");
  const t=(en,zh)=>cn?zh:en;
  const tag=(name,text)=>{const el=document.createElement(name);el.textContent=text;return el};
  const num=(n,places=2)=>n.toLocaleString("en-US",{maximumFractionDigits:places});
  const money=(n)=>$("currency").value+" "+num(n);
  const compactFormat=new Intl.NumberFormat("en-US",{notation:"compact",maximumSignificantDigits:3});
  const compact=n=>n>=1e15||n>0&&n<0.001?n.toExponential(2):compactFormat.format(n);
  const names={
    buyers:t("Customers","客户数"),spend:t("Spend / buyer","年均消费"),total:t("Total market","市场总额"),
    reach:t("Reach","可服务占比"),capture:t("Capture","可获取份额"),growthRate:t("Growth","年增长率"),years:t("Years ahead","预测年数")
  };
  const rate=k=>["reach","capture","growthRate"].includes(k);
  const year=n=>n===0?t("Today","当年"):t("Year "+n,"第 "+n+" 年");
  const axisText=(k,n)=>num(n,6)+(rate(k)?"%":"");
  const currentKeys=()=>($("basis").value==="top"?["total"]:["buyers","spend"]).concat(["reach","capture","growthRate","years"]);
  const inBounds=(k,n)=>Number.isFinite(n)&&n>=Number($(k).min)&&n<=Number($(k).max)&&
    (!["years","buyers"].includes(k)||Number.isInteger(n));
  const calc=(v,n=v.years)=>{
    const tam=(v.total??v.buyers*v.spend)*Math.pow(1+v.growthRate/100,n);
    const sam=tam*v.reach/100;
    return [tam,sam,sam*v.capture/100];
  };
  const revenue=v=>calc(v)[2];
  let base,selected,cells=[],focus=12,valid=false;
  const otherPage=new URL($("cross").href);
  otherPage.pathname=otherPage.pathname.replace(/index[.]html$/,"");
  const resetDefault=id=>{$(id).value=$(id).defaultValue};
  const options=(id,value)=>Array.from($(id).options).some(o=>o.value===value);
  const axes=["row","col"];
  function setBasis(){
    const top=$("basis").value==="top";
    $("wrap-buyers").hidden=$("wrap-spend").hidden=top;$("wrap-total").hidden=!top;
    if(!grid)return;
    const fields=currentKeys().filter(k=>k!=="years");
    for(const a of axes){
      $(a).replaceChildren(...fields.map(k=>new Option(names[k],k)));
      $(a).value=a==="row"?"capture":top?"total":"spend";
      step(a);
    }
  }
  function step(a,value){
    const key=$(a).value;
    const initial={buyers:5000,spend:24,total:1200000,reach:5,capture:1,growthRate:2};
    const amt=Number($(key).value);
    const def=rate(key)||!amt?initial[key]:key==="buyers"?Math.max(1,Math.round(amt/10)):Math.max(.001,Number((amt/10).toPrecision(5)));
    if(value!==null)$(a+"-step").value=value??def;
    $(a+"-unit").textContent=rate(key)?t("pp","百分点"):key==="buyers"?"":$("currency").value;
  }
  function serialize(vals,withGrid){
    const p=new URLSearchParams({model:"1",basis:$("basis").value,currency:$("currency").value});
    for(const k of currentKeys())p.set(k,vals[k]);
    if(withGrid){
      for(const axis of axes){
        p.set(axis,$(axis).value);p.set(axis+"Step",$(axis+"-step").valueAsNumber);
      }
      p.set("cell",focus);
    }
    return p.toString();
  }
  const csvNum=n=>Number(n.toFixed(2));
  const encodeCell=value=>'"'+String(value).replaceAll('"','""')+'"';
  function exportData(){
    if(!valid)return;
    const rows=[[t("Currency","币种"),$("currency").value],[t("Starting point","估算方法"),$("basis").selectedOptions[0].textContent]];
    for(const k of currentKeys())rows.push([names[k]+(rate(k)?" (%)":""),base[k]]);
    rows.push([]);
    if(grid){
      const row=$("row").value,col=$("col").value;
      rows.push([names[row]+" ↓ / "+names[col]+" →",...cells.slice(0,5).map(c=>axisText(col,c.v[col]))]);
      for(let r=0;r<5;r++){
        const group=cells.slice(r*5,r*5+5);
        rows.push([axisText(row,group[0].v[row]),...group.map(c=>c.ok?csvNum(c.amount):"")]);
      }
      rows.push([],[t("Selected scenario","所选情景"),names[row],names[col],t("Annual revenue","年收入")],
        [year(base.years),axisText(row,selected[row]),axisText(col,selected[col]),csvNum(revenue(selected))]);
    }else{
      rows.push([t("Year","年份"),"TAM","SAM","SOM"]);
      for(let n=0;n<=base.years;n++)rows.push([n,...calc(base,n).map(csvNum)]);
    }
    const blob=new Blob(["\uFEFF"+rows.map(r=>r.map(encodeCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");
    a.download=grid?"sensitivity-analysis.csv":"market-sizing.csv";a.href=URL.createObjectURL(blob);a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function crossLink(){
    const url=new URL(otherPage);
    url.hash=serialize(selected,false);
    $("cross").href=url.href;
  }
  function sizing(){
    selected=base;
    const vals=calc(base),now=calc(base,0),titles=[t("Total market","潜在市场"),t("Serviceable","可服务市场"),t("Obtainable","可获取市场")];
    $("year-title").textContent=year(base.years)+t(" · Annual revenue (SOM)"," · 年收入（SOM）");
    $("year-revenue").textContent=money(vals[2]);
    $("today-revenue").textContent=t("Today ","当年 ")+money(now[2])+"  ×  (1 "+(base.growthRate<0?"− ":"+ ")+num(Math.abs(base.growthRate),6)+"%)";
    $("today-revenue").append(tag("sup",base.years));
    $("segments").replaceChildren(...vals.map((v,i)=>{
      const row=tag("div",""),track=tag("i","");
      const proportion=vals[0]===0?0:v/vals[0];
      track.style.setProperty("--value",100*proportion+"%");
      row.append(tag("span",["TAM","SAM","SOM"][i]+" · "+titles[i]),tag("b",num(v)),track);
      return row;
    }));
    const table=tag("table",""),head=table.createTHead().insertRow();
    for(const name of [$("currency").value,"TAM","SAM","SOM"])head.append(tag("th",name));
    const body=table.createTBody();
    for(let i=0;i<=base.years;i++){
      const tr=body.insertRow();tr.append(tag("th",year(i)));
      for(const v of calc(base,i))tr.insertCell().textContent=num(v);
    }
    $("annual-table").replaceChildren(table);
    crossLink();
  }
  function selectCell(index){
    focus=index;selected=cells[index].v;
    const a=$("row").value,b=$("col").value;
    cells.forEach((cell,i)=>cell.btn.setAttribute("aria-pressed",String(index===i)));
    const difference=revenue(selected)-revenue(base);
    const delta=difference===0?t("Same as base","与基准相同"):(difference>0?"+":"−")+money(Math.abs(difference))+
      (revenue(base)?" ("+(difference>0?"+":"")+num(difference/revenue(base)*100,2)+"%)":"");
    $("cell-title").textContent=names[a]+" "+axisText(a,selected[a])+" · "+names[b]+" "+axisText(b,selected[b]);
    $("scenario-value").textContent=money(revenue(selected));
    $("delta").textContent=t("Base ","基准 ")+money(revenue(base))+"   /   "+delta;
    crossLink();
  }
  function matrix(){
    const a=$("row").value,b=$("col").value;
    const adjust=(axis,k,n)=>Number((base[k]+n*$(axis+"-step").valueAsNumber).toPrecision(15));
    const rowvals=Array.from({length:5},(_,i)=>i===2?base[a]:adjust("row",a,2-i));
    const colvals=Array.from({length:5},(_,i)=>i===2?base[b]:adjust("col",b,i-2));
    $("base-facts").textContent=year(base.years)+" · "+money(revenue(base));
    $("matrix-heading").textContent=year(base.years)+t(" revenue · ","收入 · ")+$("currency").value+"　"+names[a]+" ↓  /  "+names[b]+" →";
    cells=rowvals.flatMap(row=>colvals.map(col=>{
      const v={...base,[a]:row,[b]:col};
      const ok=inBounds(a,row)&&inBounds(b,col);
      return {v,ok,amount:ok?revenue(v):0};
    }));
    const amounts=cells.filter(c=>c.ok).map(c=>c.amount);
    const lo=Math.min(...amounts),hi=Math.max(...amounts);
    const table=tag("table","");table.setAttribute("aria-labelledby","matrix-heading");
    const head=table.createTHead().insertRow();
    head.append(tag("th","↘"));
    colvals.forEach(x=>head.append(tag("th",axisText(b,x))));
    const body=table.createTBody();
    cells.forEach((cell,i)=>{
      if(i%5===0)body.insertRow().append(tag("th",axisText(a,cell.v[a])));
      const td=body.rows[Math.floor(i/5)].insertCell();
      const btn=tag("button",cell.ok?compact(cell.amount):"×");
      btn.type="button";btn.disabled=!cell.ok;cell.btn=btn;
      const caseName=names[a]+" "+axisText(a,cell.v[a])+", "+names[b]+" "+axisText(b,cell.v[b]);
      btn.title=caseName+" · "+(cell.ok?money(cell.amount):t("Outside limits","超出范围"))+(i===12?t(" · Base case"," · 基准情景"):"");
      btn.setAttribute("aria-label",btn.title);
      if(i===12)btn.className="center-cell";
      btn.style.setProperty("--heat",(hi===lo?26:8+40*(cell.amount-lo)/(hi-lo))+"%");
      btn.onclick=()=>{
        selectCell(i);
        if(i!==12)window.dispatchEvent(new CustomEvent("portfolio:job",{detail:"matrix"}));
      };
      td.append(btn);
    });
    $("matrix").replaceChildren(table);
    $("limited").hidden=amounts.length===25;
    selectCell(cells[focus]?.ok?focus:12);
  }
  function run(){
    const data={},invalid=[];
    const inputs=[...currentKeys(),...(grid?["row-step","col-step"]:[])];
    for(const k of inputs){
      const field=$(k),v=field.valueAsNumber;
      const stepField=k.endsWith("-step");
      const ok=stepField?Number.isFinite(v)&&v>=.001&&v<=1e15&&($(k.split("-")[0]).value!=="buyers"||Number.isInteger(v)):inBounds(k,v);
      field.setAttribute("aria-invalid",String(!ok));
      if(!ok)invalid.push(k);else if(!stepField)data[k]=v;
    }
    for(const k of ["spend","total"])$(k).nextElementSibling.textContent=$("currency").value;
    if(grid)for(const a of axes)step(a,null);
    valid=!invalid.length;
    $("model-error").hidden=valid;
    $("outputs").hidden=!valid;
    for(const id of grid?["matrix-area"]:["trajectory","segments"])$(id).hidden=!valid;
    if(!valid){
      $("cross").removeAttribute("href");
      const k=invalid[0],field=$(k);
      const message=k.endsWith("-step")?t("Enter a positive step of at least 0.001. Customer counts need whole numbers.","步长至少为 0.001，客户数量的步长须为正整数。"):
        names[k]+t(" must be ","须为 ")+field.min+t(" to "," 至 ")+field.max+ (field.step==="1"?t(" (whole numbers only)."," 之间的整数。"):t("."," 之间的数。"));
      $("model-error").textContent=message;
      if(grid){$("base-facts").textContent="";if(!k.endsWith("-step"))document.querySelector(".base-edit").open=true}
      else{$("year-revenue").textContent=t("Check inputs","请检查输入");$("today-revenue").textContent="";$("year-title").textContent=""}
      return;
    }
    base=data;
    if(grid)matrix();else sizing();
  }
  function restore(){
    for(const id of Object.keys(names))resetDefault(id);
    $("basis").value="bottom";$("currency").value="CAD";focus=12;
    const params=new URLSearchParams(location.hash.slice(1));
    if(params.get("model")==="1"){
      for(const key of ["basis","currency"])if(options(key,params.get(key)))$(key).value=params.get(key);
      for(const key of currentKeys()){
        const raw=params.get(key);
        if(raw && inBounds(key,Number(raw)))$(key).value=String(Number(raw));
      }
    }
    setBasis();
    if(grid&&params.get("model")==="1"){
      const [a,b]=axes.map(k=>params.get(k));
      if(a!==b&&options("row",a)&&options("col",b)){
        for(const id of axes){
          $(id).value=params.get(id);
          const n=Number(params.get(id+"Step"));
          step(id,n>=.001&&n<=1e15&&($(id).value!=="buyers"||Number.isInteger(n))?n:undefined);
        }
        if(/^(?:[0-9]|1[0-9]|2[0-4])$/.test(params.get("cell")))focus=Number(params.get("cell"));
      }
    }
    run();
  }
  root.addEventListener("input",event=>{
    const id=event.target.id;
    if(id==="basis"){
      if($("basis").value==="top"&&valid&&base.total===undefined){
        const size=base.buyers*base.spend;
        if(size<=Number($("total").max))$("total").value=String(Number(size.toFixed(6)));
      }
      setBasis();
    }
    if(axes.includes(id)){
      const other=id==="row"?"col":"row";
      if($(other).value===$(id).value){
        $(other).value=currentKeys().find(k=>k!==$(id).value);
        step(other);
      }
      step(id);
    }
    focus=12;run();
    if(valid&&!grid&&currentKeys().includes(id)&&event.target.valueAsNumber!==Number(event.target.defaultValue)){
      window.dispatchEvent(new CustomEvent("portfolio:job",{detail:"size"}));
    }
  });
  $("model-export").onclick=exportData;
  $("start-over").onclick=()=>{
    if(location.hash)history.replaceState(null,"",location.pathname+location.search);
    restore();
  };
  window.addEventListener("hashchange",()=>{if(location.hash.startsWith("#model="))restore()});
  window.marketModel={
    apply(url){
      const defaults=valid&&$("basis").value==="bottom"&&$("currency").value==="CAD"&&
        currentKeys().every(k=>base[k]===Number($(k).defaultValue))&&
        (!grid||(focus===12&&$("row").value==="capture"&&$("col").value==="spend"&&
          $("row-step").valueAsNumber===1&&$("col-step").valueAsNumber===24));
      const card=url.hash==="#market"||url.hash==="#sensitivity";
      url.hash=valid&&(card||!defaults)?serialize(base,grid):"";
    },
    summary(){
      const line=grid?$("cell-title").textContent:t("Obtainable annual revenue · ","可获取年收入 · ")+year(base.years);
      const detail=grid?year(base.years)+t(" · Base "," · 基准 ")+money(revenue(base)):
        "TAM "+compact(calc(base)[0])+"   /   SAM "+compact(calc(base)[1])+"   /   SOM "+compact(revenue(base));
      return [grid?5:4,grid?t("Sensitivity analysis","敏感性分析"):t("Market sizing","市场规模估算"),money(revenue(selected)),line,detail];
    }
  };
  restore();
})();
