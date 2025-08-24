document.addEventListener('DOMContentLoaded', () => {
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const onIntersect = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.classList.add('animate-visible');
        
        // Check if this element contains stat numbers that need counting
        const statNumbers = el.querySelectorAll('.stat-number[data-target]');
        if (statNumbers.length > 0) {
          statNumbers.forEach(statNumber => {
            animateCounter(statNumber);
          });
        }
        
        observer.unobserve(el);
      }
    });
  };

  const observer = new IntersectionObserver(onIntersect, observerOptions);
  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    observer.observe(el);
  });

  // Counter animation function
  function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const suffix = element.getAttribute('data-suffix') || '';
    const duration = 2000; // 2 seconds
    const steps = 60; // 60 steps for smooth animation
    const stepValue = target / steps;
    const stepDuration = duration / steps;
    
    let currentValue = 0;
    let step = 0;
    
    const timer = setInterval(() => {
      step++;
      currentValue = Math.min(step * stepValue, target);
      
      // Format the number based on the target
      if (target >= 1000) {
        // For large numbers like 5000, add comma formatting
        element.textContent = Math.floor(currentValue).toLocaleString() + suffix;
      } else {
        // For smaller numbers like 95, show as integer
        element.textContent = Math.floor(currentValue) + suffix;
      }
      
      if (step >= steps) {
        clearInterval(timer);
        // Ensure final value is exact
        if (target >= 1000) {
          element.textContent = target.toLocaleString() + suffix;
        } else {
          element.textContent = target + suffix;
        }
      }
    }, stepDuration);
  }
});