(() => {
 const dialog=document.createElement('dialog');
 dialog.className='photo-viewer';dialog.setAttribute('aria-label','Photo viewer');
 const close=document.createElement('button');close.type='button';close.className='photo-viewer-close';close.textContent='×';close.setAttribute('aria-label','Close photo');
 const image=document.createElement('img');image.alt='';
 dialog.append(close,image);document.body.append(dialog);
 let opener=null;
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{document.documentElement.classList.remove('photo-viewer-open');image.removeAttribute('src');opener?.focus({preventScroll:true})});
 const photoLinks='.project-page .project-gallery a';
 document.querySelectorAll(photoLinks).forEach(link=>{
  if(!link.querySelector('img')||! /\.(jpe?g|png|webp|avif)(?:[?#]|$)/i.test(link.getAttribute('href')||''))return;
  link.removeAttribute('target');link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event=>{event.preventDefault();opener=link;image.src=link.href;image.alt=link.querySelector('img').alt;dialog.showModal();document.documentElement.classList.add('photo-viewer-open');close.focus()});
 });
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
 const seen=new WeakSet();
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  entry.target.classList.add('media-enter');observer.unobserve(entry.target);
 }),{threshold:0.05});
 function observe(){document.querySelectorAll('.project-page .project-media').forEach(item=>{if(!seen.has(item)){seen.add(item);observer.observe(item)}})}
 observe();
 const privateGallery=document.getElementById('nda-videos');
 if(privateGallery)new MutationObserver(observe).observe(privateGallery,{childList:true});
})();
