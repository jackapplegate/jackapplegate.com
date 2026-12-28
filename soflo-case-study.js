// Section headings follow the same one-time entrance pattern as site media.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const headings = document.querySelectorAll('.case-heading');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  headings.forEach(heading => {
    heading.classList.add('case-heading-enter');
    observer.observe(heading);
  });
})();
