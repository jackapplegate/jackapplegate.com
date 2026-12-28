// Home links never replay the opening animation during site navigation.
document.addEventListener('click', event => {
 const link = event.target.closest('a[href]');
 if (!link) return;
 let url; try { url = new URL(link.href, location.href); } catch (_) { return; }
 if (url.origin !== location.origin || !/\/(index\.html)?$/.test(url.pathname)) return;
 try { sessionStorage.setItem('jack-intro-seen','1'); } catch (_) {}
 if (document.body.classList.contains('home-page') && !url.hash && !event.button && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && (!link.target || link.target === '_self')) {
  event.preventDefault(); window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 }
});
// Decode images before the one-time entrance.
function initializeMediaEntrances(scope=document) {
 document.documentElement.classList.remove('grid-reveal','grid-reveal-ready');
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
 const items=[...scope.querySelectorAll('.project-tile,.project-page .project-media')].filter(el=>!el.dataset.fadeBound);
 const observer=new IntersectionObserver(entries=>entries.forEach(async entry=>{
  if(!entry.isIntersecting)return;
  const el=entry.target;if(entry.intersectionRatio<0.12)return;observer.unobserve(el);
  const images=[...el.querySelectorAll('img')];
  await Promise.race([Promise.all(images.map(img=>img.decode?img.decode().catch(()=>{}):Promise.resolve())),new Promise(resolve=>setTimeout(resolve,4000))]);
  if(!el.isConnected)return;
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('media-visible')));
 }),{rootMargin:'0px 0px -24px 0px',threshold:0.12});
 items.forEach(el=>{el.dataset.fadeBound='true';el.classList.add('media-fade');observer.observe(el)});
}
document.addEventListener('DOMContentLoaded',()=>initializeMediaEntrances());

function buildOdometer(el, digitCount) {
  el.innerHTML = '';
  const slots = [];
  for (let i = 0; i < digitCount; i++) {
    const remaining = digitCount - i - 1;
    const slot = document.createElement('span');
    slot.className = 'digit-slot';
    slot.setAttribute('aria-hidden', 'true');
    const strip = document.createElement('span');
    strip.className = 'digit-strip';
    for (let n = 0; n <= 9; n++) {
      const d = document.createElement('span');
      d.className = 'digit';
      d.textContent = n;
      strip.appendChild(d);
    }
    slot.appendChild(strip);
    el.appendChild(slot);
    slots.push(strip);

    if (remaining > 0 && remaining % 3 === 0) {
      const comma = document.createElement('span');
      comma.className = 'digit-comma';
      comma.setAttribute('aria-hidden', 'true');
      comma.textContent = ',';
      el.appendChild(comma);
    }
  }
  return slots;
}

function setOdometerValue(strips, value, digitCount, animate) {
  const str = String(Math.floor(value)).padStart(digitCount, '0');
  strips.forEach((strip, i) => {
    const digit = parseInt(str[i], 10);
    strip.style.transition = animate
      ? 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)'
      : 'none';
    strip.style.transform = `translateY(-${digit * 1.4}em)`;
  });
}

// Calculated display, not an analytics feed. Daily baseline + browser-local activity.
document.addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('counter');if(!el)return;
 const key='jack-live-views-v2',base=96237156,epoch=Date.UTC(2026,10,27),day=86400000;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let memory,shown,timer,active=true;
 const baseline=()=>base+Math.max(0,Math.floor((Date.now()-epoch)/day))*100;
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(key));if(v&&Number.isSafeInteger(v.total)&&Number.isFinite(v.next)&&Number.isSafeInteger(v.stage))return v}catch(_){}return memory||{total:baseline(),daily:baseline(),next:Date.now()+1700,stage:0}};
 const write=v=>{memory=v;try{localStorage.setItem(key,JSON.stringify(v))}catch(_){}};
 let state=read();if(state.scheduleVersion!==48){state.scheduleVersion=48;state.next=Date.now()+1700;state.stage=0}state.total+=Math.max(0,baseline()-(state.daily||baseline()));state.daily=baseline();write(state);
 let digits=String(state.total).length,strips=buildOdometer(el,digits);
 const display=(value,animate)=>{if(value===shown)return;if(String(value).length!==digits){digits=String(value).length;strips=buildOdometer(el,digits)}setOdometerValue(strips,value,digits,animate&&!reduced.matches);shown=value;el.setAttribute('aria-label',value.toLocaleString('en-US')+' client-generated views')};
 display(state.total,false);
 const visible=()=>!document.hidden&&!document.body.classList.contains('vault-transfer')&&!document.body.classList.contains('vault-host-active')&&!document.querySelector('.site-intro');
 const advance=()=>{if(!active||!visible())return;const v=read(),daily=baseline();v.total+=Math.max(0,daily-(v.daily||daily));v.daily=daily;if(Date.now()>=v.next){v.total+=1;v.stage++;v.next=Date.now()+(v.stage===1?6000:90000+(v.stage*1379)%60001)}write(v);display(v.total,true)};
 const poll=()=>{clearTimeout(timer);if(!active)return;if(navigator.locks?.request)navigator.locks.request(key,{ifAvailable:true},lock=>{if(lock)advance()}).catch(()=>advance());else advance();timer=setTimeout(poll,1000)};
 window.addEventListener('storage',e=>{if(e.key===key&&visible())display(read().total,true)});
 window.addEventListener('pagehide',()=>{active=false;clearTimeout(timer)});
 window.addEventListener('pageshow',()=>{active=true;poll()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});document.addEventListener('vault:ready',poll);poll();
});

// Only the selected project video should play audio.
document.querySelectorAll('.project-media video').forEach(video => {
  video.addEventListener('play', () => {
    document.querySelectorAll('video').forEach(other => { if (other !== video) other.pause(); });
  });
  video.addEventListener('error', () => {
    if (video.parentElement.querySelector('.media-error')) return;
    const message = document.createElement('p');
    message.className = 'media-error';
    message.textContent = 'Unable to play this video. ';
    const link = document.createElement('a');
    link.href = video.querySelector('source').src;
    link.textContent = 'Download the video';
    message.append(link);
    video.parentElement.append(message);
  }, true);
});

// Shared navigation and restrained motion enhancements, independent of the counter.
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('nav');
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.nav-links');
  const mobile = matchMedia('(max-width: 900px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const setMenu = open => {
    toggle?.setAttribute('aria-expanded', String(open));
    toggle?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu?.classList.toggle('is-open', open);
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu?.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('click', event => { if (!nav?.contains(event.target)) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  nav?.addEventListener('focusout', event => { if (!nav.contains(event.relatedTarget)) setMenu(false); });
  mobile.addEventListener('change', () => setMenu(false));

  const brand = document.querySelector('.brand-lockup');
  if (brand && !reduced.matches && 'IntersectionObserver' in window) {
    brand.classList.add('brand-ready');
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { brand.classList.add('brand-visible'); observer.disconnect(); }
    }, { threshold: .5 });
    observer.observe(brand);
  }

  const surfaces = document.querySelectorAll('#work, .project-page, .about-content, .contact-content, .views-content, .site-footer');
  surfaces.forEach(surface => {
    surface.classList.add('ambient-surface');
    const light = document.createElement('span'); light.className = 'ambient-light'; light.setAttribute('aria-hidden','true'); surface.append(light);
  });
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let lit, pointerFrame;
  const clearLight = () => { lit?.classList.remove('is-lit'); lit = null; };
  document.addEventListener('pointermove', event => {
    if (!finePointer.matches || reduced.matches) { clearLight(); return; }
    const surface = event.target.closest('.ambient-surface');
    // Limit activation to empty container space. Media and interactive/text elements never trigger light.
    const empty = !!event.target.closest('.project-page') || event.target.matches('.ambient-surface, .work-grid, .project-gallery, .photo-gallery, .page-header, .about-photos, .views-intro, .views-content, .grid, .views-outro');
    if (!surface || !empty) { clearLight(); return; }
    if (lit !== surface) { clearLight(); lit = surface; }
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      if (lit !== surface) return;
      const rect = surface.getBoundingClientRect();
      surface.style.setProperty('--light-x', `${event.clientX - rect.left}px`);
      surface.style.setProperty('--light-y', `${event.clientY - rect.top}px`);
      surface.classList.add('is-lit');
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', clearLight);
  window.addEventListener('blur', clearLight);
  window.addEventListener('scroll', clearLight, { passive: true });

  const hero = document.querySelector('.hero-wrap');
  if (hero) {
    let scrollFrame;
    const updateDepth = () => {
      scrollFrame = null;
      const rect = hero.getBoundingClientRect();
      const progress = reduced.matches ? 0 : Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      hero.style.setProperty('--scroll-blur', `${(progress * 1.5).toFixed(2)}px`);
      hero.style.setProperty('--scroll-opacity', (1 - progress * .15).toFixed(3));
    };
    const queueDepth = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateDepth); };
    window.addEventListener('scroll', queueDepth, { passive: true });
    window.addEventListener('resize', queueDepth);
    reduced.addEventListener('change', queueDepth);
    updateDepth();
  }
});

// Match v17's actual pixels/second: four original nine-logo cycles per 70s.
// Adding SoFlo changes the loop length, not the established movement speed.
document.addEventListener('DOMContentLoaded', () => {
  const track = document.querySelector('.logo-track');
  const group = track?.querySelector('.logo-group');
  if (!group) return;
  const matchOriginalSpeed = () => {
    const gap = parseFloat(getComputedStyle(group).gap) || 80;
    const originalMarks = [...group.children].filter(mark => !mark.classList.contains('soflo-logo') && !mark.classList.contains('bruins-logo'));
    const originalCycle = originalMarks.reduce((total, mark) => total + mark.getBoundingClientRect().width + gap, 0);
    if (originalCycle) track.style.animationDuration = `${70 * group.getBoundingClientRect().width / (4 * originalCycle)}s`;
  };
  new ResizeObserver(matchOriginalSpeed).observe(group);
  matchOriginalSpeed();
});

// Transform-based intro. Start after the mark decodes; fade text sooner.
(() => {
 if(!document.body.classList.contains('home-page')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const navigation = performance.getEntriesByType('navigation')[0];
 let internalArrival = false;
 try { const ref = new URL(document.referrer); internalArrival = ref.hostname.replace(/^www\./,'') === location.hostname.replace(/^www\./,''); } catch (_) {}
 let seen = false;
 try { seen = sessionStorage.getItem('jack-intro-seen') === '1'; sessionStorage.setItem('jack-intro-seen','1'); } catch (_) {}
 if (seen || internalArrival || (navigation && navigation.type !== 'navigate')) return;
 const overlay=document.createElement('div');overlay.className='site-intro';overlay.setAttribute('aria-hidden','true');overlay.innerHTML='<div class="intro-black"></div><div class="intro-name"><span class="brand-mark-frame"><img class="personal-mark" src="personal-logo.png" alt=""></span><strong>Jack Applegate</strong></div>';document.body.append(overlay);
 const mark=overlay.querySelector('img');const ready=mark.decode?mark.decode().catch(()=>{}):Promise.resolve();
 Promise.race([ready,new Promise(resolve=>setTimeout(resolve,300))]).then(()=>{
  overlay.classList.add('intro-playing');const start=performance.now();let released=false;
  function release(){if(released)return;released=true;setTimeout(()=>{overlay.classList.add('reveal-home');setTimeout(()=>overlay.classList.add('reveal-name'),180);setTimeout(()=>overlay.remove(),800)},Math.max(0,1900-(performance.now()-start)))}
  const video=document.querySelector('.hero-video');if(!video||video.readyState>=2||video.error)release();else{video.addEventListener('loadeddata',release,{once:true});video.addEventListener('error',release,{once:true})}setTimeout(release,2800);
 });setTimeout(()=>overlay.remove(),4500);
})();

// Decorative grid placement never changes project tile layout or observers.
(()=>{const work=document.querySelector('.home-page #work');if(!work)return;let frame;function place(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const page=document.documentElement.scrollHeight,top=work.getBoundingClientRect().top+scrollY;work.style.setProperty('--home-grid-start',Math.max(0,page*.48-top)+'px')})}window.addEventListener('resize',place);window.addEventListener('load',place);place()})();

// The destination renders in its own document behind the canvas, before the zoom ends.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const isVault=document.body.classList.contains('views-page');
 const embedded=isVault&&window.parent!==window&&new URLSearchParams(location.search).has('vault-embed');
 let keyboardEntry=false;
 let busy=false,engineReady,prepared,frame,scene,homeScroll=0,homeTitle=document.title;
 const sourceUrl=new URL(location.protocol==='file:'?'views.html':'/views/',document.baseURI);
 const markReady=()=>{document.documentElement.classList.remove('vault-await');document.body.classList.remove('vault-transfer','running');document.querySelector('.views-stat-float')?.classList.add('float-enabled');setTimeout(()=>{document.body.classList.add('vault-content-ready');document.dispatchEvent(new Event('vault:ready'))},650)};
 if(embedded){
  document.body.classList.add('vault-transfer');
  document.querySelectorAll('a:not([target])').forEach(a=>a.target='_top');
  document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const u=new URL(a.href,location.href);if(u.origin===location.origin&&/\/(index.html)?$/.test(u.pathname)){e.preventDefault();parent.postMessage({type:'vault-home',hash:u.hash},location.origin)}});
  window.revealVaultPage=markReady;
  window.vaultPagePrepared=Promise.allSettled([
   document.fonts.load('800 18px "owners-wide"'),document.fonts.load('500 11px "owners-wide"'),document.fonts.load('600 42px "owners-wide"'),document.fonts.load('400 16px "owners-wide"'),
   ...[...document.querySelectorAll('.tile img')].slice(0,4).map(img=>img.decode().catch(()=>{}))
  ]);
  return;
 }
 function prepareEngine(){if(!engineReady)engineReady=new Promise((resolve,reject)=>{if(window.startVaultScene){resolve();return}const script=document.createElement('script');script.src='vault-engine.js?v=57';script.onload=resolve;script.onerror=()=>{engineReady=null;reject(new Error('Vault engine unavailable'))};document.body.append(script)});return engineReady}
 function preparePage(){if(prepared)return prepared;
  frame=document.createElement('iframe');frame.className='vault-page-frame';frame.title='The View Vault';frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;frame.inert=true;
  prepared=new Promise((resolve,reject)=>{frame.onload=async()=>{try{if(!frame.contentDocument.body.classList.contains('views-page'))throw Error('Page unavailable');await Promise.race([frame.contentWindow.vaultPagePrepared,new Promise(r=>setTimeout(r,1600))]);resolve(frame)}catch(e){reject(e)}};frame.onerror=reject});
  const url=new URL(sourceUrl);url.searchParams.set('vault-embed','1');frame.src=url.href;document.body.append(frame);return prepared;
 }
 function setHomeInert(value){[...document.body.children].forEach(el=>{if(el!==frame&&el!==scene&&el.tagName!=='SCRIPT')el.inert=value})}
 function showPage(){frame.classList.add('is-visible');frame.removeAttribute('aria-hidden');frame.tabIndex=0;frame.inert=false;document.body.classList.add('vault-host-active');document.querySelector('.hero-video')?.pause();setHomeInert(true)}
 function revealPage(){showPage();frame.contentWindow.revealVaultPage?.();document.title='The View Vault | Jack Applegate';}
 function returnHome(hash=''){
  scene?.remove();scene=null;frame?.remove();frame=null;prepared=null;busy=false;
  document.body.classList.remove('vault-host-active','vault-transfer','running');setHomeInert(false);document.title=homeTitle;
  window.scrollTo(0,homeScroll);if(hash==='#work')document.getElementById('work')?.scrollIntoView();
  document.dispatchEvent(new Event('vault:home'));document.dispatchEvent(new Event('vault:ready'));
  const entry=document.querySelector('a.nav-stats');if(keyboardEntry)entry?.focus({preventScroll:true});else entry?.blur();
 }
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame?.contentWindow||e.data?.type!=='vault-home')return;const hash=e.data.hash;window.addEventListener('popstate',()=>{if(hash==='#work')document.getElementById('work')?.scrollIntoView()},{once:true});history.back()});
 window.addEventListener('popstate',e=>{if(e.state?.vaultView){preparePage().then(revealPage).catch(()=>location.reload())}else if(frame||busy)returnHome()});
 window.addEventListener('pageshow',e=>{if(e.persisted&&history.state?.vaultView&&frame)revealPage();else if(e.persisted&&busy)returnHome()});
 async function run(destination){if(busy)return;busy=true;homeScroll=scrollY;document.body.classList.add('vault-transfer');document.querySelector('.hero-video')?.pause();
  const rawReady=destination?preparePage():Promise.allSettled([document.fonts.load('800 18px "owners-wide"'),document.fonts.load('400 16px "owners-wide"')]);
  const pageReady=Promise.race([rawReady,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Page preparation timed out')),6000))]);
  scene=document.createElement('div');scene.className='door-scene vault-live vault-preparing';scene.innerHTML='<canvas aria-hidden="true"></canvas><div class="controls"><p id="status" hidden></p><button id="enter" tabindex="-1">THE VIEW VAULT</button></div><button id="skip" hidden></button><button id="replay" hidden></button><div id="curtain"></div>';document.body.append(scene);
  const layer=scene;let completed=false,revealed=false,deadline;
  const reveal=()=>{if(revealed||!layer.isConnected)return;revealed=true;if(destination){revealPage();if(!history.state?.vaultView)history.pushState({vaultView:true},'',sourceUrl.pathname)}else markReady();layer.classList.add('vault-exit')};
  const complete=()=>{if(completed)return;completed=true;clearTimeout(deadline);document.removeEventListener('vault-reveal',reveal);document.removeEventListener('vault-complete',complete);pageReady.then(()=>{reveal();setTimeout(()=>{layer.remove();if(scene===layer)scene=null;busy=false;document.body.classList.remove('vault-transfer','running');if(destination)frame?.contentWindow.focus()},650)}).catch(()=>{layer.remove();returnHome();if(destination)location.assign(destination);else markReady()})};
  document.addEventListener('vault-reveal',reveal,{once:true});document.addEventListener('vault-complete',complete,{once:true});
  pageReady.then(()=>{layer.dataset.pageReady='true'}).catch(()=>{complete()});
  Promise.all([prepareEngine(),pageReady,document.fonts.load('700 40px "owners-wide"')]).then(()=>{if(!completed&&layer.isConnected)window.startVaultScene()}).catch(complete);deadline=setTimeout(complete,12000);
 }
 if(isVault){if(reduced.matches)markReady();else run();}
 else{const entry=document.querySelector('a.nav-stats');if(!entry||location.protocol==='file:')return;
  const warm=()=>{prepareEngine().catch(()=>{});preparePage().catch(()=>{frame?.remove();frame=null;prepared=null})};
  entry.addEventListener('pointerenter',warm,{once:true});entry.addEventListener('touchstart',warm,{once:true,passive:true});
  window.addEventListener('load',()=>{if('requestIdleCallback'in window)requestIdleCallback(warm,{timeout:1800});else setTimeout(warm,500)},{once:true});
  entry.addEventListener('click',e=>{if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||reduced.matches)return;e.preventDefault();keyboardEntry=e.detail===0;run(e.currentTarget.href)});
 }
})();

// Eased client-list entrances without hiding content when scripts fail.
document.addEventListener('DOMContentLoaded',()=>{
 const items=[...document.querySelectorAll('.client-list li')];
 if(!items.length||matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver'in window))return;
 const io=new IntersectionObserver(entries=>{entries.filter(e=>e.isIntersecting).forEach((e,i)=>{e.target.style.transitionDelay=(i%5)*75+'ms';e.target.classList.add('client-visible');io.unobserve(e.target)})},{threshold:.1});
 items.forEach(item=>{item.classList.add('client-reveal');io.observe(item)});
});
