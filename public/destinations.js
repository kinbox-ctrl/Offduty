const carouselReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const carouselReadingTime = 6000;

document.querySelectorAll('.destination-deck:not(.classic-deck)').forEach(deck => {
  const isPackage = deck.classList.contains('package-deck');
  const carouselInterval = 2500;   // every auto rotation on the site turns every 2.5 s
  const stack = deck.querySelector('.destination-stack');
  const cards = [...stack.querySelectorAll('.destination-card')];
  const count = deck.querySelector('.destination-count');
  const autoplay = deck.querySelector('.destination-autoplay');
  const dialog = deck.parentElement.querySelector('.itinerary-dialog');
  const scenicTrack = deck.querySelector('.scenic-track');
  const scenicCards = [...deck.querySelectorAll('.scenic-card')];
  const scenicCaption = deck.querySelector('.scenic-caption');
  const scenicAction = deck.querySelector('.scenic-itinerary');
  const backdrop = deck.parentElement.querySelector('.scenic-background');
  const previousBackdrop = deck.parentElement.querySelector('.scenic-previous');
  const scenicProgress = deck.querySelector('.scenic-progress');
  const announcement = scenicCaption || stack;
  let backdropAnimation;
  let captionAnimation;
  let restoreItineraryFocus = false;
  const packageDetail = isPackage ? deck.parentElement.querySelector('.package-detail') : null;
  const packageMobile = matchMedia('(max-width: 650px)');
  let current = 0;
  let touchStart;
  let holdingTouch = false;
  let visible = false;
  let hovered = false;
  let keyboardFocused = false;
  let manuallyPaused = false;
  let holdUntil = 0;
  let timer;

  function renderScenic(animate) {
    const activeCard = scenicCards[current];
    // the next few thumbnails load ahead, so they are never blank when they slide in
    for (let step = 0; step < 5; step++) { const ahead = scenicCards[(current + step) % scenicCards.length].querySelector('img'); if (ahead) ahead.loading = 'eager'; }
    const image = activeCard.querySelector('img');
    const cardBounds = activeCard.getBoundingClientRect();
    const bounds = backdrop.getBoundingClientRect();
    const crop = activeCard.style.getPropertyValue('--scenic-crop');
    backdropAnimation?.cancel();
    captionAnimation?.cancel();
    previousBackdrop.src = backdrop.src;
    previousBackdrop.style.objectPosition = backdrop.style.objectPosition;
    backdrop.src = image.src;
    backdrop.style.objectPosition = crop;

    for (const [index, card] of scenicCards.entries()) {
      const offset = (index - current + scenicCards.length) % scenicCards.length;
      const slot = offset === scenicCards.length - 1 ? -1 : offset;
      const previous = Number(card.style.getPropertyValue('--scenic-slot'));
      card.classList.toggle('scenic-wrap', Math.abs(previous - slot) > 1);
      card.style.setProperty('--scenic-slot', slot);
      card.setAttribute('aria-pressed', String(slot === 0));
      // Keep a focused card available until the visitor moves focus away.
      card.inert = (slot < 0 || slot >= 3) && card !== document.activeElement;
    }
    scenicCaption.querySelector('h3').textContent = activeCard.textContent.trim();
    scenicCaption.querySelector('p').textContent = activeCard.dataset.headline;
    scenicProgress.style.setProperty('--scenic-progress', ((current + 1) / cards.length * 100) + '%');

    if (!animate || carouselReducedMotion.matches || !backdrop.animate) return;
    const inset = [
      cardBounds.top - bounds.top, bounds.right - cardBounds.right,
      bounds.bottom - cardBounds.bottom, cardBounds.left - bounds.left
    ].map(value => Math.max(0, value) + 'px').join(' ');
    // the new photo grows out of its card while fading in, and settles with a slow zoom
    backdropAnimation = backdrop.animate([
      { clipPath: 'inset(' + inset + ' round 12px)', opacity: 0, transform: 'scale(1.06)' },
      { opacity: 1, offset: .45 },
      { clipPath: 'inset(0 round 0)', opacity: 1, transform: 'scale(1)' }
    ], { duration: 1300, easing: 'cubic-bezier(.33,.0,.15,1)' });
    captionAnimation = scenicCaption.animate([
      { opacity: 0, transform: 'translateY(14px)', filter: 'blur(6px)' },
      { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' }
    ], { duration: 800, delay: 260, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' });
  }

  function step(direction) {
    const next = (current + direction + cards.length) % cards.length;
    if (next === current) return;
    current = next;
    if (scenicTrack) renderScenic(true);
    cards.forEach((card, index) => {
      const offset = (index - current + cards.length) % cards.length;
      if (isPackage) {
        const slot = offset === cards.length - 1 ? -1 : offset;
        card.classList.toggle('package-wrap', Math.abs(Number(card.dataset.slot) - slot) > 1);
        card.dataset.slot = slot;
        card.inert = slot < 0 || (packageMobile.matches && slot !== 0);
        card.style.setProperty('--package-slot', slot);
        return;
      }
      const position = offset === 0 ? 'front' : offset === 1 ? 'next' :
        offset === cards.length - 1 ? 'previous' : 'rear';
      card.dataset.position = position;
      if (dialog && position === 'rear') {
        card.dataset.side = offset <= cards.length / 2 ? 'right' : 'left';
      }
      if (dialog) card.inert = offset !== 0;
      card.setAttribute('aria-hidden', String(offset !== 0));
    });
    count.textContent = (current + 1) + ' / ' + cards.length;
  }

  function schedule() {
    clearTimeout(timer);
    const paused = !visible || (!scenicTrack && hovered) || keyboardFocused || holdingTouch ||
      manuallyPaused || dialog?.open || packageDetail?.open || document.hidden || carouselReducedMotion.matches;
    const wait = holdUntil - performance.now();
    announcement.setAttribute('aria-live', paused || wait > 0 ? 'polite' : 'off');
    if (paused) return;
    timer = setTimeout(() => {
      announcement.setAttribute('aria-live', 'off');
      step(1);
      schedule();
    }, Math.max(carouselInterval, wait));
  }

  function manualStep(direction) {
    holdUntil = scenicTrack ? 0 : performance.now() + carouselReadingTime;
    announcement.setAttribute('aria-live', 'polite');
    step(direction);
    schedule();
  }

  function syncMotionPreference() {
    if (carouselReducedMotion.matches) {
      backdropAnimation?.cancel();
      captionAnimation?.cancel();
    }
    autoplay.hidden = carouselReducedMotion.matches || !('IntersectionObserver' in window);
    schedule();
  }

  if (packageDetail) {
    const syncPackageCards = () => {
      for (const card of cards) {
        const slot = Number(card.dataset.slot);
        card.inert = slot < 0 || (packageMobile.matches && slot !== 0);
      }
    };
    packageMobile.addEventListener('change', syncPackageCards);
    syncPackageCards();
    for (const card of cards) {
      card.querySelector('.package-open').addEventListener('click', () => {
        const content = card.querySelector('template').content.cloneNode(true);
        packageDetail.querySelector('.package-detail-copy').replaceChildren(content);
        packageDetail.showModal();
        packageDetail.scrollTop = 0;
        schedule();
      });
    }
    packageDetail.addEventListener('close', () => {
      holdUntil = performance.now() + carouselReadingTime;
      schedule();
    });
  }

  if (dialog) {
    const itinerary = deck.parentElement.querySelector('.signature-itinerary');
    for (const card of cards) {
      card.querySelector('.itinerary-open').addEventListener('click', () => {
        const photo = card.querySelector('.itinerary-photo').cloneNode();
        const body = card.querySelector('.itinerary-body').cloneNode(true);
        body.querySelector('h3').id = 'itinerary-title';
        body.querySelector('.itinerary-open').replaceWith(itinerary.content.cloneNode(true));
        dialog.querySelector('.itinerary-detail').replaceChildren(photo, body);
        dialog.showModal();
        dialog.scrollTop = 0;
        schedule();
      });
    }
    scenicAction?.addEventListener('click', () => {
      restoreItineraryFocus = true;
      cards[current].querySelector('.itinerary-open').click();
    });
    dialog.addEventListener('close', () => {
      if (restoreItineraryFocus) scenicAction.focus({ preventScroll: true });
      restoreItineraryFocus = false;
      schedule();
    });
  }

  if (scenicTrack) {
    renderScenic(false);
    for (const [index, card] of scenicCards.entries()) {
      card.addEventListener('click', () => {
        holdUntil = performance.now() + carouselReadingTime;
        step(index - current);
        schedule();
      });
      card.addEventListener('blur', () => {
        const slot = Number(card.style.getPropertyValue('--scenic-slot'));
        card.inert = slot < 0 || slot >= 3;
      });
    }
  }

  autoplay.addEventListener('click', () => {
    manuallyPaused = !manuallyPaused;
    autoplay.textContent = manuallyPaused ? 'Resume rotation' : 'Pause rotation';
    schedule();
  });

  for (const button of deck.querySelectorAll('[data-destination-step]')) {
    button.addEventListener('click', () => manualStep(Number(button.dataset.destinationStep)));
  }

  deck.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    schedule();
  });
  deck.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    schedule();
  });
  deck.addEventListener('focusin', event => {
    keyboardFocused = event.target.matches(':focus-visible');
    schedule();
  });
  deck.addEventListener('focusout', event => {
    if (deck.contains(event.relatedTarget)) return;
    keyboardFocused = false;
    schedule();
  });
  deck.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    keyboardFocused = true;
    manualStep(event.key === 'ArrowRight' ? 1 : -1);
  });

  (scenicTrack || stack).addEventListener('touchstart', event => {
    const touch = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : undefined;
    holdingTouch = true;
    schedule();
  }, { passive: true });
  (scenicTrack || stack).addEventListener('touchcancel', () => {
    touchStart = undefined;
    holdingTouch = false;
    schedule();
  });
  (scenicTrack || stack).addEventListener('touchend', event => {
    holdingTouch = event.touches.length > 0;
    if (touchStart) {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      touchStart = undefined;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        manualStep(dx < 0 ? 1 : -1);
        return;
      }
    }
    schedule();
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .25;
      schedule();
    }, { threshold: .25 }).observe(deck);
  }
  document.addEventListener('visibilitychange', schedule);
  carouselReducedMotion.addEventListener('change', syncMotionPreference);
  syncMotionPreference();
});
