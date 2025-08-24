// Photo Gallery JavaScript
class PhotoGallery {
    constructor() {
        this.currentFilter = 'all';
        this.currentView = 'grid';
        this.currentImageIndex = 0;
        this.filteredImages = [];
        this.searchTerm = '';

        this.init();
    }

    init() {
        this.bindEvents();
        this.updateImagesList();
        this.updateCounter();
    }

    bindEvents() {
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e));
        });

        // View toggle
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleViewToggle(e));
        });

        // Search functionality
        const searchInput = document.getElementById('gallerySearch');
        const clearSearch = document.getElementById('clearSearch');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e));
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                }
            });
        }

        if (clearSearch) {
            clearSearch.addEventListener('click', () => this.clearSearch());
        }

        // Photo click events
        document.querySelectorAll('.photo-item').forEach(item => {
            item.addEventListener('click', (e) => this.openLightbox(e));
        });

        // Lightbox events
        this.bindLightboxEvents();

        // Reset filters
        const resetBtn = document.getElementById('resetFilters');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetFilters());
        }

        // Load more functionality
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => this.loadMore());
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    handleFilter(e) {
        const filter = e.currentTarget.dataset.filter;

        // Don't refilter if same filter is clicked
        if (this.currentFilter === filter) {
            return;
        }

        // Update active button with loading state
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active', 'loading');
        });
        e.currentTarget.classList.add('active', 'loading');

        // Apply filter with slight delay for visual feedback
        setTimeout(() => {
            this.currentFilter = filter;
            this.applyFilters();

            // Remove loading state after animation completes
            setTimeout(() => {
                e.currentTarget.classList.remove('loading');
            }, 100);

            // Add animation effect
            this.animateFilterChange();
        }, 150);
    }

    handleViewToggle(e) {
        const view = e.currentTarget.dataset.view;

        // Update active button
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        e.currentTarget.classList.add('active');

        // Apply view
        this.currentView = view;
        this.applyView();
    }

    handleSearch(e) {
        this.searchTerm = e.target.value.toLowerCase();
        const clearBtn = document.getElementById('clearSearch');

        if (this.searchTerm) {
            clearBtn.style.display = 'block';
        } else {
            clearBtn.style.display = 'none';
        }

        this.applyFilters();
    }

    clearSearch() {
        const searchInput = document.getElementById('gallerySearch');
        const clearBtn = document.getElementById('clearSearch');

        searchInput.value = '';
        this.searchTerm = '';
        clearBtn.style.display = 'none';

        this.applyFilters();
    }

    applyFilters() {
        const photoGrid = document.getElementById('photoGrid');
        const photoItems = Array.from(document.querySelectorAll('.photo-item'));
        let visibleCount = 0;

        // First, determine which items should be visible
        const visibleItems = [];
        const hiddenItems = [];

        photoItems.forEach((item) => {
            const category = item.dataset.category;
            const caption = item.dataset.caption.toLowerCase();

            let shouldShow = true;

            // Apply category filter
            if (this.currentFilter !== 'all' && category !== this.currentFilter) {
                shouldShow = false;
            }

            // Apply search filter
            if (this.searchTerm && !caption.includes(this.searchTerm)) {
                shouldShow = false;
            }

            if (shouldShow) {
                visibleItems.push(item);
                visibleCount++;
            } else {
                hiddenItems.push(item);
            }
        });

        // Reorder DOM: visible items first, then hidden items
        this.reorderItems(photoGrid, visibleItems, hiddenItems);

        this.updateCounter(visibleCount);
        this.updateImagesList();
        this.toggleEmptyState(visibleCount === 0);

        // Scroll smoothly to the top of the gallery
        if (visibleCount > 0) {
            this.scrollToGallery();
        }
    }

    reorderItems(container, visibleItems, hiddenItems) {
        // Create document fragment for better performance
        const fragment = document.createDocumentFragment();

        // Add visible items first with staggered animation
        visibleItems.forEach((item, index) => {
            item.classList.remove('filtered-out');
            // Add reorder animation class
            item.classList.add('reordering');
            item.style.animationDelay = `${index * 0.05}s`;
            fragment.appendChild(item);
        });

        // Add hidden items after visible ones
        hiddenItems.forEach((item) => {
            item.classList.add('filtered-out');
            item.classList.remove('reordering');
            fragment.appendChild(item);
        });

        // Clear container and append reordered items
        container.innerHTML = '';
        container.appendChild(fragment);

        // Reapply current view after reordering
        if (this.currentView === 'masonry') {
            this.reapplyMasonryLayout();
        }

        // Remove animation classes after animation completes
        setTimeout(() => {
            visibleItems.forEach(item => {
                item.classList.remove('reordering');
                item.style.animationDelay = '';
            });
        }, (visibleItems.length * 50) + 500);
    }

    scrollToGallery() {
        const gallerySection = document.querySelector('.gallery-section');
        if (gallerySection) {
            const headerHeight = 100; // Adjust based on your header height
            const targetPosition = gallerySection.offsetTop - headerHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }

    applyView() {
        const grid = document.getElementById('photoGrid');

        if (this.currentView === 'masonry') {
            grid.classList.add('masonry');
            // Force reflow for masonry layout
            this.reapplyMasonryLayout();
        } else {
            grid.classList.remove('masonry');
        }

        // Add transition effect
        grid.style.opacity = '0.7';
        setTimeout(() => {
            grid.style.opacity = '1';
        }, 200);
    }

    reapplyMasonryLayout() {
        const grid = document.getElementById('photoGrid');
        if (grid.classList.contains('masonry')) {
            // Reset column layout
            grid.style.columnCount = '';
            grid.style.columnGap = '';

            // Reapply masonry styles based on screen size
            if (window.innerWidth > 1200) {
                grid.style.columnCount = '4';
            } else if (window.innerWidth > 992) {
                grid.style.columnCount = '3';
            } else if (window.innerWidth > 768) {
                grid.style.columnCount = '2';
            } else {
                grid.style.columnCount = '1';
            }
            grid.style.columnGap = '1.5rem';
        }
    }

    animateFilterChange() {
        // This method is now integrated into reorderItems
        // but we can keep it for any additional filter change animations
        const galleryGrid = document.getElementById('photoGrid');

        // Add a subtle shake effect to the container to indicate change
        galleryGrid.style.transform = 'translateX(2px)';
        setTimeout(() => {
            galleryGrid.style.transform = 'translateX(-2px)';
        }, 100);
        setTimeout(() => {
            galleryGrid.style.transform = 'translateX(0)';
        }, 200);
    }

    updateCounter(count = null) {
        const counterElement = document.getElementById('visibleCount');
        if (counterElement) {
            if (count !== null) {
                counterElement.textContent = count;
            } else {
                const visibleItems = document.querySelectorAll('.photo-item:not(.filtered-out)');
                counterElement.textContent = visibleItems.length;
            }
        }
    }

    updateImagesList() {
        this.filteredImages = Array.from(document.querySelectorAll('.photo-item:not(.filtered-out)'));
    }

    toggleEmptyState(show) {
        const emptyState = document.getElementById('emptyState');
        const photoGrid = document.getElementById('photoGrid');

        if (emptyState && photoGrid) {
            if (show) {
                emptyState.style.display = 'block';
                photoGrid.style.display = 'none';
            } else {
                emptyState.style.display = 'none';
                photoGrid.style.display = 'grid';
            }
        }
    }

    resetFilters() {
        // Reset filter to 'all'
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector('.filter-btn[data-filter="all"]').classList.add('active');

        // Clear search
        this.clearSearch();

        // Reset current filter
        this.currentFilter = 'all';

        // Apply filters
        this.applyFilters();
    }

    openLightbox(e) {
        const photoItem = e.currentTarget;
        const img = photoItem.querySelector('.gallery-image');
        const caption = photoItem.dataset.caption;
        const category = photoItem.dataset.category;

        // Find current image index in filtered list
        this.currentImageIndex = this.filteredImages.findIndex(item => item === photoItem);

        // Update lightbox content
        this.updateLightboxContent(img.src, img.alt, caption, category);

        // Show lightbox
        const lightbox = document.getElementById('lightboxOverlay');
        lightbox.classList.add('active');

        // Prevent body scroll
        document.body.style.overflow = 'hidden';

        // Update navigation buttons
        this.updateNavigationButtons();
    }

    closeLightbox() {
        const lightbox = document.getElementById('lightboxOverlay');
        lightbox.classList.remove('active');

        // Restore body scroll
        document.body.style.overflow = '';
    }

    updateLightboxContent(src, alt, caption, category) {
        const lightboxImg = document.getElementById('lightboxImage');
        const lightboxCaption = document.getElementById('lightboxCaption');
        const lightboxCategory = document.getElementById('lightboxCategory');
        const imageCounter = document.getElementById('imageCounter');

        if (lightboxImg) lightboxImg.src = src;
        if (lightboxImg) lightboxImg.alt = alt;
        if (lightboxCaption) lightboxCaption.textContent = caption || 'No caption available';
        if (lightboxCategory) lightboxCategory.textContent = this.getCategoryDisplayName(category);
        if (imageCounter) imageCounter.textContent = `${this.currentImageIndex + 1} / ${this.filteredImages.length}`;
    }

    getCategoryDisplayName(category) {
        const categoryNames = {
            'sports': 'Sports',
            'history': 'History',
            'buildings': 'Buildings',
            'facilities': 'Facilities',
            'others': 'Others'
        };
        return categoryNames[category] || category;
    }

    navigateToImage(direction) {
        if (this.filteredImages.length === 0) return;

        if (direction === 'next') {
            this.currentImageIndex = (this.currentImageIndex + 1) % this.filteredImages.length;
        } else {
            this.currentImageIndex = (this.currentImageIndex - 1 + this.filteredImages.length) % this.filteredImages.length;
        }

        const currentItem = this.filteredImages[this.currentImageIndex];
        const img = currentItem.querySelector('.gallery-image');
        const caption = currentItem.dataset.caption;
        const category = currentItem.dataset.category;

        this.updateLightboxContent(img.src, img.alt, caption, category);
        this.updateNavigationButtons();

        // Add transition effect
        const lightboxImg = document.getElementById('lightboxImage');
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.style.opacity = '1';
        }, 150);
    }

    updateNavigationButtons() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (prevBtn) {
            prevBtn.disabled = this.filteredImages.length <= 1;
        }
        if (nextBtn) {
            nextBtn.disabled = this.filteredImages.length <= 1;
        }
    }

    bindLightboxEvents() {
        // Close button
        const closeBtn = document.getElementById('lightboxClose');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeLightbox());
        }

        // Navigation buttons
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.navigateToImage('prev'));
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.navigateToImage('next'));
        }

        // Click outside to close
        const lightboxOverlay = document.getElementById('lightboxOverlay');
        if (lightboxOverlay) {
            lightboxOverlay.addEventListener('click', (e) => {
                if (e.target === lightboxOverlay) {
                    this.closeLightbox();
                }
            });
        }
    }

    handleKeyboard(e) {
        const lightbox = document.getElementById('lightboxOverlay');
        if (!lightbox.classList.contains('active')) return;

        switch (e.key) {
            case 'Escape':
                this.closeLightbox();
                break;
            case 'ArrowLeft':
                this.navigateToImage('prev');
                break;
            case 'ArrowRight':
                this.navigateToImage('next');
                break;
        }
    }

    loadMore() {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        const spinner = loadMoreBtn.querySelector('.loading-spinner');

        // Show loading state
        loadMoreBtn.disabled = true;
        spinner.style.display = 'inline-block';

        // Simulate loading more images (you would implement actual loading here)
        setTimeout(() => {
            loadMoreBtn.disabled = false;
            spinner.style.display = 'none';

            // Hide load more button if no more images
            loadMoreBtn.style.display = 'none';
        }, 1500);
    }

    // Utility method for smooth scrolling
    smoothScrollTo(element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    // Method to handle responsive masonry layout
    handleResponsiveLayout() {
        if (this.currentView === 'masonry') {
            this.reapplyMasonryLayout();
        }
    }
}

// Initialize gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const gallery = new PhotoGallery();

    // Handle window resize for responsive layout
    window.addEventListener('resize', () => {
        gallery.handleResponsiveLayout();
    });

    // Lazy loading for images
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('.gallery-image[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // Add touch support for mobile devices
    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });

    document.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });

    function handleSwipe() {
        const lightbox = document.getElementById('lightboxOverlay');
        if (!lightbox.classList.contains('active')) return;

        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                gallery.navigateToImage('next');
            } else {
                // Swipe right - previous image
                gallery.navigateToImage('prev');
            }
        }
    }
});

// Export for potential use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PhotoGallery;
}