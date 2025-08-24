document.addEventListener("DOMContentLoaded", () => {
  // Get DOM elements
  const searchInput = document.getElementById("articleSearch")
  const statusFilter = document.getElementById("statusFilter")
  const articlesGrid = document.getElementById("articlesGrid")
  const articlesCount = document.getElementById("articlesCount")
  const loadMoreBtn = document.getElementById("loadMoreBtn")

  // Store original articles for filtering
  const allArticles = Array.from(articlesGrid.querySelectorAll(".article-card"))
  let visibleArticles = 9 // Initial number of visible articles
  let filteredArticles = [...allArticles]

  // Initialize
  updateArticlesDisplay()
  setupIntersectionObserver()

  // Search functionality
  if (searchInput) {
    searchInput.addEventListener("input", debounce(handleSearch, 300))
  }

  // Filter functionality
  if (statusFilter) {
    statusFilter.addEventListener("change", handleFilter)
  }

  // Load more functionality
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", handleLoadMore)
  }

  function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase().trim()

    filteredArticles = allArticles.filter((article) => {
      const title = article.querySelector(".article-title a").textContent.toLowerCase()
      const excerpt = article.querySelector(".article-excerpt")?.textContent.toLowerCase() || ""
      const author = article.querySelector(".author").textContent.toLowerCase()

      return title.includes(searchTerm) || excerpt.includes(searchTerm) || author.includes(searchTerm)
    })

    visibleArticles = 9
    updateArticlesDisplay()
    showSearchFeedback(searchTerm, filteredArticles.length)
  }

  function handleFilter(e) {
    const filterValue = e.target.value

    filteredArticles = allArticles.filter((article) => {
      switch (filterValue) {
        case "featured":
          return article.dataset.featured === "true"
        case "recent":
          // Show articles from last 30 days (you can adjust this logic)
          const articleDate = new Date(article.querySelector(".date").textContent)
          const thirtyDaysAgo = new Date()
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
          return articleDate >= thirtyDaysAgo
        default:
          return true
      }
    })

    visibleArticles = 9
    updateArticlesDisplay()
  }

  function updateArticlesDisplay() {
    // Hide all articles first
    allArticles.forEach((article) => {
      article.style.display = "none"
    })

    // Show filtered articles up to visible limit
    const articlesToShow = filteredArticles.slice(0, visibleArticles)
    articlesToShow.forEach((article, index) => {
      article.style.display = "block"
      // Add staggered animation
      article.style.animationDelay = `${index * 0.1}s`
    })

    // Update count
    if (articlesCount) {
      articlesCount.textContent = filteredArticles.length
    }

    // Update load more button
    if (loadMoreBtn) {
      if (filteredArticles.length > visibleArticles) {
        loadMoreBtn.style.display = "inline-flex"
      } else {
        loadMoreBtn.style.display = "none"
      }
    }

    // Show no results message if needed
    showNoResultsMessage(filteredArticles.length === 0)
  }

  function handleLoadMore() {
    const loadingSpinner = loadMoreBtn.querySelector(".loading-spinner")

    // Show loading state
    loadingSpinner.style.display = "inline-block"
    loadMoreBtn.disabled = true

    // Simulate loading delay
    setTimeout(() => {
      visibleArticles += 6
      updateArticlesDisplay()

      // Hide loading state
      loadingSpinner.style.display = "none"
      loadMoreBtn.disabled = false
    }, 500)
  }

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

      // Add styles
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
        filteredArticles = [...allArticles]
        visibleArticles = 9
        updateArticlesDisplay()
        feedback.remove()
      })

      articlesGrid.parentNode.insertBefore(feedback, articlesGrid)
    }
  }

  function showNoResultsMessage(show) {
    let noResultsMsg = document.querySelector(".no-results-message")

    if (show && !noResultsMsg) {
      noResultsMsg = document.createElement("div")
      noResultsMsg.className = "no-results-message"
      noResultsMsg.innerHTML = `
        <div class="no-articles">
          <div class="no-articles-icon">🔍</div>
          <h3>No Articles Found</h3>
          <p>Try adjusting your search terms or filters to find what you're looking for.</p>
        </div>
      `
      articlesGrid.parentNode.insertBefore(noResultsMsg, articlesGrid.nextSibling)
    } else if (!show && noResultsMsg) {
      noResultsMsg.remove()
    }
  }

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

    // Observe article cards
    allArticles.forEach((card) => {
      observer.observe(card)
    })
  }

  // Utility function for debouncing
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

  // Smooth scrolling for article links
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

  // Add keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      searchInput.focus()
    }
  })

  // Add reading progress indicator
  function updateReadingProgress() {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight
    const scrolled = (winScroll / height) * 100

    // You can use this to show a progress bar if needed
    console.log("Reading progress:", Math.round(scrolled) + "%")
  }

  window.addEventListener("scroll", debounce(updateReadingProgress, 100))

  // Analytics tracking (if needed)
  function trackArticleClick(articleTitle, articleSlug) {
    // Add your analytics tracking code here
    console.log("Article clicked:", articleTitle, articleSlug)
  }

  // Add click tracking to article links
  document.querySelectorAll(".article-title a, .read-more-btn, .read-more-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      const articleCard = e.target.closest(".article-card, .featured-card")
      if (articleCard) {
        const title = articleCard.querySelector(".article-title a").textContent
        const slug = new URL(e.target.href).pathname.split("/").pop()
        trackArticleClick(title, slug)
      }
    })
  })
})
