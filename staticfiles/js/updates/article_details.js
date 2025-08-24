function initCarousel(trackId, prevBtnId, nextBtnId, dotsContainerId) {
  const track = document.getElementById(trackId);
  const slides = track?.querySelectorAll(".carousel-slide");
  const prevBtn = document.getElementById(prevBtnId);
  const nextBtn = document.getElementById(nextBtnId);
  const dotsContainer = document.getElementById(dotsContainerId);
  const dots = dotsContainer?.querySelectorAll(".carousel-dot");

  let currentIndex = 0;

  if (!track || !slides.length) return;

  function updateCarousel(index) {
    slides.forEach((slide, i) => {
      slide.classList.remove("active", "prev");
      if (i === index) {
        slide.classList.add("active");
      } else if (i === currentIndex) {
        slide.classList.add("prev");
      }
    });

    dots?.forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
    });

    currentIndex = index;
  }

  prevBtn?.addEventListener("click", () => {
    const newIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateCarousel(newIndex);
  });

  nextBtn?.addEventListener("click", () => {
    const newIndex = (currentIndex + 1) % slides.length;
    updateCarousel(newIndex);
  });

  dots?.forEach((dot, i) => {
    dot.addEventListener("click", () => updateCarousel(i));
  });
}

// Initialize article carousel on DOM load
document.addEventListener("DOMContentLoaded", () => {
  initCarousel("articleCarouselTrack", "articlePrevBtn", "articleNextBtn", "articleCarouselDots");
});
