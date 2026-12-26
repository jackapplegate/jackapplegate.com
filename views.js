(() => {
 let started=false;
 function start(){
  if(started)return;started=true;
  const root=document.documentElement;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){root.classList.remove('views-motion');return}
  root.classList.add('views-motion','views-ready');
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){
   if(!entry.isIntersecting)continue;
   entry.target.closest('.tile').classList.add('metric-entered');
   observer.unobserve(entry.target);
  }},{threshold:0,rootMargin:'0px 0px -8px 0px'});
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.view-trigger').forEach(trigger=>observer.observe(trigger))));
 }
 document.addEventListener('vault:ready',start,{once:true});
 if(document.body.classList.contains('vault-content-ready')||(!document.documentElement.classList.contains('vault-await')&&!document.body.classList.contains('vault-transfer')))start();
})();
