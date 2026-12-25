{
  // Paste the store links here when the app is out. Until then the page says it is coming.
  const STORES = { 'Google Play': '', 'App Store': '' };

  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const links = Object.entries(STORES).filter(([, url]) => url);
  for (const box of $$('.stores')) box.innerHTML = links.length
    ? links.map(([name, url]) => `<a href="${url}">Get it on ${name === 'App Store' ? 'the App Store' : name}</a>`).join('')
    : '<b>Coming soon to Android and iPhone</b>';

  // ---- The stop scene. Three layers each, as in the app (src/components/Arrival.tsx): stop, vehicle, what stands in front.
  // board: middle x, middle y, width, height (% of the picture), lettering size (cqw), slant, ink. slab: where the ground ends.
  const scenes = {
    bus: { from: '-95%', name: 'Guindy', board: [40.95, 34.3, 53.4, 8.1, 6.4, .18, '#FFC21A'], slab: '0 0,100% 0,100% 98%,0 75.3%', says: 'Watch your bus move on the map, and see when it reaches your stop.' },
    metro: { from: '95%', name: 'Thousand Lights', board: [50.1, 33.5, 73.1, 11, 7, -.18, '#FFFFFF'], slab: '0 0,100% 0,100% 65.5%,0 88%', says: 'See the next metro in each direction, from the current timetable.' },
    train: { from: '95%', name: 'Chennai Egmore', board: [57.3, 38.1, 45.3, 9.9, 5, -.18, '#14161A'], slab: '0 0,100% 0,100% 65.5%,0 88%', says: 'Find the next suburban train, with its number and every stop.' },
  };
  const scene = $('#scene');
  const build = (m) => {
    const s = scenes[m], [x, y, w, h, size, slant, ink] = s.board, el = document.createElement('div');
    el.className = 'stopview'; el.id = 'view-' + m; el.style.clipPath = `polygon(${s.slab})`; el.style.setProperty('--from', s.from);
    if (m === 'metro') el.style.background = 'var(--blue)';
    el.innerHTML = `<img src="img/stop-${m}.webp" alt="">
      <div class="board" style="left:${x - w / 2}%;top:${y - h / 2}%;width:${w}%;height:${h}%;font-size:${size}cqw;color:${ink};transform:matrix(.788,${slant},0,.956,0,0)">${s.name}</div>
      <div class="vehicle">${m === 'metro' ? '<div class="paint"></div>' : ''}<img src="img/stop-${m}-vehicle.webp" alt=""></div>
      <img src="img/stop-${m}-front.webp" alt="">`;
    scene.append(el); return el;
  };
  const pick = async (m) => {
    document.body.dataset.mode = m;
    $('#says').textContent = scenes[m].says;
    for (const b of $$('.modes button')) b.setAttribute('aria-pressed', b.dataset.mode === m);
    const el = $('#view-' + m) || build(m);
    if (!$('.stopview.on')) el.classList.add('on'); // the first scene shows as it loads, then the vehicle pulls in
    await Promise.all($$('img', el).map((i) => i.decode().catch(() => {})));
    if (document.body.dataset.mode !== m) return;
    for (const v of $$('.stopview')) v.classList.remove('on', 'go');
    void el.offsetWidth;
    el.classList.add('on', 'go');
  };
  for (const b of $$('.modes button')) b.addEventListener('click', () => pick(b.dataset.mode));
  pick('bus');

  // ---- The route line joins the stops with 45 degree bends, and the bus drives down it as you scroll.
  const route = $('#route'), rider = $('.rider'), bus1 = $('.busline'), metro1 = $('.metroline');
  let length = 0, last = 0;
  const join = (pts) => pts.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = pts[i - 1], d = Math.abs(x - px), mid = (y + py) / 2;
    return `V${mid - d / 2}L${x} ${mid + d / 2}V${y}`;
  }).join('');
  const lay = () => {
    const o = route.getBoundingClientRect();
    const pts = $$('.say i', route).map((i) => { const r = i.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; });
    const end = pts.at(-1);
    bus1.setAttribute('d', join([[pts[0][0], 0], ...pts]));
    metro1.setAttribute('d', `M${end[0]} ${end[1]}V${o.height}`);
    length = bus1.getTotalLength(); last = end[1];
    drive();
  };
  const at = (y) => { let a = 0, b = length; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (bus1.getPointAtLength(m).y < y) a = m; else b = m; } return a; };
  const drive = () => {
    if (!length) return;
    const y = still ? 60 : Math.min(last - 62, Math.max(30, innerHeight * .55 - route.getBoundingClientRect().top));
    const l = at(y), p = bus1.getPointAtLength(l), a = bus1.getPointAtLength(Math.max(0, l - 24)), b = bus1.getPointAtLength(Math.min(length, l + 24));
    rider.style.transform = `translate(${p.x}px,${p.y}px) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90}deg)`;
  };
  const resized = new ResizeObserver(lay); resized.observe(route);
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; drive(); }); } }, { passive: true });

  // ---- The cities. Each bus is one picture holding 72 views, 5 degrees apart (src/components/BusModel.tsx).
  const cities = [
    ['Chennai', 'ordinary', '#86302A', 'MTC buses with live GPS, plus the metro and suburban trains'],
    ['Bengaluru', 'bmtc', '#1F5FB8', 'BMTC buses and Namma Metro'],
    ['Delhi NCR', 'dtc', '#1C73AB', 'DTC buses, Delhi Metro, suburban trains and Namo Bharat'],
    ['Mumbai', 'best', '#C41F26', 'BEST and other city buses, Mumbai Metro and the local trains'],
    ['Hyderabad', 'tgsrtc', '#B8222A', 'TGSRTC buses and Hyderabad Metro'],
    ['Kolkata', 'wbtc', '#2068AE', 'State and private buses, the metro and suburban trains'],
    ['Kochi', 'kochi', '#1A7841', 'City buses and Kochi Metro'],
    ['Pune', 'pmpml', '#2F7D28', 'PMPML buses and Pune Metro'],
    ['Ahmedabad', 'janmarg', '#B9530F', 'AMTS and Janmarg buses, and Ahmedabad Metro'],
  ];
  const model = $('#bus'), list = $('#list'), section = $('#cities');
  const FACING = 8, VIEWS = 72;
  let view = FACING, spin = 0, wanted = '';
  const show = () => {
    const v = ((Math.round(view) % VIEWS) + VIEWS) % VIEWS;
    model.style.backgroundPosition = `${(v % 8) / 7 * 100}% ${Math.floor(v / 8) / 8 * 100}%`;
    model.setAttribute('aria-valuenow', v * 5);
  };
  const swing = () => {
    cancelAnimationFrame(spin);
    if (still) { view = FACING; return show(); }
    const t0 = performance.now(), step = (t) => {
      const k = Math.min(1, Math.max(0, t - t0) / 1700);
      view = FACING - 44 * (1 - k) ** 3; show();
      if (k < 1) spin = requestAnimationFrame(step);
    };
    spin = requestAnimationFrame(step);
  };
  const choose = async (i) => {
    const [name, paint, color, info] = cities[i], src = `img/spin-${paint}.webp`;
    wanted = src;
    [...list.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    section.style.setProperty('--livery', color); section.style.setProperty('--liveryon', '#fff');
    $('#cname').textContent = name; $('#cinfo').textContent = info;
    const im = new Image(); im.src = src; await im.decode().catch(() => {});
    if (wanted !== src) return;
    model.style.backgroundImage = `url(${src})`; swing();
  };
  list.innerHTML = cities.map(([n]) => `<button type="button">${n}</button>`).join('');
  [...list.children].forEach((b, i) => b.addEventListener('click', () => choose(i)));
  show();
  $('#cname').textContent = cities[0][0]; $('#cinfo').textContent = cities[0][3];
  section.style.setProperty('--livery', cities[0][2]); section.style.setProperty('--liveryon', '#fff');
  list.children[0].setAttribute('aria-pressed', true);
  // The pictures are large, so the first one loads only as the section comes near
  const near = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { near.disconnect(); if (!wanted) choose(0); } }, { rootMargin: '300px' });
  near.observe(model);
  let grab = null;
  model.addEventListener('pointerdown', (e) => { cancelAnimationFrame(spin); grab = [e.clientX, view]; model.setPointerCapture(e.pointerId); });
  model.addEventListener('pointermove', (e) => { if (grab) { view = grab[1] - (e.clientX - grab[0]) / (model.clientWidth / (VIEWS * .7)); show(); } });
  for (const t of ['pointerup', 'pointercancel']) model.addEventListener(t, () => { grab = null; });
  model.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2 }[e.key];
    if (d) { e.preventDefault(); cancelAnimationFrame(spin); view += d; show(); }
  });
}
