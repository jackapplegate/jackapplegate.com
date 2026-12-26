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
 const privateGallery=document.getElementById('nda-videos');
 if(privateGallery)new MutationObserver(()=>initializeMediaEntrances()).observe(privateGallery,{childList:true});
})();
