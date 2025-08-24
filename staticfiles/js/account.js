// ===== ACCOUNTS PAGE JAVASCRIPT =====

document.addEventListener('DOMContentLoaded', function() {
    // Initialize page animations
    initializeAnimations();

    // Add keyboard support for modals
    document.addEventListener('keydown', handleKeydown);

    // Add click outside to close modal functionality
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                hideAllModals();
            }
        });
    });
});

// ===== MODAL FUNCTIONS =====

function showLogoutModal() {
    const modal = document.getElementById('logoutModal');
    if (modal) {
        modal.classList.add('show');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // Focus on cancel button for accessibility
        setTimeout(() => {
            const cancelBtn = modal.querySelector('.btn-secondary');
            if (cancelBtn) cancelBtn.focus();
        }, 100);
    }
}

function hideLogoutModal() {
    const modal = document.getElementById('logoutModal');
    if (!modal) return;

    // first remove the class so your fade-out CSS (if any) still applies
    modal.classList.remove('show');

    // immediately hide it
    modal.style.display = 'none';
    document.body.style.overflow = '';
}


function showEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        modal.classList.add('show');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // Focus on first input for better UX
        setTimeout(() => {
            const firstInput = modal.querySelector('input');
            if (firstInput) firstInput.focus();
        }, 100);
    }
}

function hideEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }, 200);
    }
}

function showChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    if (modal) {
        modal.classList.add('show');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // Focus on first input
        setTimeout(() => {
            const firstInput = modal.querySelector('input');
            if (firstInput) firstInput.focus();
        }, 100);
    }
}

function hideChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }, 200);
    }
}

function hideAllModals() {
    hideLogoutModal();
    hideEditProfileModal();
    hideChangePasswordModal();
}

// ===== UTILITY FUNCTIONS =====

function handleKeydown(e) {
    // Close modal on Escape key
    if (e.key === 'Escape') {
        hideAllModals();
    }
}

function initializeAnimations() {
    // Add entrance animations to elements
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.stat-card, .action-card');
    animatedElements.forEach((el, index) => {
        // Set initial state
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = `all 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.1}s`;

        observer.observe(el);
    });
}

// ===== FORM HANDLING =====

// Handle profile form submission (you'll need to connect this to your Django views)
function handleProfileUpdate() {
    const form = document.querySelector('.profile-form');
    if (!form) return;

    // Add your AJAX form submission logic here
    console.log('Profile update functionality - connect to Django view');

    // Show success message (example)
    showNotification('Profile updated successfully!', 'success');
    hideEditProfileModal();
}

// Handle password change form submission
function handlePasswordChange() {
    const form = document.querySelector('.password-form');
    if (!form) return;

    const currentPassword = form.querySelector('input[type="password"]:nth-child(1)');
    const newPassword = form.querySelector('input[type="password"]:nth-child(2)');
    const confirmPassword = form.querySelector('input[type="password"]:nth-child(3)');

    // Basic client-side validation
    if (newPassword && confirmPassword && newPassword.value !== confirmPassword.value) {
        showNotification('New passwords do not match!', 'error');
        return;
    }

    // Add your AJAX form submission logic here
    console.log('Password change functionality - connect to Django view');

    // Show success message (example)
    showNotification('Password updated successfully!', 'success');
    hideChangePasswordModal();
}

// ===== NOTIFICATION SYSTEM =====

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
        z-index: 1001;
        animation: slideInRight 0.3s ease-out;
        max-width: 400px;
        font-family: 'Inter', sans-serif;
    `;

    // Add to page
    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// ===== ENHANCED INTERACTIONS =====

// Add hover effects to action cards
document.addEventListener('DOMContentLoaded', function() {
    const actionCards = document.querySelectorAll('.action-card');

    actionCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const icon = this.querySelector('.action-icon');
            if (icon) {
                icon.style.transform = 'scale(1.1) rotate(5deg)';
            }
        });

        card.addEventListener('mouseleave', function() {
            const icon = this.querySelector('.action-icon');
            if (icon) {
                icon.style.transform = 'scale(1) rotate(0deg)';
            }
        });
    });
});

// Add CSS for notification animations
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }

    .notification-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
    }

    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.2s ease;
    }

    .notification-close:hover {
        background: rgba(255, 255, 255, 0.2);
    }

    .action-icon {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
    }
`;

document.head.appendChild(notificationStyles);

// ===== ACCESSIBILITY IMPROVEMENTS =====

// Trap focus within modals
function trapFocus(modal) {
    const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    modal.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    lastElement.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastElement) {
                    firstElement.focus();
                    e.preventDefault();
                }
            }
        }
    });
}

// Apply focus trapping to all modals when they open
const originalShowFunctions = {
    showLogoutModal: showLogoutModal,
    showEditProfileModal: showEditProfileModal,
    showChangePasswordModal: showChangePasswordModal
};

// Override show functions to include focus trapping
window.showLogoutModal = function() {
    originalShowFunctions.showLogoutModal();
    setTimeout(() => trapFocus(document.getElementById('logoutModal')), 100);
};

window.showEditProfileModal = function() {
    originalShowFunctions.showEditProfileModal();
    setTimeout(() => trapFocus(document.getElementById('editProfileModal')), 100);
};

window.showChangePasswordModal = function() {
    originalShowFunctions.showChangePasswordModal();
    setTimeout(() => trapFocus(document.getElementById('changePasswordModal')), 100);
};



