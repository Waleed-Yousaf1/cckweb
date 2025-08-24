// navbar.js

// Elements
const hamburgerBtn = document.getElementById('hamburgerBtn');
const navOverlay   = document.getElementById('navOverlay');
const mobileNav    = document.querySelector('.mobile-nav');
const submenuPanels = document.querySelectorAll('.submenu-panel');
const mainMenu     = document.querySelector('.main-menu');
const siteHeader   = document.querySelector('.site-header');

// Helper: close all desktop submenus
function closeAllSubmenus() {
  submenuPanels.forEach(el => el.classList.remove('open'));
}

// —— SCROLL-BASED HEADER BACKGROUND ——
function handleHeaderScroll() {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  
  if (scrollTop > 50) {
    siteHeader.classList.add('scrolled');
  } else {
    siteHeader.classList.remove('scrolled');
  }
}

// Add scroll event listener
window.addEventListener('scroll', handleHeaderScroll);

// —— DESKTOP OVERLAY TOGGLE ——
function toggleOverlay() {
  if (navOverlay.classList.contains('open')) {
    navOverlay.classList.remove('open');
    hamburgerBtn.classList.remove('open');
    closeAllSubmenus();
  } else {
    navOverlay.classList.add('open');
    hamburgerBtn.classList.add('open');
    closeAllSubmenus();
  }
}

// —— MOBILE NAV TOGGLE ——
function toggleMobileNav() {
  const isOpen = mobileNav.classList.contains('open');
  
  if (isOpen) {
    // Closing animation
    mobileNav.classList.remove('open');
    hamburgerBtn.classList.remove('open');
  } else {
    // Opening animation
    mobileNav.classList.add('open');
    hamburgerBtn.classList.add('open');
  }
}

// Close mobile nav with animation
function closeMobileNav() {
  mobileNav.classList.remove('open');
  hamburgerBtn.classList.remove('open');
  
  // Close all open submenus
  document.querySelectorAll('.mobile-nav .has-children.open').forEach(item => {
    item.classList.remove('open');
  });
}

// Unified hamburger behavior:
// • ≤900px → mobile accordion
// • >900px → desktop overlay
hamburgerBtn.addEventListener('click', () => {
  if (window.innerWidth <= 900) {
    toggleMobileNav();
  } else {
    toggleOverlay();
  }
});

// Click outside desktop overlay to close it
navOverlay.addEventListener('click', e => {
  if (e.target === navOverlay) {
    toggleOverlay();
  }
});

// --- Desktop submenu hover logic fix ---
let submenuCloseTimeout = null;
let currentOpenMenu = null;

function openSubmenu(item) {
  closeAllSubmenus();
  const panel = document.getElementById('submenu-' + item.dataset.menu);
  if (panel) panel.classList.add('open');
  currentOpenMenu = { item, panel };
}

function scheduleCloseSubmenu() {
  submenuCloseTimeout = setTimeout(() => {
    closeAllSubmenus();
    currentOpenMenu = null;
  }, 700);
}

function clearCloseSubmenu() {
  if (submenuCloseTimeout) {
    clearTimeout(submenuCloseTimeout);
    submenuCloseTimeout = null;
  }
}

mainMenu.querySelectorAll('.has-submenu').forEach(menuItem => {
  const submenuPanel = document.getElementById('submenu-' + menuItem.dataset.menu);
  if (!submenuPanel) return;

  menuItem.addEventListener('mouseenter', () => {
    clearCloseSubmenu();
    openSubmenu(menuItem);
  });
  menuItem.addEventListener('mouseleave', () => {
    scheduleCloseSubmenu();
  });
  submenuPanel.addEventListener('mouseenter', () => {
    clearCloseSubmenu();
  });
  submenuPanel.addEventListener('mouseleave', () => {
    scheduleCloseSubmenu();
  });
});

// —— MOBILE ACCORDION SUBMENU TOGGLE ——
document.querySelectorAll('.mobile-nav .has-children .toggle-btn')
  .forEach(btn => {
    btn.addEventListener('click', () => {
      const parentLi = btn.closest('.has-children');
      parentLi.classList.toggle('open');
    });
  });

// Optional: close mobile nav when clicking any link
mobileNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    closeMobileNav();
  });
});

// Handle window resize - close mobile nav when switching to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 900) {
    closeMobileNav();
  }
});


