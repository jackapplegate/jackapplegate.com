// Keep scroll reveal independent of counter animation and fail visibly.
function initializeProjectTiles() {
  const root = document.documentElement;
  const tiles = Array.from(document.querySelectorAll('.project-tile'));
  if (!root.classList.contains('grid-reveal')) return;
  if (!tiles.length || !('IntersectionObserver' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.remove('grid-reveal');
    return;
  }
  let observer;
  try {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const index = tiles.indexOf(entry.target);
        entry.target.style.transitionDelay = `${(index % 4) * 90}ms`;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    tiles.forEach(tile => observer.observe(tile));
    root.classList.add('grid-reveal-ready');
  } catch (_) {
    observer?.disconnect();
    root.classList.remove('grid-reveal', 'grid-reveal-ready');
  }
}
document.addEventListener('DOMContentLoaded', initializeProjectTiles);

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
 let state=read();state.total+=Math.max(0,baseline()-(state.daily||baseline()));state.daily=baseline();write(state);
 let digits=String(state.total).length,strips=buildOdometer(el,digits);
 const display=(value,animate)=>{if(value===shown)return;if(String(value).length!==digits){digits=String(value).length;strips=buildOdometer(el,digits)}setOdometerValue(strips,value,digits,animate&&!reduced.matches);shown=value;el.setAttribute('aria-label',value.toLocaleString('en-US')+' client-generated views')};
 display(state.total,false);
 const visible=()=>!document.hidden&&!document.body.classList.contains('vault-transfer')&&!document.querySelector('.site-intro');
 const advance=()=>{if(!active||!visible())return;const v=read(),daily=baseline();v.total+=Math.max(0,daily-(v.daily||daily));v.daily=daily;if(Date.now()>=v.next){v.total+=v.stage<2?2:1+(v.stage%3);v.stage++;v.next=Date.now()+(v.stage===1?5500:10000+(v.stage*1379)%5001)}write(v);display(v.total,true)};
 const poll=()=>{clearTimeout(timer);if(!active)return;if(navigator.locks?.request)navigator.locks.request(key,{ifAvailable:true},lock=>{if(lock)advance()}).catch(()=>advance());else advance();timer=setTimeout(poll,200)};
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
    const empty = event.target.matches('.ambient-surface, .work-grid, .project-gallery, .photo-gallery, .page-header, .about-photos, .views-intro, .views-content, .grid, .views-outro');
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

// Start the decorative reel as soon as mobile browsers allow muted inline video.
(() => {
  const video = document.querySelector('.hero-video');
  if (!video) return;
  video.defaultMuted = true;
  video.muted = true;
  video.playsInline = true;
  let pending = false;
  const start = () => {
    const rect = video.getBoundingClientRect();
    if (document.hidden || !video.paused || pending || rect.bottom <= 0 || rect.top >= innerHeight) return;
    video.muted = true;
    const attempt = video.play();
    if (attempt) {
      pending = true;
      attempt.catch(() => { /* Autoplay can be blocked by device power/data settings. */ })
        .finally(() => { pending = false; });
    }
  };
  video.addEventListener('loadeddata', start);
  video.addEventListener('canplay', start);
  window.addEventListener('pageshow', start);
  document.addEventListener('visibilitychange', start);
  // A real interaction can release autoplay restrictions; never intercept scrolling or taps.
  video.addEventListener('click', start);
  start();
})();


// Transform-based intro. Start after the mark decodes; fade text sooner.
(() => {
 if(!document.body.classList.contains('home-page')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 try{if(sessionStorage.getItem('jack-intro-seen'))return;sessionStorage.setItem('jack-intro-seen','1')}catch(_){}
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

// Render the entrance over the current page before navigating, avoiding a page flash.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');let busy=false;
 let engineReady;
 function prepareEngine(){if(!engineReady)engineReady=new Promise((resolve,reject)=>{if(window.startVaultScene){resolve();return}const script=document.createElement('script');script.src='vault-engine.js?v=47';script.onload=resolve;script.onerror=reject;document.body.append(script)});return engineReady;}
 // Fetch and parse before the tap; do not compete with the initial hero download.
 const entry=document.querySelector('a.nav-stats');
 if(entry&&!reduced.matches){const warm=()=>prepareEngine().catch(()=>{});entry.addEventListener('pointerenter',warm,{once:true});entry.addEventListener('touchstart',warm,{once:true,passive:true});window.addEventListener('load',()=>{if('requestIdleCallback'in window)requestIdleCallback(warm,{timeout:1500});else setTimeout(warm,350)},{once:true});}

 const isVault=document.body.classList.contains('views-page');
 const clean=()=>{document.querySelectorAll('.vault-live').forEach(e=>e.remove());document.body.classList.remove('vault-transfer','running');busy=false};
 window.addEventListener('pageshow',e=>{if(e.persisted)clean()});
 function ready(){clean();document.querySelector('.views-stat-float')?.classList.add('float-enabled');document.dispatchEvent(new Event('vault:ready'))}
 function run(destination){if(busy)return;busy=true;if(destination)fetch(destination,{credentials:'same-origin'}).catch(()=>{});document.body.classList.add('vault-transfer');
 const layer=document.createElement('div');layer.className='door-scene vault-live vault-preparing';layer.innerHTML='<canvas aria-hidden="true"></canvas><div class="controls"><p id="status" hidden></p><button id="enter" tabindex="-1">THE VIEW VAULT</button></div><button id="skip" hidden></button><button id="replay" hidden></button><div id="curtain"></div>';document.body.append(layer);
 let completed=false,deadline;
 const complete=()=>{if(completed)return;completed=true;clearTimeout(deadline);document.removeEventListener('vault-complete',complete);if(destination){try{sessionStorage.setItem('vault-arrival',String(Date.now()))}catch(_){}location.assign(destination);return}layer.classList.add('vault-exit');setTimeout(ready,200)};
 document.addEventListener('vault-complete',complete,{once:true});prepareEngine().then(()=>{if(!completed)window.startVaultScene()}).catch(complete);deadline=setTimeout(complete,6000);
 }
 if(isVault){let arrived=false;try{arrived=Date.now()-Number(sessionStorage.getItem('vault-arrival'))<15000;sessionStorage.removeItem('vault-arrival')}catch(_){}if(arrived||reduced.matches)ready();else run();}
 else document.querySelector('a.nav-stats')?.addEventListener('click',e=>{if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||reduced.matches)return;e.preventDefault();run(e.currentTarget.href)});
})();

// Safari and Chromium may restore a paused video frame from the back-forward cache.
(()=>{const video=document.querySelector('.hero-video');if(!video)return;function resume(force=false){if(document.hidden)return;video.muted=true;video.defaultMuted=true;video.playsInline=true;if(force)video.pause();const p=video.play();if(p?.catch)p.catch(()=>{});}window.addEventListener('pageshow',e=>resume(e.persisted));document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()});video.addEventListener('canplay',()=>resume());})();
