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
