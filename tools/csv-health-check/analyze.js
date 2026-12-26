// All parsing and profiling stays inside this tab's worker.
"use strict";
const fail = code => {throw Error(code)};
function detect(text){
  const options=[",","\t",";","|"];
  const counts=options.map(()=>0);
  let quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){
      if(quoted && text[i+1]==='"')i++;
      else quoted=!quoted;
    }else if(!quoted){
      if(c==="\n"||c==="\r"){
        if(counts.some(Boolean))break;
      }else if(options.includes(c))counts[options.indexOf(c)]++;
    }
  }
  return options[counts.indexOf(Math.max(...counts))];
}
function parse(text,sep){
  if(text.includes("\0"))fail("encoding");
  const rows=[];
  let row=[],field="",quoted=false,closed=false,start=0,max=0;
  function finish(){
    row.push(field);
    field="";closed=false;
    if(row.length>250)fail("limit");
  }
  for(let i=0;i<=text.length;i++){
    const c=text[i];
    if(quoted){
      if(c===undefined)fail("quotes");
      if(c!=='"')field+=c;
      else if(text[i+1]==='"'){field+='"';i++}
      else {quoted=false;closed=true}
    }else if(c===sep)finish();
    else if(c===undefined||c==="\r"||c==="\n"){
      if(i!==start){
        finish();
        max=Math.max(max,row.length);
        if(rows.length>=100001||max*rows.length>1000000)fail("limit");
        rows.push(row);
        row=[];
      }
      if(c==="\r"&&text[i+1]==="\n")i++;
      start=i+1;
    }else if(closed)fail("quotes");
    else if(c==='"'){if(field.length)fail("quotes");quoted=true}
    else field+=c;
  }
  return rows;
}
function profile(rows,headers){
  const head=headers?rows.shift():null;
  if(!rows.length)fail("empty");
  const expected=(head||rows[0]).length;
  const width=rows.reduce((n,r)=>Math.max(n,r.length),expected);
  if(width>250||rows.length>100000||width*rows.length>1000000)fail("limit");
  const result={rows:rows.length,columns:width,missing:0,duplicates:0,spaces:0,mixed:0,outliers:0,uneven:0,
    duplicateRecords:[],unevenRecords:[],fields:[]};
  const seen=new Set();
  rows.forEach((r,i)=>{
    if(r.length!==expected){
      result.uneven++;
      if(result.unevenRecords.length<5)result.unevenRecords.push(i+1);
    }
    const k=JSON.stringify(r);
    if(seen.has(k)){
      result.duplicates++;
      if(result.duplicateRecords.length<5)result.duplicateRecords.push(i+1);
    }else seen.add(k);
  });
  seen.clear();
  for(let j=0;j<width;j++){
    const values=new Set(), numbers=[],other=[];
    const f={name:head?.[j]||"",index:j+1,missing:0,spaces:0,mixed:0,outliers:0,examples:{}};
    const flag=(key,record)=>{
      f[key]++;result[key]++;
      const list=f.examples[key]??=[];
      if(list.length<5)list.push(record);
    };
    rows.forEach((row,i)=>{
      const input=row[j]??"", v=input.trim();
      if(!v){flag("missing",i+1);return}
      values.add(input);
      if(v!==input)flag("spaces",i+1);
      if(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v) && Number.isFinite(Number(v)))
        numbers.push([Number(v),i+1]);
      else other.push(i+1);
    });
    f.distinct=values.size;
    const n=numbers.length;
    if(n+other.length>=4 && n>=4*other.length)other.forEach(i=>flag("mixed",i));
    if(n>=8){
      const sorted=numbers.map(a=>a[0]).sort((a,b)=>a-b);
      const quantile=p=>{
        const x=(n-1)*p,i=Math.floor(x),w=x-i;
        return sorted[i]*(1-w)+sorted[i+1]*w;
      };
      const q1=quantile(.25),q3=quantile(.75),gap=1.5*(q3-q1);
      for(const [v,i] of numbers)if(v<q1-gap||v>q3+gap)flag("outliers",i);
    }
    result.fields.push(f);
  }
  return result;
}
self.onmessage=({data})=>{
  try{
    let {matrix,buffer,encoding,delimiter,headers}=data;
    if(buffer){
      const b=new Uint8Array(buffer);
      if(encoding==="auto")encoding=b[0]===255&&b[1]===254?"utf-16le":b[0]===254&&b[1]===255?"utf-16be":"utf-8";
      let text;
      try{text=new TextDecoder(encoding,{fatal:true}).decode(b)}catch{fail("encoding")}
      if(delimiter==="auto")delimiter=detect(text);
      if(delimiter==="tab")delimiter="\t";
      matrix=parse(text,delimiter);
    }
    self.postMessage({job:data.job,result:profile(matrix,headers)});
  }catch(error){self.postMessage({job:data.job,error:error.message})}
};
