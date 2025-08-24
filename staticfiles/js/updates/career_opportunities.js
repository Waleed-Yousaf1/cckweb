// Enhanced Scroll Animations for Career Opportunities Page
document.addEventListener("DOMContentLoaded", () => {
  // Initialize all functionality
  initializeJobCards()
  initializeDeadlineCountdown()
  initializeEnhancedScrollAnimations()
  initializeSmoothScrolling()
  initializeProgressIndicator()

  // Enhanced Scroll Animations System
  function initializeEnhancedScrollAnimations() {
    // Create comprehensive animation observer
    const observerOptions = {
      threshold: [0, 0.1, 0.3, 0.5, 0.7, 1],
      rootMargin: '0px 0px -10% 0px'
    }

    const animationObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const element = entry.target
        const animationType = element.dataset.animation || 'fadeInUp'
        const delay = parseInt(element.dataset.delay) || 0
        
        if (entry.isIntersecting && entry.intersectionRatio >= 0.1) {
          // Add delay if specified
          setTimeout(() => {
            element.classList.add('animate-in', `animate-${animationType}`)
            
            // Trigger any specific animations for this element type
            triggerSpecificAnimations(element)
            
            // Unobserve after animation to improve performance
            animationObserver.unobserve(element)
          }, delay)
        }
      })
    }, observerOptions)

    // Auto-detect and setup animation targets
    setupAnimationTargets(animationObserver)
    
    // Setup staggered animations for grids
    setupStaggeredAnimations()
    
    // Setup scroll-triggered counters
    setupScrollCounters()
    
    // Setup parallax effects
    setupParallaxEffects()
  }

  function setupAnimationTargets(observer) {
    // Define animation mappings for different elements
    const animationMap = {
      '.career-overview': { animation: 'fadeInUp', delay: 200 },
      '.highlight-item': { animation: 'fadeInUp', delay: 0, stagger: 150 },
      '.job-card': { animation: 'slideInLeft', delay: 0, stagger: 100 },
      '.benefit-card': { animation: 'fadeInScale', delay: 0, stagger: 120 },
      '.step-item': { animation: 'slideInRight', delay: 0, stagger: 200 },
      '.contact-card': { animation: 'fadeInUp', delay: 0, stagger: 100 },
      '.document-category': { animation: 'slideInUp', delay: 0, stagger: 150 },
      '.section-title': { animation: 'fadeInDown', delay: 100 },
      '.cta-section': { animation: 'fadeInScale', delay: 300 },
      '.no-jobs': { animation: 'bounceIn', delay: 200 }
    }

    // Apply animations to elements
    Object.entries(animationMap).forEach(([selector, config]) => {
      const elements = document.querySelectorAll(selector)
      
      elements.forEach((element, index) => {
        // Add base animation class
        element.classList.add('animate-target')
        
        // Set animation type
        element.dataset.animation = config.animation
        
        // Calculate staggered delay
        const baseDelay = config.delay || 0
        const staggerDelay = config.stagger ? index * config.stagger : 0
        element.dataset.delay = baseDelay + staggerDelay
        
        // Observe element
        observer.observe(element)
      })
    })

    // Special handling for benefit highlights
    const benefitHighlight = document.querySelector('.benefit-card.highlight')
    if (benefitHighlight) {
      benefitHighlight.dataset.animation = 'pulseGlow'
      benefitHighlight.dataset.delay = '400'
    }
  }

  function setupStaggeredAnimations() {
    // Enhanced staggered animations for grids
    const grids = [
      { selector: '.highlights-grid .highlight-item', stagger: 150 },
      { selector: '.benefits-grid .benefit-card', stagger: 120 },
      { selector: '.jobs-grid .job-card', stagger: 100 },
      { selector: '.contact-grid .contact-card', stagger: 100 }
    ]

    grids.forEach(({ selector, stagger }) => {
      const items = document.querySelectorAll(selector)
      items.forEach((item, index) => {
        const currentDelay = parseInt(item.dataset.delay) || 0
        item.dataset.delay = currentDelay + (index * stagger)
      })
    })
  }

  function setupScrollCounters() {
    // Animated counters for statistics (if you add them later)
    const counterElements = document.querySelectorAll('[data-counter]')
    
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const element = entry.target
          const target = parseInt(element.dataset.counter)
          const duration = parseInt(element.dataset.duration) || 2000
          
          animateCounter(element, 0, target, duration)
          counterObserver.unobserve(element)
        }
      })
    }, { threshold: 0.5 })

    counterElements.forEach(el => counterObserver.observe(el))
  }

  function animateCounter(element, start, end, duration) {
    const startTime = performance.now()
    const range = end - start

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)
      const current = Math.floor(start + (range * easeOutQuart))
      
      element.textContent = current.toLocaleString()
      
      if (progress < 1) {
        requestAnimationFrame(updateCounter)
      }
    }
    
    requestAnimationFrame(updateCounter)
  }

  function setupParallaxEffects() {
    const parallaxElements = document.querySelectorAll('[data-parallax]')
    
    if (parallaxElements.length === 0) return

    let ticking = false

    function updateParallax() {
      const scrolled = window.pageYOffset
      const rate = scrolled * -0.5

      parallaxElements.forEach((element) => {
        const speed = element.dataset.parallax || 0.5
        const yPos = -(scrolled * speed)
        element.style.transform = `translateY(${yPos}px)`
      })

      ticking = false
    }

    function requestTick() {
      if (!ticking) {
        requestAnimationFrame(updateParallax)
        ticking = true
      }
    }

    window.addEventListener('scroll', requestTick, { passive: true })
  }

  function triggerSpecificAnimations(element) {
    // Job card specific animations
    if (element.classList.contains('job-card')) {
      // Animate job card children
      const title = element.querySelector('.job-title')
      const meta = element.querySelector('.job-meta')
      const summary = element.querySelector('.job-summary')
      
      if (title) {
        setTimeout(() => title.classList.add('animate-in', 'animate-fadeInLeft'), 100)
      }
      if (meta) {
        setTimeout(() => meta.classList.add('animate-in', 'animate-fadeInRight'), 200)
      }
      if (summary) {
        setTimeout(() => summary.classList.add('animate-in', 'animate-fadeInUp'), 300)
      }
    }

    // Benefit card glow effect
    if (element.classList.contains('benefit-card') && element.classList.contains('highlight')) {
      setTimeout(() => {
        element.classList.add('glow-pulse')
      }, 500)
    }

    // Step item number animation
    if (element.classList.contains('step-item')) {
      const stepNumber = element.querySelector('.step-number')
      if (stepNumber) {
        setTimeout(() => {
          stepNumber.classList.add('animate-in', 'animate-bounceIn')
        }, 200)
      }
    }
  }

  function initializeProgressIndicator() {
    // Reading progress indicator
    const progressBar = document.createElement('div')
    progressBar.className = 'scroll-progress'
    progressBar.innerHTML = '<div class="scroll-progress-bar"></div>'
    document.body.appendChild(progressBar)

    const progressBarFill = progressBar.querySelector('.scroll-progress-bar')

    function updateProgress() {
      const scrolled = window.pageYOffset
      const maxHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = (scrolled / maxHeight) * 100
      
      progressBarFill.style.width = `${Math.min(progress, 100)}%`
    }

    window.addEventListener('scroll', updateProgress, { passive: true })
    updateProgress() // Initial call
  }

  // Reveal animation on scroll for text content
  function initializeTextRevealAnimations() {
    const textElements = document.querySelectorAll('.overview-text, .benefit-card p, .step-content p')
    
    const textObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('text-reveal')
          textObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.1 })

    textElements.forEach(el => {
      el.classList.add('text-reveal-target')
      textObserver.observe(el)
    })
  }

  // Initialize text reveal animations
  initializeTextRevealAnimations()

  // Existing functions (keeping your original functionality)
  function initializeJobCards() {
    const expandBtns = document.querySelectorAll(".expand-btn")
    expandBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation()
        const jobId = btn.closest(".job-card").dataset.jobId
        window.toggleJobDetails(jobId)
      })
    })

    const jobCards = document.querySelectorAll(".job-card")
    jobCards.forEach((card) => {
      card.addEventListener("click", () => {
        const jobId = card.dataset.jobId
        const details = document.getElementById(`jobDetails${jobId}`)
        if (details && details.style.display === "none") {
          window.toggleJobDetails(jobId)
        }
      })
    })
  }

  window.toggleJobDetails = (jobId) => {
    const details = document.getElementById(`jobDetails${jobId}`)
    const expandBtn = document.querySelector(`[data-job-id="${jobId}"] .expand-btn`)
    const expandIcon = expandBtn.querySelector(".expand-icon")

    if (details.style.display === "none" || !details.style.display) {
      details.style.display = "block"
      expandBtn.classList.add("expanded")
      expandIcon.textContent = "×"
      
      // Enhanced animation for job details
      setTimeout(() => {
        details.classList.add('job-details-open')
      }, 10)
    } else {
      details.classList.remove('job-details-open')
      expandBtn.classList.remove("expanded")
      expandIcon.textContent = "+"

      setTimeout(() => {
        details.style.display = "none"
      }, 300)
    }
  }

  function initializeDeadlineCountdown() {
    const countdownElement = document.getElementById("deadlineCountdown")
    if (!countdownElement) return

    const deadlineDate = new Date("2025-05-16T23:59:59")

    function updateCountdown() {
      const now = new Date()
      const timeLeft = deadlineDate - now

      if (timeLeft <= 0) {
        countdownElement.innerHTML = "Application deadline has passed"
        countdownElement.style.color = "#dc2626"
        return
      }

      const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24))
      const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60))

      let countdownText = ""
      if (days > 0) {
        countdownText = `${days} day${days !== 1 ? "s" : ""}, ${hours} hour${hours !== 1 ? "s" : ""} remaining`
      } else if (hours > 0) {
        countdownText = `${hours} hour${hours !== 1 ? "s" : ""}, ${minutes} minute${minutes !== 1 ? "s" : ""} remaining`
      } else {
        countdownText = `${minutes} minute${minutes !== 1 ? "s" : ""} remaining`
      }

      countdownElement.innerHTML = countdownText

      if (days <= 7) {
        countdownElement.style.color = "#dc2626"
      } else if (days <= 30) {
        countdownElement.style.color = "#f59e0b"
      } else {
        countdownElement.style.color = "#059669"
      }
    }

    updateCountdown()
    setInterval(updateCountdown, 60000)
  }

  function initializeSmoothScrolling() {
    window.scrollToApplication = () => {
      const applicationSection = document.getElementById("applicationSection")
      if (applicationSection) {
        applicationSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        e.preventDefault()
        const target = document.querySelector(this.getAttribute("href"))
        if (target) {
          target.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
        }
      })
    })
  }

  // Keep all your existing share functionality and other features...
  window.shareJob = (jobTitle) => {
    const shareModal = document.getElementById("shareModal")
    const shareUrl = document.getElementById("shareUrl")

    if (shareModal && shareUrl) {
      shareUrl.value = `${window.location.href}#${jobTitle.replace(/\s+/g, "-").toLowerCase()}`
      shareModal.style.display = "flex"
      document.body.style.overflow = "hidden"
      shareModal.dataset.jobTitle = jobTitle
    }
  }

  window.closeShareModal = () => {
    const shareModal = document.getElementById("shareModal")
    if (shareModal) {
      shareModal.style.display = "none"
      document.body.style.overflow = "auto"
    }
  }

  window.shareVia = (platform) => {
    const shareModal = document.getElementById("shareModal")
    const jobTitle = shareModal.dataset.jobTitle
    const url = encodeURIComponent(window.location.href)
    const text = encodeURIComponent(`Check out this job opportunity: ${jobTitle} at Cadet College Kohat`)

    let shareUrl = ""
    switch (platform) {
      case "whatsapp":
        shareUrl = `https://wa.me/?text=${text}%20${url}`
        break
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`
        break
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${text}`
        break
      case "linkedin":
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`
        break
    }

    if (shareUrl) {
      window.open(shareUrl, "_blank", "width=600,height=400")
      window.closeShareModal()
    }
  }

  window.copyShareLink = () => {
    const shareUrl = document.getElementById("shareUrl")
    if (shareUrl) {
      shareUrl.select()
      document.execCommand("copy")
      showNotification("Link copied to clipboard!", "success")
    }
  }

  function showNotification(message, type = "info") {
    const existingNotifications = document.querySelectorAll(".notification")
    existingNotifications.forEach((notification) => notification.remove())

    const notification = document.createElement("div")
    notification.className = `notification notification-${type}`
    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-message">${message}</span>
        <button class="notification-close">&times;</button>
      </div>
    `

    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${type === "success" ? "#10b981" : type === "info" ? "#3b82f6" : "#ef4444"};
      color: white;
      padding: 15px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      z-index: 1002;
      animation: slideInRight 0.3s ease;
      max-width: 300px;
    `

    document.body.appendChild(notification)

    const closeBtn = notification.querySelector(".notification-close")
    if (closeBtn) {
      closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        padding: 0;
        margin-left: 10px;
      `

      closeBtn.addEventListener("click", () => {
        notification.remove()
      })
    }

    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove()
      }
    }, 5000)
  }

  // Event listeners for modal
  document.addEventListener("click", (e) => {
    const shareModal = document.getElementById("shareModal")
    if (e.target === shareModal) {
      window.closeShareModal()
    }
  })

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      window.closeShareModal()
    }
  })
})