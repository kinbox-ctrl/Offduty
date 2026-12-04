/* OFF DUTY — "Step inside" look-around viewer.
   Wide real photographs are wrapped onto the inside of a cylinder and rendered
   with a perspective camera (WebGL), so dragging feels like turning your head.
   To add a place: drop a wide panorama in /pano and add an entry to PLACES.
   `arc` is how many degrees the photo spans left-to-right (360 for a full loop). */
(() => {
  const C = 'https://commons.wikimedia.org/wiki/File:';
  const PLACES = [
    { id: 'manali', name: 'Manali', tag: 'Kullu Valley', scenes: [
      { id: 'manali-valley', title: 'Valley floor', w: 3840, h: 951, arc: 180, start: .42,
        credit: ['Vikramdeep Sidhu', 'CC BY 2.0', C + 'A_Panorama_at_Manali_(10441540385).jpg'],
        spots: [[.47, .36, 'The ridgeline', 'Afternoon light breaks over the ridge and pours into the valley.'],
                [.55, .84, 'The river bed', 'Snowmelt runs over the boulders all through the warmer months.'],
                [.93, .74, 'The road in', 'Tea stalls, small shops and the first café stop.']] },
      { id: 'manali-peaks', title: 'Above the valley', w: 3250, h: 1300, arc: 130, start: .55,
        credit: ['Vikramdeep Sidhu', 'CC BY 2.0', C + 'A_panorama_at_Manali_(10441174435).jpg'],
        spots: [[.55, .82, 'The way down', 'The road loops back and forth down to the valley floor.'],
                [.07, .7, 'Snow line', 'Even in summer the highest slopes hold on to their snow.']] },
    ] },
    { id: 'shimla', name: 'Shimla', tag: 'The Ridge', scenes: [
      { id: 'shimla-ridge', title: 'View from the Ridge', w: 3840, h: 1220, arc: 150, start: .42,
        credit: ['Biswarup Ganguly', 'CC BY 3.0', C + 'Northern_View_-_Ridge_-_Shimla_2014-05-08_1469-1473.JPG'],
        spots: [[.42, .3, 'Hillside town', 'Houses stack up the slope, one roof above the next.'],
                [.08, .78, 'Red rooftops', 'The bazaar sits just below the Ridge.']] },
      { id: 'shimla-mall', title: 'Mall Road rooftops', w: 3302, h: 1300, arc: 130, start: .5,
        credit: ['Biswarup Ganguly', 'CC BY 3.0', C + 'Southern_View,_Mall_Road,_Shimla.jpg'],
        spots: [[.48, .36, 'Layers of hills', 'Ridge after ridge fades into the haze to the south.'],
                [.9, .42, 'Old buildings', 'Timber balconies and tin roofs line the Mall Road.']] },
      { id: 'shimla-night', title: 'After dark', w: 3840, h: 1286, arc: 140, start: .68,
        credit: ['KennyOMG', 'CC BY-SA 4.0', C + 'Shimla_night.jpg'],
        spots: [[.62, .62, 'Town lights', 'After sunset the whole hillside lights up.']] },
    ] },
    { id: 'lahaul', name: 'Sissu & Lahaul', tag: 'High valley', scenes: [
      { id: 'lahaul-valley', title: 'The high road', w: 3662, h: 1300, arc: 140, start: .55,
        credit: ['Vikramdeep Sidhu', 'CC BY 2.0', C + 'A_Panorama_at_Lahaul_(10441410805).jpg'],
        spots: [[.5, .3, 'Snow peaks', 'A wall of peaks under a deep blue, thin-air sky.'],
                [.1, .8, 'The road', 'High-altitude gravel. Slow driving, big views.']] },
      { id: 'lahaul-keylong', title: 'Keylong valley', w: 2600, h: 1300, arc: 110, start: .6,
        credit: ['Timothy A. Gonsalves', 'CC BY-SA 4.0', C + 'Keylong_West_Lahaul_Himachal_Oct22_A7C_03375_panorama.jpg'],
        spots: [[.78, .52, 'Snow peaks', 'Fresh snow on the tops while the valley stays green.'],
                [.2, .68, 'Village and fields', 'Terraced fields and a scatter of houses on the valley floor.']] },
    ] },
    { id: 'kasol', name: 'Kasol', tag: 'Parvati Valley', scenes: [
      { id: 'kasol-valley', title: 'Above the village', w: 3840, h: 1248, arc: 140, start: .55,
        credit: ['RawatKiran', 'CC BY-SA 4.0', C + 'Panorama_of_Kasol_mountain_view.jpg'],
        spots: [[.62, .3, 'The rocky top', 'Grass and bare rock where the trees give out.'],
                [.35, .62, 'Cedar forest', 'Tall, dark conifers cover the slopes around the village.']] },
    ] },
    { id: 'mcleod', name: 'McLeod Ganj', tag: 'Dharamshala', scenes: [
      { id: 'mcleod-temple', title: 'From the temple complex', w: 3840, h: 844, arc: 190, start: .6,
        credit: ['Adam Jones', 'CC BY-SA 2.0', C + 'Panorama_from_Tsuglagkhang_Complex_-_McLeod_Ganj_-_Himachal_Pradesh_-_India_(26749957226).jpg'],
        spots: [[.58, .5, 'The far ridge', 'Forest covers the ridge on the other side of the valley.'],
                [.91, .42, 'Hillside buildings', 'Guesthouses and homes step down the slope.']] },
      { id: 'mcleod-tipa', title: 'Over the Kangra valley', w: 3782, h: 630, arc: 210, start: .47,
        credit: ['Dave Kleinschmidt', 'CC BY-SA 2.0', C + 'Panoramic_view_from_the_Tibetan_Institute_of_Performing_Arts,_just_above_Dharamsala.jpg'],
        spots: [[.47, .52, 'The plains below', 'The valley opens out far below the town.'],
                [.17, .32, 'Steep slopes', 'The hills rise sharply right behind McLeod Ganj.']] },
    ] },
    { id: 'mussoorie', name: 'Mussoorie', tag: 'Above the Doon', scenes: [
      { id: 'mussoorie-town', title: 'Above the clouds', w: 3494, h: 768, arc: 190, start: .5,
        credit: ['DDohler', 'CC BY 2.0', C + 'Mussoorie_panorama.jpg'],
        spots: [[.5, .42, 'Sea of cloud', 'Some mornings the valley below disappears under cloud.'],
                [.9, .78, 'Hillside town', 'Red and green roofs stacked along the ridge.']] },
      { id: 'mussoorie-dalai', title: 'Dalai Hills', w: 3840, h: 702, arc: 200, start: .5,
        credit: ['Navneet Sharma', 'CC BY-SA 4.0', C + 'Dalai_Hills_Panorama.jpg'],
        spots: [[.5, .62, 'Folded ridges', 'Dry, brown ridges run one behind the other.'],
                [.75, .5, 'Snow on the horizon', 'On a clear day white peaks show behind the front range.']] },
    ] },
    { id: 'rishikesh', name: 'Rishikesh', tag: 'Ganga valley', scenes: [
      { id: 'rishikesh-city', title: 'The town from the hills', w: 3840, h: 962, arc: 180, start: .42,
        credit: ['Sunil3jat', 'CC BY-SA 4.0', C + 'View_of_rishikesh_city_from_wild.jpg'],
        spots: [[.42, .62, 'The town', 'Rishikesh spread across the valley floor, catching the low sun.'],
                [.14, .62, 'The river', 'The Ganga leaves the hills here and widens out.']] },
    ] },
    { id: 'nainital', name: 'Nainital', tag: 'Naini Lake', scenes: [
      { id: 'nainital-lake', title: 'From the lake', w: 3840, h: 470, arc: 240, start: .5,
        credit: ['Rishabh Tatiraju', 'CC BY-SA 3.0', C + 'Nainital_Panorama_from_Naini_Lake.jpg'],
        spots: [[.52, .32, 'Wooded slopes', 'Forest climbs straight up from the water on every side.'],
                [.56, .78, 'The lakefront', 'Hotels and the promenade line the shore.']] },
    ] },
    { id: 'bhimtal', name: 'Bhimtal', tag: 'Lake town', scenes: [
      { id: 'bhimtal-lake', title: 'Lake and town', w: 3840, h: 1122, arc: 150, start: .4,
        credit: ['Abhimanyu7793', 'CC BY-SA 4.0', C + 'Bhimtal_Panorama.jpg'],
        spots: [[.17, .72, 'The lake', 'Bhimtal sits in a bowl of hills at about 1,370 metres.'],
                [.6, .78, 'The town', 'Houses spread up the slope from the shore.']] },
    ] },
  ];

  const root = document.querySelector('#xp');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const stage = $('.xp-stage'), canvas = $('canvas'), spotsEl = $('.xp-hotspots');
  const placesEl = $('.xp-places'), scenesEl = $('.xp-scenes'), card = $('.xp-card');
  const titleEl = $('.xp-title strong'), kickerEl = $('.xp-title small'), creditEl = $('.xp-credit');
  const mapThumb = $('.xp-map i'), hint = $('.xp-hint'), loader = $('.xp-loader');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rad = (d) => d * Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------- WebGL ----------
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  let prog, uni = {}, tex;
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision highp float;
      uniform sampler2D t; uniform vec2 res; uniform float yaw, pitch, f, arc, H, fade;
      void main(){
        vec2 p = (gl_FragCoord.xy * 2. - res) / res.y;
        vec3 d = vec3(p.x, p.y, f);
        float c = cos(pitch), s = sin(pitch);
        d = vec3(d.x, d.y * c + d.z * s, -d.y * s + d.z * c);
        float lon = atan(d.x, d.z) + yaw;
        float h = d.y / length(d.xz);
        vec2 uv = vec2(lon / arc + .5, .5 - h / H);
        if (arc > 6.2) uv.x = fract(uv.x);
        vec3 col = texture2D(t, clamp(uv, 0., 1.)).rgb;
        float edge = smoothstep(0., .012, uv.x) * smoothstep(0., .012, 1. - uv.x) * smoothstep(-.002, .01, uv.y) * smoothstep(-.002, .01, 1. - uv.y);
        if (arc > 6.2) edge = 1.;
        float vig = 1. - .34 * pow(length(p * vec2(res.y / res.x, 1.)), 2.4);
        gl_FragColor = vec4(col * edge * vig * fade, 1.);
      }`));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['res', 'yaw', 'pitch', 'f', 'arc', 'H', 'fade']) uni[n] = gl.getUniformLocation(prog, n);
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  } else {
    root.classList.add('xp-nogl');
  }

  // ---------- state ----------
  const cam = { yaw: 0, pitch: 0, zoom: 1, tYaw: 0, tPitch: 0, tZoom: 1, fade: 0, tFade: 0, push: 0 };
  let place = PLACES[0], scene = null, geo = null, W = 1, Hpx = 1, visible = false, started = false;
  let dragging = false, lastX = 0, lastY = 0, velYaw = 0, lastInput = 0, touched = false, loadId = 0;
  const cache = new Map();

  function geometry(sc) {
    const arc = rad(sc.arc), H = arc * sc.h / sc.w;
    return { arc, H, f0: 1 / ((H / 2) * 0.985), full: sc.arc >= 359 };
  }
  function limits() {
    const aspect = W / Hpx;
    let minZoom = 1;
    if (!geo.full && geo.arc / 2 < rad(84)) minZoom = Math.max(1, aspect / (geo.f0 * Math.tan(geo.arc / 2 * 0.98)));
    const z = Math.max(cam.zoom, minZoom), f = geo.f0 * z;
    const halfH = Math.atan(aspect / f);
    return {
      minZoom, f, halfH,
      yawMax: geo.full ? Infinity : Math.max(0, geo.arc / 2 - halfH - 0.004),
      pitchMax: Math.max(0, Math.atan(geo.H / 2) - Math.atan(1 / f) - 0.004),
    };
  }

  function resize() {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width * dpr)); Hpx = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== W || canvas.height !== Hpx) { canvas.width = W; canvas.height = Hpx; gl?.viewport(0, 0, W, Hpx); }
  }

  function loadImage(sc) {
    if (!cache.has(sc.id)) {
      cache.set(sc.id, new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img); img.onerror = rej;
        img.src = `pano/${sc.id}.jpg`;
      }));
    }
    return cache.get(sc.id);
  }
  function upload(img) {
    if (!gl) { canvas.style.display = 'none'; stage.style.setProperty('--xp-fallback', `url(${img.src})`); return; }
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    let src = img;
    if (img.width > max || img.height > max) {
      const k = Math.min(max / img.width, max / img.height), c = document.createElement('canvas');
      c.width = Math.floor(img.width * k); c.height = Math.floor(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); src = c;
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
  }

  async function show(sc, instant) {
    const id = ++loadId;
    closeCard();
    cam.tFade = 0; cam.push = instant ? 0 : 1;           // fade out + push in
    loader.hidden = false;
    scenesEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scene === sc.id)));
    const wait = new Promise((r) => setTimeout(r, instant || reduced ? 0 : 380));
    let img;
    try { [img] = await Promise.all([loadImage(sc), wait]); }
    catch { if (id === loadId) { loader.hidden = true; titleEl.textContent = 'This view could not be loaded'; } return; }
    if (id !== loadId) return;
    scene = sc; geo = geometry(sc);
    upload(img);
    cam.zoom = cam.tZoom = 1; cam.pitch = cam.tPitch = 0; velYaw = 0;
    cam.yaw = cam.tYaw = ((sc.start ?? .5) - .5) * geo.arc;
    cam.fade = 0; cam.tFade = 1; cam.push = -1;          // settle back while fading in
    loader.hidden = true;
    kickerEl.textContent = `${place.name} · ${place.tag}`;
    titleEl.textContent = sc.title;
    creditEl.innerHTML = '';
    const a = document.createElement('a');
    a.href = sc.credit[2]; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = `Photo: ${sc.credit[0]} · ${sc.credit[1]} · Wikimedia Commons`;
    creditEl.append(a);
    buildSpots();
    // warm the next scene
    const i = place.scenes.indexOf(sc); const nx = place.scenes[(i + 1) % place.scenes.length];
    if (nx !== sc) loadImage(nx).catch(() => {});
  }

  function buildSpots() {
    spotsEl.replaceChildren();
    scene.spots.forEach(([u, v, title, text], i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'xp-dot'; b.setAttribute('aria-label', title);
      b.style.setProperty('--i', i);
      b.innerHTML = '<i></i><span></span>'; b.lastChild.textContent = title;
      b.addEventListener('click', () => openCard(u, v, title, text, b));
      b._uv = [u, v];
      spotsEl.append(b);
    });
  }
  function openCard(u, v, title, text, btn) {
    touch();
    spotsEl.querySelectorAll('.xp-dot').forEach((d) => d.classList.toggle('on', d === btn));
    card.querySelector('h3').textContent = title;
    card.querySelector('p').textContent = text;
    card.hidden = false;
    cam.tYaw = (u - .5) * geo.arc;                         // turn to face it
    cam.tZoom = Math.max(cam.tZoom, 1.25);
    cam.tPitch = Math.atan((.5 - v) * geo.H) * .7;
  }
  function closeCard() {
    card.hidden = true;
    spotsEl.querySelectorAll('.xp-dot.on').forEach((d) => d.classList.remove('on'));
  }
  card.querySelector('button').addEventListener('click', () => { closeCard(); cam.tZoom = 1; });

  function touch() { lastInput = performance.now(); if (!touched) { touched = true; root.classList.add('xp-touched'); } }

  // ---------- render loop ----------
  function frame() {
    if (!visible) { started = false; return; }
    requestAnimationFrame(frame);
    if (!geo) return;
    resize();
    const now = performance.now();
    // gentle drift until the visitor takes over, and again after a pause
    if (!dragging && !reduced && card.hidden && now - lastInput > 5000) {
      const L0 = limits();
      if (L0.yawMax > 0.02) cam.tYaw += Math.sin(now / 5200) * 0.0011 * (geo.full ? 3 : 1);
    }
    if (!dragging && Math.abs(velYaw) > 0.00005) { cam.tYaw += velYaw; velYaw *= 0.94; }

    cam.zoom = lerp(cam.zoom, cam.tZoom, 0.1);
    const L = limits();
    if (cam.tZoom < L.minZoom) cam.tZoom = L.minZoom;
    cam.tZoom = clamp(cam.tZoom, L.minZoom, L.minZoom * 3);
    if (!geo.full) cam.tYaw = clamp(cam.tYaw, -L.yawMax, L.yawMax);
    cam.tPitch = clamp(cam.tPitch, -L.pitchMax, L.pitchMax);
    cam.yaw = lerp(cam.yaw, cam.tYaw, dragging ? 0.35 : 0.085);
    cam.pitch = clamp(lerp(cam.pitch, cam.tPitch, dragging ? 0.35 : 0.085), -L.pitchMax, L.pitchMax);
    if (!geo.full) cam.yaw = clamp(cam.yaw, -L.yawMax, L.yawMax);
    cam.fade = lerp(cam.fade, cam.tFade, cam.tFade ? 0.055 : 0.16);
    // scene change: push forward on the way out, ease back on the way in
    let f = L.f;
    if (cam.push > 0) f *= 1 + (1 - cam.fade) * 0.35;
    else if (cam.push < 0) f *= 1 + (1 - cam.fade) * 0.22;

    if (gl) {
      gl.uniform2f(uni.res, W, Hpx); gl.uniform1f(uni.yaw, cam.yaw); gl.uniform1f(uni.pitch, cam.pitch);
      gl.uniform1f(uni.f, f); gl.uniform1f(uni.arc, geo.full ? Math.PI * 2 : geo.arc); gl.uniform1f(uni.H, geo.H);
      gl.uniform1f(uni.fade, cam.fade);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else {
      const span = Math.max(L.yawMax, 0.0001);
      stage.style.setProperty('--xp-pos', `${50 + (cam.yaw / span) * 50}%`);
      stage.style.setProperty('--xp-op', cam.fade.toFixed(3));
    }

    // hotspots
    const cw = stage.clientWidth, ch = stage.clientHeight, cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    for (const b of spotsEl.children) {
      const [u, v] = b._uv;
      let lon = (u - .5) * geo.arc - cam.yaw;
      lon = Math.atan2(Math.sin(lon), Math.cos(lon));
      const x = Math.sin(lon), y = (.5 - v) * geo.H, z = Math.cos(lon);
      const yc = y * cp - z * sp, zc = y * sp + z * cp;
      const sx = cw / 2 + (x / zc) * f * ch / 2, sy = ch / 2 - (yc / zc) * f * ch / 2;
      const on = gl && zc > 0.1 && sx > 24 && sx < cw - 24 && sy > 64 && sy < ch - 90 && cam.fade > 0.6;
      b.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0)`;
      b.classList.toggle('show', !!on);
      b.classList.toggle('flip', sx > cw * 0.7);
    }
    // position bar
    if (geo.full) { mapThumb.style.width = '18%'; mapThumb.style.left = `${(((cam.yaw / (Math.PI * 2)) % 1 + 1.5) % 1) * 82}%`; }
    else {
      const wPct = clamp((2 * L.halfH) / geo.arc, 0.06, 1) * 100;
      mapThumb.style.width = wPct + '%';
      mapThumb.style.left = clamp((cam.yaw + geo.arc / 2 - L.halfH) / geo.arc, 0, 1) * 100 + '%';
    }
  }
  function start() { if (!started && visible) { started = true; requestAnimationFrame(frame); } }

  // ---------- input ----------
  const pointers = new Map(); let pinch = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, .xp-card, .xp-scenes, .xp-places')) return;
    pointers.set(e.pointerId, e); stage.setPointerCapture(e.pointerId);
    dragging = true; lastX = e.clientX; lastY = e.clientY; velYaw = 0; touch();
    stage.classList.add('grabbing');
  });
  stage.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId) || !geo) return;
    pointers.set(e.pointerId, e);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (pinch) cam.tZoom *= d / pinch;
      pinch = d; return;
    }
    const L = limits(), k = 2 / (L.f * stage.clientHeight);   // radians per pixel at screen centre
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    cam.tYaw -= dx * k; cam.tPitch += dy * k;
    velYaw = lerp(velYaw, -dx * k, 0.5); touch();
  });
  const up = (e) => {
    pointers.delete(e.pointerId); pinch = 0;
    if (!pointers.size) { dragging = false; stage.classList.remove('grabbing'); }
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !root.classList.contains('xp-full') && !document.fullscreenElement) return; // don't trap page scroll
    e.preventDefault(); cam.tZoom *= Math.exp(-e.deltaY * 0.0016); touch();
  }, { passive: false });
  stage.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, a, .xp-card')) return;
    cam.tZoom = cam.tZoom > 1.4 ? 1 : 2; touch();
  });
  stage.addEventListener('keydown', (e) => {
    const step = 0.12 / cam.zoom;
    if (e.key === 'ArrowLeft') cam.tYaw -= step; else if (e.key === 'ArrowRight') cam.tYaw += step;
    else if (e.key === 'ArrowUp') cam.tPitch += step / 2; else if (e.key === 'ArrowDown') cam.tPitch -= step / 2;
    else if (e.key === '+' || e.key === '=') cam.tZoom *= 1.2; else if (e.key === '-') cam.tZoom /= 1.2;
    else if (e.key === 'Escape') { closeCard(); setFull(false); return; } else return;
    e.preventDefault(); touch();
  });
  root.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => { cam.tZoom *= Number(b.dataset.zoom); touch(); }));

  // tilt-to-look on phones
  const gyroBtn = $('.xp-gyro'); let gyro = false, lastA = null, lastB = null;
  if ('DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches) gyroBtn.hidden = false;
  const onTilt = (e) => {
    if (!gyro || e.alpha == null) return;
    if (lastA != null) {
      let da = e.alpha - lastA; if (da > 180) da -= 360; if (da < -180) da += 360;
      cam.tYaw -= rad(da); cam.tPitch += rad(e.beta - lastB) * .6; lastInput = performance.now();
    }
    lastA = e.alpha; lastB = e.beta;
  };
  gyroBtn.addEventListener('click', async () => {
    if (!gyro && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch { return; }
    }
    gyro = !gyro; lastA = lastB = null; gyroBtn.setAttribute('aria-pressed', String(gyro)); touch();
    if (gyro) window.addEventListener('deviceorientation', onTilt); else window.removeEventListener('deviceorientation', onTilt);
  });

  // full screen
  const fullBtn = $('.xp-fullbtn');
  function setFull(on) {
    if (on === root.classList.contains('xp-full')) return;
    root.classList.toggle('xp-full', on);
    document.documentElement.classList.toggle('xp-lock', on);
    fullBtn.setAttribute('aria-pressed', String(on));
    fullBtn.querySelector('span').textContent = on ? 'Exit' : 'Full screen';
    if (on) stage.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen?.();
    stage.focus({ preventScroll: true });
  }
  fullBtn.addEventListener('click', () => setFull(!root.classList.contains('xp-full')));
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFull(false); });

  // ---------- place + scene pickers ----------
  function pick(p, instant) {
    place = p;
    placesEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.place === p.id)));
    scenesEl.replaceChildren(...p.scenes.map((sc, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.scene = sc.id; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<img alt="" loading="lazy" src="pano/t-${sc.id}.jpg"><span><small>${String(i + 1).padStart(2, '0')}</small></span>`;
      b.querySelector('span').append(sc.title);
      b.addEventListener('click', () => { if (scene !== sc) show(sc); touch(); });
      return b;
    }));
    show(p.scenes[0], instant);
  }
  placesEl.replaceChildren(...PLACES.map((p) => {
    const b = document.createElement('button');
    b.type = 'button'; b.role = 'tab'; b.dataset.place = p.id;
    b.innerHTML = '<strong></strong><small></small>';
    b.firstChild.textContent = p.name; b.lastChild.textContent = p.tag;
    b.style.setProperty('--thumb', `url(/pano/t-${p.scenes[0].id}.jpg)`);   // photo tile on phones
    b.addEventListener('click', () => { if (place !== p || !scene) pick(p); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); });
    return b;
  }));
  $('.xp-prev').addEventListener('click', () => step(-1));
  $('.xp-next').addEventListener('click', () => step(1));
  function step(d) {
    const i = place.scenes.indexOf(scene), n = place.scenes.length;
    if (i + d >= 0 && i + d < n) return show(place.scenes[i + d]);
    const pi = PLACES.indexOf(place); pick(PLACES[(pi + d + PLACES.length) % PLACES.length]);
  }

  // "Step inside" buttons elsewhere on the page
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-xp-place]'); if (!b) return;
    const p = PLACES.find((x) => x.id === b.dataset.xpPlace); if (!p) return;
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    if (place !== p || !scene) pick(p);
    document.querySelector('#explore').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  // only load and render when the viewer is near the screen
  let booted = false;
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !booted) { booted = true; lastInput = performance.now() - 4000; resize(); pick(place, true); }
    start();
  }, { rootMargin: '200px 0px' }).observe(stage);
  addEventListener('resize', resize);
})();
