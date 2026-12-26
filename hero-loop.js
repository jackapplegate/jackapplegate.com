// Keep the first frame decoded in a second buffer for the next loop.
(() => {
 const first=document.querySelector('.hero-video');if(!first)return;
 const second=first.cloneNode(true);second.removeAttribute('autoplay');second.removeAttribute('aria-label');second.setAttribute('aria-hidden','true');second.classList.add('loop-buffer');first.after(second);first.classList.add('loop-anchor');
 const videos=[first,second];let front=first,back=second,swapping=false,timer,token=0,frameId;
 videos.forEach(v=>{v.defaultMuted=true;v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto'});
 const visible=()=>{const r=first.getBoundingClientRect();return !document.hidden&&!document.body.classList.contains('vault-host-active')&&!document.body.classList.contains('vault-transfer')&&r.bottom>0&&r.top<innerHeight};
 const play=video=>{video.muted=true;return video.play().catch(()=>{})};
 const reset=video=>{video.pause();if(video.readyState>=1)try{video.currentTime=0}catch(_){}};
 function stopWatch(){if(frameId!==undefined&&front.cancelVideoFrameCallback)front.cancelVideoFrameCallback(frameId);clearTimeout(timer);frameId=undefined}
 function watch(){stopWatch();if(!visible())return;if(front.requestVideoFrameCallback)frameId=front.requestVideoFrameCallback((_,meta)=>{frameId=undefined;tick(meta.mediaTime)});else timer=setTimeout(()=>tick(front.currentTime),16)}
 function tick(time){if(!visible())return;const duration=front.duration;if(!swapping&&Number.isFinite(duration)&&duration>1&&duration-time<.055&&duration-time>=0&&back.readyState>=2&&!back.seeking)swap();else watch()}
 async function swap(){swapping=true;const stamp=++token,old=front,next=back;let frameReady;
  const ready=next.requestVideoFrameCallback?new Promise(resolve=>{frameReady=next.requestVideoFrameCallback(resolve)}):Promise.resolve();
  try{await next.play();await Promise.race([ready,new Promise(resolve=>setTimeout(resolve,120))]);if(stamp!==token||!visible()){next.pause();return}next.classList.add('loop-front');old.classList.remove('loop-front');old.classList.add('loop-buffer');front=next;back=old;reset(back)}catch(_){next.pause()}finally{if(frameReady!==undefined&&next.cancelVideoFrameCallback)next.cancelVideoFrameCallback(frameReady);swapping=false;watch()}
 }
 function resume(){if(!visible())return;play(front);watch()}
 function pause(){token++;stopWatch();videos.forEach(v=>v.pause());swapping=false}
 second.addEventListener('loadeddata',()=>reset(second),{once:true});
 videos.forEach(v=>v.addEventListener('canplay',()=>{if(v===front)resume()}));
 first.classList.add('loop-front');second.load();
 window.addEventListener('pageshow',resume);window.addEventListener('pagehide',pause);
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 document.addEventListener('vault:home',resume);
 document.addEventListener('pointerdown',resume,{passive:true});
 new MutationObserver(()=>{if(document.body.classList.contains('vault-transfer')||document.body.classList.contains('vault-host-active'))pause();else resume()}).observe(document.body,{attributes:true,attributeFilter:['class']});
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>entries[0].isIntersecting?resume():pause(),{threshold:.01}).observe(first);
 resume();
})();
