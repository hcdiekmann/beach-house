/* Garden, paving and boundary walls, all inside the surveyed erf. */
function buildGarden(B, H, I) {
  const { SURVEY } = ERF3555, { a, b, c, d } = SURVEY, { box, quad, beam, solid, T, rnd, stack, top } = B, { floors } = H;
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  quad('gravel', [d[0], 0.004, d[1]], [c[0], 0.004, c[1]], [b[0], 0.004, b[1]], [a[0], 0.004, a[1]], { cell: 0.3 });
  const pad = (mat, x0, z0, x1, z1, y, o) => { box(mat, x0, 0, z0, x1, y, z1, Object.assign({ cell: 0.25 }, o)); floors.push({ r: [x0, z0, x1, z1], y }); };
  pad('deck', 0.95, 3.0, 3.25, 20.0, 0.13, { grain: 'z' });   // terrace facing the sea, right up to the beach wall
  const lawn = (rects, n, skip) => { const pos = [], nor = [], idx = []; for (const [x0, z0, x1, z1] of rects) { quad('lawn', [x0, 0.05, z1], [x1, 0.05, z1], [x1, 0.05, z0], [x0, 0.05, z0], { cell: 0.3 }); floors.push({ r: [x0, z0, x1, z1], y: 0.05 }); // n = blades per m2
    for (let i = 0; i < n * (x1 - x0) * (z1 - z0); i++) { const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), a = rnd() * 6.28, h = 0.035 + 0.035 * rnd(), w = 0.005, l = 0.03 * rnd(), c = Math.cos(a), s = Math.sin(a), k = pos.length / 3; if (skip && skip(x, z)) continue; pos.push(x - c * w, 0.05, z - s * w, x + c * w, 0.05, z + s * w, x - s * l, 0.05 + h, z + c * l); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0); idx.push(k, k + 1, k + 2, k, k + 2, k + 1); } }
    const t = new THREE_REF.BufferGeometry(); t.setAttribute('position', new THREE_REF.Float32BufferAttribute(pos, 3)); t.setAttribute('normal', new THREE_REF.Float32BufferAttribute(nor, 3)); t.setIndex(idx); B.geo('turf', t); };
  { // lawn along the whole north side, from unit A's kitchen terrace to the street, with a stone edge. Narrower beside unit A's parking bay
    const x0 = 7.83, x1 = 20.5, xb = 14.54, z0 = 0.36, z1 = 2.35, zb = 1.8; lawn([[x0, z0, xb, z1], [xb, z0, x1, zb]], 300, (x, z) => x > 15.22 && x < 16.6 || x > 16.5 && x < 17.95 && z < 1.2);
    for (const [a, b, e] of [[x0, xb, z1], [xb, x1, zb]]) box('stone', a, 0, e, b, 0.065, e + (a === x0 ? 0.08 : 0.05)); box('stone', xb, 0, zb + 0.05, xb + 0.05, 0.065, z1 + 0.08);
  }
  // front gardens: slabs of 66 x 62 cm on one grid. Its x lines start at the hall's street wall (15.25) and run through both gardens; its z lines are set out from each front door: three slabs wide for the main entrance, as wide as its porch and street gate, and two slabs wide for unit A, between the posts of its porch
  const TX = 0.66, TZ = 1.85 / 3, tiles = (x0, x1, z0, z1, y, oz) => {
    box('screed', x0 + 0.01, 0, z0 + 0.01, x1 - 0.01, y - 0.012, z1 - 0.01, { cell: 0.3 }); floors.push({ r: [x0, z0, x1, z1], y });
    const cuts = (a, b, o, s) => { const r = [a]; for (let k = Math.ceil((a - o) / s + 0.02); o + k * s < b - 0.02; k++) r.push(o + k * s); r.push(b); return r; }, X = cuts(x0, x1, 15.25, TX), Z = cuts(z0, z1, oz, TZ);
    for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < Z.length; j++) { const w = (X[i + 1] - X[i]) / 2 - 0.007, d = (Z[j + 1] - Z[j]) / 2 - 0.007, u = 0.35 + 0.7 * Math.floor(rnd() * 2), v = 0.35 + 0.7 * Math.floor(rnd() * 2); stack.push(top().clone().multiply(T((X[i] + X[i + 1]) / 2 - u, 0, (Z[j] + Z[j + 1]) / 2 - v))); box('stone', u - w, 0, v - d, u + w, y, v + d, { cell: 0.33, skip: 'b' }); stack.pop(); } }; // each slab is one piece of the stone texture without a joint in it
  const c4 = 15.25 + 4 * TX, c2 = 15.25 + 2 * TX, c8 = 15.25 + 8 * TX;
  const za = 5.725 - TZ; tiles(13.0, c2, za, za + 2 * TZ, 0.13, za); tiles(c2, c4, za, 8.0, 0.04, za);   // unit A: front step, and the way to the gate between the gardens
  tiles(15.25, c2, 8.0, 9.85, 0.13, 8.0); tiles(c2, 20.86, 8.0, 9.85, 0.04, 8.0);                             // main entrance: front step and path from the street
  const zs = 8.0 + 7 * TZ; tiles(15.25, c2, 9.85, zs, 0.04, 8.0); tiles(15.25, 17.36, zs, 13.1, 0.04, 8.0); tiles(15.25, c2, 13.1, 14.2, 0.04, 8.0); // two rows along the house, then the landing at the foot of the outside stair, the store and the garage door
  tiles(c8 - TX, c8, 9.85, zs, 0.04, 8.0); tiles(19.66, c8, zs, 14.2, 0.04, 8.0);                                                                       // one row to the bins, along the street wall
  tiles(15.25, c2, -0.04, 0.36, 0.075, 0.36); tiles(15.25, c2, 0.36, 1.85, 0.075, 1.85);                        // from the north gate across the lawn to unit A's parking bay
  pad('paver', 14.59, 1.85, 20.86, za, 0.03); B.place('Unit A car', 17.75, 0.03, 3.325, 270, [1.85, 4.46, 1.62], () => buildCar(B, 'suv')); // unit A's own parking bay, paved up to the entrance tiles
  box('stone', 15.25, 0.3, 11.22, 15.262, 0.95, 11.38); B.cyl('brass', 15.28, 0.3, 11.3, 0.011, 0.011, 0.5, 10); beam('brass', [15.26, 0.8, 11.3], [15.37, 0.8, 11.3], 0.026, 0.026); B.cyl('brass', 15.36, 0.72, 11.3, 0.013, 0.013, 0.09, 10); B.cyl('brass', 15.33, 0.812, 11.3, 0.007, 0.007, 0.035, 8); beam('brass', [15.33, 0.85, 11.25], [15.33, 0.85, 11.35], 0.016, 0.012); // outdoor tap below the kitchen window
  box('stone', 15.26, 0, 11.08, 15.7, 0.055, 11.52); for (let i = 0; i < 5; i++) box('black', 15.36, 0.055, 11.19 + i * 0.05, 15.6, 0.058, 11.21 + i * 0.05); // splash stone with drain below it
  pad('stone', 0.92, 0.2, 7.75, 3.0, 0.13);                    // unit A's kitchen terrace, level with the living kitchen: table in the beach corner, braai beside the glass door

  // boundary walls: rendered, with a stone coping. Set 0.12 m inside the survey line.
  function run(p, q, t0, t1, h, o) {
    o = o || {}; const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ang = Math.atan2(q[1] - p[1], q[0] - p[0]), n = Math.max(1, Math.round((t1 - t0) / 2));
    for (let i = 0; i < n; i++) {
      const s = t0 + (t1 - t0) * i / n, e = t0 + (t1 - t0) * (i + 1) / n, m = lerp(p, q, (s + e) / 2 / L), w = e - s;
      stack.push(top().clone().multiply(T(m[0], 0, m[1], -ang)));
      if (o.slat) { const k = o.base || 0.5; box('plaster', -w / 2, 0, -0.1, w / 2, k, 0.1); box('plaster', -w / 2, k, -0.1, -w / 2 + 0.3, h, 0.1); box('stone', -w / 2, h, -0.13, -w / 2 + 0.3, h + 0.04, 0.13); for (let y = k + 0.04; y < h - 0.05; y += 0.115) box('slat', -w / 2 + 0.3, y, -0.02, w / 2, y + 0.095, 0.02, { grain: 'x', cell: 0.5 }); }
      else { box('plaster', -w / 2, 0, -0.1, w / 2, h, 0.1); box('stone', -w / 2, h, -0.13, w / 2, h + 0.04, 0.13); }
      stack.pop(); const x0 = lerp(p, q, s / L), x1 = lerp(p, q, e / L); solid(Math.min(x0[0], x1[0]) - 0.1, 0, Math.min(x0[1], x1[1]) - 0.1, Math.max(x0[0], x1[0]) + 0.1, h, Math.max(x0[1], x1[1]) + 0.1);
    }
  }
  const g = 0.24, A = [a[0] + g, a[1] + g], Bq = [b[0] - g, b[1] + g], C = [c[0] - g, c[1] - g], D = [d[0] + g, d[1] - g];
  run(A, D, 0, 4.65, 0.85); run(A, D, 5.95, 10.38, 0.85); run(A, D, 12.73, 19.96, 0.85); // beach side: low, so the sea stays in view. Openings on the axis of unit A's glass door (z 5.4) and of the hall's (z 11.65, as wide as the open door)
  pad('deck', 0.74, 4.75, 0.95, 6.05, 0.13, { grain: 'z' }); pad('deck', 0.74, 10.48, 0.95, 12.83, 0.13, { grain: 'z' }); // the deck runs through both openings to the sand
  box('plaster', 1.0, 0, 7.92, 3.25, 1.95, 8.04); box('stone', 0.97, 1.95, 7.89, 3.25, 1.99, 8.07); solid(0.9, 0, 7.92, 3.25, 1.95, 8.04); // privacy wall between the two front decks
  run(A, Bq, 0.1, 14.05, 1.6); run(A, Bq, 15.95, 19.7, 1.6); run(D, C, 0.1, 3.25 - D[0], 0.85); // north, and south from the house wall to the beach corner
  // slatted fences: posts 30 cm wide with equal panels between them. ax = direction, p = centre line, t = half thickness of the base, posts = where each post starts, panels = where each panel starts and ends
  const fence = (ax, p, t, base, h, posts, panels) => {
    const put = (m, a, b, y0, y1, k, o) => ax === 'z' ? box(m, p - k, y0, a, p + k, y1, b, o) : box(m, a, y0, p - k, b, y1, p + k, o);
    const stop = (a, b) => ax === 'z' ? solid(p - 0.15, 0, a, p + 0.15, h, b) : solid(a, 0, p - 0.15, b, h, p + 0.15);
    for (const a of posts) { put('plaster', a, a + 0.3, 0, h + 0.1, 0.15); put('stone', a - 0.03, a + 0.33, h + 0.1, h + 0.14, 0.18); stop(a, a + 0.3); }
    for (const [a, b] of panels) { put('plaster', a, b, 0, base, t); put('stone', a, b, base, base + 0.03, t + 0.01); for (let y = base + 0.07; y < h - 0.05; y += 0.115) put('slat', a, b, y, y + 0.095, 0.02, { grain: ax, cell: 0.5 }); stop(a, b); } };
  const leaf = (ax, p, a, b, h) => { const put = (m, a, b, y0, y1, k, o) => ax === 'z' ? box(m, p - k, y0, a, p + k, y1, b, o) : box(m, a, y0, p - k, b, y1, p + k, o); // open gate leaf
    for (const y of [0.1, h - 0.05]) put('black', a, b, y, y + 0.05, 0.016); for (const q of [a, b - 0.05]) put('black', q, q + 0.05, 0.15, h - 0.05, 0.016); for (let y = 0.18; y < h - 0.13; y += 0.115) put('slat', a + 0.05, b - 0.05, y, y + 0.095, 0.01, { grain: ax, cell: 0.5 }); ax === 'z' ? solid(p - 0.02, 0, a, p + 0.02, h, b) : solid(a, 0, p - 0.02, b, h, p + 0.02); };
  const SX = 20.68; // street: wide panels, 2.6 m north of the main gate and twice 1.88 m south of it. The post at z 7.7 closes the wall between the units, and the main gate is as wide as the porch behind it
  fence('z', SX, 0.1, 0.5, 1.8, [0.1, 1.55, 4.8, 7.7, 9.85, 12.025], [[0.4, 1.55], [5.1, 7.7], [10.15, 12.025], [12.325, 14.2]]);
  leaf('x', 8.03, 19.63, 20.53, 1.75); leaf('z', SX, 8.935, 9.84, 1.75); // main gate: the north leaf stands open, the south leaf is closed
  for (const x of [15.09, 16.73]) { box('plaster', x - 0.16, 0, 0.01, x + 0.16, 1.95, 0.33); box('stone', x - 0.19, 1.95, -0.02, x + 0.19, 1.99, 0.36); solid(x - 0.16, 0, 0.01, x + 0.16, 1.95, 0.33); } // north gate for unit A, beside the palm, standing open
  for (let i = 0; i < 9; i++) box('slat', 15.255, 0.09 + i * 0.17, 0.35, 15.28, 0.24 + i * 0.17, 1.4, { grain: 'z' }); for (const z of [0.42, 1.3]) box('black', 15.28, 0.09, z, 15.3, 1.6, z + 0.04); solid(15.24, 0, 0.33, 15.3, 1.6, 1.4);
  { // unit A's electric gate: one leaf that slides south behind the street wall, shown closed. Clear opening 2.8 m
    const x = 20.44, z0 = 1.83, z1 = 4.87, y0 = 0.08, y1 = 1.8; for (const y of [y0, y1 - 0.06]) box('black', x - 0.025, y, z0, x + 0.025, y + 0.06, z1); for (const z of [z0, (z0 + z1) / 2 - 0.03, z1 - 0.06]) box('black', x - 0.024, y0 + 0.06, z, x + 0.024, y1 - 0.06, z + 0.06); for (let y = y0 + 0.08; y < y1 - 0.15; y += 0.115) box('slat', x - 0.012, y, z0 + 0.06, x + 0.012, y + 0.095, z1 - 0.06, { grain: 'z', cell: 0.5 });
    box('steel', 20.4, 0.03, 1.85, 20.48, 0.045, 7.68, { cell: 0.6 }); box('black', 20.16, 0.03, 4.95, 20.36, 0.45, 5.25); B.cyl('bulb', 20.68, 1.98, 4.95, 0.05, 0.05, 0.08, 14); solid(20.38, 0, z0, 20.5, y1, z1); }
  // half-height wall between the two front gardens: it continues the hall's north wall in line and in thickness, with a garden gate of two leaves, closed
  fence('x', 7.85, 0.15, 0.3, 1.0, [c2 - 0.3, c4, 19.21], [[15.25, c2 - 0.3], [c4 + 0.3, 19.21], [19.51, 20.53]]); leaf('x', 7.85, c2 + 0.01, c2 + TX - 0.005, 1.0); leaf('x', 7.85, c2 + TX + 0.005, c4 - 0.01, 1.0);

  // planting: tough coastal grasses, aloes and low shrubs
  const grass = (x, z, s) => I.blades('grass', x, 0, z, 34, 0.75 * s, 0.75, 0.006, 0.9), aloe = (x, z, s) => I.blades('aloe', x, 0.02, z, 24, 0.5 * s, 1.25, 0.05, -0.3), shrub = (x, z, s) => { for (let i = 0; i < 9; i++) { const t = rnd() * 6.28, r = 0.36 * s * Math.sqrt(rnd()); I.blades('sageleaf', x + Math.cos(t) * r, 0.05 + 0.3 * s * rnd(), z + Math.sin(t) * r, 7, 0.3 * s, 1.5, 0.026, 0.1); } };
  const bed = (x0, z0, x1, z1, n) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), k = rnd(), s = 0.7 + 0.5 * rnd(); k < 0.55 ? grass(x, z, s) : k < 0.75 ? aloe(x, z, s) : shrub(x, z, s); } };
  for (const [x0, x1] of [[8.5, 12.9]]) bed(x0, 2.6, x1, 2.85, 16); bed(18.2, 7.25, 20.0, 7.4, 8); bed(13.25, 2.7, 14.3, 4.7, 13);
  // greener garden: hedge along the north wall, lawn and ground cover instead of gravel, and unit A's own bin
  const leaves = (m, x0, y0, z0, x1, y1, z1, n, s) => { const pos = [], nor = [], idx = [], D = [x1 - x0, y1 - y0, z1 - z0]; for (let i = 0; i < n; i++) { // small leaves, most of them near the surface of a box
      const q = [rnd(), rnd(), rnd()], d = [0, 0, 0], u = rnd() * (D[1] * D[2] + D[0] * D[2] + D[0] * D[1]), f = u < D[1] * D[2] ? 0 : u < D[1] * D[2] + D[0] * D[2] ? 1 : 2, e = rnd() < 0.5 && f !== 1 ? 0 : 1; q[f] = e ? 1 - 0.12 * rnd() : 0.12 * rnd(); d[f] = e ? 1 : -1;
      const p = [x0 + D[0] * q[0], y0 + D[1] * q[1], z0 + D[2] * q[2]], a = rnd() * 6.28, b = rnd() * 1.6 - 0.5, r = s * (0.7 + 0.6 * rnd()), v = [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r], w = [-Math.sin(a) * r * 0.45, 0.2 * r, Math.cos(a) * r * 0.45], k = pos.length / 3;
      for (const [t, o] of [[0, 0], [0.5, 1], [1, 0], [0.5, -1]]) { pos.push(p[0] + v[0] * t + w[0] * o, p[1] + v[1] * t + w[1] * o, p[2] + v[2] * t + w[2] * o); nor.push(d[0] * 0.7 + v[0] / r * 0.3, d[1] * 0.7 + 0.5, d[2] * 0.7 + v[2] / r * 0.3); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const t = new THREE_REF.BufferGeometry(); t.setAttribute('position', new THREE_REF.Float32BufferAttribute(pos, 3)); t.setAttribute('normal', new THREE_REF.Float32BufferAttribute(nor, 3)); t.setIndex(idx); B.geo(m, t); };
  const hedge = (x0, z0, x1, z1, h) => { box('hedge', x0 + 0.04, 0, z0 + 0.04, x1 - 0.04, h - 0.04, z1 - 0.04, { cell: 0.3, skip: 'b' }); leaves('hedge', x0, 0.03, z0, x1, h, z1, 420 * ((x1 - x0) * (z1 - z0) + h * (x1 - x0 + z1 - z0) * 2) * 0.8, 0.055); solid(x0, 0, z0, x1, h, z1); };
  const cover = (x0, z0, x1, z1) => { quad('lawn', [x0, 0.03, z1], [x1, 0.03, z1], [x1, 0.03, z0], [x0, 0.03, z0], { cell: 0.3 }); leaves('hedge', x0, 0.02, z0, x1, 0.1, z1, 650 * (x1 - x0) * (z1 - z0), 0.045); }; // low succulent ground cover
  hedge(8.3, 0.36, 14.6, 0.68, 1.3); hedge(18.05, 7.42, 20.05, 7.68, 0.85);
  lawn([[c4, za, 20.1, 7.7], [c2, 9.85, c8 - TX, 12.1], [c2, 12.1, 17.354, zs], [19.66, 12.1, c8 - TX, zs]], 300); box('stone', 20.1, 0, za, 20.15, 0.065, 7.68);
  box('plaster', 6.65, 0.13, 0.36, 7.7, 0.55, 0.7); box('hedge', 6.72, 0.55, 0.41, 7.63, 1.06, 0.66, { cell: 0.3, skip: 'b' }); leaves('hedge', 6.66, 0.5, 0.38, 7.69, 1.12, 0.7, 900, 0.055); solid(6.65, 0, 0.36, 7.7, 1.1, 0.7); // planter opposite the kitchen door
  cover(7.85, 2.45, 13.05, 2.98); cover(13.0, 2.43, 14.59, za); cover(17.98, 0.38, 20.4, 0.9); cover(17.98, 1.15, 20.4, 1.75);
  { tiles(c2, c4, 0.36, 1.85 - TZ, 0.075, 1.85); const SX0 = 17.0, SX1 = 17.9, Z1 = 1.2; // bin of unit A between the north gate and the palm, screened towards the yard and the palm, open to the path
    for (const [x, z] of [[SX0, Z1 - 0.05], [SX1 - 0.05, Z1 - 0.05], [SX1 - 0.05, 0.36]]) box('black', x, 0.07, z, x + 0.05, 1.2, z + 0.05); for (let q = 0.12; q < 1.1; q += 0.115) { box('slat', SX0, q, Z1 - 0.035, SX1, q + 0.095, Z1 - 0.015, { grain: 'x', cell: 0.4 }); box('slat', SX1 - 0.035, q, 0.36, SX1 - 0.015, q + 0.095, Z1 - 0.05, { grain: 'z', cell: 0.4 }); }
    solid(SX0, 0, Z1 - 0.05, SX1, 1.2, Z1); solid(SX1 - 0.05, 0, 0.36, SX1, 1.2, Z1);
    B.place('Bin', 17.45, 0.075, 0.76, 0, [0.72, 0.56, 1.04], () => { box('joinery', -0.36, 0.08, -0.28, 0.36, 0.96, 0.28); box('black', -0.38, 0.96, -0.3, 0.38, 1.02, 0.3); for (const s of [-0.24, 0.24]) B.geo('black', new THREE_REF.CylinderGeometry(0.1, 0.1, 0.06, 14), T(-0.3, 0.12, s, 0, Math.PI / 2)); }); }
 
  I.olive(8.05, 0.0, 2.7, 2.1); solid(7.83, 0, 2.48, 8.27, 1.2, 2.92); I.pot('clay', 5.72, 0.13, 2.78, 0.17, 0.36); I.blades('aloe', 5.72, 0.43, 2.78, 24, 0.45, 1.2, 0.045, -0.2); // pots beside the lawn door
  { // dry garden beside unit A's entrance path: cacti and succulents in white stones
    const G = THREE_REF, put = (x0, z0, x1, z1) => { box('pebble', x0, 0, z0, x1, 0.035, z1, { cell: 0.25, skip: 'b' }); floors.push({ r: [x0, z0, x1, z1], y: 0.035 }); }; put(13.0, za + 2 * TZ, c2, 7.7);
    const stone = (m, x, z, r) => B.geo(m, new G.IcosahedronGeometry(1, m === 'pebble' ? 0 : 1), T(x, 0.035 + r * 0.25, z, rnd() * 6.28).multiply(new G.Matrix4().makeScale(r, r * 0.65, r * 0.8)));
    for (let i = 0; i < 160; i++) stone('pebble', 13.05 + 3.45 * rnd(), 6.4 + 1.25 * rnd(), 0.014 + 0.016 * rnd()); for (const [x, z, r] of [[15.1, 7.42, 0.17], [14.0, 7.05, 0.14], [15.95, 6.68, 0.12]]) stone('gravel', x, z, r);
    // ribbed body from a profile, with pale spines along the ribs
    const cactus = (x, z, prof, ribs, sp) => { const g = new G.LatheGeometry(prof.map(p => new G.Vector2(p[0], p[1])), ribs * 4), P = g.attributes.position, dep = a => 0.9 + 0.1 * Math.cos(ribs * a);
      for (let i = 0; i < P.count; i++) { const f = dep(Math.atan2(P.getZ(i), P.getX(i))); P.setX(i, P.getX(i) * f); P.setZ(i, P.getZ(i) * f); } g.computeVertexNormals(); B.geo('cactus', g, T(x, 0.02, z));
      const pos = [], nor = [], idx = []; for (let k = 0; k < ribs; k++) for (let j = 0; j < prof.length - 1; j++) for (const t of [0.25, 0.75]) { const r = prof[j][0] + (prof[j + 1][0] - prof[j][0]) * t, y = prof[j][1] + (prof[j + 1][1] - prof[j][1]) * t, a = k / ribs * 6.2832, c = Math.cos(a), s = Math.sin(a); for (const [da, dy] of [[-0.7, 0.3], [0.7, 0.3], [0, 1], [0, -0.7]]) { const n = pos.length / 3; pos.push(c * r - s * 0.002, y, s * r + c * 0.002, c * r + s * 0.002, y, s * r - c * 0.002, c * (r + sp) - s * da * sp, y + dy * sp, s * (r + sp) + c * da * sp); for (let q = 0; q < 3; q++) nor.push(c, 0, s); idx.push(n, n + 1, n + 2); } }
      const h = new G.BufferGeometry(); h.setAttribute('position', new G.Float32BufferAttribute(pos, 3)); h.setAttribute('normal', new G.Float32BufferAttribute(nor, 3)); h.setIndex(idx); B.geo('coral', h, T(x, 0.02, z)); };
    const barrel = (x, z, r) => { const p = []; for (let i = 0; i <= 9; i++) { const a = -1.1 + i / 9 * 2.67; p.push([Math.max(0.001, r * Math.cos(a)), r * 0.88 * (Math.sin(a) + 0.89)]); } cactus(x, z, p, 16, 0.028); };
    const column = (x, z, r, h) => { const p = [], n = Math.round(h / 0.12); for (let i = 0; i <= n; i++) p.push([r * (0.9 + 0.1 * Math.min(1, i / 3)), (h - r) * i / n]); for (let i = 1; i <= 4; i++) p.push([Math.max(0.001, r * Math.cos(i * 0.3927)), h - r + r * Math.sin(i * 0.3927)]); cactus(x, z, p, 9, 0.018); solid(x - r, 0, z - r, x + r, h, z + r); };
    const pear = (x, z, a) => { const pad = (px, y, pz, s, t) => B.geo('cactus', new G.SphereGeometry(1, 14, 9), T(px, y, pz, t).multiply(new G.Matrix4().makeScale(s * 0.75, s, s * 0.16))); const c = Math.cos(a), s = -Math.sin(a); pad(x, 0.17, z, 0.17, a); for (const [o, y, r, t] of [[-0.13, 0.4, 0.14, 0.5], [0.13, 0.42, 0.15, -0.4], [-0.21, 0.63, 0.11, 0.2], [0.05, 0.66, 0.11, 0.7], [0.23, 0.65, 0.12, -0.6]]) pad(x + o * c, y, z + o * s, r, a + t); };
    for (const q of [[15.65, 7.36, 0.1, 1.6], [15.4, 7.5, 0.085, 1.1], [15.9, 7.5, 0.08, 0.7]]) column(...q);
    for (const q of [[14.35, 7.35, 0.2], [14.68, 7.48, 0.12], [14.62, 7.08, 0.15], [15.2, 6.95, 0.21], [16.2, 7.25, 0.17], [16.32, 6.8, 0.13], [13.5, 7.36, 0.17], [13.8, 6.72, 0.13]]) barrel(...q);
    pear(13.95, 7.45, 0.2); for (const [x, z, s] of [[15.65, 6.8, 0.75], [14.3, 6.68, 0.6], [13.4, 6.85, 0.65], [14.85, 6.65, 0.5], [16.05, 7.5, 0.5]]) aloe(x, z, s);
  }
  for (const p of ERF3555.EST.palms.slice(0, 2)) solid(p.x - 0.5, 0, p.z - 0.5, p.x + 0.5, 3, p.z + 0.5); // trunks of the two kept palms

  // ---------- roof terrace: firepit with a built-in bench facing the sea, outdoor kitchen with braai along unit A's wall. A second braai stays on the north terrace for unit A ----------
  const { soft, lathe, cbox, cyl, place, geo } = B, y = 0.13, Y = PLAN.RT, lamps = H.lamps, TH = THREE_REF, FX = 6.4, FZ = 11.7;
  const flame = (x, yy, z, s) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.11 * s * Math.sqrt(i / 9), h = s * (0.42 - 0.03 * i) * (0.7 + 0.3 * rnd()); geo('flame', new TH.ConeGeometry(0.055 * s, h, 7, 3, true), T(x + Math.cos(a) * r, yy + h / 2, z + Math.sin(a) * r, 0, Math.sin(a) * 0.16, -Math.cos(a) * 0.16)); } };
  const logs = (x, yy, z, s) => { for (let i = 0; i < 5; i++) { const a = i * 1.257; beam('char', [x + Math.cos(a) * 0.3 * s, yy + 0.05, z + Math.sin(a) * 0.3 * s], [x - Math.cos(a) * 0.05, yy + 0.2 * s, z - Math.sin(a) * 0.05], 0.075 * s, 0.075 * s); } };
  // firepit: stone bowl on a paved base, drawn as a gas burner in pebbles
  lathe('stone', FX, Y, FZ, [[0.52, 0], [0.52, 0.34], [0.5, 0.36], [0.38, 0.36], [0.36, 0.34], [0.36, 0.24], [0, 0.24]], 36); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 0.33 * Math.sqrt(i / 60); geo(i % 3 ? 'char' : 'stone', new TH.SphereGeometry(0.035 + 0.012 * rnd(), 7, 5), T(FX + Math.cos(a) * r, Y + 0.25, FZ + Math.sin(a) * r)); } flame(FX, Y + 0.25, FZ, 0.85);
  lamps.push({ p: [FX, Y + 0.68, FZ], c: [1.5, 0.75, 0.28] }); solid(FX - 0.45, Y, FZ - 0.45, FX + 0.45, Y + 0.5, FZ + 0.45); B.items.push({ name: 'Firepit', x: FX, y: Y, z: FZ, a: 0, w: 1.04, d: 1.04 });
  // built-in corner bench: one side looks over the fire to the sea, the other leans on the south wing, out of the south wind
  for (const [x0, z0, x1, z1] of [[8.15, 11.3, 8.7, 14.2], [4.9, 13.65, 8.15, 14.2]]) { box('plaster', x0, Y, z0, x1, Y + 0.36, z1); box('slat', x0 - 0.02, Y + 0.36, z0 - 0.02, x1, Y + 0.4, z1, { grain: x1 - x0 > 1 ? 'x' : 'z' }); solid(x0, Y, z0, x1, Y + 0.5, z1); B.items.push({ name: 'Bench', x: (x0 + x1) / 2, y: Y, z: (z0 + z1) / 2, a: 0, w: x1 - x0, d: z1 - z0 }); }
  box('plaster', 8.7, Y, 11.3, 8.82, Y + 0.85, 14.2); box('stone', 8.67, Y + 0.85, 11.27, 8.85, Y + 0.89, 14.2); solid(8.7, Y, 11.3, 8.82, Y + 0.89, 14.2);
  ['rust', 'linen2', 'tan'].forEach((c, i) => { const z = 11.8 + i * 0.96; soft('linen', 8.39, Y + 0.4, z, 0.52, 0.1, 0.93, 0.035, 0.01); if (i < 2) soft(c, 8.58, Y + 0.5, z, 0.13, 0.36, 0.46, 0.05, 0.03); }); ['tan', 'sage', 'rust'].forEach((c, i) => { const x = 7.6 - i * 1.07; soft('linen', x, Y + 0.4, 13.92, 1.04, 0.1, 0.52, 0.035, 0.01); soft(c, x, Y + 0.5, 14.1, 0.46, 0.36, 0.13, 0.05, 0.03); });
  const fireChair = () => { for (const s of [-1, 1]) { beam('slat', [s * .31, 0, .28], [s * .31, .56, .28], .05, .05); beam('slat', [s * .31, 0, -.3], [s * .31, .76, -.36], .05, .05); beam('slat', [s * .31, .58, .32], [s * .31, .58, -.36], .08, .03); } soft('linen', 0, .27, 0, .56, .13, .6, .04, .01); soft('linen', 0, .38, -.3, .56, .42, .12, .05, .01); };
  for (const [x, z, a] of [[4.75, 10.75, 60], [5.75, 10.2, 23]]) place('Fire chair', x, Y, z, a, [0.72, 0.72, 0.75], fireChair); for (const z of [8.7, 9.5]) place('Beach chair', 2.5, y, z, 270, [0.72, 0.72, 0.75], fireChair);
  // table for eight between the fire and the street parapet
  place('Roof table', 12.1, Y, 11.4, 0, [2.4, 0.95, 0.75], () => { cbox('beam', 0, .7, 0, 2.4, .05, .95, { grain: 'x' }); for (const x of [-1.05, 1.05]) for (const z of [-.36, .36]) cbox('beam', x, 0, z, .08, .7, .08, { grain: 'y' }); I.pot('clay', 0, .75, 0, .15, .12); I.blades('leaf', 0, .85, 0, 18, .2, 1.3, .014, .4); });
  for (const x of [11.2, 11.8, 12.4, 13.0]) { place('Outdoor chair', x, Y, 10.72, 0, [0.45, 0.45, 0.8], () => I.chair('jute')); place('Outdoor chair', x, Y, 12.08, 180, [0.45, 0.45, 0.8], () => I.chair('jute')); }
  I.olive(14.6, Y, 8.4, 2.0); solid(14.35, Y, 8.15, 14.85, Y + 1.2, 8.65);
  // outdoor kitchen in one line along unit A's wall: the braai beside the chimney of the hall's fireplace, then the sink and a long worktop
  const doors = L => { for (const x of L) { cbox('slat', x, .08, .36, .7, .6, .02, { grain: 'x' }); cbox('black', x, .58, .375, .3, .015, .02); } };
  place('Roof sink', 8.68, Y, 8.36, 0, [1.16, 0.72, 0.9], () => { cbox('plaster', 0, 0, 0, 1.16, .74, .72); cbox('stone', 0, .74, .01, 1.18, .08, .74); doors([0]); cbox('steel', 0, .815, 0, .5, .012, .38); cyl('brass', 0, .82, -.25, .013, .013, .28, 8); beam('brass', [0, 1.1, -.25], [0, 1.1, -.06], .02, .02); }); // sink in the middle of the outdoor kitchen, close to the washbasin on the other side of the wall
  place('Roof long worktop', 10.31, Y, 8.36, 0, [2.1, 0.72, 0.9], () => { cbox('plaster', 0, 0, 0, 2.1, .74, .72); cbox('stone', 0, .74, .01, 2.12, .08, .74); doors([-.7, 0, .7]); cbox('darkwood', -.55, .82, .05, .5, .03, .3, { grain: 'x' }); });
  for (const [x, z, s] of [[9.0, 8.0, 1], [12.75, 8.0, 1], [11.2, 14.2, -1], [13.0, 14.2, -1]]) { cyl('black', x, Y + 1.55, z + s * 0.06, 0.05, 0.05, 0.2, 14); cyl('bulb', x, Y + 1.545, z + s * 0.06, 0.04, 0.04, 0.005, 12); lamps.push({ p: [x, Y + 1.4, z + s * 0.15], c: [0.42, 0.3, 0.17] }); }
  // ---------- gym deck on the garage: rubber floor with rack, rower and dumbbells, sauna and shower along the neighbour's screen ----------
  {
    const D = PLAN.DK, bar = (m, x, yy, z, r, l) => geo(m, new TH.CylinderGeometry(r, r, l, 18), T(x, yy, z, 0, 0, Math.PI / 2)); // lies along x
    box('rubber', 16.7, D, 14.55, 20.5, D + 0.015, 17.62, { cell: 0.2 }); box('sage', 16.85, D + 0.015, 16.98, 18.6, D + 0.022, 17.58, { cell: 0.2 }); // training floor and a mat
    place('Squat rack', 19.7, D, 15.72, 270, [2.2, 1.3, 2.2], () => { for (const s of [-.58, .58]) { for (const z of [-.55, .45]) { cbox('steel', s, 0, z, .07, 2.2, .07); cbox('black', s, 0, z, .12, .02, .12); } for (const h of [.06, 2.13]) box('steel', s - .035, h, -.55, s + .035, h + .07, .45); cbox('black', s, 1.02, .52, .05, .07, .1); }
      box('steel', -.58, 2.13, -.585, .58, 2.2, -.515); box('steel', -.58, .06, -.585, .58, .13, -.515); bar('steel', 0, 2.16, .45, .017, 1.16); bar('steel', 0, 1.11, .54, .014, 2.2); for (const s of [-1, 1]) { bar('rubber', s * .82, 1.11, .54, .225, .05); bar('rust', s * .875, 1.11, .54, .17, .04); }
      soft('black', 0, .38, -.02, .3, .09, 1.1, .03); for (const z of [-.42, .38]) { cbox('steel', 0, .03, z, .05, .36, .05); cbox('steel', 0, 0, z, .42, .04, .05); } });
    place('Dumbbell rack', 17.6, D, 14.56, 0, [1.4, 0.44, 0.85], () => { for (const s of [-.66, .66]) { cbox('steel', s, 0, -.12, .05, .82, .05); cbox('steel', s, 0, 0, .05, .04, .42); } [[.32, .055], [.7, .04]].forEach(([h, r]) => { box('steel', -.68, h, -.16, .68, h + .03, .14); for (let i = 0; i < 6; i++) { const x = -.55 + i * .22; geo('steel', new TH.CylinderGeometry(.014, .014, .22, 8), T(x, h + .03 + r, -.01, 0, Math.PI / 2)); for (const z of [-.1, .08]) geo('rubber', new TH.CylinderGeometry(r, r, .08, 12), T(x, h + .03 + r, z, 0, Math.PI / 2)); } }); });
    place('Rowing machine', 17.75, D, 16.35, 90, [0.55, 2.1, 0.5], () => { box('steel', -.04, .3, -.95, .04, .36, .6); cbox('black', 0, 0, -.95, .5, .05, .06); cbox('black', 0, .05, -.95, .05, .26, .05); cbox('black', 0, 0, .55, .5, .05, .06); cbox('black', 0, .05, .55, .05, .26, .05); bar('black', 0, .36, .75, .27, .14); cbox('steel', 0, .6, .75, .04, .38, .04); box('black', -.12, .92, .72, .12, 1.06, .75); soft('black', 0, .37, -.25, .28, .06, .3, .025); bar('palewood', 0, .5, .42, .015, .5); });
    for (const [x, z, r] of [[16.95, 15.15, .1], [17.25, 15.2, .085]]) { B.ball('rust', x, D + .015 + r, z, r); geo('steel', new TH.TorusGeometry(r * .75, .014, 8, 18), T(x, D + r * 2.1, z)); }
    // sauna: timber cabin with a glass front to the north, two benches and an electric stove. Its front and roof line up with the pillar and its cap on the street side
    place('Sauna', 19.5, D, 19.05, 180, [2.0, 1.9, 2.3], () => { const w = 1, d = .95, h = 2.1; box('stone', -w, 0, -d, w, .06, d);
      for (const q of [[-w, -d, w, -d + .08], [-w, -d + .08, -w + .08, d], [w - .08, -d + .08, w, d]]) box('slat', q[0], .06, q[1], q[2], h, q[3], { grain: q[2] - q[0] > 1 ? 'x' : 'z' }); // cladding
      box('palewood', -w + .08, .06, -d + .08, w - .08, h, -d + .1, { grain: 'x' }); for (const s of [-1, 1]) box('palewood', s > 0 ? w - .1 : -w + .08, .06, -d + .1, s > 0 ? w - .08 : -w + .1, h, d - .06, { grain: 'z' }); box('palewood', -w + .08, .06, -d + .08, w - .08, .08, d, { grain: 'x' });
      box('palewood', -w + .08, h - .02, -d + .08, w - .08, h, d, { grain: 'x' }); box('zinc', -w - .06, h, -d - .02, w + .06, h + .1, d + .02);
      for (const [y0, z0, z1] of [[.44, -.3, .15], [.88, -.85, -.3]]) { for (let i = 0; i < 4; i++) { const z = z0 + i * (z1 - z0) / 4; box('palewood', -.9, y0, z, .9, y0 + .035, z + (z1 - z0) / 4 - .015, { grain: 'x' }); } box('palewood', -.9, y0 - .1, z1 - .04, .9, y0, z1 - .015, { grain: 'x' }); }
      box('black', .5, .08, .35, .85, .7, .7); for (let i = 0; i < 14; i++) geo('char', new TH.SphereGeometry(.05, 7, 5), T(.56 + (i % 4) * .078, .72 + (i > 7 ? .04 : 0), .41 + (i % 3) * .11));
      for (const x of [-.92, -.1, .7]) box('black', x, .06, d - .06, x + .03, h - .02, d - .02); box('glass', -.89, .1, d - .044, -.1, h - .04, d - .036, { cell: 3 }); box('glass', -.07, .1, d - .044, .7, h - .04, d - .036, { cell: 3 }); box('palewood', .73, .08, d - .06, .92, h - .02, d - .02, { grain: 'y' }); box('palewood', .6, .95, d - .02, .64, 1.3, d + .03, { grain: 'y' }); });
    lamps.push({ p: [19.5, D + 1.85, 18.9], c: [0.5, 0.33, 0.16] });
    // shower between the planter and the sauna, on a timber grating
    for (let i = 0; i < 8; i++) box('deck', 17.05 + i * .115, D, 19.0, 17.15 + i * .115, D + .03, 19.92, { grain: 'z' }); box('steel', 17.48, D, 19.94, 17.54, D + 2.2, 20.0); beam('steel', [17.51, D + 2.2, 19.97], [17.51, D + 2.2, 19.5], .03, .03); cyl('steel', 17.51, D + 2.14, 19.5, .11, .11, .02, 20); cyl('steel', 17.51, D + 1.1, 19.92, .03, .03, .05, 12); solid(17.46, D, 19.92, 17.56, D + 2.2, 20.02); B.items.push({ name: 'Shower', x: 17.51, y: D, z: 19.46, a: 0, w: .92, d: .92 });
    // planter that keeps people away from the bedroom window
    box('plaster', 15.25, D, 17.15, 15.75, D + 0.45, 19.2, { skip: 'w' }); box('gravel', 15.28, D + 0.45, 17.19, 15.71, D + 0.455, 19.16); solid(15.25, D, 17.15, 15.75, D + 0.9, 19.2); B.items.push({ name: 'Planter', x: 15.5, y: D, z: 18.175, a: 0, w: 0.5, d: 2.05 }); for (let i = 0; i < 6; i++) I.blades(i % 2 ? 'sageleaf' : 'grass', 15.5, D + 0.45, 17.4 + i * 0.31, 34, 0.55, 0.9, 0.007, 0.6);
    // wall light
    cyl('black', 15.32, D + 1.85, 16.5, .05, .05, .2, 14); cyl('bulb', 15.32, D + 1.845, 16.5, .04, .04, .005, 12); box('black', 15.25, D + 1.93, 16.48, 15.3, D + 1.97, 16.52); lamps.push({ p: [15.42, D + 1.7, 16.5], c: [0.42, 0.3, 0.17] });
  }
  // braai: open hearth at working height with grid and chimney, wood store below, stone worktop beside it
  const braai = own => { // own = with its own chimney
    box('plaster', -1.1, 0, -.36, 1.1, .16, .36); for (const [a, b] of [[-1.1, -.98], [-.06, .06], [.98, 1.1]]) box('plaster', a, .16, -.36, b, .74, .36); box('plaster', -.98, .16, -.36, .98, .74, -.28); box('stone', -1.12, .74, -.36, 1.12, .82, .38);
    box('plaster', -1.1, .82, -.36, -.98, 1.6, .3); box('plaster', -.06, .82, -.36, .06, 1.6, .3); box('brickfire', -.98, .82, -.36, -.06, 1.6, -.28); box('plaster', -1.1, 1.6, -.36, .06, 1.78, .3); if (own) { box('plaster', -.84, 1.78, -.34, -.2, 2.5, .16); box('stone', -.9, 2.5, -.38, -.14, 2.56, .2); }
    for (let i = 0; i < 17; i++) beam('steel', [-.95 + i * .054, 1.06, -.26], [-.95 + i * .054, 1.06, .24], .008, .008); for (const z of [-.26, .24]) beam('steel', [-.98, 1.06, z], [-.06, 1.06, z], .012, .012); cyl('char', -.52, .82, 0, .3, .3, .02, 16); logs(-.52, .82, 0, .6); flame(-.52, .84, -.02, .5);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) geo('darkwood', new TH.CylinderGeometry(.058, .058, .5, 9), T(.17 + i * .122 + (r % 2) * .03 - .02, .22 + r * .115, .02, 0, Math.PI / 2)); for (let i = 0; i < 6; i++) geo('darkwood', new TH.CylinderGeometry(.058, .058, .5, 9), T(-.88 + i * .14, .22, .02, 0, Math.PI / 2));
    cbox('darkwood', .55, .82, .05, .5, .03, .3, { grain: 'x' }); B.lathe('clay', .92, .82, -.12, [[0, 0], [.07, 0], [.08, .16], [.05, .2], [0, .2]], 16); };
  place('Braai', 5.3, y, 0.56, 0, [2.2, 0.72, 2.3], () => braai(true)); place('Roof braai', 7.0, Y, 8.36, 0, [2.2, 0.72, 2.3], () => braai(false)); lamps.push({ p: [6.48, Y + 1.15, 8.56], c: [0.5, 0.25, 0.1] });
  lamps.push({ p: [4.82, y + 1.15, 1.0], c: [0.5, 0.25, 0.1] });
}
if (typeof module !== 'undefined') module.exports = buildGarden;
