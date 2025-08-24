// static/js/resources/download_center.js

document.addEventListener('DOMContentLoaded', function() {
    initializeDownloadCenter();
});

function initializeDownloadCenter() {
    initializeSearch();
    initializeDownloadTracking();
    initializeAnimations();
    initializeLazyLoading();
}

// Search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const clearButton = document.getElementById('clearSearch');
    const searchCount = document.getElementById('searchCount');
    const filesGrid = document.getElementById('filesGrid');
    const loadingOverlay = document.getElementById('loadingOverlay');

    let searchTimeout;

    if (!searchInput) return;

    // Handle search input
    searchInput.addEventListener('input', function() {
        const query = this.value.trim();

        // Show/hide clear button
        if (query.length > 0) {
            clearButton.style.display = 'block';
        } else {
            clearButton.style.display = 'none';
        }

        // Clear previous timeout
        clearTimeout(searchTimeout);

        // Set new timeout for search
        searchTimeout = setTimeout(() => {
            performSearch(query, filesGrid, searchCount, loadingOverlay);
        }, 300);
    });

    // Handle clear button
    if (clearButton) {
        clearButton.addEventListener('click', function() {
            searchInput.value = '';
            clearButton.style.display = 'none';
            searchCount.style.display = 'none';
            performSearch('', filesGrid, searchCount, loadingOverlay);
        });
    }

    // Handle Enter key
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            const query = this.value.trim();
            performSearch(query, filesGrid, searchCount, loadingOverlay);
        }
    });
}

// Perform AJAX search
function performSearch(query, filesGrid, searchCount, loadingOverlay) {
    // Show loading
    showLoading(loadingOverlay);

    // Prepare search URL
    const searchUrl = window.location.origin + window.location.pathname + 'search/';
    const params = new URLSearchParams({ q: query });

    fetch(searchUrl + '?' + params.toString(), {
        method: 'GET',
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
            'Content-Type': 'application/json',
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(data => {
        hideLoading(loadingOverlay);

        if (data.success) {
            // Update files grid
            filesGrid.innerHTML = data.html;

            // Update search count
            if (query.length > 0) {
                document.getElementById('resultCount').textContent = data.count;
                searchCount.style.display = 'block';
            } else {
                searchCount.style.display = 'none';
            }

            // Re-initialize download tracking for new elements
            initializeDownloadTracking();

            // Add fade-in animation to new results
            const fileCards = filesGrid.querySelectorAll('.file-card');
            fileCards.forEach((card, index) => {
                card.style.animationDelay = `${index * 0.1}s`;
                card.classList.add('animate-fade-in-up');
            });
        } else {
            console.error('Search failed:', data.message);
            showNotification('Search failed. Please try again.', 'error');
        }
    })
    .catch(error => {
        hideLoading(loadingOverlay);
        console.error('Search error:', error);
        showNotification('Search failed. Please check your connection.', 'error');
    });
}

// Download tracking
function initializeDownloadTracking() {
    const downloadButtons = document.querySelectorAll('.download-btn, .overlay-download-btn, .recent-download-btn');

    downloadButtons.forEach(button => {
        // Remove existing listeners to prevent duplicates
        button.removeEventListener('click', handleDownloadClick);
        button.addEventListener('click', handleDownloadClick);
    });
}

function handleDownloadClick(e) {
    const button = e.currentTarget;
    const fileCard = button.closest('.file-card, .recent-file');

    // Add download animation
    if (fileCard) {
        fileCard.classList.add('downloading');

        // Remove animation class after animation completes
        setTimeout(() => {
            fileCard.classList.remove('downloading');
        }, 600);
    }

    // Show download notification
    showNotification('Download started!', 'success');

    // Track download analytics (if you have analytics)
    if (typeof gtag !== 'undefined') {
        const fileId = fileCard ? fileCard.dataset.fileId : 'unknown';
        gtag('event', 'file_download', {
            'file_id': fileId,
            'file_url': button.href
        });
    }
}

// Global function for tracking downloads (called from template)
function trackDownload(fileId) {
    // This can be enhanced with more detailed tracking
    console.log(`Download tracked for file ID: ${fileId}`);

    // Example: Send to analytics
    if (typeof gtag !== 'undefined') {
        gtag('event', 'file_download', {
            'file_id': fileId
        });
    }
}

// Animations
function initializeAnimations() {
    // Animate elements on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in-up');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '50px'
    });

    // Observe file cards
    document.querySelectorAll('.file-card').forEach(card => {
        observer.observe(card);
    });

    // Observe stat cards
    document.querySelectorAll('.stat-card').forEach(card => {
        observer.observe(card);
    });
}

// Lazy loading for images (if you add them later)
function initializeLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Utility functions
function showLoading(loadingOverlay) {
    if (loadingOverlay) {
        loadingOverlay.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function hideLoading(loadingOverlay) {
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
        document.body.style.overflow = '';
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">
                ${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}
            </span>
            <span class="notification-message">${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">&times;</button>
    `;

    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border-radius: 12px;
                padding: 1rem 1.5rem;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
                z-index: 10000;
                display: flex;
                align-items: center;
                gap: 1rem;
                min-width: 300px;
                animation: slideInRight 0.3s ease-out;
                border-left: 4px solid #667eea;
            }

            .notification-success { border-left-color: #10b981; }
            .notification-error { border-left-color: #ef4444; }
            .notification-info { border-left-color: #3b82f6; }

            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                flex: 1;
            }

            .notification-message {
                font-weight: 500;
                color: #1a202c;
            }

            .notification-close {
                background: none;
                border: none;
                font-size: 1.25rem;
                color: #64748b;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .notification-close:hover {
                color: #1a202c;
            }

            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(styles);
    }

    // Add to page
    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// File type detection for enhanced icons
function getFileTypeIcon(filename) {
    const extension = filename.split('.').pop().toLowerCase();
    const iconMap = {
        'pdf': 'fas fa-file-pdf',
        'doc': 'fas fa-file-word',
        'docx': 'fas fa-file-word',
        'xls': 'fas fa-file-excel',
        'xlsx': 'fas fa-file-excel',
        'ppt': 'fas fa-file-powerpoint',
        'pptx': 'fas fa-file-powerpoint',
        'zip': 'fas fa-file-archive',
        'rar': 'fas fa-file-archive',
        '7z': 'fas fa-file-archive',
        'jpg': 'fas fa-file-image',
        'jpeg': 'fas fa-file-image',
        'png': 'fas fa-file-image',
        'gif': 'fas fa-file-image',
        'txt': 'fas fa-file-alt',
        'mp4': 'fas fa-file-video',
        'avi': 'fas fa-file-video',
        'mp3': 'fas fa-file-audio',
        'wav': 'fas fa-file-audio'
    };

    return iconMap[extension] || 'fas fa-file';
}

// Enhanced file card interactions
function enhanceFileCards() {
    document.querySelectorAll('.file-card').forEach(card => {
        // Add hover effects
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-6px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Initialize enhanced interactions when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    enhanceFileCards();
});

// Handle responsive design changes
function handleResponsiveChanges() {
    window.addEventListener('resize', function() {
        const width = window.innerWidth;

        // Adjust search input placeholder on mobile
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            if (width < 480) {
                searchInput.placeholder = 'Search files...';
            } else {
                searchInput.placeholder = 'Search for documents, forms, or resources...';
            }
        }
    });
}

// Initialize responsive handlers
document.addEventListener('DOMContentLoaded', function() {
    handleResponsiveChanges();
});