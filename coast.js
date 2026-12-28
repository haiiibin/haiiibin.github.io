// Original pixel artwork. All dimensions are in logical pixels.
window.portfolioArt = (() => {
 "use strict";
 const px=(ctx,x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 function harbour(water, n, snow, lit, small, time=0, complete=false){
   const c=water.getContext('2d');
   const W=small?198:308, H=small?87:84, Y=52, L=Math.round(W*.17);
   if(water.width!==W || water.height!==H){water.width=W;water.height=H;}
   let seed=2114;
   const rand=(a,b)=>{seed=(seed*16807)%2147483647;return a+Math.floor((seed/2147483647)*(b-a+1))};
   const r=(x,y,w,h,v)=>px(c,x,y,w,h,v);
   const pick=(a,b)=>n?b:a;
   const light=pick('#fffce4','#f8df9c'), foam=pick('#effff1','#92cede');
   const line=(x,y,a,b,col)=>{let steps=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let j=0;j<=steps;j++)r(x+(a-x)*j/steps,y+(b-y)*j/steps,1,1,col)};
   function disk(x,y,R,col){for(let j=-R;j<=R;j++){let half=Math.round(Math.sqrt(R*R-j*j));r(x-half,y+j,half*2+1,1,col)}}
   function pines(x,y,h,back,front){
     r(x,y-h,1,h,back);
     for(let i=0;i<4;i++){
       const start=y-h+Math.round(i*h*.17),d=Math.ceil(h*(.26+.016*i));
       for(let j=0;j<d;j++){
         const a=Math.round(j*(.44+.06*i));r(x-a,start+j,2*a+1,1,back);
         if(j>0)r(x-a,start+j,Math.max(1,a-(j%3===0?1:0)),1,front);
       }
     }
     if(snow){r(x-1,y-h+2,3,1,foam);r(x-2,y-h+Math.floor(h*.45),2,1,foam)}
   }
   const skeins=n?['#16284c','#213965','#314875','#525d89','#b48b91']:snow?['#9dbad2','#afcddc','#c7dfe5','#e0eaed','#f8f5ed']:['#85c9ec','#99d6ef','#b4e6f1','#d3f0ed','#fee9bd'];
   skeins.forEach((col,j)=>{r(0,j*9,W,11,col);if(j)for(let t=0;t<W;t+=2)r(t,j*9-1,1,1,col)});
   // The night sky has layered ribbons behind the peaks and one falling star.
   if(n){
     for(let x=0;x<W;x++){
       const y=9+Math.floor(4*Math.sin(x/25+time*.75)+3*Math.sin(x/12-time*.4));
       const h=9+Math.round(2*Math.cos(x/6)+2*Math.sin(x/9));
       for(let k=0;k<h;k++){
         c.globalAlpha=(k/h)*(.46+.13*Math.cos(x/2));
         r(x,y+k-6,1,1,k<h-3?'#6694ff':'#42f5d2');
       }
     }
     c.globalAlpha=1;
     if(time>0 && time<2.2){
       const x=Math.round(W*.81-time*36),y=Math.floor(2+time*12);
       for(let k=0;k<25;k++){c.globalAlpha=1-k/25;r(x+k,y-Math.floor(k/3),1,1,'#b4fdf5')}
       c.globalAlpha=1;disk(x,y,1,'#fffce1');
     }
   }
   const sunX=Math.round(W*.32);disk(sunX,16,10,pick('#fff1be','#4e5c84'));disk(sunX,16,8,pick('#ffe19a','#fff2c1'));if(n){disk(sunX,16,9,'#fff5bb');disk(sunX+4,12,8,'#213965')}
   if(n){for(let i=0;i<88;i++){let x=rand(3,W-3),y=rand(1,33);if(Math.abs(x-sunX)>11)r(x,y,1,1,rand(1,3)===1?'#ffedb1':'#93b1da')}}
   // Six colours by day and a six-star crown by night, behind the mountain ridge.
   if(complete){
     const mid=Math.round(W*.746);
     if(n){
       const stars=[[-34,8],[-18,14],[-4,4],[9,14],[31,7],[0,21]];
       for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]){
         line(mid+stars[a][0],stars[a][1],mid+stars[b][0],stars[b][1],'#ffefb090');
       }
       stars.forEach(([x,y],i)=>{
         const size=2+Number(Math.cos(time*3+i)>.65);
         disk(mid+x,y,size,'#ffdb552c');r(mid+x-size+1,y,2*size-1,1,'#ffda72');
         r(mid+x,y-size,1,size*2+1,'#ffda72');disk(mid+x,y,1,'#fffbd1');
       });
     }else{
       const colours=['#ff9091','#ffbd7b','#fff098','#87e3ad','#7bcafd','#b69aea'];
       const radius=small?35:46;
       for(let x=-radius;x<=radius;x++){
         const y=4+Math.round(32*(x/radius)**2);
         colours.forEach((color,i)=>r(mid+x,y+i*2,1,2,color));
       }
     }
   }
   function cloud(x,y,s){
     let a=pick('#fffdf0','#55638c'),b=pick('#e8f5ed','#3e5078');
     r(x,y,28*s,2,b);r(x+4*s,y-2,21*s,2,a);r(x+8*s,y-4,13*s,3,a);r(x+11*s,y-6,6*s,3,a);r(x+23*s,y-1,9*s,1,a);r(x-4*s,y,10*s,1,a)
   }
   if(!n){
     cloud(5,15,1);cloud(sunX-37,24,1);cloud(Math.round(W*.48),12,1);cloud(W-36,20,1);
   }
   const range=(points,side,shade,cap)=>{
     const pts=points.map(([x,y])=>[Math.round(x*W),y]);
     for(let j=1;j<pts.length;j++){
       const [a,b]=pts[j-1],[d,e]=pts[j],up=e<b;
       for(let x=a;x<d;x++){
         let y=Math.round(b+(e-b)*(x-a)/(d-a)+Math.sin(x*.45)*.75+Math.sin(x*.17)*.65)+rand(-1,1);
         r(x,y,1,Y-y,up?side:shade);
         if(cap&&y<(snow?35:28)){let h=Math.floor(((snow?36:29)-y)*.46)+rand(0,2);r(x,y,1,h,up?pick('#fcf7df','#aec4d7'):pick('#b9dbe2','#798caf'))}
         if((x-a)%7===0&&y<33)line(x,y+4,x-6,Math.min(y+12,48),shade);
       }
     }
   };
   range([[0,31],[.09,21],[.135,25],[.21,18],[.28,32],[.34,35],[.43,23],[.47,26],[.54,16],[.59,24],[.64,19],[.76,33],[.85,22],[.92,29],[1,21]],pick('#82b7cc','#485f89'),pick('#6096b5','#344975'),true);
   range([[0,31],[.15,39],[.22,34],[.3,41],[.38,36],[.45,40],[.57,31],[.66,36],[.76,30],[.85,40],[1,28]],pick('#569baa','#364f71'),pick('#45879e','#2c4365'),false);
   for(let x=0;x<W;x+=2){let h=rand(2,7)+Math.round(2*Math.cos(x*.06));r(x,Y-h,2,h,pick('#357b83','#233f5d'))}
   const center=Math.round(W*.47);
   for(let x=center-27;x<center+26;){
     const w=rand(4,7),h=rand(6,15);r(x,51-h,w,h,pick('#33718c','#243853'));r(x,51-h,w-2,h,pick('#80b7c4','#374f71'));
     r(x,50-h,w-1,1,pick('#e4ebe1','#8797ae'));
     if(rand(0,2)===0)r(x+1,48-h,2,2,pick('#618eab','#304263'));
     for(let j=53-h;j<50;j+=3)for(let a=x+1;a<x+w-1;a+=2)r(a,j,1,1,rand(0,4)<(n?3:1)?light:pick('#49829c','#162b46'));x+=w+1;
   }
   for(let t=0;t<5;t++){let x=center-12+t*5;for(let j=0;j<6;j++)r(x+4-Math.floor(j*.7),44+j,1+Math.floor(j*.7),1,pick('#fff9de','#aec8d5'))}
   r(0,50,W,2,pick('#296b76','#182f47'));
   r(0,Y,W,H-Y,pick('#57b7c7','#295577'));r(0,Y+6,W,7,pick('#359cb5','#244968'));r(0,Y+13,W,9,pick('#23889e','#1c425f'));r(0,Y+22,W,20,pick('#217889','#12334f'));
   for(let k=0;k<Math.floor(W*.95);k++){
     let x=rand(0,W),y=rand(52,H-1);
     r(x,y,rand(1,7),1,Math.abs(x-sunX)<rand(3,14)?pick('#fff2b7','#96adbc'):(k%3===0?pick('#27869c','#173952'):pick('#7ed2d0','#376884')));
   }
   for(let x=0;x<W*.22;x+=2){let h=Math.max(1,Math.round((W*.225-x)*.24)+rand(-2,3));r(x,56-h,2,h,pick('#184d5b','#13243c'))}
   for(let x=0;x<L-5;x+=4)pines(x,52,rand(9,18),pick('#125760','#142a40'),pick('#29736f','#1e4459'));
   const rim=pick('#173d4f','#17243c'), red=pick('#c64b39','#ae4548');
   r(L-10,53,20,2,rim);r(L-7,50,14,3,pick('#709077','#3b535d'));
   r(L-4,39,9,13,rim);r(L-3,36,7,15,pick('#fff4d5','#a9b1c3'));r(L+2,36,2,15,pick('#d2c6a7','#77859d'));
   r(L-3,41,7,3,red);r(L-1,47,2,4,rim);r(L-1,38,2,2,rim);r(L-5,35,11,2,rim);r(L-3,30,7,5,rim);
   r(L-2,31,5,4,lit?'#fff9ab':pick('#d0ebdf','#d6b56c'));r(L-4,29,9,2,red);r(L-2,27,5,2,red);r(L,25,1,2,rim);
   if(lit){
     for(let j=1;j<45;j++){const h=1+Math.floor(j/8);r(L+3+j,33-h,1,h*2,'rgba(255,239,131,.38)')}
     disk(L,33,3,'#ffda65');disk(L,33,1,'#fffee5');
     for(let a=0;a<5;a++){let x=L+rand(8,41),y=rand(9,24);r(x-1,y,3,1,light);r(x,y-1,1,3,light)}
   }
   if(!n){
   const boat=Math.round(W*.35+time*4);r(boat-7,61,16,1,rim);r(boat-5,62,12,2,red);r(boat,49,1,12,rim);
   for(let j=0;j<8;j++){r(boat-1-Math.floor(j*.66),51+j,1+Math.floor(j*.66),1,light);r(boat+1,53+j,1+Math.floor(j*.63),1,pick('#ffe9b5','#a6bacb'))}
   r(boat-10,64,22,1,foam);
   for(let a=0;a<3;a++){let x=sunX+15+5*a,y=17-3*(a%2);line(x-2,y,x,y+1,rim);line(x,y+1,x+2,y-1,rim)}
   // Floatplane with twin pontoons and a red tail.
   const x=Math.round(W*.55+time*W*.065),y=9+Math.round(1.6*Math.sin(time*2));
   r(x-8,y-3,3,4,red);r(x-9,y-3,3,1,red);r(x-7,y,16,3,'#faf1d8');
   r(x-6,y+2,15,1,red);r(x+2,y-2,5,2,rim);r(x-3,y-3,9,1,red);
   r(x+9,y,2,1,rim);r(x+10,y-2,1,5,'#517283');r(x,y+3,1,2,rim);r(x+6,y+3,1,2,rim);r(x-3,y+5,12,1,rim);
   }else{
     // Harbour lights and tides replace the sailboat.
     for(let a=0;a<48;a++){
       const x=rand(center-28,center+23),y=rand(52,61);
       r(x,y,rand(1,3),1,rand(0,1)?'#ddb17c':'#6b9dcb');
     }
     for(let a=0;a<31;a++){
       const x=rand(2,Math.floor(W*.62)),y=rand(58,H);
       const glint=Math.sin(time*4+x)>.32;
       r(x,y,glint?3:2,1,glint?'#57ebde':'#2f90ad');
       if(glint)r(x+1,y-1,1,1,'#bdffed');
     }
   }
   const edge=Math.floor(W*.83);
   for(let x=edge;x<W;x+=2){const y=59-Math.floor((x-edge)*.16)+rand(-1,1);r(x,y,2,11,pick('#245b61','#132e41'))}
   for(let x=W;x>edge;x-=5)pines(x,58,rand(15,24)+Math.round((x-edge)*.49),pick('#0e4850','#102438'),pick('#237269','#245263'));
   const dock=Math.round(W*.472);
   for(let x=dock+5;x<W;x+=23){r(x,69,5,18,rim);r(x+1,77,2,8,pick('#81534c','#483e49'))}
   r(dock,68,W-dock,10,rim);r(dock+1,69,W-dock,6,pick('#a96c48','#784e4b'));
   for(let x=dock+1;x<W;x+=11){
     r(x,69,10,5,pick('#e2a467','#a37863'));r(x,69,10,1,pick('#ffcf8e','#d09c75'));r(x+rand(0,4),72,5,1,pick('#c38358','#8d6050'))
   }
   r(dock,76,W-dock,1,pick('#784c41','#483545'));
   for(let x of [dock+3,Math.round(W*.83)]){r(x,62,6,14,rim);r(x+1,62,4,12,pick('#916046','#5a4341'));r(x,61,6,2,pick('#f7c089','#b38e77'));r(x,65,6,1,light)}
   function grass(x,y){
     r(x-2,y,5,3,rim);r(x-2,y-2,2,3,pick('#4a9067','#317064'));r(x+1,y-4,2,5,pick('#79af61','#55856d'));if(rand(0,2)===1)r(x-1,y-4,2,2,light)
   }
   for(let x=0;x<W;x+=2){if(x<W*.21||x>W*.91){const m=Math.round(x<W/2?x*.4:(W-x)*.69);let y=64+m+rand(0,4);r(x,y,2,30,rim);grass(x,y)}}
   for(let x=1;x<26;x+=3)grass(x,rand(72,84));
   if(snow)for(let k=0;k<145;k++)r(rand(0,W-1),(rand(0,H-1)+Math.floor(time*9))%H,1,1,'#f4fcff');
 }
 function dot(sprite, night, hint=false, shell=null, crowned=false){
   const c=sprite.getContext('2d'),r=(x,y,w,h,v)=>px(c,x,y,w,h,v);c.imageSmoothingEnabled=false;
   c.clearRect(0,0,40,36);
   const ink='#342638',shade='#78432f',fur='#ad6341',toast='#d68a53',cream='#ffe4b9',tip='#fff4d3',scarf='#078584',hi='#4bd5bf';
   const slab=(x,y,w,h,d,col)=>{r(x+d,y,w-2*d,h,col);r(x,y+d,w,h-2*d,col);if(d>=2)r(x+1,y+1,w-2,h-2,col)};
   r(3,33,34,2,'#37252e65');
   slab(25,27,14,6,2,ink);r(28,29,9,3,shade);r(34,28,3,1,toast);
   slab(10,18,21,16,4,ink);slab(12,19,17,13,3,fur);slab(14,22,12,10,3,cream);
   slab(8,30,9,5,2,ink);r(10,31,5,2,shade);slab(23,30,9,5,2,ink);r(25,31,5,2,shade);
   for(let x of [4,28]){slab(x,3,8,8,2,ink);slab(x+1,4,6,6,2,toast);r(x+2,6,4,4,shade)}
   slab(6,2,28,20,5,ink);r(12,1,16,1,ink);r(15,0,8,1,ink);
   slab(8,4,24,16,5,fur);r(12,3,16,3,fur);r(15,2,8,1,toast);r(10,5,6,1,toast);r(9,6,4,1,toast);
   slab(8,9,23,11,4,cream);r(11,8,6,2,cream);r(22,8,6,2,cream);r(15,9,9,1,fur);
   for(let x of [12,24]){
     if(hint){r(x,12,4,1,ink);r(x+1,11,2,1,ink)}
     else{r(x,10,3,4,ink);r(x,10,1,1,'#fff')}
   }
   r(9,14,3,2,'#ee9974');r(27,14,3,2,'#ee9974');
   slab(14,13,11,6,2,tip);r(17,13,5,2,ink);r(18,15,3,1,ink);r(19,16,1,1,ink);r(17,17,2,1,ink);r(20,17,2,1,ink);
   r(4,15,7,1,ink);r(3,17,6,1,ink);r(29,15,7,1,ink);r(30,17,7,1,ink);
   r(10,20,20,3,ink);r(11,20,18,2,scarf);r(13,20,8,1,hi);
   r(26,22,6,2,scarf);r(29,23,5,3,scarf);r(32,24,2,2,hi);
   slab(9,23,7,6,2,ink);r(10,24,5,3,toast);slab(23,23,7,6,2,ink);r(24,24,5,3,toast);
   if(shell){
     c.drawImage(shell,13,21,13,11);
   }else if(night){
     slab(14,22,11,11,2,ink);r(16,23,7,8,'#e59141');r(17,24,5,6,'#ffe28d');r(19,25,1,4,'#fffbd0');
     r(15,21,9,2,ink);r(18,20,3,1,cream);r(25,25,3,1,toast);
   }else{
     r(14,23,11,8,ink);r(15,23,9,7,'#fff2ca');r(19,23,1,7,'#bf9864');r(16,25,2,1,shade);r(21,25,2,1,shade);r(21,27,2,1,shade);
     for(let k=0;k<8;k++){r(24+k,25-k,2,3,ink);r(24+k,25-k,1,2,'#ffbf41')}r(31,18,1,2,'#ff8580')
   }
   if(night){r(11,3,17,3,'#484b91');r(14,1,13,3,'#685dbe');r(22,0,8,3,'#685dbe');r(29,2,3,2,'#514287');r(31,3,3,3,'#fff2c4');r(12,5,15,1,'#c8b9fa');r(16,2,2,2,'#fff2c4')}
   if(crowned){r(13,3,14,3,ink);r(14,3,12,2,'#f3ad33');for(let x of [14,19,24]){r(x,1,2,3,'#ffd15a');r(x,0,2,1,'#fff0a9')}r(19,3,2,2,'#19b39c')}
 }
 function shells(list,progress,night){
   const palette=[['#1f6372','#3cc9bc','#bff8d9'],['#934433','#fc9165','#ffe7a4'],['#53428a','#a490ed','#e4defd']];
   list.forEach((el,j)=>{
     const c=el.getContext('2d'),[a,b,d]=progress[j]?palette[j]:(night?['#839aa9','#304456','#475e71']:['#919fa7','#e6ebea','#f8f8ef']);
     c.clearRect(0,0,15,13);
     const pattern=['.....aaaaa.....','...aabdddbaa...','.aabdbbabbdbaa.','abdbadbabdabdba','adbbadbabdabbda','abbbabbabbabbba','.abbbabababbba.','..abbabababba..','...abbbabbba...','....aabbbaa....','.....abbba.....','....addddda....','.....aaaaa.....'];
     pattern.forEach((row,y)=>Array.from(row).forEach((v,x)=>{if(v!=='.')px(c,x,y,1,1,{a,b,d}[v])}))
   })
 }

  // Each case has one daytime resident and one nocturnal resident.
  const friends = [
    ["Budskip","Meadow","It hides its ears among the leaves. Count the pairs of footprints to spot it.","Offer a clover"],
    ["Moondrift","Tide","It glides along the line where two moonlit currents meet.","Share a pearl"],
    ["Pipbee","Bloom","This little pollinator visits every flower twice, even the ones it just left.","Offer nectar"],
    ["Lumibell","Glow","Its violet bell lights up whenever a stray star falls into the bay.","Hold up a lantern"],
    ["Puffpeak","Alpine","Its springy fleece catches the first snow of the year. It hops home along the safest path.","Offer a berry"],
    ["Duskquill","Sky","It remembers a route by the pattern of lights below. A new streetlamp can fool it.","Whistle softly"]
  ];
  const forms = [
    ["Bloomstride","When the buds behind its ears open, it can leap across the creek in a single bound.","#8dca5a"],
    ["Starwake","Its twin tails draw constellations in the water. The little boats follow them home.","#7199fa"],
    ["Amberwing","Its wings hum in harmony. At the first note, the sunflowers turn to face it.","#f4ae38"],
    ["Auraveil","As the tide turns, its ribbons catch the northern lights and carry them below the pier.","#ce86ee"],
    ["Frosthorn","Snow collects in its curls. A clear chime from its crystal warns the flock of thin ice.","#f7936e"],
    ["Nightcrest","It spreads its wings above the last bus home. Every gold fleck marks a stop along the way.","#41c5bd"]
  ];

 // Each strip contains six square cells. Only request the grown strip when used.
 // Reuse the initial choice when the screen rotates during loading.
 const baseArt=document.getElementById("friend-sprites")?.href ||
   (matchMedia("(max-width: 720px), (max-resolution: 1dppx)").matches?"/images/friends-base-small.webp":"/images/friends-base.webp");
 const strips=["base","grown"].map(form=>{
   const image=new Image();
   image.decoding="async";
   image.fetchPriority=form==="base"?"low":"auto";
   image.onload=()=>window.dispatchEvent(new Event("portfolio:art"));
   return {image,url:form==="base"?baseArt:"/images/friends-grown.webp"};
 });
 const painted=new WeakMap();

 // Keep the small hand-drawn sprites available while the atlas loads or is offline.
 const creatures = [
   {colors:['#205442','#429850','#93d55c','#f3ffbd'], pixels:[
    '..KK..........','..KCK.........','..KDLKK.......','..KDLCLK.....K','..KCLLCKK..KKL','...KCCCLKKKCLL','...KKCCKLLLDDD','....KKCLLLLDDD','.....KCLLLLLLL','....KCLLLDDDDD','....KLLLDDDDDD','...KCLDWIIDDDD','...KCLDIIIDDDD','...KCLDIIIDDDD','...KCLPPDDDDDI','....KLDDDDDIDD','....KCCDDDDIIK','.....KCCLLLLLC','......KCLLLLDD','.....KCCKLLDDD','....KCLLKCLDDD','.....KKKCCLDDD','.......KCCCLLL','......KCLLKKKK','......KKKK....']},
   {colors:['#262244','#5151a7','#75cce7','#c5fcf8'],pixels:[
    '............KK','..........KKCK','..........KDLK','..........KDLK','K........KCLLK','KK......KCLLLL','KLKK...KCCLLLD','KDLCKKKCCCCLLL','KDLLCCCLLCWWLL','.KDLLLCWLCCLLL','.KCWLLCCCCCCCC','..KCLCCCLLLLLL','..KCCCLLLWIDDD','...KCCLLDIIDDD','....KCLLDDDPPD','....KCCLLDDDDI','.....KKCLLDDDD','.......KKCLLLL','.........KKCCC','...........KKK','.............K','............KL','.............K']},
   {colors:['#543529','#d7762c','#ffbd44','#fff3b2'],pixels:[
    '......KK......','.....KLLK.....','.....KLLK.....','......KKK.KKKK','..KK...KKKCLLL','.KWWKKKCLLLDDD','KWWWWKCLLLDDDD','KWWDKCLLLLDDDL','KWDKKCLLLDDDDD','KWDKLLLDDDDDDD','.KKKLLDWIIDDDD','..KKCLDIIIDDDD','.KWKCLDIIIDDDD','KWDDKLLPPDDDDI','KWDWKKCLDDDDID','.KKK.KKCCLLLII','.....KCKKKKKKK','.....KLLKDDLLL','......KKCKKKKK','.......KCLLLLL','........KKCCCL','..........KKKK']},
   {colors:['#42295c','#9f64d9','#f29bda','#fff0b2'],pixels:[
    '.............K','............KD','.........KKKDD','.......KKLLLLD','......KCLLDWLL','.....KCLDWWLLL','....KCLLWWLCLL','....KCLLLLLLLL','...KCCLLLCLLLD','...KCWCCLLDDDD','...KCLCCDDDDDD','..KCCCLDDWIIDD','..KCLLLDDIIIDD','..KCLLDDDIIIDD','..KCCLDDPPDDDI','...KCLLLDDDDDD','...KKCCCLLLLCC','.....KKLKKCCKK','.....KCLK.KLK.','....KCLLK.KCK.','....KCKK..KLLK','.....K...KLLK.','..........KK..']},
   {colors:['#543240','#b6514e','#f38a79','#ffe0c0'],pixels:[
    '.........KKKKK','.......KKDDDWD','.....KKDWWDWWW','...KKLKKDWWDDD','..KCLLLLKKDDWW','.KCLDDCLLKDDDD','.KLDKCCLKKDLLL','.KLDKLLKDDLLLD','.KCLKCKDDLLLDD','..KCCKDDLLDDDD','...KKCDDLWIIDD','....KCDDLDIIDD','....KCDDLDIIDD','...KDDDWPLDDDI','...KDWDDDDDDDI','....KDDDDWDDDD','...KDDWDDDDWDD','...KWWDDDKDDDD','....KDDDKLLKDD','.....KKKCLLKDD','.......KKKKCCC','.......KCCKKKK','.......KKKK...']},
   {colors:['#2b2b4d','#585584','#6294b0','#ffd374'],pixels:[
    '...KK.........','...KLKK.......','...KLLCKK.....','...KCLLLCKKKKK','...KCCCLLDCCCL','...KCLCCCLLCWD','...KLLCCCLLCLD','..KCLLDDCCLLCL','..KCLDDDDCCLLC','..KCLDDWIIDCLL','..KCCDDIIIDCCC','..KCCDDIIIDCLD','...KCCDDDDDCLD','...KCCCLLLLCKD','...KKCCCLLLLCK','..KCLKCCCCCCCL','..KCLLKCCLLLDD','..KCWLKCLDDDDD','..KCCLKCLLDWLD','...KCCKCLLDDDD','...KKKCCCLLLLD','......KKCCCCCC','.......KDDKKKK','.......KKK....']}
 ];
 function creature(canvas,id,silhouette=false,evolved=false){
   const ctx=canvas.getContext('2d'), rec=creatures[id];
   const {image:atlas,url}=strips[Number(evolved)];
   if(!atlas.src)atlas.src=url;
   const loaded=atlas.complete&&atlas.naturalWidth>0;
   const tint=silhouette?getComputedStyle(canvas).color:"";
   const key=id+":"+Number(evolved)+":"+Number(loaded)+":"+tint;
   const size=loaded?320:28;
   if(painted.get(canvas)===key&&canvas.width===size&&canvas.height===size)return;
   painted.set(canvas,key);
   if(loaded){
     const cell=atlas.naturalHeight;
     canvas.width=canvas.height=size;
     ctx.imageSmoothingQuality="high";
     ctx.drawImage(atlas,id*cell,0,cell,cell,0,0,size,size);
     if(silhouette){
       ctx.globalCompositeOperation='source-in';
       ctx.fillStyle=tint;
       ctx.fillRect(0,0,size,size);
       ctx.globalCompositeOperation='source-over';
     }
     return;
   }
   canvas.width=canvas.height=28;
   const [K,C,L,D]=rec.colors, palette={K,C,L,D,W:'#fffefa',P:'#ff9086',I:'#251f39'};
   const y0=Math.round((28-rec.pixels.length)/2);
   ctx.clearRect(0,0,28,28);
   rec.pixels.forEach((row,y)=>{
     [...row].forEach((p,x)=>{
       if(p==='.'){return;}
       ctx.fillStyle=tint||palette[p];
       ctx.fillRect(x,y+y0,1,1);ctx.fillRect(27-x,y+y0,1,1);
     });
   });
   if(evolved&&!silhouette){
     for(const [x,y] of [[3,4],[24,3],[25,22]]){
       px(ctx,x-1,y,3,1,'#fac14d');px(ctx,x,y-2,1,5,'#fac14d');px(ctx,x,y,1,1,'#ffffdb');
     }
   }
 }

 // A shell warms the egg each time a new check is completed.
 function hatch(canvas, step, night){
   const ctx=canvas.getContext("2d");
   const r=(x,y,w,h,c)=>px(ctx,x,y,w,h,c);
   ctx.clearRect(0,0,24,24);
   const k="#2e2a43",cream="#fff4cd",accent=night?"#9d81ff":"#ed8051",glint=night?"#6de9f5":"#ffcc57";
   r(2,21,20,2,"#28213970");
   if(step<3){
     for(let y=0;y<18;y++){
       const a=[3,5,5,6,6,7,7,8,8,8,8,8,8,8,7,7,6,4][y];
       r(12-a,y+4,2*a,1,k);
       if(y>0&&y<17){
         r(13-a,y+4,2*a-2,1,"#e7bf9d");
         r(13-a,y+4,Math.max(1,2*a-4),1,cream);
       }
     }
     r(9,7,4,3,glint);r(7,14,3,4,accent);r(15,12,3,3,accent);r(12,18,3,2,glint);
     if(step>0){r(13,5,1,5,k);r(11,9,3,1,k);r(11,10,1,2,k)}
     if(step>1){r(11,11,4,1,k);r(14,12,1,3,k);r(12,14,2,1,k);r(12,15,1,2,k)}
   }else{
     // A little hermit crab carries a sun or a crescent on its back.
     r(7,5,10,12,k);r(5,8,14,9,k);r(7,8,10,8,accent);r(8,6,8,3,accent);
     r(10,2,4,9,glint);r(8,4,8,5,glint);
     if(night){r(12,2,3,5,"#524885");r(14,3,2,3,"#524885")}
     else{r(11,4,2,3,cream);r(6,3,1,1,glint);r(17,3,1,1,glint)}
     r(5,12,14,9,k);r(4,14,16,5,k);r(6,13,12,6,cream);
     for(const x of [1,18]){
       r(x,10,5,7,k);r(x+1,10,3,5,accent);r(x+2,10,1,2,k);
       const eye=x===1?8:14;r(eye,14,2,3,k);r(eye,14,1,1,"#fff");
       const foot=x===1?4:16;r(foot,19,4,3,k);r(foot+1,20,2,1,accent);
     }
     r(11,17,2,1,k);
   }
 }
 return {harbour,dot,shells,creature,hatch,friends,forms};
})();
