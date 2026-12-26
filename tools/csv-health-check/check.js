(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const t=(en,zh)=>document.documentElement.lang.startsWith("zh")?zh:en;
  const element=(tag,text)=>{
    const el=document.createElement(tag);
    el.textContent=text;
    return el;
  };
  const messages={
    encoding:t("Can't decode this text. Choose an encoding in Import settings.","文本解码失败，请在导入设置里选择编码。"),
    quotes:t("Check the separator and closing quotes, then try again.","请检查分隔符和引号是否配对，再试一次。"),
    empty:t("No data records found. Check whether the first row is a header.","没有找到数据记录，请确认首行是否为列名。"),
    excel:t("Can't open this workbook. Try an unprotected XLSX or export a CSV.","无法读取工作簿，请使用未加密的 XLSX 或导出为 CSV。"),
    expanded:t("The expanded worksheet is too large. Export a smaller CSV.","工作表解压后过大，请导出较小的 CSV。"),
    support:t("This browser can't unpack Excel files. Export a CSV first.","此浏览器无法解压 Excel 文件，请先导出为 CSV。"),
    limit:t("Try a smaller file with up to 100,000 records, 250 columns and one million cells.","请缩小文件，最多支持 10 万条记录、250 列和 100 万个单元格。"),
    size:t("Choose a file up to 10 MB.","请选择 10 MB 以内的文件。"),
    format:t("Choose one CSV, TSV, TXT or XLSX file.","请一次选择一个 CSV、TSV、TXT 或 XLSX 文件。"),
    read:t("Could not read that file. Choose it again or try a smaller CSV.","无法读取文件，请重新选择或尝试更小的 CSV。")
  };
  // Bundled copy of the public data-profiler-mcp sales fixture.
  const sample="order_id,order_date,region,amount,qty,coupon,currency,customer_email\n1001,2026-01-05,West,129.90,2,,CAD,ana.silva@example.com\n1002,2026-01-06,East,45.00,1,,CAD,ben.tran@example.com\n1003,2026-01-06,,310.50,3,NEWYEAR10,CAD,carol.wu@example.com\n1004,2026-01-07,West,89.99,1,,CAD,dev.patel@example.com\n1005,2026-01-08,North,220.00,4,,CAD,eli.brown@example.com\n1006,2026-01-09,East,17.25,1,,CAD,fay.zhang@example.com\n1007,2026-01-10,,540.10,5,,CAD,gus.moore@example.com\n1008,2026-01-11,West,73.40,2,,CAD,hana.kim@example.com\n1009,2026-01-12,South,150.00,1,WINTER5,CAD,ivan.diaz@example.com\n1010,2026-01-13,East ,66.30,1,,CAD,june.park@example.com\n1011,2026-01-14,West,99.00,2,,CAD,kai.wong@example.com\n1012,2026-01-15,,410.75,3,,CAD,lena.roy@example.com\n1013,2026-01-16,North,25.60,1,,CAD,max.lee@example.com\n1014,2026-01-17,East,180.20,2,,CAD,nina.rao@example.com\n1015,2026-01-18,West,305.00,3,,CAD,omar.ali@example.com\n1015,2026-01-18,West,305.00,3,,CAD,omar.ali@example.com\n1016,2026-01-19,South,58.90,1,,CAD,pia.chen@example.com\n1017,2026-01-20,East,112.45,2,,CAD,quin.das@example.com\n1018,2026-01-21,,77.00,1,,CAD,rosa.gil@example.com\n1019,2026-01-22,West,265.30,2,SPRING15,CAD,sam.ito@example.com\n1020,2026-01-23,North,42.10,1,,CAD,tara.nair@example.com\n";
  const labels={
    missing:t("Missing cells","缺失值"),duplicates:t("Duplicate rows","重复行"),
    spaces:t("Stray spaces","多余空格"),outliers:t("Numeric outliers","异常数值"),
    mixed:t("Mixed types","类型混杂"),uneven:t("Uneven rows","列数不齐")
  };
  let current=null,book=null,result=null,job=0;
  const worker=new Worker("/tools/csv-health-check/analyze.js?v=1");
  const isSample=()=>current===sample;
  const numbers=n=>n.toLocaleString("en-US");
  function clearReport(){
    result=null;
    window.csvTotals=null;
    $("report").hidden=true;
    for(const id of ["dimensions","counters","findings","column-report","check-status"])$(id).replaceChildren();
  }
  function clear(){
    job++;clearReport();
    book=current=null;
    $("settings").hidden=false;
    $("sheet").replaceChildren();
    $("pick-file").value="";
    $("clear-file").hidden=$("sheet-choice").hidden=true;
    $("delim-field").hidden=$("encoding-field").hidden=false;
    if(location.hash==="#sample")history.replaceState(null,"",location.pathname+location.search);
    window.dispatchEvent(new Event("portfolio:file"));
  }
  function error(key){
    clearReport();
    $("check-status").textContent=messages[key]||messages.read;
  }
  function show(data){
    result=data;
    const {rows,columns,missing,duplicates,spaces,outliers}=data;
    // Only counts are exposed to the card renderer.
    window.csvTotals={rows,columns,missing,duplicates,spaces,outliers,sample:isSample()};
    $("check-status").textContent="";
    $("report-heading").textContent=isSample()?t("Sample sales data","示例销售数据"):t("File overview","文件概览");
    $("dimensions").textContent=numbers(rows)+t(" rows · "," 行 · ")+columns+t(" columns"," 列");
    for(const k of ["missing","duplicates","spaces","outliers"]){
      const cell=element("div","");
      cell.append(element("b",numbers(data[k])),element("span",labels[k]));
      $("counters").append(cell);
    }
    const where=arr=>t(arr.length>1?"Records ":"Record ","记录 ")+arr.join(", ");
    const tips=[];
    if(duplicates)tips.push(labels.duplicates+" · "+where(data.duplicateRecords));
    if(data.uneven)tips.push(labels.uneven+" × "+data.uneven+" · "+where(data.unevenRecords));
    if(data.mixed)tips.push(t("Non-numeric cells in mostly numeric columns","数值列里的非数字单元格")+" × "+data.mixed);
    if(outliers)tips.push(t("Review flagged numbers before excluding them.","请先核对标记的数字，再判断是否需要剔除。"));
    if(!tips.length&&!spaces&&!missing)tips.push(t("No issues found by these checks.","本次检查未发现上述问题。"));
    tips.forEach(txt=>$("findings").append(element("div",txt)));
    $("findings").append(element("small",t("Record 1 is the first data row. Up to five examples are shown for each issue.","第一条数据记为记录 1。每类问题最多列出五条示例。")));
    for(const f of data.fields){
      const item=element("details",""), heading=element("summary","");
      const name=f.name||t("Column ","第 ")+f.index+t(""," 列");
      const issues=Object.keys(f.examples);
      heading.append(element("b",name),element("span",issues.map(k=>labels[k]+" "+numbers(f[k])).join(" · ")||t("No flags","无标记")));
      item.append(heading,element("div",t("Distinct non-empty values","非空值去重后")+" · "+numbers(f.distinct)));
      for(const k of issues)item.append(element("div",labels[k]+" · "+where(f.examples[k])));
      $("column-report").append(item);
    }
    document.querySelector(".example-story").hidden=!isSample();
    $("report").hidden=false;
    window.dispatchEvent(new Event("portfolio:file"));
    if(!$("settings").open || isSample())$("report").scrollIntoView({block:"start"});
  }
  worker.onmessage=({data})=>{
    if(data.job!==job)return;
    if(data.error)error(data.error);
    else show(data.result);
  };
  worker.onerror=()=>error("read");
  async function run(){
    if(!current)return;
    const id=++job;
    clearReport();
    $("check-status").textContent=t("Checking in this tab…","正在本地检查…");
    const xlsx=!isSample()&&/\.xlsx$/i.test(current.name);
    $("delim-field").hidden=$("encoding-field").hidden=xlsx||isSample();
    const settings={job:id,headers:isSample()||$("headers").checked,delimiter:isSample()?",":$("delimiter").value,
      encoding:isSample()?"auto":$("encoding").value};
    try{
      if(xlsx){
        if(!book){
          const wb=await window.readLocalWorkbook(await current.arrayBuffer());
          if(id!==job)return;
          book=wb;
          $("sheet").replaceChildren(...book.names.map((s,i)=>new Option(s,String(i))));
          $("sheet-choice").hidden=book.names.length===1;
        }
        const matrix=await book.rows(Number($("sheet").value));
        if(id===job)worker.postMessage({...settings,matrix});
      }else{
        const buffer=isSample()?new TextEncoder().encode(sample).buffer:await current.arrayBuffer();
        if(id===job)worker.postMessage({...settings,buffer},[buffer]);
      }
    }catch(e){if(id===job)error(messages[e.message]?e.message:xlsx?"excel":"read")}
  }
  function load(file){
    clear();
    if(file!==sample && (!file||!/\.(csv|tsv|txt|xlsx)$/i.test(file.name)))return error("format");
    if(file.size>10000000)return error("size");
    current=file;
    $("settings").open=false;
    $("settings").hidden=isSample();
    $("clear-file").hidden=false;
    run();
  }
  $("clear-file").onclick=()=>{clear();$("browse").focus()};
  $("try-sample").onclick=()=>load(sample);
  $("browse").onclick=()=>$("pick-file").click();
  $("pick-file").onchange=e=>{const file=e.target.files[0];if(file)load(file)};
  for(const id of ["delimiter","encoding","headers","sheet"])$(id).onchange=run;
  const zone=$("dropzone");
  for(const type of ["dragover","drop"])window.addEventListener(type,e=>e.preventDefault());
  zone.ondragover=()=>zone.classList.add("over");
  zone.ondragleave=()=>zone.classList.remove("over");
  zone.ondrop=e=>{zone.classList.remove("over");load(e.dataTransfer.files.length===1?e.dataTransfer.files[0]:null)};
  $("export-json").onclick=()=>{
    if(!result)return;
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:"application/json"}));
    a.download="data-health.json";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  if(location.hash==="#sample"){
    current=sample;
    $("settings").hidden=true;
    $("clear-file").hidden=false;
    run();
  }
})();
