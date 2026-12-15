/* ==========================================================================
   CLAN FITNESS CLUB — Main Interactive Script (Vanilla ES6+)
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Navbar Scroll State & Active Section Highlighting
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  const updateHeaderOnScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 140;
    let currentId = sections[0]?.id || 'home';

    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.slice(1);
      link.classList.toggle('active', target === currentId);
    });
  };

  /* ------------------------------------------------------------------------
     2. Subtle Hero Parallax (Disabled if prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  const heroImg = document.getElementById('hero-bg-img');
  let ticking = false;

  const handleScroll = () => {
    if (ticking) return;
    ticking = true;

    window.requestAnimationFrame(() => {
      updateHeaderOnScroll();
      updateActiveNav();

      if (heroImg && !prefersReducedMotion && window.scrollY < window.innerHeight * 1.2) {
        const offset = Math.min(window.scrollY * 0.14, 90);
        heroImg.style.transform = `scale(1.08) translate3d(0, ${offset}px, 0)`;
      }

      ticking = false;
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  updateHeaderOnScroll();
  updateActiveNav();

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileCloseBtn = document.getElementById('mobile-close-btn');
  const mobileBackdrop = document.getElementById('mobile-drawer-backdrop');
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link, .mobile-drawer .js-enquire-trigger'));

  const setDrawerState = (open) => {
    if (!mobileDrawer || !hamburgerBtn) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    hamburgerBtn.classList.toggle('is-open', open);
    hamburgerBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      mobileCloseBtn?.focus();
    } else {
      hamburgerBtn.focus();
    }
  };

  hamburgerBtn?.addEventListener('click', () => {
    const isOpen = mobileDrawer?.classList.contains('is-open');
    setDrawerState(!isOpen);
  });

  mobileCloseBtn?.addEventListener('click', () => setDrawerState(false));
  mobileBackdrop?.addEventListener('click', () => setDrawerState(false));

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerState(false));
  });

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     5. Enquire CTA Triggers (Pre-fill Message & Focus Form)
     ------------------------------------------------------------------------ */
  const enquiryNameInput = document.getElementById('enquiry-name');
  const enquiryMessageInput = document.getElementById('enquiry-message');
  const enquireTriggers = Array.from(document.querySelectorAll('.js-enquire-trigger'));

  enquireTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const subject = trigger.getAttribute('data-subject') || 'Membership Enquiry';
      if (enquiryMessageInput) {
        const currentVal = enquiryMessageInput.value.trim();
        const isPrefilled = enquiryMessageInput.dataset.prefilled === 'true';
        if (!currentVal || isPrefilled) {
          enquiryMessageInput.value = `Hi CLAN FITNESS CLUB team, I would like to enquire about: ${subject}.`;
          enquiryMessageInput.dataset.prefilled = 'true';
        }
      }

      window.setTimeout(() => {
        enquiryNameInput?.focus({ preventScroll: true });
      }, 450);
    });
  });

  enquiryMessageInput?.addEventListener('input', () => {
    enquiryMessageInput.dataset.prefilled = 'false';
  });

  /* ------------------------------------------------------------------------
     6. Photo Gallery Lightbox
     ------------------------------------------------------------------------ */
  const galleryItems = Array.from(document.querySelectorAll('#masonry-gallery .gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeGalleryIndex = 0;
  let lastFocusedTrigger = null;

  const renderLightboxSlide = (index) => {
    if (!galleryItems.length || !lightboxImg || !lightboxCaption || !lightboxCounter) return;
    activeGalleryIndex = (index + galleryItems.length) % galleryItems.length;

    const item = galleryItems[activeGalleryIndex];
    const img = item.querySelector('img');
    const caption = item.querySelector('.gallery-caption');

    if (img) {
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
    }
    lightboxCaption.textContent = caption ? caption.textContent : '';
    lightboxCounter.textContent = `${activeGalleryIndex + 1} / ${galleryItems.length}`;
  };

  const openLightbox = (index, triggerEl) => {
    if (!lightbox) return;
    lastFocusedTrigger = triggerEl || null;
    renderLightboxSlide(index);
    lightbox.hidden = false;
    window.requestAnimationFrame(() => {
      lightbox.classList.add('is-open');
    });
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    window.setTimeout(() => {
      lightbox.hidden = true;
      if (lightboxImg) lightboxImg.src = '';
      lastFocusedTrigger?.focus();
    }, 220);
  };

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index, item));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => renderLightboxSlide(activeGalleryIndex - 1));
  lightboxNext?.addEventListener('click', () => renderLightboxSlide(activeGalleryIndex + 1));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (mobileDrawer?.classList.contains('is-open')) {
        setDrawerState(false);
      }
      return;
    }

    if (lightbox && !lightbox.hidden) {
      if (event.key === 'ArrowRight') {
        renderLightboxSlide(activeGalleryIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        renderLightboxSlide(activeGalleryIndex - 1);
      }
    }
  });

  /* ------------------------------------------------------------------------
     7. Contact Form Validation (Frontend Demo)
     ------------------------------------------------------------------------ */
  const enquiryForm = document.getElementById('enquiry-form');
  const phoneInput = document.getElementById('enquiry-phone');
  const formFeedback = document.getElementById('form-feedback');

  const setFieldError = (inputEl, errorId, message) => {
    const errorEl = document.getElementById(errorId);
    const fieldWrap = inputEl?.closest('.form-field');
    if (errorEl) errorEl.textContent = message;
    if (fieldWrap) fieldWrap.classList.toggle('has-error', Boolean(message));
  };

  const validatePhone = (rawValue) => {
    const digits = rawValue.replace(/[\s\-()+]/g, '');
    return /^\d{10,13}$/.test(digits);
  };

  const validateEnquiryForm = () => {
    let isValid = true;

    const nameVal = enquiryNameInput?.value.trim() || '';
    if (nameVal.length < 2) {
      setFieldError(enquiryNameInput, 'error-name', 'Please enter your full name (at least 2 characters).');
      isValid = false;
    } else {
      setFieldError(enquiryNameInput, 'error-name', '');
    }

    const phoneVal = phoneInput?.value.trim() || '';
    if (!validatePhone(phoneVal)) {
      setFieldError(phoneInput, 'error-phone', 'Please enter a valid 10-digit mobile number.');
      isValid = false;
    } else {
      setFieldError(phoneInput, 'error-phone', '');
    }

    const messageVal = enquiryMessageInput?.value.trim() || '';
    if (messageVal.length < 10) {
      setFieldError(enquiryMessageInput, 'error-message', 'Please enter a brief message (at least 10 characters).');
      isValid = false;
    } else {
      setFieldError(enquiryMessageInput, 'error-message', '');
    }

    return isValid;
  };

  [
    { el: enquiryNameInput, err: 'error-name' },
    { el: phoneInput, err: 'error-phone' },
    { el: enquiryMessageInput, err: 'error-message' },
  ].forEach(({ el, err }) => {
    el?.addEventListener('input', () => {
      setFieldError(el, err, '');
      if (formFeedback) formFeedback.hidden = true;
    });
  });

  /**
   * Production WhatsApp submission handler.
   * Formats validated enquiry details and opens WhatsApp Click-to-Chat.
   */
  const WHATSAPP_NUMBER = '918459726868';

  const handleEnquirySubmit = (event) => {
    event.preventDefault();
    if (!enquiryForm || !formFeedback) return;

    if (!validateEnquiryForm()) {
      formFeedback.hidden = false;
      formFeedback.className = 'form-feedback is-error';
      formFeedback.textContent = 'Please fix the highlighted fields above before submitting.';
      return;
    }

    const name = enquiryNameInput?.value.trim() || 'Member';
    const phone = phoneInput?.value.trim() || '';
    const message = enquiryMessageInput?.value.trim() || '';

    const text = `New Website Enquiry - CLAN FITNESS CLUB\nName: ${name}\nPhone: ${phone}\nMessage: ${message}`;
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    formFeedback.hidden = false;
    formFeedback.className = 'form-feedback is-success';
    formFeedback.textContent = `Thank you, ${name}! Opening WhatsApp to send your enquiry to CLAN FITNESS CLUB.`;

    enquiryForm.reset();
    if (enquiryMessageInput) enquiryMessageInput.dataset.prefilled = 'false';
  };

  enquiryForm?.addEventListener('submit', handleEnquirySubmit);

  /* ------------------------------------------------------------------------
     8. Footer Copyright Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
