/* Anvaya homepage: nav, role hand-off, sample roles, scroll depth, and 3D (hero and map only) loaded when needed. */
(function(){
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], root=document.documentElement;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js'); if(still) root.classList.add('still');

  const nav=$('#nav'), onNav=()=>nav.classList.toggle('scrolled',scrollY>40);
  addEventListener('scroll',onNav,{passive:true}); onNav();

  // The role travels in sessionStorage, never in the page address.
  $('#rolebox').addEventListener('submit',e=>{
    e.preventDefault();
    try{sessionStorage.setItem('anvaya_role',$('#hero-role').value.trim());}catch(_){}
    location.href='demo.html';
  });

  /* sample roles */
  const tabs=$$('.tabs [role=tab]'), panels=$$('.role');
  panels.forEach(p=>{const n=+p.dataset.of;p.querySelector('.grid240').innerHTML='<i></i>'.repeat(n);});
  const pick=(t,focus)=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on;});if(focus)t.focus();};
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>pick(t));t.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pick(tabs[(i+d+tabs.length)%tabs.length],true);}});});

  /* four calls, one after another, the first time the section is seen */
  const calls=$('#callcards');
  new IntersectionObserver((es,io)=>{
    if(!es[0].isIntersecting) return; io.disconnect();
    [...calls.children].forEach((li,i)=>setTimeout(()=>{li.classList.add('on');li.dataset.on=1;const p=$$('#leads path')[i];if(p)p.classList.add('on');},still?0:700+i*650));
  },{threshold:.3}).observe($('#problem'));

  /* side markers for the five scenes */
  const rail=$('#rail'), marks=[...rail.children], scenes=marks.map(a=>$(a.getAttribute('href')));

  /* Scroll depth. Each photo swings upright as it arrives, then its answers appear
     while the section holds. --e is the arrival, --p the hold, both 0 to 1. The
     page always scrolls at its own speed. */
  const cl=v=>Math.min(1,Math.max(0,v)), out=v=>1-Math.pow(1-v,3), copy=$('.hero-copy'), act=$('#activity'), city=$('.city'), shot=$('#shot'), pilot=$('#pilot');
  const steps=scenes.map(s=>[...s.querySelectorAll('[data-step]')]), AT=[.04,.26,.5];
  let queued=false;
  function depth(){
    queued=false; const vh=innerHeight, big=innerWidth>900, box=scenes.map(s=>s.getBoundingClientRect());
    const mid=box.findIndex(r=>r.top<=vh*.5&&r.bottom>vh*.5);
    rail.classList.toggle('on',big&&mid>=0); marks.forEach((a,i)=>i===mid?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    if(still) return;
    scenes.forEach((s,i)=>{const r=box[i]; if(r.top>vh*1.2||r.bottom<-vh*.2) return;
      const p=big?cl(-r.top/(r.height-vh)):cl((vh-r.top)/(vh+r.height));
      if(!root.classList.contains('paused')){s.style.setProperty('--e',out(cl((vh-r.top)/(vh*.92))).toFixed(4));s.style.setProperty('--p',p.toFixed(4));}
      steps[i].forEach(e=>e.classList.toggle('on',big?p>=AT[e.dataset.step]:e.classList.contains('on')||e.getBoundingClientRect().top<vh*.92));});
    if(root.classList.contains('paused')) return;
    const c=city.getBoundingClientRect();
    if(c.top<vh&&c.bottom>0) shot.style.transform=`translate3d(0,${((c.top+c.height/2-vh/2)/(vh+c.height)*-c.height*.09).toFixed(1)}px,0)`;
    const g=pilot.getBoundingClientRect(); if(g.top<vh&&g.bottom>0) pilot.style.setProperty('--d',cl(1-(vh-g.top)/(g.height+vh*.3)).toFixed(4));   // Java's skylines rise behind each other
    const s=cl(scrollY/vh); if(big&&s<1){copy.style.transform=s?`perspective(1100px) translate3d(0,${(s*vh*.12).toFixed(1)}px,${(-s*300).toFixed(1)}px) rotateX(${(s*20).toFixed(2)}deg)`:'';copy.style.opacity=1-s*1.15;act.style.transform=`translate3d(0,${(-s*150).toFixed(1)}px,0)`;}
    else{copy.style.transform=copy.style.opacity=act.style.transform='';}
  }
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(depth);}};
  addEventListener('scroll',ask,{passive:true}); addEventListener('resize',ask); depth();

  /* how it works: five inputs run into Anvaya, one ranked list comes out. Lines are measured, so they fit any width. */
  const flow=$('#flow'), wires=$('.wires');
  function wire(){
    const at=e=>{let l=0,t=0;for(let n=e;n&&n!==flow;n=n.offsetParent){l+=n.offsetLeft;t+=n.offsetTop;}const w=e.offsetWidth,h=e.offsetHeight;return {l,t,r:l+w,b:t+h,x:l+w/2,y:t+h/2};};   // offsets ignore the slide-in
    const items=[...flow.querySelectorAll('.in li')], core=at($('.flow .core')), end=at($('.flow .out')), side=core.l>at(items[0]).r, last=at(items[items.length-1]);
    let h=''; items.forEach((e,i)=>{
      const n=(i-(items.length-1)/2)*6, a=at(e); let d;
      if(side){const m=(a.r+core.l)/2;d=`M${a.r-3} ${a.y}C${m} ${a.y} ${m} ${core.y+n} ${core.l+1} ${core.y+n}`;}
      else{const x=last.l+(last.r-last.l)*(i+.5)/items.length,m=(last.b+core.t)/2;d=`M${x} ${last.b}C${x} ${m} ${core.x+n} ${m} ${core.x+n} ${core.t+1}`;}
      h+=`<g><path class="l" pathLength="1" d="${d}"/><path class="dot" pathLength="1" d="${d}" style="animation-delay:${(1.2+i*.22).toFixed(2)}s"/></g>`;
    });
    const p=side?[core.r-1,core.y,end.l-24,core.y]:[core.x,core.b-1,core.x,end.t-24], [x,y]=[p[2],p[3]];
    const tip=side?`M${x-2} ${y-27}L${x+25} ${y}L${x-2} ${y+27}z`:`M${x-27} ${y-2}L${x} ${y+25}L${x+27} ${y-2}z`, band=`M${p[0]} ${p[1]}L${x} ${y}`;
    wires.innerHTML=h+`<path class="band" pathLength="1" d="${band}"/><path class="tip" d="${tip}"/><path class="dot b" pathLength="1" d="${band}" style="animation-delay:3.4s"/>`;
  }
  new ResizeObserver(wire).observe(flow); document.fonts.ready.then(wire);
  new IntersectionObserver((e,io)=>{if(e.some(x=>x.isIntersecting)){io.disconnect();wire();requestAnimationFrame(()=>requestAnimationFrame(()=>flow.classList.add('go')));}},{rootMargin:'0px 0px -35% 0px'}).observe(flow);

  /* 3D */
  const live=[]; let paused=false;
  const add=a=>{if(a){live.push(a);if(paused)a.pause(true);}return a;};
  let three; const loadThree=()=>three||(three=new Promise((ok,no)=>{
    const s=document.createElement('script'); s.src='https://unpkg.com/three@0.160.0/build/three.min.js'; s.onload=ok; s.onerror=no; document.head.append(s);
  }));
  const quiet=e=>console.warn('3D is off, still images stay in place.',e);
  /* real footage over its own first frame. It stops when off screen or paused, and is skipped when the visitor is saving data. */
  function film(box,name){
    if(navigator.connection&&navigator.connection.saveData) return null;
    const v=document.createElement('video'); v.muted=v.loop=v.playsInline=true; v.setAttribute('playsinline',''); v.preload='auto'; v.src='assets/film/'+name+(innerWidth>900?'':'-s')+'.mp4';
    let seen=true, off=false; const go=()=>{if(seen&&!off)v.play().catch(()=>{});else v.pause();};
    v.addEventListener('playing',()=>box.classList.add('live'),{once:true}); box.append(v);
    new IntersectionObserver(e=>{seen=e[0].isIntersecting;go();}).observe(box);
    return {pause(p){off=p;go();}};
  }
  if(!still){
    add(AnvayaBackdrop($('#contours')));
    addEventListener('load',()=>add(film($('#drawer'),'station')));
  }
  new IntersectionObserver((es,io)=>{
    if(!es[0].isIntersecting) return; io.disconnect(); loadThree().then(()=>add(AnvayaGlobe($('#globe'),$('#leads'),calls,still))).catch(quiet);
  },{rootMargin:'900px'}).observe($('#problem'));

  if(!still) new IntersectionObserver((es,io)=>{
    if(es[0].isIntersecting){io.disconnect(); add(film($('#shot'),'call'));}
  },{rootMargin:'900px'}).observe(city);

  if(!still) new IntersectionObserver((es,io)=>{
    if(!es[0].isIntersecting) return; io.disconnect(); loadThree().then(()=>add(AnvayaHero($('.last .field'),true))).catch(quiet);
  },{rootMargin:'700px'}).observe($('.last'));

  /* one button stops everything that moves by itself */
  const btn=$('#motion'); if(still) btn.hidden=true;
  btn.addEventListener('click',()=>{paused=!paused;root.classList.toggle('paused',paused);live.forEach(a=>a.pause(paused));btn.setAttribute('aria-pressed',paused);btn.setAttribute('aria-label',btn.title=paused?'Play motion':'Pause motion');if(paused)scenes.forEach(s=>{s.style.setProperty('--e',1);s.style.setProperty('--p',1);});else ask();});
})();
