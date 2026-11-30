const opening = document.querySelector('#opening');
const enter = document.querySelector('#enter');
const mountainIntro = document.querySelector('#mountain-intro');
const main = document.querySelector('#experience');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const introDuration = 4000;
const fadeDuration = 500;
let fadeTimer;
let finishTimer;

function reveal() {
  clearTimeout(fadeTimer);
  clearTimeout(finishTimer);
  opening.hidden = mountainIntro.hidden = true;
  main.hidden = false;
  main.inert = false;
  startFilm();
  window.scrollTo(0, 0);
  document.querySelector('#reveal').focus({ preventScroll: true });
}

enter.addEventListener('click', () => {
  enter.disabled = true;
  if (reducedMotion.matches) {
    reveal();
    return;
  }

  opening.hidden = true;
  mountainIntro.classList.remove('fading');
  mountainIntro.hidden = false;
  mountainIntro.focus({ preventScroll: true });
  fadeTimer = setTimeout(() => {
    main.inert = true;
    main.hidden = false;
    mountainIntro.classList.add('fading');
  }, introDuration - fadeDuration);
  finishTimer = setTimeout(reveal, introDuration);
});
document.querySelector('#skip').addEventListener('click', reveal);
document.querySelector('#skip-film').addEventListener('click', reveal);
reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches || !enter.disabled) return;
  if (!mountainIntro.hidden) reveal();
});
document.querySelector('#replay').addEventListener('click', () => {
  main.hidden = true;
  opening.hidden = false;
  enter.disabled = false;
  window.scrollTo(0, 0);
  enter.focus({ preventScroll: true });
});

const experiences = [
  ['Luxury Stays', 'card-stays.webp', 'stays', 'Slow mornings, warm interiors and mountain views. Settle in after a day outdoors and wake up with the hills outside your window.'],
  ['DJ Nights & Live Music', 'card-music.webp', 'music', 'Take the evening from live sets to the dance floor. When the sun drops behind the hills, the music takes over.'],
  ['Games & Activities', 'card-games.webp', 'games', 'Get outside, get a game going and meet the people you came to the mountains with. Leave some time to explore the hills at your own pace.'],
  ['Bonfires & Parties', 'card-fire.webp', 'fire', 'Pull up a seat by the fire, trade stories and spend the rest of the night under the mountain sky.'],
];
const cards = document.querySelector('#cards');
const detail = document.querySelector('#detail');
const detailPhoto = document.querySelector('#detail-photo');
let selectedCard;
const experienceReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const experienceObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('experience-revealed');
    if (!experienceReducedMotion.matches) {
      const card = entry.target;
      const delay = Number(card.dataset.revealDelay) + 260;
      setTimeout(() => {
        card.classList.add('experience-preview-motion');
        setTimeout(() => card.classList.remove('experience-preview-motion'), 2350);
      }, delay);
    }
    experienceObserver.unobserve(entry.target);
  }
}, { threshold: .15 });

const experienceHeading = document.querySelector('.experiences .slide-heading');
const experienceHeadingObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  experienceHeading.classList.add('experience-heading-revealed');
  experienceHeadingObserver.disconnect();
}, { threshold: .25 });
experienceHeadingObserver.observe(experienceHeading);

const experienceGraphics = {
  stays: '',
  music: '<i></i><i></i><i></i><i></i><i></i><i></i><i></i>',
  games: '<svg viewBox="0 0 128 68"><path d="M5 61 C25 22 46 59 65 31 S104 33 123 7"/></svg>',
  fire: '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>',
};

for (const [index, [name, photo, effect, description]] of experiences.entries()) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.revealDelay = index * 125;
  card.style.setProperty('--experience-delay', card.dataset.revealDelay + 'ms');
  card.setAttribute('aria-haspopup', 'dialog');
  const image = new Image();
  image.src = photo;
  image.alt = '';
  image.loading = 'lazy';
  const title = document.createElement('span');
  title.className = 'card-title';
  title.textContent = name;
  const label = document.createElement('span');
  label.className = 'card-link';
  label.textContent = 'Explore';
  label.setAttribute('aria-hidden', 'true');
  const graphic = document.createElement('span');
  graphic.className = 'experience-motion motion-' + effect;
  graphic.setAttribute('aria-hidden', 'true');
  graphic.innerHTML = experienceGraphics[effect];
  card.append(image, graphic, title, label);
  card.addEventListener('click', () => {
    selectedCard = card;
    detailPhoto.src = photo;
    document.querySelector('#detail-title').textContent = name;
    document.querySelector('#detail-text').textContent = description;
    detail.showModal();
  });
  cards.append(card);
  experienceObserver.observe(card);
}
detail.addEventListener('close', () => selectedCard?.focus());

const film = document.querySelector('#experience-film');
const filmSlide = document.querySelector('#film');
let filmInView = false;

function startFilm() {
  if (reducedMotion.matches || !filmInView || main.hidden || joinDialog.open) return;
  film.muted = true;
  film.play().catch(() => {
    filmSlide.classList.remove('film-playing');
  });
}

film.addEventListener('playing', () => filmSlide.classList.add('film-playing'));
film.addEventListener('error', () => filmSlide.classList.remove('film-playing'));
document.querySelector('#replay').addEventListener('click', () => film.pause());
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) film.pause();
  else startFilm();
});
new IntersectionObserver(([entry]) => {
  filmInView = entry.isIntersecting;
  if (filmInView) startFilm();
  else film.pause();
}).observe(filmSlide);

const joinDialog = document.querySelector('#join');
const joinTriggers = document.querySelectorAll('[data-open-join]');
let joinTrigger;
const joinForm = document.querySelector('#join-form');
const aboutStep = document.querySelector('#join-about');
const destinationStep = document.querySelector('#join-destination');
const phone = document.querySelector('#guest-phone');
const otherDestination = document.querySelector('#other-destination');
const otherLabel = document.querySelector('#other-label');
const joinSubmit = document.querySelector('#join-submit');
const joinStatus = document.querySelector('#join-status');
const joinTitle = document.querySelector('#join-title');
const joinSubtitle = document.querySelector('#join-subtitle');
const joinCount = document.querySelector('#join-count');
const done = document.querySelector('#join-done');
let resumeFilm = false;

function showJoinStep(destination) {
  aboutStep.hidden = aboutStep.disabled = destination;
  destinationStep.hidden = destinationStep.disabled = !destination;
  joinDialog.dataset.step = destination ? '2' : '1';
  joinCount.textContent = destination ? '2 / 2' : '1 / 2';
  joinTitle.textContent = destination ? 'Choose your favourite destination' : 'Be a Part of the OFF DUTY Community';
  joinSubtitle.textContent = destination
    ? 'Where would you most like to go on your next getaway?'
    : 'Choose your community and get exclusive updates on upcoming trips & experiences.';
  joinStatus.textContent = '';
  joinDialog.scrollTop = 0;
  joinTitle.focus({ preventScroll: true });
}

function openJoin(event) {
  joinTrigger = event.currentTarget;
  resumeFilm = !film.paused;
  film.pause();
  joinDialog.showModal();
  joinDialog.scrollTop = 0;
  joinTitle.focus({ preventScroll: true });
}
for (const trigger of joinTriggers) trigger.addEventListener('click', openJoin);
document.querySelector('#close-join').addEventListener('click', () => joinDialog.close());
done.addEventListener('click', () => joinDialog.close());
joinDialog.addEventListener('close', () => {
  joinTrigger.focus({ preventScroll: true });
  if (resumeFilm) startFilm();
});

phone.addEventListener('input', () => phone.setCustomValidity(''));
document.querySelector('#join-back').addEventListener('click', () => showJoinStep(false));
destinationStep.addEventListener('change', () => {
  const selected = joinForm.querySelector('[name="destination"]:checked')?.value === 'Other';
  otherLabel.hidden = otherDestination.hidden = otherDestination.disabled = !selected;
  otherDestination.required = selected;
});

joinForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (destinationStep.hidden) {
    const digits = phone.value.replace(/\D/g, '');
    if (!/^\+?[\d ().-]+$/.test(phone.value.trim()) || digits.length < 10 || digits.length > 15) {
      phone.setCustomValidity('Enter a valid phone number, including the country code if needed.');
      phone.reportValidity();
      return;
    }
    showJoinStep(true);
    return;
  }

  const fields = new FormData(joinForm);
  fields.set('name', document.querySelector('#guest-name').value);
  fields.set('phone', phone.value);
  fields.set('community', aboutStep.querySelector('[name="community"]:checked').value);
  joinSubmit.disabled = true;
  document.querySelector('#join-back').disabled = true;
  joinStatus.textContent = 'Submitting…';
  try {
    const response = await fetch('/api/community', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(fields)),
    });
    if (!response.ok) {
      const result = await response.json();
      joinStatus.textContent = result.error || 'Unable to save your signup. Please try again.';
      return;
    }
    destinationStep.hidden = destinationStep.disabled = true;
    joinForm.reset();
    joinCount.parentElement.hidden = true;
    joinTitle.textContent = 'You’re on the list';
    joinSubtitle.textContent = 'Thanks for joining the OFF DUTY community.';
    joinStatus.textContent = '';
    done.hidden = false;
    joinDialog.scrollTop = 0;
    if (joinDialog.open) joinTitle.focus({ preventScroll: true });
  } catch {
    joinStatus.textContent = 'Unable to save your signup. Please try again.';
  } finally {
    joinSubmit.disabled = false;
    document.querySelector('#join-back').disabled = false;
  }
});

const lensFeature = document.querySelector('.experience-lenses');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const lensObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    lensObserver.disconnect();
    const looks = ['stays', 'games', 'music', 'fire'];
    const photos = ['card-stays.webp', 'card-games.webp', 'montage-party-landscape-native.webp', 'montage-camping-landscape-native.webp'];

    Promise.all(photos.map(src => {
      const photo = new Image();
      photo.src = src;
      return photo.decode();
    })).then(() => {
      if (reducedMotion.matches) return;
      const frames = lensFeature.querySelector('.experience-frames');
      const lenses = lensFeature.querySelectorAll('.experience-lens');
      const showLook = (look, index) => {
        if (reducedMotion.matches) return;
        lensFeature.dataset.look = look;
        lensFeature.dataset.playing = '';
        const turn = index % 2 ? -1 : 1;
        frames.animate([
          { transform: 'perspective(900px) rotateY(0deg) rotateX(0deg)' },
          { transform: `perspective(900px) rotateY(${turn * 12}deg) rotateX(5deg)`, offset: .34 },
          { transform: 'perspective(900px) rotateY(0deg) rotateX(0deg)' },
        ], { duration: 620, easing: 'cubic-bezier(.22,.65,.32,1)' });
        for (const lens of lenses) {
          for (const animation of lens.getAnimations({ subtree: true })) {
            if (animation.animationName === 'lens-push-in') animation.currentTime = 0;
          }
        }
      };
      looks.forEach((look, index) => {
        if (index === 0) showLook(look, index);
        else setTimeout(() => showLook(look, index), index * 1500);
      });
    }).catch(() => {
      // The initial still remains available if a later scene fails to load.
    });
  }, { threshold: .4 });
  lensObserver.observe(lensFeature);
}
