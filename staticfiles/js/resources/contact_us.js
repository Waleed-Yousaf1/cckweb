document.addEventListener("DOMContentLoaded", () => {
  // Initialize contact form functionality
  initializeContactForm()
  initializeFAQ()
  initializeAnimations()
  initializeFormValidation()

  function initializeContactForm() {
    const contactForm = document.getElementById("contactForm")
    const submitBtn = document.getElementById("submitBtn")

    if (!contactForm || !submitBtn) return

    contactForm.addEventListener("submit", handleFormSubmit)

    // Real-time validation
    const formInputs = contactForm.querySelectorAll("input, textarea, select")
    formInputs.forEach((input) => {
      input.addEventListener("blur", validateField)
      input.addEventListener("input", clearFieldError)
    })
  }

function handleFormSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const submitBtn = document.getElementById("submitBtn");
  const btnText = submitBtn.querySelector(".btn-text");
  const btnLoading = submitBtn.querySelector(".btn-loading");

  // 1) client-side validation
  if (!validateForm(form)) {
    showNotification("Please correct the errors and try again.", "error");
    return;
  }

  // 2) show loading state
  btnText.style.display = "none";
  btnLoading.style.display = "flex";
  submitBtn.disabled = true;

  // 3) build the POST
  const url = "ajax/send-message/";
  const formData = new FormData(form);

  fetch(url, {
    method: "POST",
    headers: {
      // Django will read this and FormData automatically includes the CSRF token
      "X-Requested-With": "XMLHttpRequest"
    },
    body: formData,
  })
    .then(async res => {
      // parse JSON (even error responses)
      const data = await res.json();
      if (res.ok && data.success) {
        // 4a) on success
        showNotification(data.message, "success");
        form.reset();
        clearAllErrors();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        // 4b) on validation error
        showNotification("Please correct the errors below.", "error");

        // clear any old field errors
        clearAllErrors();

        // data.errors is a dict: { fieldName: [ { message, ... } ] }
        for (const [fieldName, fieldErrors] of Object.entries(data.errors || {})) {
          const input = form.querySelector(`[name="${fieldName}"]`);
          if (!input) continue;
          fieldErrors.forEach(errObj => {
            showFieldError(input, errObj.message);
          });
        }
      }
    })
    .catch(() => {
      showNotification("Server error. Please try again later.", "error");
    })
    .finally(() => {
      // reset button state
      btnText.style.display = "flex";
      btnLoading.style.display = "none";
      submitBtn.disabled = false;
    });
}

  function validateForm(form) {
    let isValid = true
    const requiredFields = form.querySelectorAll("[required]")

    requiredFields.forEach((field) => {
      if (!validateField({ target: field })) {
        isValid = false
      }
    })

    return isValid
  }

  function validateField(e) {
    const field = e.target
    const value = field.value.trim()
    const fieldName = field.name
    let isValid = true
    let errorMessage = ""

    // Clear previous errors
    clearFieldError(e)

    // Required field validation
    if (field.hasAttribute("required") && !value) {
      errorMessage = `${getFieldLabel(field)} is required.`
      isValid = false
    }
    // Email validation
    else if (fieldName === "email" && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(value)) {
        errorMessage = "Please enter a valid email address."
        isValid = false
      }
    }
    // Phone validation
    else if (fieldName === "phone" && value) {
      const phoneRegex = /^[+]?[\d\s\-$$$$]{10,}$/
      if (!phoneRegex.test(value)) {
        errorMessage = "Please enter a valid phone number."
        isValid = false
      }
    }
    // Message length validation
    else if (fieldName === "message" && value && value.length < 10) {
      errorMessage = "Please provide a more detailed message (at least 10 characters)."
      isValid = false
    }

    if (!isValid) {
      showFieldError(field, errorMessage)
    }

    return isValid
  }

  function clearFieldError(e) {
    const field = e.target
    const formGroup = field.closest(".form-group")

    if (formGroup) {
      const existingError = formGroup.querySelector(".form-error")
      if (existingError) {
        existingError.remove()
      }

      field.classList.remove("error")
      field.style.borderColor = ""
    }
  }

  function showFieldError(field, message) {
    const formGroup = field.closest(".form-group")

    if (formGroup) {
      // Remove existing error
      const existingError = formGroup.querySelector(".form-error")
      if (existingError) {
        existingError.remove()
      }

      // Add error styling
      field.classList.add("error")
      field.style.borderColor = "#ef4444"

      // Create error message
      const errorDiv = document.createElement("div")
      errorDiv.className = "form-error"
      errorDiv.textContent = message

      formGroup.appendChild(errorDiv)
    }
  }

  function clearAllErrors() {
    const errorElements = document.querySelectorAll(".form-error")
    errorElements.forEach((error) => error.remove())

    const errorFields = document.querySelectorAll(".form-control.error")
    errorFields.forEach((field) => {
      field.classList.remove("error")
      field.style.borderColor = ""
    })
  }

  function getFieldLabel(field) {
    const label = document.querySelector(`label[for="${field.id}"]`)
    if (label) {
      return label.textContent.replace("*", "").trim()
    }
    return field.name.charAt(0).toUpperCase() + field.name.slice(1)
  }

  function initializeFAQ() {
    const categoryBtns = document.querySelectorAll(".faq-category-btn")
    const faqItems = document.querySelectorAll(".faq-item")

    // Category filtering
    categoryBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.dataset.category

        // Update active button
        categoryBtns.forEach((b) => b.classList.remove("active"))
        btn.classList.add("active")

        // Filter FAQ items
        faqItems.forEach((item) => {
          const itemCategory = item.dataset.category
          const shouldShow = category === "all" || itemCategory === category

          if (shouldShow) {
            item.style.display = "block"
            setTimeout(() => {
              item.style.opacity = "1"
              item.style.transform = "translateY(0)"
            }, 10)
          } else {
            item.style.opacity = "0"
            item.style.transform = "translateY(-10px)"
            setTimeout(() => {
              item.style.display = "none"
            }, 300)
          }
        })
      })
    })

    // FAQ toggle functionality is handled by the global toggleFAQ function
  }

  // Global function for FAQ toggle
  window.toggleFAQ = (questionElement) => {
    const faqItem = questionElement.closest(".faq-item")
    const isActive = faqItem.classList.contains("active")

    // Close all other FAQ items
    document.querySelectorAll(".faq-item.active").forEach((item) => {
      if (item !== faqItem) {
        item.classList.remove("active")
      }
    })

    // Toggle current item
    if (isActive) {
      faqItem.classList.remove("active")
    } else {
      faqItem.classList.add("active")
    }
  }

  function initializeAnimations() {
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

    // Observe elements for animation
    const animateElements = document.querySelectorAll(".highlight-item, .info-card, .faq-item, .direction-item")

    animateElements.forEach((element, index) => {
      element.style.opacity = "0"
      element.style.transform = "translateY(30px)"
      element.style.transition = "all 0.6s ease"
      element.style.transitionDelay = `${index * 0.1}s`

      observer.observe(element)
    })

    // Add animate-in class styles
    const style = document.createElement("style")
    style.textContent = `
      .animate-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }
    `
    document.head.appendChild(style)
  }

  function initializeFormValidation() {
    // Add custom validation styles
    const style = document.createElement("style")
    style.textContent = `
      .form-control.error {
        border-color: #ef4444 !important;
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1) !important;
      }

      .form-error {
        color: #ef4444;
        font-size: 0.85rem;
        font-family: "Source Sans Pro", sans-serif;
        font-weight: 500;
        margin-top: 5px;
      }
    `
    document.head.appendChild(style)
  }

  // Utility function for notifications
  function showNotification(message, type = "info") {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll(".notification")
    existingNotifications.forEach((notification) => notification.remove())

    const notification = document.createElement("div")
    notification.className = `notification notification-${type}`
    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-icon">
          ${type === "success" ? "✅" : type === "error" ? "❌" : "ℹ️"}
        </span>
        <span class="notification-message">${message}</span>
        <button class="notification-close">&times;</button>
      </div>
    `

    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 10px;
      background: ${type === "success" ? "#10b981" : type === "error" ? "#ef4444" : "#3b82f6"};
      color: white;
      padding: 15px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
      z-index: 1001;
      animation: slideInRight 0.3s ease;
      max-width: 400px;
      font-family: "Source Sans Pro", sans-serif;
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
        margin-left: 15px;
      `

      closeBtn.addEventListener("click", () => {
        notification.style.animation = "slideOutRight 0.3s ease"
        setTimeout(() => notification.remove(), 300)
      })
    }

    // Auto remove after 5 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.animation = "slideOutRight 0.3s ease"
        setTimeout(() => notification.remove(), 300)
      }
    }, 5000)
  }

  // Add CSS animations for notifications
  const notificationStyles = document.createElement("style")
  notificationStyles.textContent = `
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
      gap: 10px;
    }

    .notification-icon {
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    .notification-message {
      flex: 1;
      line-height: 1.4;
    }
  `
  document.head.appendChild(notificationStyles)

  // Character counter for message field
  const messageField = document.querySelector('textarea[name="message"]')
  if (messageField) {
    const maxLength = 1000
    const counter = document.createElement("div")
    counter.className = "character-counter"
    counter.style.cssText = `
      font-size: 0.8rem;
      color: #64748b;
      text-align: right;
      margin-top: 5px;
      font-family: "Source Sans Pro", sans-serif;
    `

    messageField.parentNode.appendChild(counter)

    function updateCounter() {
      const remaining = maxLength - messageField.value.length
      counter.textContent = `${messageField.value.length}/${maxLength} characters`

      if (remaining < 50) {
        counter.style.color = "#ef4444"
      } else if (remaining < 100) {
        counter.style.color = "#f59e0b"
      } else {
        counter.style.color = "#64748b"
      }
    }

    messageField.addEventListener("input", updateCounter)
    messageField.setAttribute("maxlength", maxLength)
    updateCounter()
  }

  // Auto-resize textarea
  const textareas = document.querySelectorAll("textarea")
  textareas.forEach((textarea) => {
    textarea.addEventListener("input", function () {
      this.style.height = "auto"
      this.style.height = Math.min(this.scrollHeight, 200) + "px"
    })
  })

  // Smooth scrolling for anchor links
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

  // Form field focus effects
  const formControls = document.querySelectorAll(".form-control")
  formControls.forEach((control) => {
    control.addEventListener("focus", function () {
      this.parentNode.classList.add("focused")
    })

    control.addEventListener("blur", function () {
      this.parentNode.classList.remove("focused")
    })
  })

  // Add focus styles
  const focusStyles = document.createElement("style")
  focusStyles.textContent = `
    .form-group.focused .form-label {
      color: var(--brand-blue);
      transform: translateY(-2px);
      transition: all 0.3s ease;
    }
  `
  document.head.appendChild(focusStyles)





})




