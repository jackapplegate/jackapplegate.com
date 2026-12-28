(() => {
 const form=document.getElementById('nda-form');if(!form)return;
 const input=document.getElementById('nda-password'),message=document.getElementById('nda-message'),gallery=document.getElementById('nda-videos'),button=form.querySelector('button'),local=document.getElementById('nda-local'),files=document.getElementById('nda-files');
 const bundle={"salt":"yBllvCK46bWclDuYTfbflw==","iv":"QueSjXCCBsauDmu7","data":"aGggv2kybQg+2yCnDhZJkE+jrtpPERTjPJEc4RMUJrHzfCnRrlllls6tZkLQW6T2XXj7Vk6AM+Gt/cASU39QksiArbFGh1oJZlyj0erk/18="};
 const names=['xavi-simons--gym-edit-draft','xavi-simons--locker-room-draft'];
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));const urls=[];
 const show=(text,error=false)=>{message.textContent=text;message.classList.toggle('is-error',error);input.setAttribute('aria-invalid',String(error))};
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(button.disabled)return;
  if(!window.crypto?.subtle){show('Open this page on HTTPS or localhost to unlock.');return}
  button.disabled=true;show('Unlocking…');const pending=[];let authenticated=false;
  try{
   const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(input.value),'PBKDF2',false,['deriveKey']);
   const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(bundle.salt),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
   const rawKeys=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(bundle.iv)},key,bytes(bundle.data)));authenticated=true;
   // Local files require explicit user selection; the live site loads these automatically.
   const selected=new Map([...files.files].map(file=>[file.name,file]));
   if(location.protocol==='file:'&&!names.every(name=>selected.has(name+'.enc'))){local.hidden=false;show('Select both .enc files from your website folder, then click Unlock.');return}
   for(let i=0;i<names.length;i++){
    const filename=names[i]+'.enc';let data;
    if(location.protocol==='file:')data=new Uint8Array(await selected.get(filename).arrayBuffer());
    else{const response=await fetch(new URL(filename,document.baseURI));if(!response.ok)throw Error('Missing protected file: '+filename);data=new Uint8Array(await response.arrayBuffer())}
    const mediaKey=await crypto.subtle.importKey('raw',rawKeys.slice(i*32,(i+1)*32),{name:'AES-GCM'},false,['decrypt']);
    const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(16,28)},mediaKey,data.slice(28));
    pending.push(URL.createObjectURL(new Blob([decoded],{type:'video/mp4'})));
   }
   pending.forEach((url,index)=>{const figure=document.createElement('figure');figure.className='project-media';const video=document.createElement('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.src=url;video.setAttribute('aria-label',index?'Xavi Simons locker room film':'Xavi Simons gym film');video.addEventListener('play',()=>gallery.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause()}));figure.append(video);gallery.append(figure)});
   urls.push(...pending);gallery.hidden=false;input.value='';form.hidden=true;gallery.tabIndex=-1;gallery.focus({preventScroll:true});
  }catch(error){pending.forEach(url=>URL.revokeObjectURL(url));show(!authenticated&&error.name==='OperationError'?'incorrect password':(authenticated ? 'Password accepted. '+(error.message.startsWith('Missing protected file:') ? error.message+' Upload both .enc files beside xavi-simons.html.' : 'The protected videos could not load. Upload the original two .enc files beside xavi-simons.html and try again.') : 'Unable to unlock. Please try again on HTTPS.'),true);input.focus()}
  finally{button.disabled=false}
 });
 window.addEventListener('pagehide',event=>{if(!event.persisted)urls.forEach(url=>URL.revokeObjectURL(url))});
})();
