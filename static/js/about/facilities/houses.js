// House Images Carousel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const carousel = {
        track: document.getElementById('carouselTrack'),
        slides: document.querySelectorAll('.carousel-slide'),
        dots: document.querySelectorAll('.carousel-dot'),
        prevBtn: document.getElementById('prevBtn'),
        nextBtn: document.getElementById('nextBtn'),
        currentSlide: 0,
        totalSlides: document.querySelectorAll('.carousel-slide').length,
        autoPlayInterval: null,
        isTransitioning: false
    };

    // Early return if no carousel elements found
    if (!carousel.track || carousel.totalSlides === 0) {
        return;
    }

    // Initialize carousel
    function init() {
        updateCarousel();
        bindEvents();
        startAutoPlay();
    }

    // Update carousel display
    function updateCarousel() {
        if (carousel.isTransitioning) return;

        carousel.isTransitioning = true;

        // Update slides
        carousel.slides.forEach((slide, index) => {
            slide.classList.remove('active', 'prev');

            if (index === carousel.currentSlide) {
                slide.classList.add('active');
            } else if (index === carousel.currentSlide - 1 ||
                      (carousel.currentSlide === 0 && index === carousel.totalSlides - 1)) {
                slide.classList.add('prev');
            }
        });

        // Update dots
        carousel.dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === carousel.currentSlide);
        });

        // Reset transition flag
        setTimeout(() => {
            carousel.isTransitioning = false;
        }, 300);
    }

    // Go to specific slide
    function goToSlide(slideIndex) {
        if (slideIndex < 0) {
            carousel.currentSlide = carousel.totalSlides - 1;
        } else if (slideIndex >= carousel.totalSlides) {
            carousel.currentSlide = 0;
        } else {
            carousel.currentSlide = slideIndex;
        }
        updateCarousel();
    }

    // Next slide
    function nextSlide() {
        goToSlide(carousel.currentSlide + 1);
    }

    // Previous slide
    function prevSlide() {
        goToSlide(carousel.currentSlide - 1);
    }

    // Auto play functionality
    function startAutoPlay() {
        if (carousel.totalSlides <= 1) return;

        carousel.autoPlayInterval = setInterval(nextSlide, 6000);
    }

    function stopAutoPlay() {
        if (carousel.autoPlayInterval) {
            clearInterval(carousel.autoPlayInterval);
            carousel.autoPlayInterval = null;
        }
    }

    function restartAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
    }

    // Bind event listeners
    function bindEvents() {
        // Navigation buttons
        if (carousel.prevBtn) {
            carousel.prevBtn.addEventListener('click', () => {
                prevSlide();
                restartAutoPlay();
            });
        }

        if (carousel.nextBtn) {
            carousel.nextBtn.addEventListener('click', () => {
                nextSlide();
                restartAutoPlay();
            });
        }

        // Dots navigation
        carousel.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                goToSlide(index);
                restartAutoPlay();
            });
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            // Only handle keyboard events if carousel is in viewport
            const carouselRect = carousel.track.getBoundingClientRect();
            const isInViewport = carouselRect.top < window.innerHeight && carouselRect.bottom > 0;

            if (!isInViewport) return;

            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    prevSlide();
                    restartAutoPlay();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    nextSlide();
                    restartAutoPlay();
                    break;
            }
        });

        // Touch/swipe support
        let touchStartX = 0;
        let touchEndX = 0;
        const minSwipeDistance = 50;

        carousel.track.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoPlay();
        });

        carousel.track.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
            restartAutoPlay();
        });

        function handleSwipe() {
            const swipeDistance = touchStartX - touchEndX;

            if (Math.abs(swipeDistance) > minSwipeDistance) {
                if (swipeDistance > 0) {
                    nextSlide(); // Swipe left - next slide
                } else {
                    prevSlide(); // Swipe right - previous slide
                }
            }
        }

        // Pause auto-play on hover
        carousel.track.addEventListener('mouseenter', stopAutoPlay);
        carousel.track.addEventListener('mouseleave', startAutoPlay);

        // Handle visibility change (pause when tab is not active)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stopAutoPlay();
            } else {
                startAutoPlay();
            }
        });
    }

    // Handle window resize
    window.addEventListener('resize', () => {
        updateCarousel();
    });

    // Initialize the carousel
    init();

    // Expose carousel controls globally (optional)
    window.houseCarousel = {
        next: nextSlide,
        prev: prevSlide,
        goTo: goToSlide,
        play: startAutoPlay,
        pause: stopAutoPlay
    };
});