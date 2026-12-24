/* Hero sample activity: three cards work through eight roles. Decorative. */
(function(){
  const wall=document.getElementById('activity'); if(!wall) return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const JOBS=[
    ['AI Engineer','Jakarta','Reading','240 candidates','Strongest matches at the top','AI'],
    ['Forward Deployed Engineer','Jakarta','Comparing','past roles','Reasons added to each name','Startup'],
    ['Network Engineer','Bandung','Checking','required skills','Missing skills marked','Telecom'],
    ['Data Scientist','Yogyakarta','Checking','required skills','Strongest matches at the top','Data'],
    ['Branch Manager','Medan','Reading','180 candidates','Ready for the recruiter','Banking'],
    ['Regional Sales Manager','Surabaya','Comparing','experience','Reasons added to each name','Telecom'],
    ['Store Supervisor','Makassar','Checking','location','Local candidates marked','Retail'],
    ['Account Manager','Semarang','Reading','95 candidates','Ready for the recruiter','Startup']
  ];
  const fill=(el,j)=>{const i=j[5].toLowerCase();el.job=j;el.innerHTML=`<div><span class="face"><svg><use href="#i-person"/></svg><i><svg><use href="#i-${i}"/></svg></i></span><span><b>${j[0]}</b><small>${j[1]}<em>${j[5]}</em></small></span></div><p>${j[2]} <strong>${j[3]}</strong></p>`;};
  let next=3; const cards=[0,1,2].map(i=>{const el=document.createElement('div');el.className='job';fill(el,JOBS[i]);wall.append(el);return el;});
  if(still) return;

  const hand=document.createElement('div'); hand.className='hand';
  hand.innerHTML='<svg viewBox="0 0 24 24" fill="#E6493D" stroke="#FFF1EA" stroke-width="1.4"><path d="M4 3l16 8.5-6.6 1.8L10 20z"/></svg><span></span>'; wall.append(hand);
  {const c=cards.find(c=>c.offsetWidth)||cards[2];hand.style.transition='none';hand.style.transform=`translate(${c.offsetLeft-60}px,${c.offsetTop+c.offsetHeight+70}px)`;hand.offsetWidth;hand.style.transition='';}   // start beside the first card, not in the page corner
  let seen=true,n=0; new IntersectionObserver(e=>{seen=e[0].isIntersecting;}).observe(wall);
  function step(){
    if(!seen||document.hidden) return;
    const shown=cards.filter(c=>c.offsetParent!==null&&c.offsetWidth), el=shown[n++%shown.length]; if(!el) return;
    hand.style.transform=`translate(${el.offsetLeft+el.offsetWidth*.62}px,${el.offsetTop+el.offsetHeight*.66}px)`;
    hand.lastChild.textContent=n%4===0?'Ranking':el.job[2];
    setTimeout(()=>{el.classList.add('done');el.querySelector('p').textContent=el.job[4];},1100);
    setTimeout(()=>el.classList.add('swap'),3300);
    setTimeout(()=>{fill(el,JOBS[next++%JOBS.length]);el.classList.remove('done','swap');},3700);
  }
  setTimeout(()=>{step();setInterval(step,4300);},900);
})();
