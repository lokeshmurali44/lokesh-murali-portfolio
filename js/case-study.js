(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = [...document.querySelectorAll('[data-reveal]')];

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const progressBar = document.querySelector('.reading-progress span');
  const caseNav = document.querySelector('.case-nav');
  const navLinks = [...document.querySelectorAll('.case-nav a')];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  let frameRequested = false;
  let activeId = '';

  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;

    const activationLine = window.scrollY + window.innerHeight * 0.34;
    let activeSection = sections[0];
    sections.forEach((section) => {
      if (section.offsetTop <= activationLine) activeSection = section;
    });

    navLinks.forEach((link) => {
      const active = activeSection && link.hash === `#${activeSection.id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    if (activeSection && activeSection.id !== activeId) {
      activeId = activeSection.id;
      const activeLink = navLinks.find((link) => link.hash === `#${activeId}`);
      if (caseNav && activeLink) {
        const centeredLeft = activeLink.offsetLeft - (caseNav.clientWidth - activeLink.offsetWidth) / 2;
        caseNav.scrollTo({ left: Math.max(0, centeredLeft), behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }

    frameRequested = false;
  };

  const requestScrollUpdate = () => {
    if (frameRequested) return;
    frameRequested = true;
    window.requestAnimationFrame(updateScrollUI);
  };

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateScrollUI();

  const decisionItems = [...document.querySelectorAll('[data-decision-image]')];
  const decisionPreview = document.querySelector('.decision-preview');
  const decisionPreviewImage = decisionPreview?.querySelector('img');
  let decisionSwapTimer = 0;

  const activateDecision = (item) => {
    if (!item || !decisionPreview || !decisionPreviewImage) return;
    decisionItems.forEach((decision) => decision.classList.toggle('is-active', decision === item));

    const nextSource = item.dataset.decisionImage;
    const nextAlt = item.dataset.decisionAlt || 'Normax Capital product interface';
    const nextCaption = item.querySelector('h3')?.textContent || 'Normax Capital design decision';
    if (!nextSource || decisionPreviewImage.getAttribute('src') === nextSource) return;

    window.clearTimeout(decisionSwapTimer);
    decisionPreview.classList.add('is-changing');
    const swapImage = () => {
      decisionPreviewImage.src = nextSource;
      decisionPreviewImage.alt = nextAlt;
      decisionPreview.dataset.lightbox = nextSource;
      decisionPreview.dataset.caption = nextCaption;
      decisionPreview.classList.remove('is-changing');
    };

    if (reducedMotion) swapImage();
    else decisionSwapTimer = window.setTimeout(swapImage, 150);
  };

  if (decisionItems.length && 'IntersectionObserver' in window) {
    const decisionObserver = new IntersectionObserver((entries) => {
      const activeEntry = entries.find((entry) => entry.isIntersecting);
      if (activeEntry) activateDecision(activeEntry.target);
    }, { rootMargin: '-34% 0px -46% 0px', threshold: 0 });
    decisionItems.forEach((item) => decisionObserver.observe(item));
  }

  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = lightbox?.querySelector('img');
  const lightboxCaption = lightbox?.querySelector('figcaption');
  const closeButton = lightbox?.querySelector('.lightbox__close');
  let activeTrigger = null;

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (!lightbox || !lightboxImage || !lightboxCaption) return;
      const sourceImage = trigger.querySelector('img');
      activeTrigger = trigger;
      lightboxImage.src = trigger.dataset.lightbox;
      lightboxImage.alt = sourceImage?.alt || 'Expanded Normax Capital interface';
      lightboxCaption.textContent = trigger.dataset.caption || '';
      lightbox.showModal();
      closeButton?.focus();
    });
  });

  closeButton?.addEventListener('click', () => lightbox.close());
  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox?.addEventListener('cancel', (event) => {
    event.preventDefault();
    lightbox.close();
  });
  lightbox?.addEventListener('close', () => {
    lightboxImage?.removeAttribute('src');
    activeTrigger?.focus();
  });
})();
