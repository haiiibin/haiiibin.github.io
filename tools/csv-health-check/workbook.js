// Read only the selected worksheet and the cached values referenced by it.
// ZIP member names are keys in memory. They are never used as network URLs.
window.readLocalWorkbook = async function(buffer) {
  "use strict";
  const bytes = new Uint8Array(buffer), view = new DataView(buffer);
  const word = n => view.getUint16(n,true), long = n => view.getUint32(n,true);
  const reject = (key="excel") => {throw Error(key)};
  const utf = new TextDecoder("utf-8",{fatal:true});
  const parts = new Map();
  let end = bytes.length-22;
  while(end>=0 && end>=bytes.length-65557 && long(end)!==0x06054b50)end--;
  if(end<0 || long(end)!==0x06054b50 || word(end+10)>4096 || word(end+4))reject();
  let offset = long(end+16);
  for(let i=0;i<word(end+10);i++){
    if(long(offset)!==0x02014b50 || word(offset+8)&1)reject();
    const start = offset+46, stop = start+word(offset+28);
    const path = utf.decode(bytes.subarray(start,stop));
    parts.set(path,{method:word(offset+10),size:long(offset+24),packed:long(offset+20),local:long(offset+42)});
    offset=stop+word(offset+30)+word(offset+32);
  }
  const nodes = (el,name) => el.getElementsByTagNameNS("*",name);
  const shared = [];
  async function xml(path,limit){
    const entry=parts.get(path);
    if(!entry)reject();
    const {method,size,packed,local}=entry;
    if(size>limit)reject("expanded");
    if(long(local)!==0x04034b50 || ![0,8].includes(method))reject();
    const from=local+30+word(local+26)+word(local+28);
    if(from+packed>end || (method===0 && packed!==size))reject();
    let data=bytes.subarray(from,from+packed);
    if(method===8){
      let stream;
      try{stream=new DecompressionStream("deflate-raw")}catch{reject("support")}
      const reader=new Blob([data]).stream().pipeThrough(stream).getReader();
      data=new Uint8Array(size);
      let pos=0;
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        if(pos+value.length>size){await reader.cancel();reject()}
        data.set(value,pos);
        pos+=value.length;
      }
      if(pos!==size)reject();
    }
    const text=utf.decode(data);
    if(/<!DOCTYPE|<!ENTITY/i.test(text))reject();
    const doc=new DOMParser().parseFromString(text,"application/xml");
    if(nodes(doc,"parsererror").length)reject();
    return doc;
  }
  const book=await xml("xl/workbook.xml",1000000);
  const relations=await xml("xl/_rels/workbook.xml.rels",1000000);
  const sheets=[];
  for(const s of nodes(book,"sheet")){
    const id=Array.from(s.attributes).find(a=>a.localName==="id")?.value;
    const link=Array.from(nodes(relations,"Relationship")).find(r=>r.getAttribute("Id")===id);
    if(!link || link.getAttribute("TargetMode")==="External" || !/\/worksheet$/.test(link.getAttribute("Type")))continue;
    const path=link.getAttribute("Target").replace(/^\/?xl\//,"").replace(/^\.\//,"");
    if(/^worksheets\/[^/]+\.xml$/i.test(path) && (!s.hasAttribute("state")||s.getAttribute("state")==="visible"))
      sheets.push({title:s.getAttribute("name"),path:"xl/"+path});
  }
  if(!sheets.length)reject();
  function stringValue(el) {
    return Array.from(nodes(el,"t")).filter(t=>t.parentNode.localName!=="rPh").map(t=>t.textContent).join("");
  }
  if(parts.has("xl/sharedStrings.xml")){
    const strings=await xml("xl/sharedStrings.xml",8000000);
    for(const si of nodes(strings,"si"))shared.push(stringValue(si));
  }
  async function rows(index){
    const doc=await xml(sheets[index].path,16000000);
    const matrix=[];
    let width=0,characters=0;
    for(const r of nodes(doc,"row")){
      const values=[];
      let col=0;
      for(const c of nodes(r,"c")){
        const ref=c.getAttribute("r");
        if(ref){
          const letters=ref.match(/^[A-Z]+/);
          if(!letters)reject();
          col=Array.from(letters[0]).reduce((n,x)=>26*n+x.charCodeAt(0)-64,0)-1;
        }
        const type=c.getAttribute("t"),raw=nodes(c,"v")[0]?.textContent??"";
        let val=raw;
        if(type==="s" && raw!=="")val=shared[Number(raw)]??reject();
        if(type==="inlineStr")val=stringValue(c);
        if(type==="b" && raw!=="")val=raw==="1"?"TRUE":"FALSE";
        if(val!==""){
          if(col>=250)reject("limit");
          characters+=val.length;
          if(characters>16000000)reject("expanded");
          values[col]=val;
        }
        col++;
      }
      if(!values.length)continue;
      width=Math.max(values.length,width);
      if(matrix.length>=100001 || matrix.length*width>1000000)reject("limit");
      matrix.push(values);
    }
    return matrix.map(r=>Array.from({length:width},(_,i)=>r[i]??""));
  }
  return {names:sheets.map(s=>s.title),rows};
};
