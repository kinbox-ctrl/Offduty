// OFF DUTY: the original getaway carousel (stacked cards), kept for the getaway section.
(() => {
const carouselReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const carouselReadingTime = 6000;

document.querySelectorAll('.classic-deck').forEach(deck => {
  const isPackage = true;
  // phones get longer on each card: the caption fades after a moment so the video can be seen
  const carouselInterval = matchMedia('(max-width: 760px)').matches ? 4800 : 2500;
  const stack = deck.querySelector('.destination-stack');
  const cards = [...stack.querySelectorAll('.destination-card')];
  const count = deck.querySelector('.destination-count');
  const autoplay = deck.querySelector('.destination-autoplay');
  const dialog = deck.parentElement.querySelector('.itinerary-dialog');
  let current = 0;
  let touchStart;
  let holdingTouch = false;
  let visible = false;
  let hovered = false;
  let keyboardFocused = false;
  let manuallyPaused = false;
  let holdUntil = 0;
  let timer;

  function step(direction) {
    current = (current + direction + cards.length) % cards.length;
    cards.forEach((card, index) => {
      const offset = (index - current + cards.length) % cards.length;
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
    const paused = !visible || hovered || keyboardFocused || holdingTouch ||
      manuallyPaused || dialog?.open || document.hidden || carouselReducedMotion.matches;
    const wait = holdUntil - performance.now();
    stack.setAttribute('aria-live', paused || wait > 0 ? 'polite' : 'off');
    if (paused) return;
    timer = setTimeout(() => {
      stack.setAttribute('aria-live', 'off');
      step(1);
      schedule();
    }, Math.max(carouselInterval, wait));
  }

  function manualStep(direction) {
    holdUntil = performance.now() + carouselReadingTime;
    stack.setAttribute('aria-live', 'polite');
    step(direction);
    schedule();
  }

  function syncMotionPreference() {
    autoplay.hidden = carouselReducedMotion.matches || !('IntersectionObserver' in window);
    schedule();
  }

  if (dialog) {
    for (const card of cards) {
      card.querySelector('.itinerary-open').addEventListener('click', () => {
        const photo = card.querySelector('.itinerary-photo').cloneNode();
        const body = card.querySelector('.itinerary-body').cloneNode(true);
        body.querySelector('h3').id = 'itinerary-title';
        body.querySelector('.itinerary-open').replaceWith(card.querySelector('template').content.cloneNode(true));
        dialog.querySelector('.itinerary-detail').replaceChildren(photo, body);
        dialog.showModal();
        dialog.scrollTop = 0;
        schedule();
      });
    }
    dialog.addEventListener('close', schedule);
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

  stack.addEventListener('touchstart', event => {
    const touch = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : undefined;
    holdingTouch = true;
    schedule();
  }, { passive: true });
  stack.addEventListener('touchcancel', () => {
    touchStart = undefined;
    holdingTouch = false;
    schedule();
  });
  stack.addEventListener('touchend', event => {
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
      if (visible && isPackage) deck.classList.add('classic-entered');
      schedule();
    }, { threshold: .25 }).observe(deck);
  }
  document.addEventListener('visibilitychange', schedule);
  carouselReducedMotion.addEventListener('change', syncMotionPreference);
  syncMotionPreference();
});

})();
