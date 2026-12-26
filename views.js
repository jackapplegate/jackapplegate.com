(() => {
 let started=false;
 function start(){
  if(started)return;started=true;
  const root=document.documentElement;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){root.classList.remove('views-motion');return}
  // Always re-arm at reveal, even if this page was preloaded long ago.
  root.classList.add('views-motion','views-ready');
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){
   if(!entry.isIntersecting||entry.intersectionRatio<.55)continue;
   const tile=entry.target;observer.unobserve(tile);
   const count=tile.querySelector('.count'),target=Number(count.dataset.value),label=count.textContent;
   tile.classList.add('metric-entered');
   let startTime;
   function tick(now){if(startTime===undefined)startTime=now;const p=Math.min((now-startTime)/900,1);count.textContent=p===1?label:(target*(1-Math.pow(1-p,3))).toFixed(1)+'M';if(p<1)requestAnimationFrame(tick)}
   requestAnimationFrame(tick);
  }},{threshold:.55});
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.grid .tile').forEach(tile=>observer.observe(tile))));
 }
 document.addEventListener('vault:ready',start,{once:true});
 if(document.body.classList.contains('vault-content-ready')||(!document.documentElement.classList.contains('vault-await')&&!document.body.classList.contains('vault-transfer')))start();
})();
