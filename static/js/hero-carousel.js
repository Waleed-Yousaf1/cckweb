// Hero Carousel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Configuration
    const CAROUSEL_INTERVAL = 5000; // 5 seconds
    const FADE_DURATION = 1500; // 1.5 seconds

    // Get image paths from individual data attributes (set by Django template)
    const heroBackgroundsElement = document.querySelector('.hero-backgrounds');
    let heroImages = [];
    
    if (heroBackgroundsElement) {
        // Read images from data attributes
        for (let i = 1; i <= 10; i++) {
            const imagePath = heroBackgroundsElement.dataset[`hero${i}`];
            if (imagePath) {
                heroImages.push(imagePath);
            } else {
                break;
            }
        }
    }

    // Fallback images if data attributes are not available
    if (heroImages.length === 0) {
        console.warn('No hero images found in data attributes, using fallback paths');
        heroImages = [
            '/static/media/home_hero/hero1.jpg',
            '/static/media/home_hero/hero2.jpg',
            '/static/media/home_hero/hero3.jpg',
        ];
    }

    // DOM elements
    const heroBackgrounds = document.querySelector('.hero-backgrounds');
    const heroDotsContainer = document.querySelector('.hero-dots');

    let currentIndex = 0;
    let carouselInterval;
    let backgroundElements = [];
    let dotElements = [];

    // Initialize carousel
    function initCarousel() {
        if (heroImages.length === 0) {
            console.warn('No hero images found');
            return;
        }

        // Create background elements
        createBackgroundElements();

        // Create navigation dots
        createNavigationDots();

        // Start the carousel
        startCarousel();

        // Set first image as active
        showImage(0);
    }

    // Create background image elements
    function createBackgroundElements() {
        heroImages.forEach((imagePath, index) => {
            const bgElement = document.createElement('div');
            bgElement.className = 'hero-bg';
            bgElement.style.backgroundImage = `url('${imagePath}')`;

            // Preload image
            const img = new Image();
            img.src = imagePath;

            heroBackgrounds.appendChild(bgElement);
            backgroundElements.push(bgElement);
        });
    }

    // Create navigation dots
    function createNavigationDots() {
        heroImages.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.className = 'hero-dot';
            dot.addEventListener('click', () => {
                showImage(index);
                resetCarousel();
            });

            heroDotsContainer.appendChild(dot);
            dotElements.push(dot);
        });
    }

    // Show specific image
    function showImage(index) {
        // Remove active class from all backgrounds and dots
        backgroundElements.forEach(bg => bg.classList.remove('active'));
        dotElements.forEach(dot => dot.classList.remove('active'));

        // Add active class to current image and dot
        if (backgroundElements[index]) {
            backgroundElements[index].classList.add('active');
        }
        if (dotElements[index]) {
            dotElements[index].classList.add('active');
        }

        currentIndex = index;
    }

    // Go to next image
    function nextImage() {
        const nextIndex = (currentIndex + 1) % heroImages.length;
        showImage(nextIndex);
    }

    // Start carousel auto-play
    function startCarousel() {
        carouselInterval = setInterval(nextImage, CAROUSEL_INTERVAL);
    }

    // Reset carousel timer
    function resetCarousel() {
        clearInterval(carouselInterval);
        startCarousel();
    }

    // Pause carousel on hover (optional)
    function pauseCarousel() {
        clearInterval(carouselInterval);
    }

    // Resume carousel
    function resumeCarousel() {
        startCarousel();
    }

    // Add hover events to pause/resume carousel
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) {
        heroSection.addEventListener('mouseenter', pauseCarousel);
        heroSection.addEventListener('mouseleave', resumeCarousel);
    }

    // Handle visibility change (pause when tab is not active)
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            pauseCarousel();
        } else {
            resumeCarousel();
        }
    });

    // Initialize the carousel
    initCarousel();
});