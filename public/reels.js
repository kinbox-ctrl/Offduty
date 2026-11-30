/* OFF DUTY — guest reels. Clicking an experience card opens a film strip of
   short testimonial "reels" that play one after another, story-style.
   NOTE: the testimonials below are DEMO content. While DEMO is true a single
   small line under the strip says they are sample stories. Replace REELS with real guest reviews before launch and set
   DEMO = false to remove the label. */
(() => {
  const DEMO = true;
  const REELS = {
    'Luxury Stays': {
      blurb: 'Slow mornings, warm interiors and mountain views.',
      items: [
        ['card-stays.webp', 5, 'Woke up to snow peaks from the bed. I did not want to check out.', 'Ananya S.', 'Delhi', 'The room & the view'],
        ['stay-2x.webp', 5, 'Fireplace on, chai in hand, phone on silent. Exactly the break I needed.', 'Rohan M.', 'Gurugram', 'The lounge'],
        ['hero-5-m.webp', 4, 'Spotless rooms and really warm staff. The breakfast spread was a surprise.', 'Meera K.', 'Chandigarh', 'Food & service'],
        ['destination-pines-2x.webp', 5, 'Quiet, tucked into the pines, and still ten minutes from the café street.', 'Kabir T.', 'Noida', 'The location'],
      ],
    },
    'DJ Nights & Live Music': {
      blurb: 'Live sets at sunset, then the dance floor.',
      items: [
        ['montage-party-portrait-native.webp', 5, 'The DJ set under fairy lights was the best night of my year.', 'Ishita R.', 'Delhi', 'DJ night'],
        ['card-music.webp', 5, 'Came with zero friends on the trip. Left the dance floor with twelve.', 'Arjun P.', 'Jaipur', 'The crowd'],
        ['music-2x.webp', 4, 'Acoustic set at sunset, then it properly kicked off. Sound was great.', 'Sana V.', 'Lucknow', 'Live music'],
        ['hero-4-m.webp', 5, 'Good music, good people, and nobody pushing you to do anything.', 'Dev A.', 'Delhi', 'The vibe'],
      ],
    },
    'Games & Activities': {
      blurb: 'Get outside, get a game going, meet the crew.',
      items: [
        ['card-games.webp', 5, 'Lawn games turned strangers into a team in about ten minutes.', 'Tanvi G.', 'Pune', 'Group games'],
        ['games-2x.webp', 5, 'I have not laughed that hard since college. The hosts kept it easy and fun.', 'Nikhil B.', 'Delhi', 'The hosts'],
        ['hero-2-m.webp', 5, 'The sunrise walk was optional. Go anyway. Worth the early alarm.', 'Riya D.', 'Faridabad', 'Sunrise walk'],
        ['montage-coach-portrait.webp', 4, 'Even the bus ride was fun. Comfy seats, music on, snacks going round.', 'Aman J.', 'Ghaziabad', 'The journey'],
      ],
    },
    'Bonfires & Parties': {
      blurb: 'A seat by the fire and a sky full of stars.',
      items: [
        ['montage-camping-portrait-native.webp', 5, 'Bonfire, old songs, and a sky I had forgotten existed.', 'Pooja N.', 'Delhi', 'Bonfire night'],
        ['card-fire.webp', 5, 'We sat by the fire till 2am swapping stories with people we met that day.', 'Varun S.', 'Gurugram', 'The company'],
        ['fire-2x.webp', 5, 'Hot soup, warm blankets, cold air. They thought of everything.', 'Naina C.', 'Dehradun', 'The little things'],
        ['hero-3-m.webp', 4, 'Came as a couple, ended up part of a group. Already planning the next one.', 'Aditi & Karan', 'Delhi', 'Couples trip'],
      ],
    },
  };
  const DURATION = 5600;
  const cards = document.querySelector('#cards');
  if (!cards) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const dlg = document.createElement('dialog');
  dlg.className = 'reels';
  dlg.setAttribute('aria-labelledby', 'reels-title');
  dlg.innerHTML = `
    <header class="reels-head">
      <div><p class="eyebrow">GUEST REELS</p><h2 id="reels-title"></h2><p class="reels-blurb"></p></div>
      <button type="button" class="close reels-close" aria-label="Close guest reels">×</button>
    </header>
    <div class="reels-film">
      <button type="button" class="reels-arrow" data-dir="-1" aria-label="Previous reel">‹</button>
      <div class="reels-strip" tabindex="0" aria-label="Guest reels. Use the arrow keys to move between them."></div>
      <button type="button" class="reels-arrow" data-dir="1" aria-label="Next reel">›</button>
    </div>
    <footer class="reels-foot">
      <button type="button" class="skip reels-pause" aria-pressed="false">Pause</button>
      <span class="reels-count" aria-live="polite"></span>
      <button type="button" class="enter reels-join" data-reels-join>Join our community</button>
      ${DEMO ? '<small class="reels-note">Sample stories shown while our first getaways are being planned.</small>' : ''}
    </footer>`;
  document.body.append(dlg);
  const strip = dlg.querySelector('.reels-strip');
  const count = dlg.querySelector('.reels-count');
  const pauseBtn = dlg.querySelector('.reels-pause');
  let reels = [], active = -1, started = 0, elapsed = 0, paused = false, held = false, raf = 0, opener = null;

  function build(name) {
    const set = REELS[name];
    dlg.querySelector('#reels-title').textContent = name;
    dlg.querySelector('.reels-blurb').textContent = set.blurb;
    strip.replaceChildren(...set.items.map(([photo, stars, quote, who, city, tag], i) => {
      const el = document.createElement('article');
      el.className = 'reel';
      el.innerHTML = `
        <img alt="" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">
        <div class="reel-bars" aria-hidden="true">${set.items.map(() => '<i><b></b></i>').join('')}</div>
        <div class="reel-top"><span class="reel-avatar"></span><span class="reel-who"><strong></strong><small></small></span></div>
        <div class="reel-body"><span class="reel-tag"></span><blockquote></blockquote><span class="reel-stars" role="img"></span></div>`;
      el.querySelector('img').src = photo;
      el.querySelector('.reel-avatar').textContent = who.split(/\s|&/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('');
      el.querySelector('strong').textContent = who;
      el.querySelector('small').textContent = city;
      el.querySelector('.reel-tag').textContent = tag;
      el.querySelector('blockquote').textContent = '“' + quote + '”';
      const st = el.querySelector('.reel-stars');
      st.textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);
      st.setAttribute('aria-label', stars + ' out of 5 stars');
      el.addEventListener('click', (e) => {
        if (i !== active) return go(i);
        const r = el.getBoundingClientRect();           // tap left third = back, rest = forward
        go(active + (e.clientX - r.left < r.width / 3 ? -1 : 1));
      });
      return el;
    }));
    reels = [...strip.children];
  }

  function go(i, instant) {
    const n = reels.length;
    active = (i + n) % n;
    elapsed = 0; started = performance.now();
    reels.forEach((r, k) => {
      r.classList.toggle('is-active', k === active);
      r.setAttribute('aria-hidden', String(k !== active));
      r.querySelectorAll('.reel-bars b').forEach((b, bi) => { b.style.transform = `scaleX(${bi < active ? 1 : 0})`; });
    });
    const el = reels[active];
    strip.scrollTo({ left: el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2, behavior: instant || reduced ? 'auto' : 'smooth' });
    count.textContent = `${active + 1} / ${n}`;
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (active < 0) return;
    const stop = paused || held || reduced || document.hidden;
    dlg.classList.toggle('is-paused', stop);
    if (stop) { started = now - elapsed; return; }
    elapsed = now - started;
    const bar = reels[active].querySelectorAll('.reel-bars b')[active];
    if (bar) bar.style.transform = `scaleX(${Math.min(1, elapsed / DURATION)})`;
    if (elapsed >= DURATION) go(active + 1);
  }

  function open(name, from) {
    if (!REELS[name]) return false;
    opener = from;
    build(name);
    paused = false; pauseBtn.setAttribute('aria-pressed', 'false'); pauseBtn.textContent = 'Pause';
    dlg.showModal();
    go(0, true); strip.focus({ preventScroll: true });
    requestAnimationFrame(() => go(0, true));   // re-centre once layout has settled
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    return true;
  }

  // take over the experience cards' click (they used to open a plain photo pop-up)
  document.addEventListener('click', (e) => {
    const card = e.target.closest('#cards .card');
    if (!card) return;
    const name = card.querySelector('.card-title')?.textContent;
    if (open(name, card)) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  dlg.addEventListener('close', () => { cancelAnimationFrame(raf); active = -1; strip.replaceChildren(); opener?.focus({ preventScroll: true }); });
  dlg.querySelector('.reels-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.querySelectorAll('.reels-arrow').forEach((b) => b.addEventListener('click', () => go(active + Number(b.dataset.dir))));
  pauseBtn.addEventListener('click', () => {
    paused = !paused; pauseBtn.setAttribute('aria-pressed', String(paused)); pauseBtn.textContent = paused ? 'Play' : 'Pause';
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { go(active + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(active - 1); e.preventDefault(); }
    else if (e.key === ' ' && e.target === strip) { pauseBtn.click(); e.preventDefault(); }
  });
  // press and hold to pause, swipe to move
  let sx = null;
  strip.addEventListener('pointerdown', (e) => { held = true; sx = e.clientX; });
  const release = (e) => {
    held = false;
    if (sx != null && e.clientX != null && Math.abs(e.clientX - sx) > 50 && e.pointerType !== 'mouse') go(active + (e.clientX < sx ? 1 : -1));
    sx = null;
  };
  strip.addEventListener('pointerup', release); strip.addEventListener('pointercancel', release); strip.addEventListener('pointerleave', () => { held = false; });
  // the join button hands over to the existing sign-up pop-up
  dlg.querySelector('[data-reels-join]').addEventListener('click', () => {
    dlg.close(); document.querySelector('[data-open-join]')?.click();
  });
})();
