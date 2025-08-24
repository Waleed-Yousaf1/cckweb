document.addEventListener("DOMContentLoaded", () => {
  // Initialize all animations
  initScrollAnimations();

  // Initialize carousel
  initCarousel("sportsCarouselTrack", "sportsPrevBtn", "sportsNextBtn", "sportsCarouselDots", 4000);
});

function initCarousel(trackId, prevBtnId, nextBtnId, dotsId, interval = 4000) {
  const track = document.getElementById(trackId);
  const slides = Array.from(track.getElementsByClassName("carousel-slide"));
  const prevBtn = document.getElementById(prevBtnId);
  const nextBtn = document.getElementById(nextBtnId);
  const dots = document.getElementById(dotsId).children;
  let currentIndex = 0;
  let autoScrollInterval;

  function updateCarousel(index) {
    slides.forEach((slide, i) => {
      slide.classList.remove("active");
      dots[i].classList.remove("active");
    });
    slides[index].classList.add("active");
    dots[index].classList.add("active");
    currentIndex = index;
  }

  function nextSlide() {
    const newIndex = (currentIndex + 1) % slides.length;
    updateCarousel(newIndex);
  }

  function prevSlide() {
    const newIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateCarousel(newIndex);
  }

  function resetAutoScroll() {
    clearInterval(autoScrollInterval);
    autoScrollInterval = setInterval(nextSlide, interval);
  }

  prevBtn.addEventListener("click", () => {
    prevSlide();
    resetAutoScroll();
  });

  nextBtn.addEventListener("click", () => {
    nextSlide();
    resetAutoScroll();
  });

  Array.from(dots).forEach((dot, i) => {
    dot.addEventListener("click", () => {
      updateCarousel(i);
      resetAutoScroll();
    });
  });

  // Start auto-scroll
  autoScrollInterval = setInterval(nextSlide, interval);
}

function initScrollAnimations() {
  // Common observer options
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -20px 0px"
  };

  // Create observer function
  const createObserver = (selector, baseClass, activeClass) => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add(activeClass);
        }
      });
    }, observerOptions);

    document.querySelectorAll(selector).forEach(el => {
      el.classList.add(baseClass);
      observer.observe(el);
    });
  };

  // Initialize all animation types
  createObserver('.animate-fade-in', 'animate-fade-in', 'visible');
  createObserver('.section-title, .subheading', 'slide-up', 'visible');
  createObserver('.section-text', 'text-fade', 'visible');
  createObserver('.house-card', 'card-animate', 'visible');
  createObserver('.feature-image', 'image-scale', 'visible');
  createObserver('.sports-list', 'text-fade', 'visible');
}