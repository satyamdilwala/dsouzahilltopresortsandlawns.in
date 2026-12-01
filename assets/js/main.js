/**
 * D'Souza Hill Top Resorts and Lawns — Core Interactive Script
 * Handles sticky header state, mobile drawer, scroll animations,
 * dynamic gallery filtering & lightbox, WhatsApp contextual links,
 * configurable social links, and optional Google Analytics.
 */

(function () {
  "use strict";

  const cfg = window.RESORT_CONFIG || {};
  const data = window.RESORT_DATA || {};

  function buildWhatsAppUrl(customMessage) {
    const num = (cfg.contact && cfg.contact.whatsappNumber) || "917028072779";
    const pageKey = document.body.dataset.page || "default";
    const defaultMsg =
      (cfg.whatsappMessages && (cfg.whatsappMessages[pageKey] || cfg.whatsappMessages.default)) ||
      "Hello D'Souza Hill Top Resorts and Lawns, I would like to enquire about your resort packages and booking availability. Please share the details.";
    const text = encodeURIComponent(customMessage || defaultMsg);
    return `https://wa.me/${num}?text=${text}`;
  }

  function initWhatsAppLinks() {
    document.querySelectorAll("[data-whatsapp]").forEach((el) => {
      const customMsg = el.getAttribute("data-whatsapp");
      el.setAttribute("href", buildWhatsAppUrl(customMsg || ""));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });
  }

  function initStickyHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 18);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initMobileDrawer() {
    const toggle = document.querySelector("[data-nav-toggle]");
    const drawer = document.querySelector("[data-mobile-drawer]");
    const closeBtn = document.querySelector("[data-nav-close]");
    if (!toggle || !drawer) return;

    const openDrawer = () => {
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    };

    const closeDrawer = () => {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    toggle.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) closeDrawer();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  }

  function initScrollReveals() {
    const targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute("data-delay");
            if (delay) entry.target.style.transitionDelay = `${delay}ms`;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
  }

  function initAnimatedCounters() {
    const counters = document.querySelectorAll("[data-count-to]");
    if (!counters.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const end = parseInt(el.getAttribute("data-count-to"), 10) || 6;
          const suffix = el.getAttribute("data-count-suffix") || "";
          let current = 0;
          const stepTime = 90;
          const timer = window.setInterval(() => {
            current += 1;
            el.textContent = `${current}${suffix}`;
            if (current >= end) window.clearInterval(timer);
          }, stepTime);
          observer.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  function initGalleryAndLightbox() {
    const galleryContainers = document.querySelectorAll("[data-gallery-grid]");
    const lightbox = document.getElementById("resort-lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCaption = document.getElementById("lightbox-caption");
    const lbClose = document.getElementById("lightbox-close");
    const lbPrev = document.getElementById("lightbox-prev");
    const lbNext = document.getElementById("lightbox-next");

    let activeItems = [];
    let activeIndex = 0;

    function renderItems(container, items) {
      container.innerHTML = "";
      items.forEach((item, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gallery-item";
        btn.setAttribute("aria-label", `View ${item.title} (${item.category})`);
        btn.innerHTML = `
          <img src="${item.image}" alt="${item.alt}" loading="lazy" decoding="async">
          <div class="gallery-item__caption">
            <span class="gallery-item__cat">${item.category}</span>
            <span class="gallery-item__title">${item.title}</span>
          </div>
        `;
        btn.addEventListener("click", () => openLightbox(items, idx));
        container.appendChild(btn);
      });
    }

    function openLightbox(items, idx) {
      if (!lightbox || !lbImg || !lbCaption) return;
      activeItems = items;
      activeIndex = idx;
      updateLightboxImage();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    function updateLightboxImage() {
      const current = activeItems[activeIndex];
      if (!current) return;
      lbImg.src = current.image;
      lbImg.alt = current.alt;
      lbCaption.textContent = `${current.category} — ${current.title}`;
    }

    function stepLightbox(delta) {
      if (!activeItems.length) return;
      activeIndex = (activeIndex + delta + activeItems.length) % activeItems.length;
      updateLightboxImage();
    }

    galleryContainers.forEach((container) => {
      const limit = parseInt(container.getAttribute("data-gallery-limit"), 10) || 0;
      const items = Array.isArray(data.gallery) ? data.gallery : [];
      const initial = limit > 0 ? items.slice(0, limit) : items;
      renderItems(container, initial);

      // Bind category filters if present near this gallery
      const filterBar = document.querySelector("[data-gallery-filters]");
      if (filterBar) {
        filterBar.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-filter]");
          if (!btn) return;
          filterBar.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          const category = btn.getAttribute("data-filter");
          const filtered = category === "All" ? items : items.filter((item) => item.category === category);
          renderItems(container, filtered);
        });
      }
    });

    // Also allow static buttons with data-lightbox-src on subpages
    document.querySelectorAll("[data-lightbox-group]").forEach((groupEl) => {
      const buttons = Array.from(groupEl.querySelectorAll("[data-lightbox-src]"));
      const groupItems = buttons.map((b) => ({
        image: b.getAttribute("data-lightbox-src"),
        alt: b.getAttribute("data-lightbox-alt") || b.getAttribute("data-lightbox-title") || "Resort photograph",
        title: b.getAttribute("data-lightbox-title") || "",
        category: b.getAttribute("data-lightbox-cat") || "Resort"
      }));
      buttons.forEach((btn, idx) => {
        btn.addEventListener("click", () => openLightbox(groupItems, idx));
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", () => stepLightbox(-1));
    if (lbNext) lbNext.addEventListener("click", () => stepLightbox(1));
    if (lightbox) {
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  function initConfigurableSocialLinks() {
    const fbUrl = cfg.social && cfg.social.facebookUrl;
    const igUrl = cfg.social && cfg.social.instagramUrl;
    document.querySelectorAll("[data-social='facebook']").forEach((el) => {
      if (fbUrl) {
        el.href = fbUrl;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      } else {
        el.hidden = true;
      }
    });
    document.querySelectorAll("[data-social='instagram']").forEach((el) => {
      if (igUrl) {
        el.href = igUrl;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      } else {
        el.hidden = true;
      }
    });
  }

  function initConfigurableAnalytics() {
    const gaId = cfg.analytics && cfg.analytics.googleAnalyticsId;
    if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    gtag("js", new Date());
    gtag("config", gaId);
  }

  function initQueryPrefill() {
    const params = new URLSearchParams(window.location.search);
    const type = params.get("type");
    const select = document.getElementById("enquiry-type");
    if (type && select) {
      const match = Array.from(select.options).find(
        (opt) => opt.value.toLowerCase() === type.toLowerCase()
      );
      if (match) select.value = match.value;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initStickyHeader();
    initMobileDrawer();
    initWhatsAppLinks();
    initScrollReveals();
    initAnimatedCounters();
    initGalleryAndLightbox();
    initConfigurableSocialLinks();
    initConfigurableAnalytics();
    initQueryPrefill();
  });

  window.ResortUI = {
    buildWhatsAppUrl
  };
})();
