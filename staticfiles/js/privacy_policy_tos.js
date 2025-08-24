
// PRIVACY POLICY ANIMATIONS
document.addEventListener('DOMContentLoaded', () => {
  // Check if privacy policy section exists on this page
  const privacySection = document.querySelector('.privacy-policy-section');
  if (!privacySection) return;

  // Check if Intersection Observer is supported
  if (!('IntersectionObserver' in window)) {
    // Fallback: show all animations immediately
    const animateElements = document.querySelectorAll('.animate-on-scroll');
    animateElements.forEach(element => {
      element.classList.add('animate-visible');
    });
    return;
  }

  // Intersection Observer configuration for privacy policy
  const privacyObserverOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  // Create the observer for privacy policy section
  const privacyObserver = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const element = entry.target;
        const delay = element.getAttribute('data-delay') || 0;

        setTimeout(() => {
          element.classList.add('animate-visible');
        }, parseInt(delay));

        privacyObserver.unobserve(element);
      }
    });
  }, privacyObserverOptions);

  // Start observing all elements with animate-on-scroll class
  const animateElements = document.querySelectorAll('.animate-on-scroll');
  animateElements.forEach(element => {
    privacyObserver.observe(element);
  });

  // Smooth scrolling for navigation links
  const navLinks = document.querySelectorAll('.nav-item[href^="#"]');
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').substring(1);
      const targetElement = document.getElementById(targetId);

      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
});




// TERMS OF SERVICE ANIMATIONS
document.addEventListener("DOMContentLoaded", () => {
  // Check if terms of service section exists on this page
  const termsSection = document.querySelector(".terms-service-section")
  if (!termsSection) return

  // Check if Intersection Observer is supported
  if (!("IntersectionObserver" in window)) {
    // Fallback: show all animations immediately
    const animateElements = document.querySelectorAll(".animate-on-scroll")
    animateElements.forEach((element) => {
      element.classList.add("animate-visible")
    })
    return
  }

  // Intersection Observer configuration for terms of service
  const termsObserverOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  }

  // Create the observer for terms of service section
  const termsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const element = entry.target
        const delay = element.getAttribute("data-delay") || 0

        setTimeout(() => {
          element.classList.add("animate-visible")
        }, Number.parseInt(delay))

        termsObserver.unobserve(element)
      }
    })
  }, termsObserverOptions)

  // Start observing all elements with animate-on-scroll class
  const animateElements = document.querySelectorAll(".animate-on-scroll")
  animateElements.forEach((element) => {
    termsObserver.observe(element)
  })

  // Smooth scrolling for navigation links
  const navLinks = document.querySelectorAll('.nav-item[href^="#"]')
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault()
      const targetId = this.getAttribute("href").substring(1)
      const targetElement = document.getElementById(targetId)

      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })

        // Add a small offset to account for any fixed headers
        setTimeout(() => {
          window.scrollBy(0, -20)
        }, 500)
      }
    })
  })
})
