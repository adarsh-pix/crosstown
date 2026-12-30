// The map behind the page: central Chennai from above, flat, with its main roads, rivers, coast and railways (map-data.js).
// A few buses and trains drive their real routes on it. Point at one, or tap it, to see where it goes.
// Lengths are in the map's units, tens of metres: x east, y south.
{
  const C = window.CHENNAI, box = document.querySelector('#chennai'), panel = document.querySelector('.panel'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg', el = (tag, attrs = {}, inner = '') => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = inner; return e; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /** A steady "random" number for a place, so the houses are the same every time. */
  const hash = (a, b) => { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x7F4A7C15, 0xC2B2AE35); h = Math.imul(h ^ h >>> 15, 0x2C1B3C6D); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
  const world = (la, lo) => [(lo - 80.235) * 11132 * Math.cos(13.04 * Math.PI / 180), (13.04 - la) * 11057.4];

  // ---- The still part
  const path = (list, close = '') => list.map((p) => `M${p[0]} ${p[1]}l${p.slice(2).join(' ')}${close}`).join('');
  const [X0, Y0] = C.box, [CELL, nx, ny] = C.cell, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const free = (i, j) => { const k = j * nx + i; return i >= 0 && i < nx && A64.indexOf(C.free[k / 6 | 0]) >> (5 - k % 6) & 1; };
  let houses = '', trees = '';
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (!free(i, j)) continue;
    const a = hash(i, j), b = hash(j, i + 50), x = X0 + i * CELL, y = Y0 + j * CELL; if (a > .86) { if (b < .5) trees += `M${(x + 3).toFixed(1)} ${y + 6}a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z`; continue; }
    const wide = a < .22 && free(i + 1, j); houses += `M${(x + 1.6 + b).toFixed(1)} ${(y + 1.6 + a).toFixed(1)}h${(wide ? 20 : 7 + b * 2.6).toFixed(1)}v${(7 + a * 3).toFixed(1)}h${(wide ? -20 : -7 - b * 2.6).toFixed(1)}z`; if (wide) i++;
  }
  const names = [['Marina Beach', 13.0515, 80.2795], ['Mylapore', 13.0345, 80.2665], ['T. Nagar', 13.0415, 80.2345], ['Nungambakkam', 13.0625, 80.2395], ['Anna Nagar', 13.0865, 80.2135], ['Koyambedu', 13.0725, 80.199], ['Vadapalani', 13.0505, 80.213], ['Triplicane', 13.0592, 80.2735], ['Kilpauk', 13.0805, 80.2425], ['Royapuram', 13.1115, 80.291], ['Perambur', 13.1075, 80.2465], ['Adyar', 13.0065, 80.2545], ['Saidapet', 13.0245, 80.2275]];
  const rail = C.lines.map((l) => `<path class="m-case" d="${path([l.line])}"/>`).join('') + C.lines.map((l) => `<path class="m-rail" style="stroke:${l.color}" d="${path([l.line])}"/>`).join('');
  const base = el('svg', { class: 'map' }, `<path class="m-house" d="${houses}"/><path class="m-tree" d="${trees}"/><path class="m-park" d="${path(C.parks, 'z')}"/>
    <path class="m-shore" d="${path([C.coast])}"/><path class="m-sand" d="${path(C.sand, 'z')}"/><path class="m-bank" d="${path(C.rivers)}"/><path class="m-river" d="${path(C.rivers)}"/><path class="m-water" d="${path([...C.lakes, C.sea], 'z')}"/>
    <path class="m-edge b" d="${path(C.roads[1])}"/><path class="m-edge" d="${path(C.roads[0])}"/><path class="m-road b" d="${path(C.roads[1])}"/><path class="m-road" d="${path(C.roads[0])}"/><path class="m-dash" d="${path(C.roads[0])}"/>${rail}`);

  // ---- What moves
  /** A route you can ask for the place, and the way it points, at a distance along it. */
  const track = (p) => {
    const pts = [], at = [0]; let x = 0, y = 0; for (let i = 0; i < p.length; i += 2) pts.push([x += p[i], y += p[i + 1]]);
    for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const long = at.at(-1), spot = (s) => { s = clamp(s, 0, long); let i = 1; while (i < at.length - 1 && at[i] < s) i++; const k = (s - at[i - 1]) / (at[i] - at[i - 1] || 1), [a, b] = [pts[i - 1], pts[i]]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
    const turn = (s) => { const a = spot(s - 7), b = spot(s + 7); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; };
    return { long, spot, turn };
  };
  const spots = C.lines.map((l) => { const t = track(l.line); return l.stops.map(([, s]) => { const [x, y] = t.spot(s); return `<circle class="m-stop" style="stroke:${l.color}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6"/>`; }).join(''); }).join('');
  base.append(el('g', {}, spots + names.map(([n, la, lo]) => { const [x, y] = world(la, lo); return `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}">${n}</text>`; }).join('')));
  const LINE = { 'metro-blue': 'Blue', 'metro-green': 'Green', 'train-south': 'South', 'train-mrts': 'MRTS', 'train-west': 'West' }, PAINT = { 60: 'ordinary', '17D': 'ordinary', '27D': 'deluxe', '29C': 'lowFloor', '12B': 'ordinary', M70: 'ac' };
  const line = (id) => C.lines.find((l) => l.id === id), over = el('svg', { class: 'map over' }), route = el('path', { class: 'm-route' }); over.append(route);
  // which, where along its route (0 to 1), which way
  const plan = [...C.buses.map((b, i) => [b, .1 + (i * .37) % .8, i % 2]), [line('metro-blue'), .3, 0], [line('metro-blue'), .75, 1], [line('metro-green'), .5, 0], [line('train-south'), .45, 1], [line('train-mrts'), .35, 0]].filter(([r]) => r);
  const movers = plan.map(([r, k, back]) => {
    const t = track(r.line), bus = !!PAINT[r.id], name = bus ? r.id : LINE[r.id] ?? '', w = 15 + name.length * 7.6;
    const g = el('g', { class: 'mover' }), cars = Array.from({ length: bus ? 1 : 3 }, (_, i) => el('g', {}, bus ? `<image href="img/marker-${PAINT[r.id]}.webp" x="-10" y="-18" width="20" height="36" transform="rotate(90)"/>`
      : `<rect class="m-car" style="fill:${r.color}" x="-15" y="-6.5" width="30" height="13" rx="${i === 1 ? 2 : 4}"/><rect x="-7" y="-3.5" width="14" height="7" rx="1.5" fill="#fff" opacity=".35"/>${i === 1 ? '' : `<rect x="${i ? -13 : 9}" y="-4.6" width="4" height="9.2" rx="1.6" fill="#0E1116"/>`}`));
    const tag = el('g', { class: 'tag' }, `<rect x="${-w / 2}" y="-39" width="${w}" height="21" rx="7" style="fill:${bus ? '#0E1116' : r.color}"/><text y="-28" style="fill:${bus ? '#FFC21A' : '#fff'}">${name}</text>`);
    g.append(el('circle', { r: 30, fill: 'transparent' }), ...cars, tag); over.append(g);
    return { r, t, name, bus, back, g, cars, tag, s: t.long * k, v: bus ? 15 : 24, wait: 0, fade: 1 };
  });
  box.append(base, over); const note = document.createElement('div'); note.className = 'sign'; note.hidden = true; box.append(note);

  let W = 0, H = 0, z = 1, vx = 0, vy = 0, k = 1, chosen = null, last = 0, live = true, asked = false;
  const frameMap = () => {
    W = box.clientWidth; H = box.clientHeight; const phone = W < 900; z = Math.max(H / (phone ? 860 : 690), W / 1220); k = clamp(1.1 / z, .7, 1.25);
    const [cx, cy] = phone ? world(13.071, 80.2585) : world(13.0585, 80.2445); vx = cx - W / 2 / z; vy = cy - H / 2 / z;
    vx = Math.min(vx, C.box[2] - W / z); vy = clamp(vy, Y0, C.box[3] - H / z);
    for (const s of [base, over]) s.setAttribute('viewBox', `${vx} ${vy} ${W / z} ${H / z}`); movers.forEach(place); ask();
  };
  const place = (m) => {
    m.cars.forEach((c, i) => { const s = m.s + (m.back ? 1 : -1) * (i - (m.cars.length - 1) / 2) * 31.5 * k, [x, y] = m.t.spot(s); c.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(m.t.turn(s) + (m.back ? 180 : 0)).toFixed(1)}) scale(${k})`); });
    const [x, y] = m.t.spot(m.s); m.x = x; m.y = y; m.tag.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k})`); m.g.firstChild.setAttribute('cx', x); m.g.firstChild.setAttribute('cy', y);
    m.g.style.opacity = clamp(Math.min(m.s, m.t.long - m.s) / 40, 0, 1);
  };
  const next = (m) => (m.back ? m.r.stops.filter((s) => s[1] < m.s - 2).at(-1) : m.r.stops.find((s) => s[1] > m.s + 2))?.[0];
  const tell = () => {
    if (!chosen) return; const m = chosen, n = next(m), text = `${m.name} to ${m.r.to[m.back ? 1 : 0]}`;
    note.innerHTML = '<b></b><span></span>'; note.firstChild.textContent = text; note.lastChild.textContent = n ? `Next stop: ${n}` : '';
    const y = (m.y - vy) * z, half = note.offsetWidth / 2 + 12, p = panel.getBoundingClientRect(), under = W >= 900 && p.bottom > box.getBoundingClientRect().top + y - 130; // clear of the yellow panel
    const x = clamp((m.x - vx) * z, half + (under ? p.right : 0), W - half); note.style.transform = `translate(${x}px,${y < 150 ? y + 34 : y - 48}px) translate(-50%,${y < 150 ? 0 : -100}%)`;
  };
  const choose = (m) => {
    if (m === chosen) return; chosen?.g.classList.remove('on'); chosen = m; tapped = scrollY; note.hidden = !m; route.setAttribute('d', m ? path([m.r.line]) : ''); if (!m) return;
    route.style.stroke = m.bus ? '#FFC21A' : m.r.color; m.g.classList.add('on'); over.append(m.g); tell();
  };
  for (const m of movers) {
    m.g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') choose(m); }); m.g.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') choose(null); });
    m.g.addEventListener('click', (e) => { e.stopPropagation(); choose(m); });
  }
  box.addEventListener('click', () => choose(null));
  let tapped = 0; addEventListener('scroll', () => { if (chosen && Math.abs(scrollY - tapped) > 90) choose(null); }, { passive: true });
  const ask = () => { if (!asked && live && !document.hidden) { asked = true; requestAnimationFrame(frame); } };
  const frame = (now) => {
    asked = false; const dt = clamp((now - last) / 1000, 0, .1); last = now;
    for (const m of movers) {
      if (!still && m !== chosen) {
        // Trains and buses slow into each stop, wait there, and pull away again
        const d = Math.min(...m.r.stops.map(([, s]) => (m.back ? m.s - s : s - m.s)).filter((x) => x > .2)), gone = Math.min(...m.r.stops.map(([, s]) => (m.back ? s - m.s : m.s - s)).filter((x) => x >= -.2));
        if (m.wait > 0) m.wait -= dt;
        else { const step = m.v * clamp(Math.sqrt(Math.min(d, gone + 1) / 16), .16, 1) * dt; if (d <= step + .2) { m.s += (m.back ? -1 : 1) * (d + .1); m.wait = m.bus ? .7 : 1.3; } else m.s += (m.back ? -1 : 1) * step; }
        if (m.s > m.t.long) m.s = 0; if (m.s < 0) m.s = m.t.long;
      }
      place(m);
    }
    tell(); if (!still) ask();
  };
  new ResizeObserver(frameMap).observe(box);
  new IntersectionObserver(([e]) => { live = e.isIntersecting; last = performance.now(); ask(); }).observe(box);
  document.addEventListener('visibilitychange', () => { last = performance.now(); ask(); });
}
