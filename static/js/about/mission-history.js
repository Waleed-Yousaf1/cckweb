// Mission & History Page JavaScript
document.addEventListener("DOMContentLoaded", () => {
  // Check if mission history section exists on this page
  const missionSection = document.querySelector(".mission-history-section")
  if (!missionSection) return

  // Check if Intersection Observer is supported
  if (!("IntersectionObserver" in window)) {
    // Fallback: show all animations immediately
    const animateElements = document.querySelectorAll(".animate-from-left, .animate-from-right, .animate-from-bottom")
    animateElements.forEach((element) => {
      element.classList.add("show-immediately")
    })
    return
  }

  // Intersection Observer configuration
  const observerOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px",
  }

  // Create the observer for directional animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const element = entry.target
        const delay = element.getAttribute("data-delay") || 0

        setTimeout(() => {
          element.classList.add("animate-visible")
        }, Number.parseInt(delay))

        observer.unobserve(element)
      }
    })
  }, observerOptions)

  // Observe all directional animation elements
  const directionalElements = document.querySelectorAll(".animate-from-left, .animate-from-right, .animate-from-bottom")
  directionalElements.forEach((element) => {
    observer.observe(element)
  })

  // Stats counter animation for excellence section
  const animateStats = () => {
    const statNumbers = document.querySelectorAll(".stat-number")

    statNumbers.forEach((stat) => {
      const finalNumber = stat.textContent
      const isPlus = finalNumber.includes("+")

      let targetNumber
      if (isPlus) {
        targetNumber = Number.parseInt(finalNumber.replace("+", ""))
      } else {
        targetNumber = Number.parseInt(finalNumber)
      }

      let currentNumber = 0
      const increment = targetNumber / 100
      const timer = setInterval(() => {
        currentNumber += increment
        if (currentNumber >= targetNumber) {
          currentNumber = targetNumber
          clearInterval(timer)
        }

        const displayNumber = Math.floor(currentNumber)
        if (isPlus) {
          stat.textContent = displayNumber + "+"
        } else {
          stat.textContent = displayNumber
        }
      }, 20)
    })
  }

  // Trigger stats animation when excellence section becomes visible
  const excellenceSection = document.querySelector(".excellence-section")
  if (excellenceSection) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTimeout(animateStats, 800)
            statsObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.5 },
    )

    statsObserver.observe(excellenceSection)
  }

  // Enhanced hover effects for pillar cards
  const pillars = document.querySelectorAll(".pillar")
  pillars.forEach((pillar) => {
    pillar.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-8px) scale(1.02)"
      this.style.boxShadow = "0 12px 40px rgba(0, 0, 0, 0.15)"
    })

    pillar.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0) scale(1)"
      this.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.08)"
    })
  })

  // Enhanced hover effects for stat cards
  const statCards = document.querySelectorAll(".stat-card")
  statCards.forEach((card) => {
    card.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-8px) scale(1.02)"
      this.style.boxShadow = "0 12px 40px rgba(0, 0, 0, 0.15)"
    })

    card.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0) scale(1)"
      this.style.boxShadow = "0 8px 30px rgba(0, 0, 0, 0.12)"
    })
  })

  // Timeline item animations
  const timelineItems = document.querySelectorAll(".timeline-item")
  const timelineObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1"
          entry.target.style.transform = "translateX(0)"
          timelineObserver.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.3 },
  )

  timelineItems.forEach((item, index) => {
    item.style.opacity = "0"
    item.style.transform = "translateX(-30px)"
    item.style.transition = `all 0.6s ease ${index * 0.2}s`
    timelineObserver.observe(item)
  })

  // Smooth scroll for anchor links
  const anchorLinks = document.querySelectorAll('a[href^="#"]')
  anchorLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      const href = this.getAttribute("href")
      if (href.startsWith("#")) {
        e.preventDefault()
        const targetId = href.substring(1)
        const targetElement = document.getElementById(targetId)

        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
        }
      }
    })
  })

  // Add performance optimization for animations
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

  if (prefersReducedMotion.matches) {
    // If user prefers reduced motion, show all content immediately
    const allAnimatedElements = document.querySelectorAll(
      ".animate-from-left, .animate-from-right, .animate-from-bottom",
    )
    allAnimatedElements.forEach((element) => {
      element.classList.add("show-immediately")
    })
  }
})

document.addEventListener('DOMContentLoaded', () => {
document
  .querySelectorAll('.carousel__thumbnails label')
  .forEach(label => {
    const targetId = label.getAttribute('for');
    const radio    = document.getElementById(targetId);
    label.addEventListener('click', e => {
      e.preventDefault();    // ← stops the focus+scroll
      radio.checked = true;  // ← still switches the slide
    });
  });
});