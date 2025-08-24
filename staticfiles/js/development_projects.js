// Development Projects JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize AOS (Animate On Scroll)
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-out-cubic',
            once: true,
            offset: 100,
            disable: function() {
                return window.innerWidth < 768;
            }
        });
    }

    // Project Card Interactions
    initializeProjectCards();

    // Statistics Counter Animation
    initializeStatsCounter();

    // Keyboard Navigation
    initializeKeyboardNavigation();

    // Performance Monitoring
    initializePerformanceTracking();

    // Accessibility Enhancements
    initializeAccessibility();

    // Add this to the DOMContentLoaded event listener
    initializeCarousel();
});

// Carousel Functionality
function initializeCarousel() {
    const carousel = {
        container: document.querySelector('.carousel-container-dev'),
        track: document.getElementById('carouselTrackDev'),
        slides: document.querySelectorAll('.carousel-slide-dev'),
        prevBtn: document.getElementById('prevBtnDev'),
        nextBtn: document.getElementById('nextBtnDev'),
        indicators: document.querySelectorAll('.indicator-dev'),
        progressBar: document.getElementById('progressBarDev'),
        currentSlide: 0,
        isAutoPlaying: true,
        autoPlayInterval: null,
        touchStartX: 0,
        touchEndX: 0,
        isDragging: false
    };

    if (!carousel.track) return;

    // Initialize carousel
    setupCarouselControls(carousel);
    setupTouchControls(carousel);
    setupKeyboardControls(carousel);
    startAutoPlay(carousel);
    updateCarouselState(carousel);

    // Pause auto-play on hover
    carousel.container.addEventListener('mouseenter', () => {
        pauseAutoPlay(carousel);
    });

    carousel.container.addEventListener('mouseleave', () => {
        if (carousel.isAutoPlaying) {
            startAutoPlay(carousel);
        }
    });

    // Pause auto-play when page is not visible
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            pauseAutoPlay(carousel);
        } else if (carousel.isAutoPlaying) {
            startAutoPlay(carousel);
        }
    });
}

// Setup Carousel Controls
function setupCarouselControls(carousel) {
    // Previous button
    carousel.prevBtn?.addEventListener('click', () => {
        goToPreviousSlide(carousel);
        pauseAutoPlay(carousel);
        trackInteraction('carousel_prev_click');
    });

    // Next button
    carousel.nextBtn?.addEventListener('click', () => {
        goToNextSlide(carousel);
        pauseAutoPlay(carousel);
        trackInteraction('carousel_next_click');
    });

    // Indicators
    carousel.indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            goToSlide(carousel, index);
            pauseAutoPlay(carousel);
            trackInteraction('carousel_indicator_click', { slide: index });
        });
    });
}

// Setup Touch Controls
function setupTouchControls(carousel) {
    let startX = 0;
    let currentX = 0;
    let isDragging = false;

    // Touch events
    carousel.container.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
        carousel.container.classList.add('swiping');
        pauseAutoPlay(carousel);
    });

    carousel.container.addEventListener('touchmove', (e) => {
        if (!isDragging) return;

        currentX = e.touches[0].clientX;
        const diffX = startX - currentX;
        const threshold = 50;

        // Prevent default scrolling
        if (Math.abs(diffX) > 10) {
            e.preventDefault();
        }
    });

    carousel.container.addEventListener('touchend', (e) => {
        if (!isDragging) return;

        const diffX = startX - currentX;
        const threshold = 50;

        if (Math.abs(diffX) > threshold) {
            if (diffX > 0) {
                goToNextSlide(carousel);
            } else {
                goToPreviousSlide(carousel);
            }
        }

        isDragging = false;
        carousel.container.classList.remove('swiping');

        // Restart auto-play after a delay
        setTimeout(() => {
            if (carousel.isAutoPlaying) {
                startAutoPlay(carousel);
            }
        }, 3000);
    });

    // Mouse drag support
    let mouseStartX = 0;
    let isMouseDragging = false;

    carousel.container.addEventListener('mousedown', (e) => {
        mouseStartX = e.clientX;
        isMouseDragging = true;
        carousel.container.classList.add('swiping');
        e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
        if (!isMouseDragging) return;

        const diffX = mouseStartX - e.clientX;
        if (Math.abs(diffX) > 10) {
            carousel.container.style.cursor = 'grabbing';
        }
    });

    document.addEventListener('mouseup', (e) => {
        if (!isMouseDragging) return;

        const diffX = mouseStartX - e.clientX;
        const threshold = 50;

        if (Math.abs(diffX) > threshold) {
            if (diffX > 0) {
                goToNextSlide(carousel);
            } else {
                goToPreviousSlide(carousel);
            }
        }

        isMouseDragging = false;
        carousel.container.classList.remove('swiping');
        carousel.container.style.cursor = '';
    });
}

// Setup Keyboard Controls
function setupKeyboardControls(carousel) {
    carousel.container.addEventListener('keydown', (e) => {
        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                goToPreviousSlide(carousel);
                pauseAutoPlay(carousel);
                break;
            case 'ArrowRight':
                e.preventDefault();
                goToNextSlide(carousel);
                pauseAutoPlay(carousel);
                break;
            case ' ':
                e.preventDefault();
                toggleAutoPlay(carousel);
                break;
            case 'Home':
                e.preventDefault();
                goToSlide(carousel, 0);
                pauseAutoPlay(carousel);
                break;
            case 'End':
                e.preventDefault();
                goToSlide(carousel, carousel.slides.length - 1);
                pauseAutoPlay(carousel);
                break;
        }
    });

    // Make container focusable
    carousel.container.setAttribute('tabindex', '0');
    carousel.container.setAttribute('role', 'region');
    carousel.container.setAttribute('aria-label', 'Project gallery carousel');
}

// Navigation Functions
function goToSlide(carousel, slideIndex) {
    carousel.currentSlide = slideIndex;
    updateCarouselState(carousel);
    announceSlideChange(carousel);
}

function goToNextSlide(carousel) {
    const nextSlide = (carousel.currentSlide + 1) % carousel.slides.length;
    goToSlide(carousel, nextSlide);
}

function goToPreviousSlide(carousel) {
    const prevSlide = carousel.currentSlide === 0 ? carousel.slides.length - 1 : carousel.currentSlide - 1;
    goToSlide(carousel, prevSlide);
}

// Update Carousel State
function updateCarouselState(carousel) {
    // Update track position
    const translateX = -carousel.currentSlide * 100;
    carousel.track.style.transform = `translateX(${translateX}%)`;

    // Update active slide
    carousel.slides.forEach((slide, index) => {
        slide.classList.toggle('active', index === carousel.currentSlide);
    });

    // Update indicators
    carousel.indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === carousel.currentSlide);
    });

    // Update progress bar
    const progress = ((carousel.currentSlide + 1) / carousel.slides.length) * 100;
    carousel.progressBar.style.width = `${progress}%`;

    // Update ARIA attributes
    carousel.slides.forEach((slide, index) => {
        slide.setAttribute('aria-hidden', index !== carousel.currentSlide);
    });
}

// Auto-play Functions
function startAutoPlay(carousel) {
    if (carousel.autoPlayInterval) {
        clearInterval(carousel.autoPlayInterval);
    }

    carousel.container.classList.add('auto-playing');
    carousel.autoPlayInterval = setInterval(() => {
        goToNextSlide(carousel);
    }, 5000);
}

function pauseAutoPlay(carousel) {
    if (carousel.autoPlayInterval) {
        clearInterval(carousel.autoPlayInterval);
        carousel.autoPlayInterval = null;
    }
    carousel.container.classList.remove('auto-playing');
}

function toggleAutoPlay(carousel) {
    if (carousel.autoPlayInterval) {
        pauseAutoPlay(carousel);
        carousel.isAutoPlaying = false;
        announceToScreenReader('Carousel auto-play paused');
    } else {
        startAutoPlay(carousel);
        carousel.isAutoPlaying = true;
        announceToScreenReader('Carousel auto-play resumed');
    }
}

// Accessibility Functions
function announceSlideChange(carousel) {
    const currentSlideTitle = carousel.slides[carousel.currentSlide]?.querySelector('.slide-title-dev')?.textContent;
    if (currentSlideTitle && window.announceToScreenReader) {
        announceToScreenReader(`Now showing: ${currentSlideTitle}`);
    }
}

// Intersection Observer for Performance
function setupCarouselObserver() {
    const carouselContainer = document.querySelector('.carousel-container-dev');
    if (!carouselContainer) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Carousel is visible, ensure auto-play is active
                const carousel = window.carouselInstance;
                if (carousel && carousel.isAutoPlaying && !carousel.autoPlayInterval) {
                    startAutoPlay(carousel);
                }
            } else {
                // Carousel is not visible, pause auto-play
                const carousel = window.carouselInstance;
                if (carousel) {
                    pauseAutoPlay(carousel);
                }
            }
        });
    }, { threshold: 0.1 });

    observer.observe(carouselContainer);
}

// Initialize observer when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    setupCarouselObserver();
});

// Project Cards Functionality
function initializeProjectCards() {
    const projectCards = document.querySelectorAll('.project-card');

    projectCards.forEach(card => {
        // Add click interaction
        card.addEventListener('click', function(e) {
            if (!e.target.closest('a')) {
                handleProjectCardClick(this);
            }
        });

        // Add keyboard support
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleProjectCardClick(this);
            }
        });

        // Add hover analytics
        card.addEventListener('mouseenter', function() {
            trackInteraction('project_card_hover', {
                project: this.querySelector('.project-title')?.textContent,
                category: this.closest('.project-category')?.querySelector('.category-title')?.textContent
            });
        });
    });
}

// Handle Project Card Click
function handleProjectCardClick(card) {
    const title = card.querySelector('.project-title')?.textContent;
    const status = card.querySelector('.project-status')?.textContent;
    const description = card.querySelector('.project-description')?.textContent;

    // Create modal or detailed view
    showProjectDetails({
        title,
        status,
        description,
        element: card
    });

    // Track interaction
    trackInteraction('project_card_click', { project: title });
}

// Show Project Details Modal
function showProjectDetails(project) {
    // Create modal overlay
    const modal = document.createElement('div');
    modal.className = 'project-modal-overlay';
    modal.innerHTML = `
        <div class="project-modal" role="dialog" aria-labelledby="modal-title" aria-modal="true">
            <div class="modal-header">
                <h3 id="modal-title" class="modal-title">${project.title}</h3>
                <button class="modal-close" aria-label="Close modal">&times;</button>
            </div>
            <div class="modal-body">
                <div class="project-status-badge ${project.status?.toLowerCase().replace(/\s+/g, '-')}">${project.status}</div>
                <p class="project-full-description">${project.description}</p>
                <div class="project-timeline">
                    <h4>Project Timeline</h4>
                    <div class="timeline-placeholder">
                        <p>Detailed timeline information will be available soon.</p>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-close">Close</button>

            </div>
        </div>
    `;

    // Add modal styles
    const modalStyles = `
        <style>
            .project-modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
                padding: 1rem;
                animation: fadeIn 0.3s ease;
            }

            .project-modal {
                background: white;
                border-radius: 16px;
                max-width: 600px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
                animation: slideInUp 0.3s ease;
            }

            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 1.5rem;
                border-bottom: 1px solid #e5e7eb;
            }

            .modal-title {
                margin: 0;
                color: var(--brand-primary);
                font-family: 'Playfair Display', serif;
            }

            .modal-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 50%;
                transition: background-color 0.2s;
            }

            .modal-close:hover {
                background: #f3f4f6;
            }

            .modal-body {
                padding: 1.5rem;
            }

            .project-status-badge {
                display: inline-block;
                padding: 0.5rem 1rem;
                border-radius: 20px;
                font-size: 0.875rem;
                font-weight: 600;
                margin-bottom: 1rem;
            }

            .modal-footer {
                display: flex;
                gap: 1rem;
                padding: 1.5rem;
                border-top: 1px solid #e5e7eb;
                justify-content: flex-end;
            }

            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            @keyframes slideInUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        </style>
    `;

    // Add styles to head
    document.head.insertAdjacentHTML('beforeend', modalStyles);

    // Add modal to body
    document.body.appendChild(modal);

    // Focus management
    const firstFocusable = modal.querySelector('.modal-close');
    firstFocusable?.focus();

    // Close modal functionality
    const closeButtons = modal.querySelectorAll('.modal-close');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => closeModal(modal));
    });

    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modal);
        }
    });

    // Close on escape key
    document.addEventListener('keydown', function escapeHandler(e) {
        if (e.key === 'Escape') {
            closeModal(modal);
            document.removeEventListener('keydown', escapeHandler);
        }
    });
}

// Close Modal
function closeModal(modal) {
    modal.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => {
        modal.remove();
    }, 300);
}

// Statistics Counter Animation
function initializeStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    });

    statNumbers.forEach(stat => observer.observe(stat));
}

// Animate Counter
function animateCounter(element) {
    const target = parseFloat(element.textContent);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }

        // Format number based on original content
        if (element.textContent.includes('.')) {
            element.textContent = current.toFixed(1);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// Keyboard Navigation
function initializeKeyboardNavigation() {
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + K for search (if implemented)
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            // Focus search if available
            const searchInput = document.querySelector('input[type="search"]');
            if (searchInput) {
                searchInput.focus();
            }
        }

        // Arrow key navigation for project cards
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            handleArrowNavigation(e);
        }
    });
}

// Handle Arrow Navigation
function handleArrowNavigation(e) {
    const focusedElement = document.activeElement;
    const projectCards = Array.from(document.querySelectorAll('.project-card'));
    const currentIndex = projectCards.indexOf(focusedElement);

    if (currentIndex === -1) return;

    let nextIndex;
    switch (e.key) {
        case 'ArrowUp':
            nextIndex = Math.max(0, currentIndex - 1);
            break;
        case 'ArrowDown':
            nextIndex = Math.min(projectCards.length - 1, currentIndex + 1);
            break;
        case 'ArrowLeft':
            nextIndex = Math.max(0, currentIndex - 1);
            break;
        case 'ArrowRight':
            nextIndex = Math.min(projectCards.length - 1, currentIndex + 1);
            break;
    }

    if (nextIndex !== undefined && nextIndex !== currentIndex) {
        e.preventDefault();
        projectCards[nextIndex].focus();
    }
}

// Performance Tracking
function initializePerformanceTracking() {
    // Track page load performance
    window.addEventListener('load', function() {
        if ('performance' in window) {
            const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
            trackPerformance('page_load', { duration: loadTime });
        }
    });

    // Track scroll depth
    let maxScroll = 0;
    window.addEventListener('scroll', debounce(function() {
        const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
        if (scrollPercent > maxScroll) {
            maxScroll = scrollPercent;
            trackInteraction('scroll_depth', { percent: scrollPercent });
        }
    }, 250));
}

// Accessibility Enhancements
function initializeAccessibility() {
    // Add tabindex to interactive elements
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach((card, index) => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `View details for ${card.querySelector('.project-title')?.textContent}`);
    });

    // Announce dynamic content changes
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    document.body.appendChild(announcer);

    window.announceToScreenReader = function(message) {
        announcer.textContent = message;
        setTimeout(() => {
            announcer.textContent = '';
        }, 1000);
    };
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function trackInteraction(event, data = {}) {
    // Analytics tracking (implement with your preferred analytics service)
    if (typeof gtag !== 'undefined') {
        gtag('event', event, {
            custom_parameter: JSON.stringify(data),
            page_title: document.title,
            page_location: window.location.href
        });
    }

    console.log('Interaction tracked:', event, data);
}

function trackPerformance(metric, data = {}) {
    // Performance tracking
    console.log('Performance metric:', metric, data);
}

// Export functions for external use
window.DevelopmentProjects = {
    showProjectDetails,
    trackInteraction,
    announceToScreenReader: window.announceToScreenReader
};