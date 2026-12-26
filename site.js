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

  // ---- Backgrounds (drawn in art.js)
  const A = window.Art, all = Object.keys(A.landmarks);
  const strip = (svg, height, w, inner) => { svg.setAttribute('viewBox', `0 0 ${w} ${height}`); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice'); svg.innerHTML = inner; };
  /** Sky at the top, buildings and landmarks along the foot, at their own size whatever the width. */
  const horizon = (svg, foot, names, sky, k = .78) => {
    const w = svg.clientWidth, h = svg.clientHeight, y = foot(h), p = A.parade(names, k, 22);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const copies = Math.ceil(w / (p.w + 22)); let marks = '';
    for (let i = 0; i < copies; i++) marks += `<g transform="translate(${20 + i * (p.w + 22)} ${y - 200})">${p.s}</g>`;
    svg.innerHTML = sky(w, h, y) + `<g transform="translate(0 ${y - 190})">${A.skyline(w + 60, 190, 11, .95)}</g>` + marks;
  };
  const w0 = () => document.documentElement.clientWidth;
  const paintSky = () => {
    horizon($('#hero-back'), (h) => h, ['Chennai', 'Hyderabad', 'Mumbai', 'Pune', 'Delhi NCR', 'Kolkata', 'Ahmedabad', 'Bengaluru', 'Kochi'],
      (w, h, y) => `<circle class="sun" cx="${w * .37}" cy="${y - 170}" r="92" opacity=".7"/>` + (w < 1000 ? '' : A.cloud(w * .3, 26, .9) + A.cloud(-40, h * .5, .9)));
    const parade = $('.parade'), foot = $('#foot-back'), line = parade.offsetTop + parade.offsetHeight - 14;
    horizon(foot, () => line, ['Kochi', 'Bengaluru', 'Ahmedabad', 'Kolkata', 'Delhi NCR', 'Pune', 'Mumbai', 'Hyderabad', 'Chennai'],
      (w, h, y) => `<circle class="sun" cx="${w * .74}" cy="${y - (w < 700 ? 120 : 190)}" r="${w < 700 ? 56 : 130}"/>` + (w < 700 ? '' : A.cloud(w * .56, 50, 1.2) + A.cloud(w * .82, 90, 1.5) + A.cloud(w * .68, 160, .8)), Math.min(1.35, .8 + w0() / 2600));
    foot.innerHTML += Array.from({ length: Math.ceil(w0() / 150) }, (_, i) => A.tree(60 + i * 150 + (i % 3) * 22, line, .8 + (i % 2) * .25)).join('');
  };
    const stars = () => {
    const svg = $('#stars'), w = svg.clientWidth, h = svg.clientHeight, r = A.seeded(5); let s = '';
    for (let i = 0; i < w / 9; i++) s += `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h * .8).toFixed(0)}" r="${(.6 + r() * 1.3).toFixed(1)}" opacity="${(.3 + r() * .6).toFixed(2)}"/>`;
    const x = w - Math.max(74, w * .12), k = w < 700 ? .55 : 1;
    svg.innerHTML = s + `<g transform="translate(${x} ${w < 700 ? 62 : 130}) scale(${k})"><circle class="halo" r="104"/><circle class="halo" r="78"/><circle class="moon" r="54"/><circle class="sea" cx="-16" cy="-12" r="11"/><circle class="sea" cx="18" cy="14" r="8"/><circle class="sea" cx="8" cy="-26" r="5"/><circle class="sea" cx="-20" cy="22" r="6"/></g>`;
  };
  strip($('#night'), 300, 2600, `<g class="far" transform="translate(0 20)">${A.skyline(2640, 240, 3, 1)}</g><g transform="translate(0 100)">${A.skyline(2640, 200, 21, .9)}</g>`);

  /** Faint lines and stations behind the feature list. */
  const net = () => {
    const svg = $('#net'), w = svg.clientWidth, h = svg.clientHeight; let d = '', c = '';
    for (let i = 0; i < h / 300 + 3; i++) { const y = i * 300 - 260, k = 120 + (i % 3) * 70, x = w * (.2 + (i % 4) * .17); d += `M-20 ${y}H${x}l${k} ${k}H${w + 20}`; c += `<circle cx="${x - 60}" cy="${y}" r="15"/><circle cx="${x + k + 120}" cy="${y + k}" r="15"/>`; }
    for (let i = 0; i < 3; i++) { const x = w * (.12 + i * .36); d += `M${x} -20V${h * .4}l90 90V${h + 20}`; }
    svg.innerHTML = `<path d="${d}"/>${c}`;
  };

  // The map redraws only when the width changes, or the section's height by a lot
  const map = $('#map'); let mapped = [0, 0];
  const drawMap = () => {
    const w = map.clientWidth, h = map.clientHeight;
    if (w === mapped[0] && Math.abs(h - mapped[1]) < 80) return;
    mapped = [w, h]; map.setAttribute('viewBox', `0 0 ${w} ${h}`); map.setAttribute('preserveAspectRatio', 'xMidYMin slice');
    map.innerHTML = A.streetMap(w, h, 7, !still);
  };
  const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) map.unpauseAnimations(); else map.pauseAnimations(); });
  seen.observe(map);
  let wide = 0;
  const sized = new ResizeObserver(() => { drawMap(); if (w0() !== wide) { wide = w0(); paintSky(); stars(); net(); } });
  sized.observe(map); sized.observe($('.hero')); sized.observe($('footer'));

  // ---- What the app does, six lines of six
  const features = [
    ['Around you', '#FFC21A', '#0E1116', [
      ['Buses, live on a map', 'In six cities, buses move with their own GPS, refreshed every 30 seconds.'],
      ['A circle you can move', 'Slide or zoom the map to see every bus, train and stop inside it.'],
      ['Next departures', 'The stops nearest you, with minutes to go for each line and direction.'],
      ['Search for anything', 'A route, a stop, a station, or the number painted on a bus.'],
      ['Saved stops and lines', 'Star the ones you use. Your stops then wait on the home screen.'],
      ['Places you go often', 'What to take, from where, and how long until it leaves.'],
    ]],
    ['Planning a trip', '#1565C0', '#FFFFFF', [
      ['Door to door', 'Buses, metro, trains and walking, joined into one trip.'],
      ['Leave now or later', 'Plan for this minute, or for 15, 30 or 60 minutes from now.'],
      ['Compare the options', 'See the best way, and others such as the fastest or the one with fewest changes.'],
      ['Step by step', 'Where to walk, board and get off, all drawn on a map.'],
      ['The fare before you go', 'What each option costs, in Chennai.'],
      ['Any place, not just stops', 'Search for streets and landmarks, or tap a popular place.'],
    ]],
    ['Tracking', '#C93A1C', '#FFFFFF', [
      ['Where it is now', 'The bus or train on its route, and how many stops away it is.'],
      ['Late, and by how much', 'Live buses are checked against their timetable.'],
      ['The ones after it', 'Missed it? The next few are listed side by side.'],
      ['Your bus in 3D', 'Drag to turn it, so you know what to look for on the road.'],
      ['Which kind of bus', 'Ordinary, Deluxe, AC or electric, always said in words.'],
      ['Not left yet?', 'When it starts, from where, and the bus that will probably run it.'],
    ]],
    ['On board', '#2B7F3F', '#FFFFFF', [
      ['I’m riding this', 'Follow your own ride, from where you got on to where you get off.'],
      ['Exactly where you are', 'Your phone’s GPS shows which stop you’re at, or between.'],
      ['Time and stops left', 'Your arrival time in big numbers, with the stops still ahead.'],
      ['An alert before your stop', 'About 3 minutes ahead, even when the phone is in your pocket.'],
      ['Copes with lost signal', 'With no GPS, it estimates from your last known position.'],
      ['Walk there', 'Directions on foot to the stop you’ve chosen.'],
    ]],
    ['Metro, trains, tickets', '#5B3FA8', '#FFFFFF', [
      ['Whole lines at a glance', 'Every stop on a line, and what’s running on it now.'],
      ['Train numbers', 'Shown for Chennai’s suburban trains, so you board the right one.'],
      ['Notices that matter', 'Stopped or delayed metro service in Chennai, shown where you’ll see it.'],
      ['Holiday timetables', 'When Chennai’s metro changes its timetable for the day, the times follow.'],
      ['Ticket prices', 'Every bus, metro and train fare in Chennai, and the total for your group.'],
      ['Where to buy', 'Opens the official app that sells the ticket. You pay there.'],
    ]],
    ['Made for you', 'light-dark(#0E1116,#F2F1EC)', 'light-dark(#FFC21A,#0E1116)', [
      ['Works offline', 'Timetables stay on your phone. Live buses, maps and place search need internet.'],
      ['Nine cities', 'Chennai is built in. The others download once, in 7 MB or less.'],
      ['Light and dark', 'Choose one, or match your phone.'],
      ['Easy to read', 'Large times and letters drawn for people with low vision.'],
      ['Works with screen readers', 'Buttons and departures are labelled for TalkBack and VoiceOver.'],
      ['No account, no ads', 'Your stops and searches are kept on your phone. Clear them anytime.'],
    ]],
  ];
  $('#lines').innerHTML = features.map(([name, c, t, items]) => `<div class="line" style="--c:${c};--t:${t}"><h3>${name}</h3><ul>${items.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ul></div>`).join('');

  const screens = [
    ['map', 'The map', 'Everything inside the circle, with its departures below.', 1600, 720],
    ['steps', 'Your trip, step by step', 'Each walk and ride, with times and the fare.', 1498, 692],
    ['line', 'A whole line', 'Nine trains heading to Wimco Nagar Depot right now.', 1498, 692],
    ['metro', 'Metro', 'Stations near you, and today’s timetable notice.', 1600, 720],
    ['dark', 'Dark mode', 'Guindy’s suburban station, easy on the eyes at night.', 1498, 692],
    ['ticket', 'A metro ticket', 'The fare for your trip, and where to buy it.', 1498, 692],
    ['fares', 'All ticket prices', 'Every fare for buses, metro and trains.', 1600, 720],
    ['city', 'Your city', 'Pick one, download it once, and go.', 1498, 692],
  ];
  const reel = $('#reel');
  reel.innerHTML = screens.map(([f, b, s, h, w]) => `<figure><div class="phone"><img src="img/screen-${f}.webp" width="${w}" height="${h}" loading="lazy" alt="${b}: ${s}"></div><figcaption><b>${b}</b>${s}</figcaption></figure>`).join('');
  const slide = (n) => reel.scrollBy({ left: n * 292 * Math.max(1, Math.floor(reel.clientWidth / 440)), behavior: still ? 'auto' : 'smooth' });
  $('#prev').addEventListener('click', () => slide(-1)); $('#next').addEventListener('click', () => slide(1));
  reel.addEventListener('keydown', (e) => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); slide(n); } });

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
    $('.case').setAttribute('d', join([[pts[0][0], 0], ...pts, [end[0], o.height]]));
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
    ['Bengaluru', 'bmtc', '#1F5FB8', 'BMTC buses with live GPS, plus Namma Metro'],
    ['Delhi NCR', 'dtc', '#1C73AB', 'DTC buses with live GPS, plus Delhi Metro, suburban trains and Namo Bharat'],
    ['Mumbai', 'best', '#C41F26', 'BEST and other city buses, many with live GPS, plus Mumbai Metro and the local trains'],
    ['Hyderabad', 'tgsrtc', '#B8222A', 'TGSRTC buses, some with live GPS, plus Hyderabad Metro'],
    ['Kolkata', 'wbtc', '#2068AE', 'State and private buses, the metro and suburban trains'],
    ['Kochi', 'kochi', '#1A7841', 'City buses and Kochi Metro'],
    ['Pune', 'pmpml', '#2F7D28', 'PMPML buses and Pune Metro'],
    ['Ahmedabad', 'janmarg', '#B9530F', 'AMTS and Janmarg buses, some with live GPS, plus Ahmedabad Metro'],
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
  /** The city's landmark, behind its bus. */
  const drawPlace = (name) => {
    const k = Math.min(2.1, 620 / A.landmarks[name].w), w = A.landmarks[name].w * k;
    strip($('#place'), 460, 760, A.cloud(30, 110, .9) + A.cloud(612, 60, 1.05) + `<g transform="translate(0 290)">${A.skyline(760, 170, all.indexOf(name) + 30, .8)}</g>`
      + `<g transform="translate(${380 - w / 2} 260)">${A.landmark(name, 0, k)}</g>` + [40, 118, 640, 716].map((x, i) => A.tree(x, 460, 1 + (i % 2) * .3)).join('') + A.lamp(172, 460) + A.lamp(566, 460));
  };
  const choose = async (i) => {
    const [name, paint, color, info] = cities[i], src = `img/spin-${paint}.webp`;
    wanted = src;
    [...list.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    section.style.setProperty('--livery', color); section.style.setProperty('--liveryon', '#fff');
    $('#cname').textContent = name; $('#cinfo').textContent = info; drawPlace(name);
    const im = new Image(); im.src = src; await im.decode().catch(() => {});
    if (wanted !== src) return;
    model.style.backgroundImage = `url(${src})`; swing();
  };
  list.innerHTML = cities.map(([n]) => `<button type="button">${n}</button>`).join('');
  [...list.children].forEach((b, i) => b.addEventListener('click', () => choose(i)));
  show();
  $('#cname').textContent = cities[0][0]; $('#cinfo').textContent = cities[0][3];
  section.style.setProperty('--livery', cities[0][2]); section.style.setProperty('--liveryon', '#fff');
  list.children[0].setAttribute('aria-pressed', true); drawPlace(cities[0][0]);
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
