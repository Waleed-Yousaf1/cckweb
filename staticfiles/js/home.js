// static/js/home.js
// (optional) fade‑in cards when they scroll into view
document.addEventListener('DOMContentLoaded', () => {
  const cards = document.querySelectorAll('.c-card');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('fade-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });

  cards.forEach(c => {
    c.classList.add('pre-fade');
    io.observe(c);
  });
});

// PRINCIPAL’S COMMITMENT FADE‑IN
document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('.principal-section');
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      section.classList.add('visible');
      observer.disconnect();
    }
  }, { threshold: 0.3 });

  observer.observe(section);
});





// CADET SECTION ANIMATIONS
// CADET SECTION ANIMATIONS
document.addEventListener('DOMContentLoaded', () => {
  const cadetSection = document.querySelector('#cadet-section');
  if (!cadetSection) return;

  const elementsToAnimate = cadetSection.querySelectorAll('.animate-on-scroll');

  if (!('IntersectionObserver' in window)) {
    elementsToAnimate.forEach(el => el.classList.add('animate-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.getAttribute('data-delay')) || 0;
        setTimeout(() => {
          el.classList.add('animate-visible');
        }, delay);
        obs.unobserve(el);
      }
    });
  }, {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  elementsToAnimate.forEach(el => observer.observe(el));
});


// CADETS LIFE SECTION ANIMATIONS
document.addEventListener('DOMContentLoaded', () => {
  const lifeCards = document.querySelectorAll('.cadets-life-section .cadets-card.animate-on-scroll');
  if (!lifeCards.length) return;

  // Fallback for old browsers
  if (!('IntersectionObserver' in window)) {
    lifeCards.forEach(el => el.classList.add('animate-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-visible');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.2,
    rootMargin: '0px 0px -50px 0px'
  });

  lifeCards.forEach(el => observer.observe(el));
});


// Admissions Open Countdown
document.addEventListener('DOMContentLoaded', () => {
  const clock = document.getElementById('clock');
  if (!clock) return;

  const target = parseInt(clock.getAttribute('data-timestamp')) * 1000;

  function updateClock() {
    const now = Date.now();
    const diff = target - now;
    if (diff <= 0) {
      clock.innerHTML = '<div class="time-entry"><span>00</span>Expired</div>';
      clearInterval(interval);
      return;
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = String(Math.floor(diff / (1000 * 60 * 60) % 24)).padStart(2,'0');
    const minutes = String(Math.floor(diff / (1000 * 60) % 60)).padStart(2,'0');
    const seconds = String(Math.floor(diff / 1000 % 60)).padStart(2,'0');

    clock.querySelector('.days span').textContent = days;
    clock.querySelector('.hours span').textContent = hours;
    clock.querySelector('.minutes span').textContent = minutes;
    clock.querySelector('.seconds span').textContent = seconds;
  }
  updateClock();
  const interval = setInterval(updateClock, 1000);
});



