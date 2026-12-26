(() => {
  "use strict";
  const root = new URL("./", document.currentScript.src);
  const copy = async (url, note) => {
    try { await navigator.clipboard.writeText(url); note.textContent = "Link copied"; }
    catch { note.textContent = url; }
  };
  const share = document.querySelector(".copy-story");
  if (share) share.onclick = () => {
    const url = new URL(document.querySelector('link[rel=canonical]').href);
    if (document.documentElement.classList.contains("professional")) url.searchParams.set("view","professional");
    if (/^#(growth|scope|market|reconcile|sales-demo|cost|cut|agents|challenge-an-idea|check-a-filing|check-a-file)$/.test(location.hash)) url.hash = location.hash;
    if(window.portfolioResultURL)window.portfolioResultURL(url);
    copy(url.href, share.parentElement.querySelector("small"));
  };

  const vista = document.querySelector(".vista");
  if (vista) {
    const month=Number(new Intl.DateTimeFormat("en-US",{timeZone:"America/Vancouver",month:"numeric"}).format(new Date()));
    const season = ["winter","spring","summer","autumn"][Math.floor(month%12/3)];
    const air = document.createElement("div");
    air.className="harbour-weather"; air.dataset.season=season; air.setAttribute("aria-hidden","true");
    for(let i=0;i<(season==="winter"?42:22);i++){
      const flake=document.createElement("i");
      const size=({spring:6,summer:2,autumn:10,winter:2})[season]+(i*7)%4;
      const props={left:((i*37+5)%100)+"%",size:size+"px",high:((i*29+4)%90)+"%",time:(10+(i*11)%9)+"s",offset:-(i*6.27%17)+"s",sway:(i%2?1:-1)*(24+i*4)+"px"};
      for(const [name,value] of Object.entries(props)) flake.style.setProperty("--"+name,value);
      air.append(flake);
    }
    vista.prepend(air);
  }

  const art=window.portfolioArt, guide=window.harbourGuide;
  if(!art||!guide)return;
  function inkfin(el) {
    const lines=[
      "            DD", "           DBD", "          DBBD", "       DDDDBBDDDD       DD",
      "     DDBBBBBBBBBBDD    DBBD", "   DDBBBBBBBLLBBBBBDD  DBBD",
      "  DBBBDDDDBLWWLBBBBBD DBDD", " DBBBDWWWWDBLLBBBBBBBDDDDD",
      "DBBBBBBWWBBBBBBBBBBBBBBBBDD", "DBBWDBBBBBBBBBWWBBBBBBDDBBD",
      "DBBBBBBBBBBBWWWWWBBBD   DBD", "DWWWBBBBBBWWWWBBBBDD     DD",
      " DWWWWWWWWWWBBBBDD", "  DDWWWWWWDBBBDD", "    DDDDDDBBDD", "          DD"
    ];
    const c=el.getContext("2d");
    c.clearRect(0,0,28,18);
    lines.forEach((row,y)=>[...row].forEach((p,x)=>{
      if(p===" ")return;
      c.fillStyle=({D:"#10253d",B:"#2d5376",W:"#fffbe8",L:"#66ddd3"})[p];c.fillRect(x,y+1,1,1);
    }));
  }
  const whale=document.querySelector(".inkfin canvas");
  if(whale)inkfin(whale);
  const popup=document.createElement("dialog");
  popup.id="pocket-print";popup.setAttribute("aria-labelledby","print-name");
  popup.innerHTML='<header><h2 id="print-name"></h2><button type="button" class="card-action">Close</button></header><canvas width="1200" height="720" role="img"></canvas><footer><a class="card-action" download>Save PNG</a><button class="card-action send" type="button" hidden>Share</button><button class="card-action link" type="button">Copy link</button></footer><small role="status"></small>';
  document.body.append(popup);
  const q=s=>popup.querySelector(s);
  q("header button").onclick=()=>popup.close();
  popup.onclick=e=>{if(e.target===popup&&e.clientX<popup.getBoundingClientRect().left)popup.close()};
  let current;
  popup.onclose=()=>{current=null;q("a").removeAttribute("href")};
  function render({kind,id}){
    const cert=kind==="certificate",secret=kind==="secret",state=guide.state();
    const night=cert||secret?state.night:id%2===1;
    const name=cert?"Island Explorer":secret?"Inkfin":state.names[id];
    const label=cert?"Explorer certificate":name+" postcard";
    const note=cert?"6 stops   /   3 shells   /   6 evolutions":secret?"Secret visitor   /   Vancouver waters":art.friends[id][1]+"   /   "+(night?"Night":"Day")+"   /   No. 0"+(id+1);
    const scene=document.createElement("canvas");
    art.harbour(scene,night,false,true,false,1,cert);
    const card=q("canvas"), c=card.getContext("2d");
    const dark=night?"#fdf7de":"#123950",accent=night?"#85e8d2":"#156466";
    c.fillStyle=night?"#10243b":"#fff9e8";c.fillRect(0,0,1200,720);
    c.imageSmoothingEnabled=false;
    c.drawImage(scene,0,392,1200,328);
    const text=(str,x,y,font,color,max=1050)=>{c.fillStyle=color;c.font=font;c.fillText(str,x,y,max)};
    text("HARBOUR ISLAND    /    "+(cert?"EXPLORER CERTIFICATE":"FIELD NOTES"),62,77,"bold 26px monospace",accent);
    text(name,58,200,"bold 96px Georgia",dark,cert?788:740);
    text(note,65,269,"500 32px system-ui",dark,740);
    text("Allen Yu    ·    haiiibin.github.io",65,347,"500 26px system-ui",accent);
    const figure=document.createElement("canvas");
    if(cert){figure.width=40;figure.height=36;art.dot(figure,night,false,null,true)}
    else if(secret){figure.width=28;figure.height=18;inkfin(figure)}
    else guide.draw(figure,id);
    c.imageSmoothingEnabled=!cert&&!secret;
    c.drawImage(figure,cert?839:804,secret?97:30,cert?310:340,secret?219:cert?279:340);
    q("h2").textContent=label;card.setAttribute("aria-label",label+". "+note);
    const save=q("a");save.download="harbour-"+name.toLowerCase().replaceAll(" ","-")+".png";save.href=card.toDataURL();
    const url=new URL(cert||secret?"#field-notes/list":"#field-notes/friend/"+(id+1),root).href;
    q(".link").onclick=()=>copy(url,q("small"));
    q(".send").hidden=true;
    if(navigator.share&&navigator.canShare&&window.File)card.toBlob(blob=>{
      if(!blob||!current||current.kind!==kind||current.id!==id)return;
      const data={files:[new File([blob],save.download,{type:"image/png"})],title:label};
      if(!navigator.canShare(data))return;
      q(".send").hidden=false;
      q(".send").onclick=async()=>{try{await navigator.share(data)}catch(e){if(e.name!=="AbortError")q("small").textContent="Use Save PNG to share the card."}};
    });
  }
  window.addEventListener("portfolio:postcard",e=>{
    current=e.detail;q("small").textContent="";render(current);
    if(!popup.open)popup.showModal();
  });
  window.addEventListener("portfolio:art",()=>{if(current)render(current)});
})();
