const aboutMotion = matchMedia('(prefers-reduced-motion: reduce)');
const aboutFilms = [...document.querySelectorAll('main video')];
const aboutVisibleFilms = new Set();

function syncAboutFilms() {
  for (const video of aboutFilms) {
    if (aboutMotion.matches || document.hidden || !aboutVisibleFilms.has(video)) video.pause();
    else video.play().catch(() => {});
  }
}

if ('IntersectionObserver' in window) {
  document.body.classList.add('has-reveals');
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-revealed');
      revealObserver.unobserve(entry.target);
    }
  }, {threshold: .08});
  for (const element of document.querySelectorAll('[data-reveal]')) revealObserver.observe(element);

  const filmObserver = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) aboutVisibleFilms.add(target);
      else aboutVisibleFilms.delete(target);
    }
    syncAboutFilms();
  });
  for (const video of aboutFilms) {
    filmObserver.observe(video);
    video.addEventListener('playing', () => video.parentElement.classList.add('is-playing'));
  }
}
document.addEventListener('visibilitychange', syncAboutFilms);
aboutMotion.addEventListener('change', () => {
  if (aboutMotion.matches) {
    for (const video of aboutFilms) video.parentElement.classList.remove('is-playing');
  }
  syncAboutFilms();
});

const journey = document.querySelector('.about-journey');
const journeyButtons = [...journey.querySelectorAll('button')];
function activateAboutStep(index) {
  journeyButtons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
}
// Steps change only when tapped: resizing them while the page scrolls made the layout shake.
journeyButtons.forEach((button, index) => button.addEventListener('click', () => activateAboutStep(index)));

const visionButtons = [...document.querySelectorAll('.about-vision-controls button')];
const visionFrames = [...document.querySelectorAll('.about-vision-frame')];
const visionCaption = document.querySelector('.about-vision-caption');
visionButtons.forEach((button, index) => button.addEventListener('click', () => {
  visionButtons.forEach((item, position) => item.setAttribute('aria-pressed', String(position === index)));
  visionFrames.forEach((frame, position) => frame.classList.toggle('is-active', position === index));
  visionCaption.textContent = button.dataset.caption;
}));

// Hero: sharp stills that cross-fade, in place of the shaky 720p film.
const aboutSlides = [...document.querySelectorAll('.about-slides img')];
if (aboutSlides.length > 1 && !aboutMotion.matches) {
  let aboutSlide = 0;
  setInterval(() => {
    if (document.hidden) return;
    const next = aboutSlides[(aboutSlide + 1) % aboutSlides.length];
    next.loading = 'eager';
    const show = () => {
      const previous = aboutSlides[aboutSlide];
      aboutSlide = (aboutSlide + 1) % aboutSlides.length;
      for (const slide of aboutSlides) slide.classList.toggle('is-under', slide === previous);
      previous.classList.remove('is-on');
      next.classList.add('is-on');
    };
    if (next.complete && next.naturalWidth) show();
    else next.decode().then(show, () => {});
  }, 2500);
}
