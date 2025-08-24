(function () {
  // Smooth scroll for chip links and "Back to Top"
  function initSmoothScroll() {
    const links = document.querySelectorAll('.ihr-quick-nav a[href^="#"], [data-scroll-top]');
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        const isTop = link.hasAttribute('data-scroll-top');
        const target = isTop ? document.querySelector('#content') : document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // update hash without jumping
        if (!isTop && history.pushState) history.pushState(null, '', href);
      });
    });
  }

  // Respect reduced motion
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // Staggered fade-in on sections when visible
  function initReveal() {
    if (prefersReducedMotion()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.style.animationDelay = '80ms';
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll('.section.fade-in').forEach(el => observer.observe(el));
  }

  // Keyboard shortcuts: g then j/s/d/h for quick navigation
  function initKeyboardShortcuts() {
    const map = { j: '#juniors', s: '#seniors', d: '#drill', h: '#highlights', o: '#overview' };
    let gate = false;
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 'g') {
        gate = true;
        setTimeout(() => (gate = false), 1200);
        return;
      }
      if (gate && map[e.key.toLowerCase()]) {
        gate = false;
        const target = document.querySelector(map[e.key.toLowerCase()]);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSmoothScroll();
    initReveal();
    initKeyboardShortcuts();
  });
})();
