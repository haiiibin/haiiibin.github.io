(() => {
  "use strict";
  const find = id => document.getElementById(id);
  const announce = () => window.dispatchEvent(new Event("portfolio:experiment"));
  const votes = [...document.querySelectorAll(".votes select")];
  const tally = () => {
    const choices = votes.map(el => Number(el.value));
    const signals = choices.slice(0, 3);
    if (choices[3]) signals.push(choices[3]);
    const count = v => signals.filter(n => n === v).length;
    find("vote-result").textContent = count(1)+" 票看多 · "+count(-1)+" 票看空"+(count(0)?" · "+count(0)+" 票中立":"");
    document.querySelector(".score").replaceChildren(...signals.map(v => {
      const item = document.createElement("i");
      item.dataset.value = v;
      return item;
    }));
    find("vote-note").textContent = choices[3] === 0
      ? "双方都能提出论据，只统计三个独立判断。"
      : ""+(choices[3] > 0 ? "空方找不到可信的下行风险，增加一票看多" : "多方找不到可信的上涨理由，增加一票看空")+"。";
  };
  votes.forEach(el => el.addEventListener("change", () => { tally(); announce(); }));
  tally();
  const units = find("units");
  function calculate() {
    const amount = Number(units.value), total = 1000 + 20 * amount;
    const qty = amount + 100;
    find("avg").textContent = (total / qty).toFixed(2);
    document.querySelector(".weights i").style.width = 10000 / qty+"%";
    find("quantity").textContent = amount+" 份";
    find("formula").textContent = "CAD "+total.toLocaleString("en-CA")+" ÷ "+qty+" 份";
  }
  units.addEventListener("input", calculate);
  units.addEventListener("change", announce);
  calculate();

  const buttons = [...document.querySelectorAll(".clips button")];
  const still = document.querySelector(".film"), play = find("play-cut");
  const titles = ["日间海港", "山间的单板滑雪者", "海港夜色"];
  let timer, playing = false;
  // Fetch the first still shortly before the storyboard comes into view.
  if ("IntersectionObserver" in window) {
    still.classList.add("waiting");
    const observer=new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) return;
      still.classList.remove("waiting");
      observer.disconnect();
    },{rootMargin:"600px 0px"});
    observer.observe(still);
  }
  const shots = () => buttons.filter(b => b.getAttribute("aria-pressed")==="true");
  function frame(button) {
    const k = buttons.indexOf(button);
    if (playing) still.classList.remove("waiting");
    still.dataset.shot = k;
    still.setAttribute("aria-label",titles[k] || "未选择镜头");
    still.firstElementChild.textContent = k < 0 ? "请选择一个镜头" : "0"+(k+1)+" / "+titles[k];
    buttons.forEach(b => b.classList.toggle("playing", playing && b===button));
  }
  function reset() {
    clearTimeout(timer);
    playing = false;
    const list = shots(), seconds = list.reduce((n,b)=>n+Number(b.dataset.duration),0);
    play.disabled = !list.length;
    play.textContent = "播放短片";
    find("timeline").replaceChildren(...list.map(b=>{
      const part=document.createElement("i");
      part.style.flex = b.dataset.duration;
      part.dataset.shot = buttons.indexOf(b);
      return part;
    }));
    find("cut-time").textContent=list.length+(list.length===1?" 个镜头":" 个镜头")+" · "+seconds+" 秒";
    frame(list[0]);
  }
  buttons.forEach(b=>b.onclick=()=>{
    b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));
    reset();announce();
  });
  play.onclick=()=>{
    if(playing){reset();return;}
    const list=shots();
    playing=true;play.textContent="停止";announce();
    function show(i){
      if(!list[i]){reset();return;}
      frame(list[i]);
      timer=setTimeout(()=>show(i+1),Number(list[i].dataset.duration)*1000);
    }
    show(0);
  };
  reset();
  window.addEventListener("portfolio:restore",()=>{tally();calculate();reset()});
  window.addEventListener("pagehide",reset);
})();
