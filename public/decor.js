// OFF DUTY — decorative layer: sticky notes, a stamp, a ticket stub and travel doodles
// in the empty side areas. Purely visual: hidden from screen readers.
(() => {
  const add = (sel, html) => {
    const s = document.querySelector(sel); if (!s) return;
    const d = document.createElement('div');
    d.className = 'decor'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = html;
    s.prepend(d);
  };
  const mountain = '<svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M2 34 22 6l9 13 7-9 24 24z"/><path d="M17 13l5 5 4-3M34 15l4 4 4-2"/><circle cx="52" cy="8" r="4"/></svg>';
  add('.getaway', `
    <i class="decor-topo"></i>
    <div class="decor-side">
      <div class="note n1"><b>Pack light.</b>We’ve got <u>the rest</u> covered.</div>
      <div class="polaroid float p1" style="--p:40% center"><img src="card-music.webp" alt="" loading="lazy"><span>night two ♪</span></div>
      <div class="polaroid float p2" style="--p:55% center"><img src="card-fire.webp" alt="" loading="lazy"><span>best seat in the house</span></div>
      <div class="sticker float k1" style="--d:6s"><span><b>2N·3D</b>all sorted</span></div>
      <div class="sticker sticker--dark float k2" style="--d:8s;--dl:-3s"><span><b>Live</b>DJ nights</span></div>
      <span class="chip c1"><i></i>Window seat, mountain views</span>
      <span class="chip c2"><i></i>Bonfire at 9 pm</span>
      <svg class="doodle big tent" viewBox="0 0 120 70"><path d="M8 62 60 8l52 54z"/><path d="M60 8v54M60 62 44 40M60 62l16-22"/><path d="M2 62h116"/><path d="M96 20c4-6 10-6 12 0-2 6-10 6-12 0zM30 16l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/></svg>
      <svg class="doodle big notes float" style="--d:5s" viewBox="0 0 60 60"><path d="M14 44V14l28-6v30"/><circle cx="9" cy="45" r="5"/><circle cx="37" cy="39" r="5"/><path d="M14 22l28-6"/></svg>
      <i class="spark s4"></i><i class="spark s5"></i>
      <div class="note note--orange n2"><b>In the bag</b><ul><li>Coach from Delhi</li><li>Stay &amp; meals</li><li>Music nights</li><li>New friends</li></ul></div>
      <svg class="doodle route" viewBox="0 0 1000 140" preserveAspectRatio="none"><path d="M10 110 C160 20 260 130 400 90 S640 10 760 70 900 120 990 30" stroke-dasharray="2 9" vector-effect="non-scaling-stroke"/></svg>
      <svg class="doodle compass" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="31" stroke-dasharray="2 6"/><path d="M50 18l8 32-8 32-8-32z"/><path d="M18 50l32-8 32 8-32 8z" opacity=".5"/><text x="46" y="9">N</text></svg>
      <div class="polaroid float p5" style="--p:center;--d:8s;--dl:-1s"><img src="montage-coach-landscape.webp" alt="" loading="lazy"><span>road trip mode</span></div>
      <div class="sticker sticker--dark float k6" style="--d:7s;--dl:-4s"><span><b>17</b>escapes</span></div>
      <div class="note note--paper n6"><b>Friday, 8 pm</b>Coach leaves <u>Delhi &amp; Gurgaon</u>.</div>
      <span class="chip c6"><i></i>Trip Captain on board</span>
      <div class="note note--orange n7"><b>Saturday night</b>DJ party, <u>8:30 sharp</u>.</div>
      <div class="sticker float k7" style="--d:6s;--dl:-2s"><span><b>4–5★</b>stays</span></div>
      <div class="polaroid float p6" style="--p:center;--d:9s;--dl:-5s"><img src="montage-food-landscape-native.webp" alt="" loading="lazy"><span>lunch is on us</span></div>
      <span class="chip c7"><i></i>Sunday: live music night</span>
      <i class="spark s1"></i><i class="spark s2"></i>
    </div>`);
  add('.community-slide', `
    <i class="decor-topo"></i>
    <div class="decor-side">
      <div class="note note--orange n5"><b>Coming solo?</b>You won’t be for long.</div>
      <div class="sticker float k5" style="--d:6s"><span><b>Hi!</b>say hello</span></div>
      <span class="chip c5"><i></i>Trip updates, no spam</span>
      <i class="spark s3"></i>
    </div>`);

  // phones & tablets: the side columns don't fit, so the same pieces go into a
  // swipeable scrapbook strip under the section heading (shown only below 1240px)
  const strip = (sel, after, picks) => {
    const s = document.querySelector(sel), side = s?.querySelector('.decor-side'), anchor = s?.querySelector(after);
    if (!side || !anchor) return;
    const row = document.createElement('div');
    row.className = 'decor-strip'; row.setAttribute('aria-hidden', 'true');
    picks.forEach((cls, i) => {
      const el = side.querySelector('.' + cls); if (!el) return;
      const c = el.cloneNode(true);
      c.classList.remove(cls);
      c.style.setProperty('--r', (i % 2 ? 4 : -4) + 'deg');
      row.append(c);
    });
    anchor.after(row);
  };
  strip('.getaway', '.slide-heading', ['p1', 'n1', 'k1', 'p2', 'n2', 'k2', 'p5', 'n6', 'k6', 'p6', 'n7', 'k7']);
  strip('.community-slide', '.community-intro', ['n5', 'k5', 'c5']);

  // keep side decorations below each section's heading, whatever size the heading wraps to
  const place = () => {
    for (const sel of ['.getaway']) {
      const s = document.querySelector(sel), h = s?.querySelector('.slide-heading'), d = s?.querySelector('.decor-side');
      if (h && d) d.style.top = (h.offsetTop + h.offsetHeight + 12) + 'px';
    }
  };
  place();
  addEventListener('resize', place);
  addEventListener('load', place);
  document.fonts?.ready.then(place);
  new MutationObserver(place).observe(document.querySelector('#experience'), { attributes: true, attributeFilter: ['hidden'] });
})();

// Phone signature layer: crossing ticker tapes, a turning stamp and a ticket stub.
// Visual only; the styles keep all of it off larger screens.
(() => {
  const tape = (cls, words) => {
    const run = '<span>' + words.map(w => w + ' ✦').join(' ') + '</span>';
    const d = document.createElement('div');
    d.className = 'm-tape ' + cls; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<div>' + run + run + '</div>';
    return d;
  };
  const film = document.querySelector('#film'), content = film?.querySelector('.film-content');
  if (film && content) {
    content.prepend(
      tape('m-tape--dark', ['Take a break', 'Make memories', 'Find your people', 'Go off duty']),
      tape('m-tape--orange', ['Manali', 'Shimla', 'Kasol', 'Jibhi', 'Bir Billing', 'McLeod Ganj', 'Sissu', 'Mussoorie', 'Nainital', 'Rishikesh']));
    const stamp = document.createElement('div');
    stamp.className = 'm-stamp'; stamp.setAttribute('aria-hidden', 'true');
    stamp.innerHTML = '<svg class="m-stamp-ring" viewBox="0 0 120 120"><defs><path id="m-stamp-arc" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><circle cx="60" cy="60" r="58"/><circle cx="60" cy="60" r="33"/><text><textPath href="#m-stamp-arc" textLength="284">TAKE A BREAK ✦ MAKE MEMORIES ✦ OFF DUTY ✦</textPath></text></svg>' +
      '<svg class="m-stamp-mark" viewBox="0 0 64 36"><path d="M2 34 22 6l9 13 7-9 24 24z"/><path d="M17 13l5 5 4-3M34 15l4 4 4-2"/></svg>';
    content.before(stamp);
  }
  const contact = document.querySelector('#contact');
  contact?.prepend(tape('m-tape--orange', ['Your next getaway', 'Starts here', 'Take a break', 'Make memories']));
  const chips = document.querySelector('.workation-chips');
  if (chips) {
    const stub = document.createElement('li');
    stub.className = 'm-stub'; stub.setAttribute('aria-hidden', 'true');
    stub.innerHTML = '<small>Workation pass</small><b>Desk → Hills</b><i></i>';
    chips.prepend(stub);
  }
  document.querySelectorAll('.audience-card').forEach((card, i) => card.dataset.no = '0' + (i + 1));
})();

// The photo-and-notes strips drift along continuously and loop without a seam. The movement is a
// single transform animation, so the browser keeps it smooth even while photos are still loading.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SPEED = 38;                                   // pixels per second
  for (const strip of document.querySelectorAll('.decor-strip')) {
    const originals = [...strip.children];
    if (!originals.length) continue;
    const run = document.createElement('div');
    run.className = 'decor-run';
    run.append(...originals);
    strip.append(run);
    strip.classList.add('is-auto');
    const fit = () => {
      run.querySelectorAll('[data-copy]').forEach(el => el.remove());
      const setWidth = run.scrollWidth;
      if (!setWidth) return;
      // enough copies that half the row always covers the strip, in an even number of sets
      const sets = 2 * Math.max(1, Math.ceil(strip.clientWidth / setWidth));
      for (let n = 1; n < sets; n++) for (const el of originals) {
        const copy = el.cloneNode(true); copy.dataset.copy = ''; run.append(copy);
      }
      run.style.animationDuration = (setWidth * sets / 2 / SPEED) + 's';
    };
    // the page is hidden behind the intro at first, so measure again whenever the strip gets a new size
    let fitted = -1;
    const refit = () => { if (strip.clientWidth && strip.clientWidth !== fitted) { fitted = strip.clientWidth; fit(); } };
    refit();
    if ('ResizeObserver' in window) new ResizeObserver(refit).observe(strip);
    const stage = document.querySelector('#experience');
    if (stage) new MutationObserver(() => requestAnimationFrame(refit)).observe(stage, { attributes: true, attributeFilter: ['hidden'] });
    addEventListener('resize', refit);
    addEventListener('load', () => { fitted = -1; refit(); }, { once: true });
    let timer;
    const pause = () => { clearTimeout(timer); strip.classList.add('is-held'); };
    const resume = () => { clearTimeout(timer); timer = setTimeout(() => strip.classList.remove('is-held'), 1200); };
    strip.addEventListener('pointerdown', pause, { passive: true });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) strip.addEventListener(type, resume, { passive: true });
  }
})();

// Hero highlights line: repeat the list so the scroll loops without a gap.
(() => {
  const run = document.querySelector('.hero-ticker-run'), list = run?.querySelector('ul');
  if (!list) return;
  for (let n = 0; n < 5; n++) {
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true'); copy.removeAttribute('aria-label');
    run.append(copy);
  }
})();
