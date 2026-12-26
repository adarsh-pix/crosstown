// The drawings behind the page: nine city landmarks, skylines, and a street map with buses on it. All plain SVG, made here.
{
  const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
  const DOME = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 0 1 ${2 * rx} 0z`;
  const TRI = (x, y, w, h) => `M${x - w / 2} ${y}l${w / 2} ${-h}l${w / 2} ${h}z`;
  /** An opening with a round top, or a pointed one. */
  const ARCH = (x, y, w, h) => `M${x - w / 2} ${y}v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z`;
  const POINT = (x, y, w, h) => `M${x - w / 2} ${y}v${-h * .55}q0 ${-h * .3} ${w / 2} ${-h * .45}q${w / 2} ${h * .15} ${w / 2} ${h * .45}v${h * .55}z`;
  const row = (n, x, step, f) => Array.from({ length: n }, (_, i) => f(x + i * step)).join('');
  const PALM = (x, h) => `M${x} 200q${-6} ${-h / 2} 4 ${-h}m0 0q-20 -12 -34 6m34 -6q-12 -20 -30 -14m30 14q4 -20 22 -20m-22 20q22 -8 32 8`;

  // Each stands on y = 200. s: solid, c: windows and openings, l: lines. w: width.
  const landmarks = {
    // Chennai Central station
    Chennai: { w: 260, s: R(6, 128, 248, 72) + R(110, 52, 40, 148) + DOME(130, 52, 22, 20) + R(128, 18, 4, 16) + R(2, 104, 34, 96) + TRI(19, 104, 40, 34) + R(224, 104, 34, 96) + TRI(241, 104, 40, 34) + R(66, 112, 24, 88) + TRI(78, 112, 30, 26) + R(170, 112, 24, 88) + TRI(182, 112, 30, 26),
      c: row(3, 44, 0, () => '') + 'M118 76a12 12 0 1 0 24 0a12 12 0 1 0 -24 0z' + ARCH(130, 200, 24, 46) + [19, 52, 78, 102, 158, 182, 208, 241].map((x) => ARCH(x, 200, 13, 34) + ARCH(x, 156, 9, 18)).join('') + ARCH(130, 128, 12, 26) },
    // Vidhana Soudha
    Bengaluru: { w: 290, s: R(4, 128, 282, 72) + R(100, 104, 90, 96) + R(122, 84, 46, 22) + DOME(145, 84, 27, 32) + R(143, 38, 4, 18) + [18, 60, 230, 272].map((x) => R(x - 9, 114, 18, 20) + DOME(x, 114, 11, 13)).join('') + R(92, 100, 106, 6),
      c: row(6, 108, 13, (x) => R(x, 118, 6, 62)) + row(7, 12, 12, (x) => R(x, 142, 6, 16) + R(x, 170, 6, 18)) + row(7, 206, 12, (x) => R(x, 142, 6, 16) + R(x, 170, 6, 18)) },
    // India Gate
    'Delhi NCR': { w: 170, s: R(26, 58, 118, 142) + R(18, 50, 134, 10) + R(34, 38, 102, 12) + R(46, 28, 78, 10) + DOME(85, 28, 24, 9) + R(14, 190, 142, 10),
      c: ARCH(85, 190, 46, 104) + ARCH(41, 190, 14, 36) + ARCH(129, 190, 14, 36) + R(36, 66, 98, 4) },
    // Gateway of India
    Mumbai: { w: 230, s: R(10, 98, 210, 102) + R(66, 72, 98, 128) + DOME(115, 72, 34, 22) + [66, 164].map((x) => R(x - 8, 52, 16, 60) + DOME(x, 52, 11, 15)).join('') + [16, 214].map((x) => R(x - 6, 86, 12, 40) + DOME(x, 86, 8, 11)).join('') + R(4, 192, 222, 8),
      c: POINT(115, 192, 48, 92) + POINT(42, 192, 26, 60) + POINT(188, 192, 26, 60) + R(20, 106, 40, 4) + R(170, 106, 40, 4) + row(5, 88, 12, (x) => R(x, 80, 6, 8)) },
    // Charminar
    Hyderabad: { w: 190, s: R(42, 96, 106, 104) + R(36, 90, 118, 8) + [34, 156].map((x) => R(x - 9, 34, 18, 166) + DOME(x, 34, 12, 18) + R(x - 14, 62, 28, 6) + R(x - 14, 96, 28, 6) + R(x - 14, 138, 28, 6) + R(x - 1, 8, 2, 12)).join('') + R(70, 76, 50, 16) + DOME(95, 76, 16, 14),
      c: POINT(95, 200, 54, 78) + row(7, 54, 14, (x) => POINT(x, 118, 8, 14)) + [34, 156].map((x) => ARCH(x, 60, 7, 14)).join('') },
    // Howrah Bridge
    Kolkata: { w: 400, s: R(0, 168, 400, 8) + R(106, 60, 10, 140) + R(284, 60, 10, 140) + R(98, 192, 26, 8) + R(276, 192, 26, 8), c: '',
      l: 'M0 164L111 62L200 128L289 62L400 164M111 62L60 168M111 62L160 168M289 62L240 168M289 62L340 168M36 131L60 168M160 98L160 168M200 128V168M240 98V168M364 131L340 168M60 109V168M340 109V168M160 168L200 128L240 168' },
    // Chinese fishing nets
    Kochi: { w: 300, s: R(30, 182, 120, 5) + R(40, 182, 5, 18) + R(86, 182, 5, 18) + R(132, 182, 5, 18), c: '',
      l: 'M90 184L236 60M90 184L20 96M20 96L236 60M150 184L236 60M236 60Q190 90 176 150M236 60Q286 90 292 146M236 60L228 158M176 150Q232 186 292 146M190 112Q236 134 282 108' + PALM(46, 120) + PALM(14, 86) },
    // Shaniwar Wada
    Pune: { w: 270, s: R(4, 118, 262, 82) + row(15, 6, 18, (x) => ARCH(x + 5, 120, 11, 13)) + [82, 188].map((x) => `M${x - 24} 200l4 -108h40l4 108z` + row(3, x - 17, 13, (y) => ARCH(y + 4, 94, 9, 12))).join('') + R(104, 84, 62, 116) + R(98, 78, 74, 8) + R(108, 50, 54, 30) + `M98 52l12 -14h50l12 14z`,
      c: POINT(135, 200, 38, 74) + row(5, 113, 10, (x) => ARCH(x + 2, 78, 6, 20)) + [82, 188].map((x) => R(x - 3, 116, 6, 14)).join('') },
    // The shaking minarets
    Ahmedabad: { w: 210, s: R(30, 112, 150, 88) + R(24, 106, 162, 8) + row(12, 28, 13, (x) => TRI(x + 5, 107, 10, 11)) + [52, 158].map((x) => R(x - 11, 40, 22, 160) + R(x - 17, 62, 34, 6) + R(x - 17, 94, 34, 6) + R(x - 17, 132, 34, 6) + TRI(x, 40, 26, 26) + R(x - 1, 4, 2, 14)).join(''),
      c: POINT(105, 200, 52, 74) + [52, 158].map((x) => ARCH(x, 60, 8, 14) + ARCH(x, 92, 8, 16) + POINT(x, 192, 10, 34)).join('') },
  };
  const landmark = (name, x = 0, k = 1) => {
    const m = landmarks[name], g = `<path class="ls" d="${m.s}"/>${m.l ? `<path class="ll" d="${m.l}"/>` : ''}<path class="lc" d="${m.c}"/>`;
    return `<g transform="translate(${x} ${200 - 200 * k}) scale(${k})">${g}</g>`;
  };

  /** The same "random" numbers every time, so the page always looks the same. */
  const seeded = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /** Ordinary buildings w wide, standing on y = h, with some of their windows lit. */
  const skyline = (w, h, seed, tall = 1) => {
    const r = seeded(seed); let b = '', lit = '', dim = '', x = -10;
    while (x < w) {
      const bw = 44 + r() * 66, bh = h * tall * (.34 + r() * .6), y = h - bh, kind = r();
      b += R(x, y, bw + 1, bh);
      if (kind < .22) b += R(x + bw * .2, y - 14, bw * .28, 15) + R(x + bw * .3, y - 20, 3, 8); // a water tank
      else if (kind < .36) b += TRI(x + bw / 2, y + 1, bw * .8, 20);
      else if (kind < .5) b += R(x + bw * .25, y - 24, bw * .5, 25) + R(x + bw * .5, y - 52, 2, 30);
      else if (kind < .58) b += DOME(x + bw / 2, y + 1, bw * .34, bw * .3);
      const n = Math.floor((bw - 12) / 14);
      for (let j = y + 12; j < h - 12; j += 18) for (let i = 0; i < n; i++) { const q = r(), d = R(x + 9 + i * 14, j, 7, 9); if (q < .3) lit += d; else if (q < .72) dim += d; }
      x += bw + (r() < .2 ? 10 : 0);
    }
    return `<path class="sb" d="${b}"/><path class="sd" d="${dim}"/><path class="sw" d="${lit}"/>`;
  };
  const cloud = (x, y, k) => `<path class="cl" transform="translate(${x} ${y}) scale(${k})" d="M20 50a20 20 0 0 1 4 -39a30 30 0 0 1 56 -2a24 24 0 0 1 36 14a14 14 0 0 1 2 27z"/>`;
  const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="tk" d="M-3 0h6v-26h-6z"/><circle class="tr" cy="-40" r="20"/><circle class="tl" cx="-7" cy="-46" r="11"/></g>`;
  const lamp = (x, y) => `<path class="lp" d="M${x} ${y}v-74q0 -12 14 -12h8"/><circle class="lb" cx="${x + 24}" cy="${y - 84}" r="4"/>`;

  /** All nine landmarks side by side. */
  const parade = (names, k = .8, gap = 26) => { let x = 0, s = ''; for (const n of names) { s += landmark(n, x, k); x += landmarks[n].w * k + gap; } return { s, w: x - gap }; };

  /** A made-up city seen from above: streets, blocks, parks, two rivers, and buses driving the main roads. */
  const streetMap = (w, h, seed, moving) => {
    const r = seeded(seed), xs = [-60], ys = [-60];
    while (xs.at(-1) < w + 60) xs.push(xs.at(-1) + 92 + r() * 62);
    while (ys.at(-1) < h + 60) ys.push(ys.at(-1) + 84 + r() * 58);
    const P = (i, j) => [xs[i] + 30 * Math.sin(ys[j] / 390 + i * .45), ys[j] + 26 * Math.sin(xs[i] / 310 + j * .35)];
    const rivers = [.27, .77].map((k, n) => (x) => h * k + 120 * Math.sin(x / 330 + n * 2) + (n ? -.16 : .2) * x);
    const f = (n) => n.toFixed(1);
    let blocks = '', houses = '', parks = '', trees = '', small = '', big = '';
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
      const at = (u, v) => { u = .09 + u * .82; v = .1 + v * .8; const a = (1 - u) * (1 - v), b = u * (1 - v), c = u * v, d = (1 - u) * v; return f(a * q[0][0] + b * q[1][0] + c * q[2][0] + d * q[3][0]) + ' ' + f(a * q[0][1] + b * q[1][1] + c * q[2][1] + d * q[3][1]); };
      const quad = (u0, v0, u1, v1) => `M${at(u0, v0)}L${at(u1, v0)}L${at(u1, v1)}L${at(u0, v1)}z`;
      if (rivers.some((y) => Math.abs(cy - y(cx)) < 92)) continue;
      const k = r();
      if (k < .15) { parks += quad(0, 0, 1, 1); for (let n = 0; n < 9; n++) { const [x, y] = at(.08 + r() * .84, .1 + r() * .8).split(' '), s = 5 + r() * 6; trees += `M${x - s} ${y}a${f(s)} ${f(s)} 0 1 0 ${f(2 * s)} 0a${f(s)} ${f(s)} 0 1 0 ${f(-2 * s)} 0z`; } continue; }
      blocks += quad(0, 0, 1, 1);
      const nu = 2 + Math.floor(r() * 3), nv = 1 + Math.floor(r() * 3);
      for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) if (r() < .84) houses += quad((a + .12) / nu, (b + .14) / nv, (a + .5 + r() * .38) / nu, (b + .5 + r() * .36) / nv);
    }
    const line = (pts) => 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join('L');
    const down = (i) => line(ys.map((_, j) => P(i, j))), across = (j) => line(xs.map((_, i) => P(i, j)));
    xs.forEach((_, i) => { if (i % 4 === 1) big += down(i); else small += down(i); });
    ys.forEach((_, j) => { if (j % 5 === 2) big += across(j); else small += across(j); });
    const flow = rivers.map((y) => { let d = ''; for (let x = -40; x <= w + 40; x += 40) d += (d ? 'L' : 'M') + x + ' ' + f(y(x)); return d; }).join('');
    // Buses, each on a main road of its own
    const paints = ['bmtc', 'dtc', 'best', 'wbtc', 'pmpml', 'ac', 'lowFloor'];
    const roads = xs.map((_, i) => i).filter((i) => i % 4 === 1 && xs[i] > 0 && xs[i] < w).map(down).concat(ys.map((_, j) => j).filter((j) => j % 5 === 2 && ys[j] > 200 && ys[j] < h).map(across));
    const buses = paints.map((p, n) => {
      const d = roads[n * 2 % roads.length], back = n % 2, len = h / 62 * (d.startsWith('M-') && roads.indexOf(d) >= roads.length / 2 ? .5 : 1);
      const go = moving ? `<animateMotion dur="${Math.max(24, len).toFixed(0)}s" begin="${-n * 9}s" repeatCount="indefinite" rotate="${back ? 'auto-reverse' : 'auto'}" path="${d}" ${back ? 'keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ''}/>` : '';
      const spot = moving ? '' : ` transform="translate(${xs[1 + n % 3 * 2]} ${ys[3 + n * 4] ?? 200})"`;
      return `<g${spot}><image href="img/marker-${p}.webp" x="-11" y="-20" width="22" height="40" transform="rotate(90)"/>${go}</g>`;
    }).join('');
    return `<path class="m-block" d="${blocks}"/><path class="m-house" d="${houses}"/><path class="m-park" d="${parks}"/><path class="m-tree" d="${trees}"/>
      <path class="m-small" d="${small}"/><path class="m-bank" d="${flow}"/><path class="m-river" d="${flow}"/><path class="m-edge" d="${big}"/><path class="m-big" d="${big}"/><path class="m-dash" d="${big}"/>${buses}`;
  };

  window.Art = { landmarks, landmark, skyline, cloud, tree, lamp, parade, streetMap, seeded };
}
