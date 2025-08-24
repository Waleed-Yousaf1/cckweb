// Exam Results JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('Exam Results JS loaded');
    initializeResultCards();
    addScrollAnimations();
    addKeyboardNavigation();
});

// Initialize result cards functionality
function initializeResultCards() {
    const resultCards = document.querySelectorAll('.result-card');
    console.log('Found result cards:', resultCards.length);

    resultCards.forEach((card, index) => {
        const header = card.querySelector('.result-card-header');
        const content = card.querySelector('.result-content');

        if (!header || !content) {
            console.log('Missing header or content for card', index);
            return;
        }

        console.log('Initializing card', index, 'with content ID:', content.id);

        // Add click event listener
        header.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Card clicked:', content.id);
            toggleResults(content.id, header);
        });

        // Add keyboard support
        header.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                console.log('Card keyboard activated:', content.id);
                toggleResults(content.id, header);
            }
        });

        // Make header focusable and accessible
        header.setAttribute('tabindex', '0');
        header.setAttribute('role', 'button');
        header.setAttribute('aria-expanded', 'false');
        header.style.cursor = 'pointer';
    });
}

// Toggle results visibility with smooth animation
function toggleResults(resultId, headerElement) {
    console.log('Toggling results for:', resultId);

    const resultContent = document.getElementById(resultId);
    const resultCard = headerElement.closest('.result-card');

    if (!resultContent || !resultCard) {
        console.error('Could not find result content or card for:', resultId);
        return;
    }

    const isActive = resultContent.classList.contains('active');
    console.log('Current state - Active:', isActive);

    if (isActive) {
        // Close the results
        console.log('Closing results');
        resultContent.classList.remove('active');
        resultCard.classList.remove('active');
        headerElement.setAttribute('aria-expanded', 'false');

        // Smooth collapse animation
        resultContent.style.maxHeight = resultContent.scrollHeight + 'px';
        requestAnimationFrame(() => {
            resultContent.style.maxHeight = '0px';
        });

    } else {
        // Open the results
        console.log('Opening results');
        resultContent.classList.add('active');
        resultCard.classList.add('active');
        headerElement.setAttribute('aria-expanded', 'true');

        // Smooth expand animation
        resultContent.style.maxHeight = resultContent.scrollHeight + 'px';

        // Remove max-height after animation completes to allow dynamic content
        setTimeout(() => {
            if (resultContent.classList.contains('active')) {
                resultContent.style.maxHeight = 'none';
            }
        }, 300);

        // Smooth scroll to card if opening
        setTimeout(() => {
            resultCard.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest'
            });
        }, 150);
    }
}

// Add scroll animations
function addScrollAnimations() {
    // Check if IntersectionObserver is supported
    if (!('IntersectionObserver' in window)) {
        // Fallback for older browsers - just show all elements
        const animatedElements = document.querySelectorAll('.message-card, .ceremony-card, .result-card');
        animatedElements.forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        });
        return;
    }

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.message-card, .ceremony-card, .result-card');
    animatedElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        observer.observe(el);
    });
}

// Add keyboard navigation
function addKeyboardNavigation() {
    document.addEventListener('keydown', function(e) {
        // ESC key to close all open results
        if (e.key === 'Escape') {
            const activeCards = document.querySelectorAll('.result-card.active');
            activeCards.forEach(card => {
                const header = card.querySelector('.result-card-header');
                const content = card.querySelector('.result-content');
                if (content && header) {
                    toggleResults(content.id, header);
                }
            });
        }
    });
}

// Utility function for smooth scrolling to sections
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Print functionality
function printResults(resultType = 'all') {
    // Open all result sections before printing
    const resultContents = document.querySelectorAll('.result-content');
    const promises = [];

    resultContents.forEach(content => {
        if (!content.classList.contains('active')) {
            const header = content.parentElement.querySelector('.result-card-header');
            if (header) {
                toggleResults(content.id, header);
                promises.push(new Promise(resolve => setTimeout(resolve, 300)));
            }
        }
    });

    // Wait for all animations to complete then print
    Promise.all(promises).then(() => {
        setTimeout(() => {
            window.print();
        }, 100);
    });
}

// Simple fallback toggle function (backup)
function simpleToggle(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        const isHidden = element.style.display === 'none' || !element.style.display;
        element.style.display = isHidden ? 'block' : 'none';
        console.log('Simple toggle for', elementId, '- now', element.style.display);
    }
}

// Resize handler for responsive behavior
window.addEventListener('resize', debounce(() => {
    // Recalculate heights for open result sections
    const activeContents = document.querySelectorAll('.result-content.active');
    activeContents.forEach(content => {
        if (content.style.maxHeight !== 'none') {
            content.style.maxHeight = content.scrollHeight + 'px';
        }
    });
}, 250));

// Debounce utility function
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

// Debug function to test if cards work
function testCards() {
    console.log('Testing cards...');
    const cards = document.querySelectorAll('.result-card');
    cards.forEach((card, index) => {
        const header = card.querySelector('.result-card-header');
        const content = card.querySelector('.result-content');
        console.log(`Card ${index}:`, {
            card: !!card,
            header: !!header,
            content: !!content,
            contentId: content ? content.id : 'no id'
        });
    });
}

// Call test function after a short delay to ensure DOM is ready
setTimeout(testCards, 1000);