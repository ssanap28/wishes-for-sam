(() => {
  const pages = [...document.querySelectorAll(".page")];
  let current = 0;
  const dots = document.getElementById("navDots");
  pages.forEach((_, i) => {
    const b = document.createElement("button"); b.className = "nav-dot" + (i===0?" active":""); b.setAttribute("aria-label",`Go to page ${i+1}`);
    b.addEventListener("click",()=>go(i)); dots.appendChild(b);
  });
  const dotEls = [...dots.children];
  function go(n) {
    n = Math.max(0,Math.min(pages.length-1,n));
    if(n===current) return;
    pages[current].classList.remove("active"); current=n; pages[current].classList.add("active");
    document.getElementById("pageCount").textContent=String(current+1).padStart(2,"0")+" / "+String(pages.length).padStart(2,"0");
    dotEls.forEach((d,i)=>d.classList.toggle("active",i===current));
    document.getElementById("navPrev").disabled=current===0;
    document.getElementById("navNext").disabled=current===pages.length-1;
    if(current===6) initScratch();
    if(current===1) updateAge();
    if(current===7) celebrate();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  document.querySelectorAll("[data-next]").forEach(b=>b.addEventListener("click",()=>{confetti(34);go(current+1)}));
  document.getElementById("openSurprise").addEventListener("click",e=>{
    const button=e.currentTarget;
    if(button.classList.contains("is-opening"))return;
    button.classList.add("is-opening");
    confetti(22);
    setTimeout(()=>go(1),420);
  });
  document.querySelectorAll("[data-prev]").forEach(b=>b.addEventListener("click",()=>go(current-1)));
  document.getElementById("navPrev").addEventListener("click",()=>go(current-1));
  document.getElementById("navNext").addEventListener("click",()=>go(current+1));
  function closeLetter(){
    document.getElementById("openLetter").classList.remove("open");
    document.getElementById("letter").classList.remove("show");
    document.querySelector(".letter-stage").classList.remove("stage-open");
  }
  function restartExperience(){
    closeLetter();
    document.getElementById("openSurprise").classList.remove("is-opening");
    go(0);
    window.scrollTo({top:0,behavior:"smooth"});
  }
  document.getElementById("restart").addEventListener("click",restartExperience);

  // Birthday age clock: configure dateOfBirth in config.js.
  function updateAge(){
    const dob=window.BIRTHDAY_CONFIG?.dateOfBirth;
    if(!dob){document.getElementById("ageYears").textContent="Your age is waiting to be added ♡";return;}
    const birth=new Date(dob+"T00:00:00");
    if(Number.isNaN(birth.getTime())) return;
    const now=new Date(); let years=now.getFullYear()-birth.getFullYear();
    const beforeBirthday=now.getMonth()<birth.getMonth()||(now.getMonth()===birth.getMonth()&&now.getDate()<birth.getDate());
    if(beforeBirthday) years--;
    const diff=Math.max(0,now-birth), days=Math.floor(diff/86400000), hours=Math.floor(diff/3600000), mins=Math.floor(diff/60000), secs=Math.floor(diff/1000);
    document.getElementById("ageYears").textContent=years+" beautiful years";
    document.getElementById("ageDays").textContent=days.toLocaleString();
    document.getElementById("ageHours").textContent=hours.toLocaleString();
    document.getElementById("ageMinutes").textContent=mins.toLocaleString();
    document.getElementById("ageSeconds").textContent=secs.toLocaleString();
  }
  updateAge(); setInterval(updateAge,1000);

  // Letter envelope.
  document.getElementById("openLetter").addEventListener("click",e=>{
    e.currentTarget.classList.add("open"); document.getElementById("letter").classList.add("show"); document.querySelector(".letter-stage").classList.add("stage-open"); confetti(18);
  });
  document.getElementById("closeLetter").addEventListener("click",closeLetter);

  // Mobile browsers only permit audible playback after a user interaction.
  const music=document.getElementById("birthdayMusic"), musicToggle=document.getElementById("musicToggle");
  const musicPath=window.BIRTHDAY_CONFIG?.birthdayMusic;
  if(musicPath) music.src=musicPath;
  async function toggleMusic(){
    if(!music.src)return;
    if(music.paused){
      try{await music.play();musicToggle.classList.add("is-playing");musicToggle.setAttribute("aria-pressed","true");musicToggle.setAttribute("aria-label","Pause birthday music");}
      catch(_){musicToggle.classList.remove("is-playing");}
    }else{music.pause();musicToggle.classList.remove("is-playing");musicToggle.setAttribute("aria-pressed","false");musicToggle.setAttribute("aria-label","Play birthday music");}
  }
  musicToggle.addEventListener("click",toggleMusic);
  document.addEventListener("pointerdown",()=>{if(music.paused)toggleMusic()},{once:true,passive:true});

  // Swipeable appreciation cards.
  const cards=window.BIRTHDAY_CONFIG?.appreciationCards||[];
  let cardIndex=0, touchX=0;
  function showCard(){
    const c=cards[cardIndex]; if(!c)return;
    document.getElementById("cardIcon").textContent=c.icon;
    document.getElementById("cardTitle").textContent=c.title;
    document.getElementById("cardText").textContent=c.text;
    document.getElementById("cardNumber").textContent=String(cardIndex+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0");
    const el=document.getElementById("appreciationCard"); el.animate([{opacity:.5,transform:"translateX(12px) rotate(1deg)"},{opacity:1,transform:"translateX(0) rotate(0)"}],{duration:260,easing:"ease-out"});
  }
  function shiftCard(d){cardIndex=(cardIndex+d+cards.length)%cards.length;showCard()}
  document.getElementById("cardNext").onclick=()=>shiftCard(1); document.getElementById("cardPrev").onclick=()=>shiftCard(-1);
  const swipe=document.getElementById("appreciationCard");
  swipe.addEventListener("touchstart",e=>touchX=e.changedTouches[0].screenX,{passive:true});
  swipe.addEventListener("touchend",e=>{let dx=e.changedTouches[0].screenX-touchX;if(Math.abs(dx)>35)shiftCard(dx<0?1:-1)},{passive:true});
  showCard();

  // Game tabs.
  document.querySelectorAll(".game-tab").forEach(t=>t.addEventListener("click",()=>{
    document.querySelectorAll(".game-tab").forEach(x=>x.classList.toggle("active",x===t));
    document.querySelectorAll(".game-panel").forEach(x=>x.classList.toggle("active",x.id==="game-"+t.dataset.game));
    if(t.dataset.game==="scratch")initScratch();
  }));
  // Scratch card.
  let scratchReady=false;
  function initScratch(){
    const canvas=document.getElementById("scratchCanvas"); if(scratchReady)return;
    const rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
    canvas.width=Math.max(1,rect.width*dpr);canvas.height=Math.max(1,rect.height*dpr);
    const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);
    const grad=ctx.createLinearGradient(0,0,rect.width,rect.height);grad.addColorStop(0,"#d99fb2");grad.addColorStop(1,"#bd7891");
    ctx.fillStyle=grad;ctx.fillRect(0,0,rect.width,rect.height);
    ctx.fillStyle="rgba(255,255,255,.75)";ctx.font="600 13px DM Sans";ctx.textAlign="center";ctx.fillText("SCRATCH HERE ♡",rect.width/2,rect.height/2);
    ctx.globalCompositeOperation="destination-out";
    let drawing=false;
    function pos(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
    function start(e){drawing=true;canvas.setPointerCapture?.(e.pointerId);erase(e)}
    function erase(e){if(!drawing)return;const p=pos(e);ctx.beginPath();ctx.arc(p.x,p.y,20,0,Math.PI*2);ctx.fill()}
    function end(){drawing=false}
    canvas.addEventListener("pointerdown",start);canvas.addEventListener("pointermove",erase);canvas.addEventListener("pointerup",end);canvas.addEventListener("pointercancel",end);
    scratchReady=true;
  }
  // Quiz and gift choices.
  document.querySelectorAll(".quiz-options button").forEach(b=>b.addEventListener("click",()=>{
    document.getElementById("quizFeedback").textContent="Correct answer: all of the above. You're wonderfully one of a kind. ♡";
    confetti(12);
  }));
  document.querySelectorAll(".gift-box").forEach(b=>b.addEventListener("click",()=>{
    document.getElementById("giftReveal").textContent=b.dataset.gift; confetti(20);
  }));
  document.getElementById("celebrate").addEventListener("click",celebrate);
  function celebrate(){confetti(90)}
  function confetti(count=30){
    const layer=document.getElementById("confettiLayer"),colors=["#d69aaf","#f3cbd7","#d6b88c","#fff5f2","#a96e86"];
    for(let i=0;i<count;i++){const p=document.createElement("i");p.className="confetti";p.style.left=Math.random()*100+"%";p.style.setProperty("--c",colors[i%colors.length]);p.style.setProperty("--t",(2.2+Math.random()*2.3)+"s");p.style.setProperty("--x",(Math.random()*220-110)+"px");p.style.setProperty("--r",Math.random()*180+"deg");layer.appendChild(p);setTimeout(()=>p.remove(),5000)}
  }
  // Gentle ambient stars.
  const sparkles=document.getElementById("sparkles");
  for(let i=0;i<18;i++){const s=document.createElement("span");s.className="sparkle";s.textContent=i%2?"✧":"·";s.style.left=Math.random()*100+"%";s.style.top=Math.random()*100+"%";s.style.fontSize=(10+Math.random()*12)+"px";s.style.animationDelay=(Math.random()*3)+"s";sparkles.appendChild(s)}
})();
