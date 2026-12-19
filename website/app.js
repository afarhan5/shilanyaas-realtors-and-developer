/**
 * Shilanyaas Realtors And Developer — Interactive Website Behavior
 * Handles mobile menu, service filters, construction budget estimator,
 * FAQ accordion, and site-visit / WhatsApp lead dispatch.
 */
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "919517432732";

  // 1. Mobile Navigation Drawer
  const navToggle = document.getElementById("nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const siteHeader = document.getElementById("site-header");

  function setDrawerOpen(isOpen) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    mobileDrawer.hidden = !isOpen;
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isExpanded);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (siteHeader && !siteHeader.contains(e.target) && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }
    });
  }

  // Helper: smooth scroll flush to section top right under sticky header (zero gap)
  function scrollToElementWithOffset(el, extraOffset = 0) {
    if (!el) return;
    const headerHeight = siteHeader ? Math.round(siteHeader.getBoundingClientRect().height) : 67;
    const targetY = Math.round(el.getBoundingClientRect().top + window.scrollY - headerHeight - extraOffset);
    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: "smooth",
    });
  }

  // Smooth scroll for all internal section anchor links (#services, #estimator, etc.)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const targetEl = document.querySelector(href);
      if (!targetEl) return;
      e.preventDefault();
      if (mobileDrawer && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }
      scrollToElementWithOffset(targetEl, 0);
    });
  });

  // 3. Complete Capability Directory Filters (auto-scrolls smoothly to filtered content)
  const filterPills = document.querySelectorAll(".filter-pill");
  const capItems = document.querySelectorAll(".cap-item");
  const capabilityGrid = document.getElementById("capability-grid");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const selected = pill.getAttribute("data-filter");
      filterPills.forEach((btn) => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
      });
      pill.classList.add("active");
      pill.setAttribute("aria-selected", "true");

      capItems.forEach((item) => {
        const cat = item.getAttribute("data-category");
        const visible = selected === "all" || cat === selected;
        item.classList.toggle("is-hidden", !visible);
      });

      if (capabilityGrid) {
        scrollToElementWithOffset(capabilityGrid, 20);
      }
    });
  });

  // Clicking a capability item scrolls smoothly to the booking section with context prefilled
  const categoryServiceMap = {
    broking: "Plot / Land Buying",
    build: "Turnkey Home Construction",
    manage: "Property & Rental Management",
    advisory: "Legal & Valuation Consulting",
  };

  capItems.forEach((item) => {
    item.style.cursor = "pointer";
    item.setAttribute("tabindex", "0");
    const activateCap = () => {
      const cat = item.getAttribute("data-category");
      const targetService = categoryServiceMap[cat] || "Plot / Land Buying";
      if (bookService) bookService.value = targetService;
      if (bookNotes) bookNotes.value = `Enquiring about: ${item.textContent.trim()}`;
      if (bookingSection) scrollToElementWithOffset(bookingSection, 0);
    };
    item.addEventListener("click", activateCap);
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activateCap();
      }
    });
  });

  // 4. Prefill Booking Form from Service / Listing Buttons
  const prefillButtons = document.querySelectorAll("[data-prefill]");
  const bookService = document.getElementById("book-service");
  const bookNotes = document.getElementById("book-notes");
  const bookingSection = document.getElementById("book-visit");

  prefillButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const serviceVal = btn.getAttribute("data-prefill");
      const noteVal = btn.getAttribute("data-note");
      if (bookService && serviceVal) {
        bookService.value = serviceVal;
      }
      if (bookNotes && noteVal) {
        bookNotes.value = noteVal;
      }
      if (bookingSection) {
        scrollToElementWithOffset(bookingSection, 0);
      }
    });
  });

  // 5. Construction Cost Estimator
  const estArea = document.getElementById("est-area");
  const estAreaVal = document.getElementById("est-area-val");
  const tierButtons = document.querySelectorAll(".tier-btn");
  const estInteriors = document.getElementById("est-interiors");
  const estOutput = document.getElementById("est-output");
  const estSendBtn = document.getElementById("est-send-btn");

  let selectedRate = 1850;
  let selectedTierLabel = "Premium Modern";

  function updateEstimate() {
    if (!estArea || !estAreaVal || !estOutput) return;
    const area = Number(estArea.value) || 1500;
    const interiorAdd = estInteriors && estInteriors.checked ? 220 : 0;
    const totalRupees = area * (selectedRate + interiorAdd);
    const lakhs = (totalRupees / 100000).toFixed(2);

    estAreaVal.textContent = area.toLocaleString("en-IN");
    estOutput.textContent = `₹${lakhs} Lakhs*`;
  }

  if (estArea) {
    estArea.addEventListener("input", updateEstimate);
  }
  if (estInteriors) {
    estInteriors.addEventListener("change", updateEstimate);
  }
  tierButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tierButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedRate = Number(btn.getAttribute("data-rate")) || 1850;
      selectedTierLabel = btn.getAttribute("data-label") || "Premium Modern";
      updateEstimate();
    });
  });

  if (estSendBtn) {
    estSendBtn.addEventListener("click", () => {
      const area = estArea ? estArea.value : "1500";
      const interiorsText = estInteriors && estInteriors.checked ? "Yes (with Modular Interiors)" : "Structure & Finish Only";
      const estimateText = estOutput ? estOutput.textContent : "";
      const message = [
        "Hello Shilanyaas Realtors And Developer,",
        "I used your online Construction Cost Estimator and would like a detailed BOQ:",
        `- Built-up Area: ${area} Sq. Ft.`,
        `- Specification Tier: ${selectedTierLabel}`,
        `- Interiors Package: ${interiorsText}`,
        `- Indicative Estimate: ${estimateText}`
      ].join("\n");

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    });
  }

  // 6. Reviews Scroll-Motion Carousel with Forward / Backward Controls
  const reviewsViewport = document.getElementById("reviews-carousel");
  const reviewsTrack = document.getElementById("reviews-track");
  const reviewsPrevBtn = document.getElementById("reviews-prev");
  const reviewsNextBtn = document.getElementById("reviews-next");

  if (reviewsViewport && reviewsTrack) {
    const getStepWidth = () => {
      const firstCard = reviewsTrack.querySelector(".review-card");
      if (!firstCard) return 340;
      const gap = parseFloat(getComputedStyle(reviewsTrack).gap || "20") || 20;
      return firstCard.getBoundingClientRect().width + gap;
    };

    const scrollCarousel = (direction) => {
      const step = getStepWidth();
      const maxScroll = reviewsViewport.scrollWidth - reviewsViewport.clientWidth;
      if (direction > 0) {
        if (reviewsViewport.scrollLeft >= maxScroll - 8) {
          reviewsViewport.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          reviewsViewport.scrollBy({ left: step, behavior: "smooth" });
        }
      } else {
        if (reviewsViewport.scrollLeft <= 8) {
          reviewsViewport.scrollTo({ left: maxScroll, behavior: "smooth" });
        } else {
          reviewsViewport.scrollBy({ left: -step, behavior: "smooth" });
        }
      }
    };

    if (reviewsPrevBtn) {
      reviewsPrevBtn.addEventListener("click", () => scrollCarousel(-1));
    }
    if (reviewsNextBtn) {
      reviewsNextBtn.addEventListener("click", () => scrollCarousel(1));
    }

    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let autoScrollTimer = null;

    const startAutoScroll = () => {
      if (prefersReducedMotion || autoScrollTimer) return;
      autoScrollTimer = window.setInterval(() => scrollCarousel(1), 3600);
    };

    const stopAutoScroll = () => {
      if (autoScrollTimer) {
        window.clearInterval(autoScrollTimer);
        autoScrollTimer = null;
      }
    };

    reviewsViewport.addEventListener("mouseenter", stopAutoScroll);
    reviewsViewport.addEventListener("mouseleave", startAutoScroll);
    reviewsViewport.addEventListener("touchstart", stopAutoScroll, { passive: true });
    reviewsViewport.addEventListener("touchend", startAutoScroll, { passive: true });
    reviewsViewport.addEventListener("focusin", stopAutoScroll);
    reviewsViewport.addEventListener("focusout", startAutoScroll);

    if (reviewsPrevBtn) {
      reviewsPrevBtn.addEventListener("mouseenter", stopAutoScroll);
      reviewsPrevBtn.addEventListener("mouseleave", startAutoScroll);
    }
    if (reviewsNextBtn) {
      reviewsNextBtn.addEventListener("mouseenter", stopAutoScroll);
      reviewsNextBtn.addEventListener("mouseleave", startAutoScroll);
    }

    startAutoScroll();
  }

  // 7. FAQ Accordion (All closed by default)
  const faqQuestions = document.querySelectorAll(".faq-question");
  faqQuestions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const answer = btn.nextElementSibling;
      const icon = btn.querySelector(".faq-icon");

      btn.setAttribute("aria-expanded", String(!expanded));
      if (answer) answer.hidden = expanded;
      if (icon) icon.textContent = expanded ? "+" : "−";
    });
  });

  // 7. Set minimum date to today for booking date input
  const bookDate = document.getElementById("book-date");
  if (bookDate) {
    const todayIso = new Date().toISOString().split("T")[0];
    bookDate.min = todayIso;
    bookDate.value = todayIso;
  }

  // 8. Form Validation & Lead Submission Helper (Supports Webhook + WhatsApp Handoff)
  function isValidIndianPhone(raw) {
    const digits = raw.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 13;
  }

  function showFeedback(el, message, isError) {
    if (!el) return;
    el.textContent = message;
    el.className = `form-feedback ${isError ? "is-error" : "is-success"}`;
  }

  async function dispatchLead(payload) {
    // Store locally for agency verification & optional webhook forwarding
    try {
      const existing = JSON.parse(localStorage.getItem("shilanyaas_leads") || "[]");
      existing.push({ ...payload, submittedAt: new Date().toISOString() });
      localStorage.setItem("shilanyaas_leads", JSON.stringify(existing));
    } catch (_) {
      // Ignore storage restrictions
    }

    // Optional production webhook endpoint (configured via window.SHILANYAAS_WEBHOOK_URL)
    if (window.SHILANYAAS_WEBHOOK_URL) {
      try {
        await fetch(window.SHILANYAAS_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } catch (_) {
        // Fallback to WhatsApp handoff remains intact
      }
    }
  }

  const heroForm = document.getElementById("hero-lead-form");
  const heroFeedback = document.getElementById("hero-form-feedback");

  if (heroForm) {
    heroForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("hero-name").value.trim();
      const phone = document.getElementById("hero-phone").value.trim();
      const service = document.getElementById("hero-service").value;
      const area = document.getElementById("hero-area").value.trim() || "Lucknow";

      if (!name || !isValidIndianPhone(phone)) {
        showFeedback(heroFeedback, "Please enter your name and a valid 10-digit mobile number.", true);
        return;
      }

      await dispatchLead({ source: "hero_quick_form", name, phone, service, area });
      showFeedback(heroFeedback, `Thank you, ${name}! Opening WhatsApp to connect you directly with our Rajajipuram desk...`, false);

      const waMsg = `Hello Shilanyaas Realtors And Developer,\nMy name is ${name} (${phone}).\nI am enquiring about: ${service}\nPreferred Locality: ${area}`;
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`, "_blank", "noopener,noreferrer");
      heroForm.reset();
    });
  }

  const bookingForm = document.getElementById("booking-form");
  const bookingFeedback = document.getElementById("booking-form-feedback");

  if (bookingForm) {
    bookingForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("book-name").value.trim();
      const phone = document.getElementById("book-phone").value.trim();
      const service = document.getElementById("book-service").value;
      const visitType = document.getElementById("book-visit-type").value;
      const date = document.getElementById("book-date").value;
      const slot = document.getElementById("book-slot").value;
      const notes = document.getElementById("book-notes").value.trim();

      if (!name || !isValidIndianPhone(phone) || !date) {
        showFeedback(bookingFeedback, "Please enter your name, valid 10-digit phone number, and preferred date.", true);
        return;
      }

      await dispatchLead({ source: "site_visit_booking", name, phone, service, visitType, date, slot, notes });
      showFeedback(bookingFeedback, `Slot request logged for ${date} (${slot})! Redirecting to WhatsApp for instant confirmation...`, false);

      const waMsg = [
        "Hello Shilanyaas Realtors And Developer,",
        "I would like to confirm a Site Visit / Consultation:",
        `- Name: ${name}`,
        `- Phone: ${phone}`,
        `- Service: ${service}`,
        `- Meeting Type: ${visitType}`,
        `- Date & Slot: ${date} | ${slot}`,
        notes ? `- Notes: ${notes}` : ""
      ].filter(Boolean).join("\n");

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`, "_blank", "noopener,noreferrer");
    });
  }

  // 10. Full-bleed Responsive Interactive Map (Leaflet + OpenStreetMap)
  const mapEl = document.getElementById("office-map");
  if (mapEl && typeof window.L !== "undefined") {
    mapEl.innerHTML = "";
    const coords = [26.8467, 80.8806];
    const map = window.L.map(mapEl, {
      center: coords,
      zoom: 16,
      scrollWheelZoom: false,
    });

    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const marker = window.L.marker(coords).addTo(map);
    marker
      .bindPopup(
        "<strong>Shilanyaas Realtors And Developer</strong><br/>C-24, Block C, Rajajipuram, Lucknow 226017<br/><a href='https://maps.google.com/maps?cid=15873738811678070483' target='_blank' rel='noopener noreferrer'>Directions in Google Maps</a>"
      )
      .openPopup();

    if (typeof window.ResizeObserver !== "undefined") {
      const ro = new window.ResizeObserver(() => {
        map.invalidateSize();
      });
      ro.observe(mapEl);
    } else {
      window.addEventListener("resize", () => map.invalidateSize());
    }
  }

  updateEstimate();
})();
