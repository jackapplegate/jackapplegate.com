(() => {
  const control = document.querySelector('.credential-control');
  if (!control) return;
  let paused = false;
  const sync = () => {
    control.classList.toggle('is-paused', paused || document.hidden);
    control.setAttribute('aria-pressed', String(paused));
    control.setAttribute('aria-label', `${paused ? 'Resume' : 'Pause'} rotating SoFlo media credential`);
  };
  control.addEventListener('click', () => { paused = !paused; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    control.classList.toggle('is-offscreen', !entry.isIntersecting);
  }).observe(control);
  sync();
})();
