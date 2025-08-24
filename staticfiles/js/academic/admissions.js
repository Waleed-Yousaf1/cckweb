document.addEventListener("DOMContentLoaded", () => {
  // Intersection Observer for step animations
  const observerOptions = {
    threshold: 0.2,
    rootMargin: "0px 0px -100px 0px",
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Add a small delay for each step to create a staggered effect
        const stepNumber = entry.target.getAttribute("data-step")
        const delay = stepNumber ? (Number.parseInt(stepNumber) - 1) * 150 : 0

        setTimeout(() => {
          entry.target.classList.add("animate-in")
        }, delay)

        // Stop observing once animated
        observer.unobserve(entry.target)
      }
    })
  }, observerOptions)

  // Observe all step items
  const stepItems = document.querySelectorAll(".step-item")
  stepItems.forEach((item) => {
    observer.observe(item)
  })

  // Add click handlers for demo buttons
  const saveBtn = document.querySelector(".btn-save")
  const submitBtn = document.querySelector(".btn-submit")

  if (saveBtn) {
    saveBtn.addEventListener("click", (e) => {
      e.preventDefault()
      showNotification("Form saved as draft!", "success")
    })
  }

  if (submitBtn) {
    submitBtn.addEventListener("click", (e) => {
      e.preventDefault()
      showNotification("Application submitted successfully!", "success")
    })
  }

  // Portal link click tracking
  const portalLink = document.querySelector(".portal-link")
  if (portalLink) {
    portalLink.addEventListener("click", () => {
      // Add analytics or tracking here if needed
      console.log("Portal link clicked")
    })
  }

  // Smooth scrolling for any internal links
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

  // Add hover effects for step items
  stepItems.forEach((item) => {
    item.addEventListener("mouseenter", function () {
      this.style.transform = "scale(1.02)"
    })

    item.addEventListener("mouseleave", function () {
      this.style.transform = "scale(1)"
    })
  })

  // Progress indicator
  function updateProgress() {
    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight - windowHeight
    const scrollTop = window.pageYOffset
    const progress = (scrollTop / documentHeight) * 100

    // You can use this progress value to show a progress bar if needed
    console.log("Reading progress:", Math.round(progress) + "%")
  }

  window.addEventListener("scroll", updateProgress)

  // Notification system
  function showNotification(message, type = "info") {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll(".notification")
    existingNotifications.forEach((notification) => notification.remove())

    // Create notification element
    const notification = document.createElement("div")
    notification.className = `notification notification-${type}`
    notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `

    // Add styles
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === "success" ? "#10b981" : "#3b82f6"};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
        `

    // Add to page
    document.body.appendChild(notification)

    // Close button functionality
    const closeBtn = notification.querySelector(".notification-close")
    closeBtn.addEventListener("click", () => {
      notification.style.animation = "slideOutRight 0.3s ease"
      setTimeout(() => notification.remove(), 300)
    })

    // Auto remove after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.animation = "slideOutRight 0.3s ease"
        setTimeout(() => notification.remove(), 300)
      }
    }, 3000)
  }

  // Add CSS animations for notifications
  const style = document.createElement("style")
  style.textContent = `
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

        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }

        .notification-content {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
        }

        .notification-close {
            background: none;
            border: none;
            color: white;
            font-size: 18px;
            cursor: pointer;
            padding: 0;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .notification-close:hover {
            opacity: 0.8;
        }
    `
  document.head.appendChild(style)

  // Keyboard navigation support
  document.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      // Ensure proper tab navigation through steps
      const focusableElements = document.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])')
      // Add visual focus indicators if needed
    }
  })

  // Print functionality for the final step
  const printElements = document.querySelectorAll(".print-icon")
  printElements.forEach((element) => {
    element.parentElement.addEventListener("click", () => {
      showNotification("Remember to print your roll number slip a week before the test!", "info")
    })
  })
})
