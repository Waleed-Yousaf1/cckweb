document.addEventListener("DOMContentLoaded", () => {
  // Get DOM elements
  const searchInput = document.getElementById("eventSearch")
  const statusFilter = document.getElementById("statusFilter")
  const dateFilter = document.getElementById("dateFilter")
  const eventsGrid = document.getElementById("eventsGrid")
  const loadMoreBtn = document.getElementById("loadMoreBtn")
  const navBtns = document.querySelectorAll(".nav-btn")

  // Store original events for filtering
  const allEvents = Array.from(eventsGrid.querySelectorAll(".event-card"))
  let filteredEvents = [...allEvents]
  let visibleEvents = 12
  let currentStatusFilter = "all"
  let currentDateFilter = "all"
  let currentSearchTerm = ""

  // Get event data from hidden div
  const eventData = document.getElementById("eventData")
  const eventCounts = {
    total: Number.parseInt(eventData?.dataset.total || "0"),
    upcoming: Number.parseInt(eventData?.dataset.upcoming || "0"),
    past: Number.parseInt(eventData?.dataset.past || "0"),
    cancelled: Number.parseInt(eventData?.dataset.cancelled || "0"),
  }

  // Initialize
  updateEventsDisplay()
  setupIntersectionObserver()

  // Search functionality
  if (searchInput) {
    searchInput.addEventListener("input", debounce(handleSearch, 300))
  }

  function handleSearch(e) {
    currentSearchTerm = e.target.value.toLowerCase().trim()
    applyAllFilters()
    showSearchFeedback(currentSearchTerm, filteredEvents.length)
  }

  // Filter functionality
  if (statusFilter) {
    statusFilter.addEventListener("change", handleStatusFilter)
  }

  if (dateFilter) {
    dateFilter.addEventListener("change", handleDateFilter)
  }

  function handleStatusFilter(e) {
    currentStatusFilter = e.target.value
    applyAllFilters()
    updateQuickNavActive(currentStatusFilter)
  }

  function handleDateFilter(e) {
    currentDateFilter = e.target.value
    applyAllFilters()
  }

  // Quick navigation
  navBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault()
      const filter = btn.dataset.filter
      currentStatusFilter = filter

      // Update status filter select
      if (statusFilter) {
        statusFilter.value = filter
      }

      applyAllFilters()
      updateQuickNavActive(filter)
    })
  })

  function updateQuickNavActive(activeFilter) {
    navBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === activeFilter)
    })
  }

  // Apply all filters
  function applyAllFilters() {
    let events = [...allEvents]

    // Apply status filter
    if (currentStatusFilter !== "all") {
      events = events.filter((event) => {
        return event.dataset.status === currentStatusFilter
      })
    }

    // Apply date filter
    if (currentDateFilter !== "all") {
      const today = new Date()
      events = events.filter((event) => {
        const eventDate = new Date(event.dataset.date)

        switch (currentDateFilter) {
          case "this-week":
            const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
            return eventDate >= today && eventDate <= weekFromNow
          case "this-month":
            return eventDate.getMonth() === today.getMonth() && eventDate.getFullYear() === today.getFullYear()
          case "next-month":
            const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1)
            const monthAfter = new Date(today.getFullYear(), today.getMonth() + 2, 0)
            return eventDate >= nextMonth && eventDate <= monthAfter
          default:
            return true
        }
      })
    }

    // Apply search filter
    if (currentSearchTerm) {
      events = events.filter((event) => {
        const title = event.querySelector(".event-title a").textContent.toLowerCase()
        const excerpt = event.querySelector(".event-excerpt")?.textContent.toLowerCase() || ""
        const name = event.querySelector(".event-name").textContent.toLowerCase()

        return (
          title.includes(currentSearchTerm) || excerpt.includes(currentSearchTerm) || name.includes(currentSearchTerm)
        )
      })
    }

    filteredEvents = events
    visibleEvents = 12
    updateEventsDisplay()
  }

  // Update display
  function updateEventsDisplay() {
    // Hide all events first
    allEvents.forEach((event) => {
      event.style.display = "none"
      event.style.opacity = "0"
      event.style.transform = "translateY(30px)"
    })

    // Show filtered events up to visible limit
    const eventsToShow = filteredEvents.slice(0, visibleEvents)
    eventsToShow.forEach((event, index) => {
      event.style.display = "block"

      // Animate in with delay
      setTimeout(() => {
        event.style.opacity = "1"
        event.style.transform = "translateY(0)"
        event.style.transition = "all 0.6s ease"
      }, index * 100)
    })

    // Update stats
    updateStats()

    // Update load more button
    if (loadMoreBtn) {
      if (filteredEvents.length > visibleEvents) {
        loadMoreBtn.style.display = "inline-flex"
      } else {
        loadMoreBtn.style.display = "none"
      }
    }

    // Show no results message if needed
    showNoResultsMessage(filteredEvents.length === 0)
  }

  function updateStats() {
    const totalEvents = document.getElementById("totalEvents")
    const upcomingCount = document.getElementById("upcomingCount")
    const pastCount = document.getElementById("pastCount")
    const cancelledCount = document.getElementById("cancelledCount")

    if (currentStatusFilter === "all" && !currentSearchTerm && currentDateFilter === "all") {
      // Show original counts when no filters applied
      if (totalEvents) totalEvents.textContent = eventCounts.total
      if (upcomingCount) upcomingCount.textContent = eventCounts.upcoming
      if (pastCount) pastCount.textContent = eventCounts.past
      if (cancelledCount) cancelledCount.textContent = eventCounts.cancelled
    } else {
      // Show filtered counts
      if (totalEvents) totalEvents.textContent = filteredEvents.length

      const upcomingFiltered = filteredEvents.filter((event) => event.dataset.status === "upcoming").length
      const pastFiltered = filteredEvents.filter((event) => event.dataset.status === "past").length
      const cancelledFiltered = filteredEvents.filter((event) => event.dataset.status === "cancelled").length

      if (upcomingCount) upcomingCount.textContent = upcomingFiltered
      if (pastCount) pastCount.textContent = pastFiltered
      if (cancelledCount) cancelledCount.textContent = cancelledFiltered
    }
  }

  // Load more functionality
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", handleLoadMore)
  }

  function handleLoadMore() {
    const loadingSpinner = loadMoreBtn.querySelector(".loading-spinner")

    // Show loading state
    loadingSpinner.style.display = "inline-block"
    loadMoreBtn.disabled = true

    // Simulate loading delay
    setTimeout(() => {
      visibleEvents += 6
      updateEventsDisplay()

      // Hide loading state
      loadingSpinner.style.display = "none"
      loadMoreBtn.disabled = false
    }, 500)
  }

  // Search feedback
  function showSearchFeedback(searchTerm, resultCount) {
    // Remove existing feedback
    const existingFeedback = document.querySelector(".search-feedback")
    if (existingFeedback) {
      existingFeedback.remove()
    }

    if (searchTerm) {
      const feedback = document.createElement("div")
      feedback.className = "search-feedback"
      feedback.innerHTML = `
        <p>Showing ${resultCount} result${resultCount !== 1 ? "s" : ""} for "<strong>${searchTerm}</strong>"</p>
        <button class="clear-search">Clear Search</button>
      `

      feedback.style.cssText = `
        background: #f1f5f9;
        padding: 15px 20px;
        border-radius: 8px;
        margin-bottom: 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-left: 4px solid var(--brand-blue);
      `

      const clearBtn = feedback.querySelector(".clear-search")
      clearBtn.style.cssText = `
        background: var(--brand-blue);
        color: white;
        border: none;
        padding: 6px 12px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.9rem;
      `

      clearBtn.addEventListener("click", () => {
        searchInput.value = ""
        currentSearchTerm = ""
        applyAllFilters()
        feedback.remove()
      })

      eventsGrid.parentNode.insertBefore(feedback, eventsGrid)
    }
  }

  function showNoResultsMessage(show) {
    let noResultsMsg = document.querySelector(".no-results-message")

    if (show && !noResultsMsg) {
      noResultsMsg = document.createElement("div")
      noResultsMsg.className = "no-results-message"
      noResultsMsg.innerHTML = `
        <div class="no-events">
          <div class="no-events-icon">🔍</div>
          <h3>No Events Found</h3>
          <p>Try adjusting your search terms or filters to find what you're looking for.</p>
          <button class="reset-filters-btn" onclick="resetAllFilters()">Reset All Filters</button>
        </div>
      `

      // Add styles for reset button
      const resetBtn = noResultsMsg.querySelector(".reset-filters-btn")
      if (resetBtn) {
        resetBtn.style.cssText = `
          background: var(--brand-blue);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 6px;
          cursor: pointer;
          font-family: "Source Sans Pro", sans-serif;
          font-weight: 600;
          margin-top: 15px;
        `
      }

      eventsGrid.parentNode.insertBefore(noResultsMsg, eventsGrid.nextSibling)
    } else if (!show && noResultsMsg) {
      noResultsMsg.remove()
    }
  }

  // Share modal functionality
  const shareModal = document.getElementById("shareModal")
  const modalOverlay = document.getElementById("modalOverlay")
  const modalClose = document.getElementById("modalClose")

  if (shareModal) {
    function closeModal() {
      shareModal.style.display = "none"
      document.body.style.overflow = "auto"
    }

    if (modalOverlay) modalOverlay.addEventListener("click", closeModal)
    if (modalClose) modalClose.addEventListener("click", closeModal)

    // Close modal on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && shareModal.style.display === "block") {
        closeModal()
      }
    })

    // Copy event URL
    const copyEventUrlBtn = document.getElementById("copyEventUrlBtn")
    if (copyEventUrlBtn) {
      copyEventUrlBtn.addEventListener("click", () => {
        const eventUrl = document.getElementById("eventUrl")
        if (eventUrl) {
          eventUrl.select()
          document.execCommand("copy")
          showNotification("Event link copied to clipboard!", "success")
        }
      })
    }
  }

  // Mini calendar
  function initializeMiniCalendar() {
    const miniCalendar = document.getElementById("miniCalendar")
    if (!miniCalendar) return

    const today = new Date()
    const currentMonth = today.getMonth()
    const currentYear = today.getFullYear()

    // Get events for current month
    const monthEvents = allEvents.filter((event) => {
      const eventDate = new Date(event.dataset.date)
      return eventDate.getMonth() === currentMonth && eventDate.getFullYear() === currentYear
    })

    // Create simple calendar display
    const calendarHTML = `
      <div class="calendar-header">
        <h4>${today.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h4>
      </div>
      <div class="calendar-events">
        ${monthEvents
          .slice(0, 5)
          .map(
            (event) => `
          <div class="calendar-event">
            <span class="event-date">${new Date(event.dataset.date).getDate()}</span>
            <span class="event-title">${event.querySelector(".event-title a").textContent}</span>
          </div>
        `,
          )
          .join("")}
        ${monthEvents.length === 0 ? '<p style="color: #64748b; font-size: 0.9rem; text-align: center;">No events this month</p>' : ""}
      </div>
    `

    miniCalendar.innerHTML = calendarHTML
  }

  // Initialize mini calendar
  initializeMiniCalendar()

  // Intersection Observer for animations
  function setupIntersectionObserver() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-in")
          observer.unobserve(entry.target)
        }
      })
    }, observerOptions)

    // Observe event cards
    allEvents.forEach((card) => {
      observer.observe(card)
    })
  }

  // Utility functions
  function debounce(func, wait) {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }

  function showNotification(message, type = "info") {
    // Remove existing notifications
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
      background: ${type === "success" ? "#10b981" : "#3b82f6"};
      color: white;
      padding: 15px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      z-index: 1001;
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
    }, 3000)
  }

  // Global reset function
  window.resetAllFilters = () => {
    // Reset all filter states
    currentStatusFilter = "all"
    currentDateFilter = "all"
    currentSearchTerm = ""

    // Reset form elements
    if (searchInput) searchInput.value = ""
    if (statusFilter) statusFilter.value = "all"
    if (dateFilter) dateFilter.value = "all"

    // Update UI
    updateQuickNavActive("all")
    applyAllFilters()

    // Remove search feedback
    const existingFeedback = document.querySelector(".search-feedback")
    if (existingFeedback) {
      existingFeedback.remove()
    }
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

    .calendar-header h4 {
      margin: 0 0 15px 0;
      color: var(--brand-dark);
      font-size: 1.1rem;
    }
    .calendar-events {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .calendar-event {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px;
      background: #f8fafc;
      border-radius: 6px;
      font-size: 0.9rem;
    }
    .event-date {
      background: var(--brand-blue);
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: 600;
      flex-shrink: 0;
    }
    .event-title {
      color: #374151;
      font-weight: 500;
    }
  `
  document.head.appendChild(style)
})

// Global functions for inline event handlers
function addToCalendar(title, date, description) {
  const startDate = new Date(date)
  const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000) // 2 hours later

  const formatDate = (date) => {
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"
  }

  const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    title,
  )}&dates=${formatDate(startDate)}/${formatDate(endDate)}&details=${encodeURIComponent(description)}`

  window.open(calendarUrl, "_blank")
}

function shareEvent(title, url) {
  const shareModal = document.getElementById("shareModal")
  const eventUrl = document.getElementById("eventUrl")

  if (shareModal && eventUrl) {
    eventUrl.value = window.location.origin + url
    shareModal.style.display = "block"
    document.body.style.overflow = "hidden"

    // Update share links
    const shareOptions = shareModal.querySelectorAll("[data-platform]")
    shareOptions.forEach((option) => {
      const newOption = option.cloneNode(true)
      option.parentNode.replaceChild(newOption, option)

      newOption.addEventListener("click", (e) => {
        e.preventDefault()
        const platform = newOption.dataset.platform
        const shareUrl = encodeURIComponent(window.location.origin + url)
        const shareTitle = encodeURIComponent(title)

        let platformUrl = ""
        switch (platform) {
          case "facebook":
            platformUrl = `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`
            break
          case "twitter":
            platformUrl = `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`
            break
          case "whatsapp":
            platformUrl = `https://wa.me/?text=${shareTitle}%20${shareUrl}`
            break
        }

        if (platformUrl) {
          window.open(platformUrl, "_blank", "width=600,height=400")
        }
      })
    })
  }
}
