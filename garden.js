/* Garden, paving and boundary walls, all inside the surveyed erf. */
function buildGarden(B, H, I) {
  const { SURVEY } = ERF3555, { a, b, c, d } = SURVEY, { box, quad, beam, solid, T, rnd, stack, top } = B, { floors } = H;
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  quad('gravel', [d[0], 0.004, d[1]], [c[0], 0.004, c[1]], [b[0], 0.004, b[1]], [a[0], 0.004, a[1]], { cell: 0.3 });
  const pad = (mat, x0, z0, x1, z1, y, o) => { box(mat, x0, 0, z0, x1, y, z1, Object.assign({ cell: 0.25 }, o)); floors.push({ r: [x0, z0, x1, z1], y }); };
  pad('deck', 1.2, 3.0, 3.25, 20.0, 0.13, { grain: 'z' });   // terrace facing the sea
  pad('stone', 5.75, 2.35, 7.75, 3.0, 0.13);                    // step from the small living kitchen to the lawn
  { // lawn along the whole north side, from the braai terrace to the street, with a stone edge
    const x0 = 4.96, x1 = 20.0, z0 = 0.36, z1 = 2.35; quad('lawn', [x0, 0.05, z1], [x1, 0.05, z1], [x1, 0.05, z0], [x0, 0.05, z0], { cell: 0.3 }); floors.push({ r: [x0, z0, x1, z1], y: 0.05 }); box('stone', x0, 0, z1, x1, 0.065, z1 + 0.08);
    const pos = [], nor = [], idx = []; for (let i = 0; i < 9000; i++) { const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), a = rnd() * 6.28, h = 0.035 + 0.035 * rnd(), w = 0.005, l = 0.03 * rnd(), c = Math.cos(a), s = Math.sin(a), n = pos.length / 3; if (x > 14.66 && x < 15.74 && (z < 0.4 || (z - 0.45) % 0.68 < 0.58)) continue; pos.push(x - c * w, 0.05, z - s * w, x + c * w, 0.05, z + s * w, x - s * l, 0.05 + h, z + c * l); for (let k = 0; k < 3; k++) nor.push(0, 1, 0); idx.push(n, n + 1, n + 2); }
    const t = new THREE_REF.BufferGeometry(); t.setAttribute('position', new THREE_REF.Float32BufferAttribute(pos, 3)); t.setAttribute('normal', new THREE_REF.Float32BufferAttribute(nor, 3)); t.setIndex(idx); B.geo('turf', t);
  }
  pad('stone', 13.0, 5.3, 16.6, 7.3, 0.13);                    // unit A's front step
  pad('stone', 14.65, -0.04, 15.75, 0.36, 0.07); for (let i = 0; i < 7; i++) pad('stone', 14.7, 0.48 + i * 0.68, 15.7, 1.0 + i * 0.68, 0.075); // stepping stones from the north gate, across the lawn, to unit A's front step
  pad('paver', 15.25, 14.2, 20.36, 20.0, 0.03);                // driveway, 5.1 m deep
  for (let i = 0; i < 6; i++) pad('stone', 15.45, 10.05 + i * 0.7, 16.35, 10.6 + i * 0.7, 0.04); box('stone', 16.4, 0, 14.12, 20.0, 0.07, 14.2); // stepping stones from the driveway to the front door, beside a planted bed
  quad('paver', [15.25, 0.148, 19.75], [16.35, 0.032, 19.75], [16.35, 0.032, 14.75], [15.25, 0.148, 14.75], { cell: 0.25 }); floors.push({ r: [15.25, 14.75, 16.35, 19.75], ramp: x => 0.148 - (x - 15.25) / 1.1 * 0.116 }); // ramp up to the garage floor
  box('stone', 15.25, 0.3, 13.62, 15.262, 0.95, 13.78); B.cyl('brass', 15.28, 0.3, 13.7, 0.011, 0.011, 0.5, 10); beam('brass', [15.26, 0.8, 13.7], [15.37, 0.8, 13.7], 0.026, 0.026); B.cyl('brass', 15.36, 0.72, 13.7, 0.013, 0.013, 0.09, 10); B.cyl('brass', 15.33, 0.812, 13.7, 0.007, 0.007, 0.035, 8); beam('brass', [15.33, 0.85, 13.65], [15.33, 0.85, 13.75], 0.016, 0.012); // outdoor tap between the garage door and the kitchen window
  box('stone', 15.26, 0, 13.48, 15.7, 0.045, 13.92); for (let i = 0; i < 5; i++) box('black', 15.36, 0.045, 13.59 + i * 0.05, 15.6, 0.048, 13.61 + i * 0.05); // splash stone with drain below it
  B.place('Small 4x4', 17.75, 0.03, 15.95, 270, [1.68, 3.7, 1.72], () => buildCar(B, 'jimny'));
  pad('stone', 0.42, 0.2, 4.9, 3.0, 0.13);                     // fire terrace in the beach corner
  pad('stone', 0.42, 3.0, 1.2, 4.6, 0.13);
  pad('stone', 15.25, 7.8, 16.6, 9.85, 0.13);                   // front step
  for (let i = 0; i < 4; i++) pad('stone', 16.75 + i * 0.92, 8.1, 17.55 + i * 0.92, 9.55, 0.04);   // path from the street

  // boundary walls: rendered, with a stone coping. Set 0.12 m inside the survey line.
  function run(p, q, t0, t1, h, o) {
    o = o || {}; const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ang = Math.atan2(q[1] - p[1], q[0] - p[0]), n = Math.max(1, Math.round((t1 - t0) / 2));
    for (let i = 0; i < n; i++) {
      const s = t0 + (t1 - t0) * i / n, e = t0 + (t1 - t0) * (i + 1) / n, m = lerp(p, q, (s + e) / 2 / L), w = e - s;
      stack.push(top().clone().multiply(T(m[0], 0, m[1], -ang)));
      if (o.slat) { box('plaster', -w / 2, 0, -0.1, w / 2, 0.5, 0.1); box('plaster', -w / 2, 0.5, -0.1, -w / 2 + 0.3, h, 0.1); box('stone', -w / 2, h, -0.13, -w / 2 + 0.3, h + 0.04, 0.13); for (let y = 0.54; y < h - 0.05; y += 0.115) box('slat', -w / 2 + 0.3, y, -0.02, w / 2, y + 0.095, 0.02, { grain: 'x', cell: 0.5 }); }
      else { box('plaster', -w / 2, 0, -0.1, w / 2, h, 0.1); box('stone', -w / 2, h, -0.13, w / 2, h + 0.04, 0.13); }
      stack.pop(); const x0 = lerp(p, q, s / L), x1 = lerp(p, q, e / L); solid(Math.min(x0[0], x1[0]) - 0.1, 0, Math.min(x0[1], x1[1]) - 0.1, Math.max(x0[0], x1[0]) + 0.1, h, Math.max(x0[1], x1[1]) + 0.1);
    }
  }
  const g = 0.24, A = [a[0] + g, a[1] + g], Bq = [b[0] - g, b[1] + g], C = [c[0] - g, c[1] - g], D = [d[0] + g, d[1] - g];
  run(A, D, 0, 4.65, 0.85); run(A, D, 5.95, 10.38, 0.85); run(A, D, 12.73, 19.96, 0.85); // beach side: low, so the sea stays in view. Openings on the axis of unit A's glass door (z 5.4) and of the hall's (z 11.65, as wide as the open door)
  pad('stone', 0.2, 4.75, 1.2, 6.05, 0.07); pad('stone', 0.2, 10.48, 1.2, 12.83, 0.07);
  box('plaster', 0.5, 0, 7.92, 3.25, 1.95, 8.04); box('stone', 0.47, 1.95, 7.89, 3.25, 1.99, 8.07); solid(0.4, 0, 7.92, 3.25, 1.95, 8.04); // privacy wall between the two front decks
  run(A, Bq, 0.1, 13.95, 1.6); run(A, Bq, 15.63, 19.7, 1.6); run(D, C, 0.1, 2.85, 0.85); run(D, C, 14.95, 19.7, 1.6);             // north, and south where the house does not stand
  run(Bq, C, 0, 7.8, 1.8, { slat: 1 }); run(Bq, C, 9.5, 13.75, 1.8, { slat: 1 });   // street
  { const gx = 20.1; box('slat', gx - 0.95, 0.05, 7.94, gx, 1.75, 7.99, { grain: 'y' }); }                                       // garden gate, open
  for (const x of [14.49, 15.91]) { box('plaster', x - 0.16, 0, 0.01, x + 0.16, 1.95, 0.33); box('stone', x - 0.19, 1.95, -0.02, x + 0.19, 1.99, 0.36); solid(x - 0.16, 0, 0.01, x + 0.16, 1.95, 0.33); } // north gate for unit A, beside the palm, standing open
  for (let i = 0; i < 9; i++) box('slat', 14.655, 0.09 + i * 0.17, 0.35, 14.68, 0.24 + i * 0.17, 1.4, { grain: 'z' }); for (const z of [0.42, 1.3]) box('black', 14.68, 0.09, z, 14.7, 1.6, z + 0.04); solid(14.64, 0, 0.33, 14.7, 1.6, 1.4);
  B.place('Guest car on the strip', 17.7, 0, -3.5, 270, [1.85, 4.46, 1.62], () => buildCar(B, 'suv'));
  { // electric gate: two sliding leaves that stack behind the wall when open, shown closed
    const y0 = 0.08, y1 = 1.8; for (const [x, z0, z1] of [[19.93, 14.1, 17.1], [19.85, 16.98, 19.98]]) {
      for (const y of [y0, y1 - 0.06]) box('black', x - 0.025, y, z0, x + 0.025, y + 0.06, z1); for (const z of [z0, (z0 + z1) / 2 - 0.03, z1 - 0.06]) box('black', x - 0.024, y0 + 0.06, z, x + 0.024, y1 - 0.06, z + 0.06);
      for (let y = y0 + 0.08; y < y1 - 0.15; y += 0.115) box('slat', x - 0.012, y, z0 + 0.06, x + 0.012, y + 0.095, z1 - 0.06, { grain: 'z', cell: 0.5 }); }
    box('steel', 19.8, 0.03, 10.2, 19.98, 0.045, 19.98, { cell: 0.6 }); box('black', 19.62, 0.03, 13.7, 19.8, 0.45, 14.0); B.cyl('bulb', 20.16, 2.0, 14.1, 0.05, 0.05, 0.08, 14); solid(19.82, 0, 14.1, 19.96, y1, 20.0); } // rails, motor and signal lamp
  for (const z of [14.1]) { box('plaster', 20.0, 0, z - 0.16, 20.32, 1.95, z + 0.16); box('stone', 19.97, 1.95, z - 0.19, 20.35, 1.99, z + 0.19); solid(20.0, 0, z - 0.16, 20.32, 1.95, z + 0.16); }

  // planting: tough coastal grasses, aloes and low shrubs
  const grass = (x, z, s) => I.blades('grass', x, 0, z, 34, 0.75 * s, 0.75, 0.006, 0.9), aloe = (x, z, s) => I.blades('aloe', x, 0.02, z, 24, 0.5 * s, 1.25, 0.05, -0.3), shrub = (x, z, s) => { for (let i = 0; i < 9; i++) { const t = rnd() * 6.28, r = 0.36 * s * Math.sqrt(rnd()); I.blades('sageleaf', x + Math.cos(t) * r, 0.05 + 0.3 * s * rnd(), z + Math.sin(t) * r, 7, 0.3 * s, 1.5, 0.026, 0.1); } };
  const bed = (x0, z0, x1, z1, n) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), k = rnd(), s = 0.7 + 0.5 * rnd(); k < 0.55 ? grass(x, z, s) : k < 0.75 ? aloe(x, z, s) : shrub(x, z, s); } };
  bed(1.02, 6.5, 1.12, 7.5, 3); bed(1.02, 8.5, 1.12, 10.0, 4); bed(0.96, 13.3, 1.08, 19, 8); for (const [x0, x1] of [[8.0, 12.9]]) bed(x0, 2.62, x1, 2.8, 9); bed(17.0, 4.6, 19.4, 6.9, 10); bed(13.4, 3.0, 14.2, 4.9, 6); bed(16.2, 3.0, 16.9, 4.9, 5); bed(16.8, 10.15, 19.3, 13.8, 34); bed(18.6, 3.0, 19.6, 4.2, 4);
  I.olive(5.42, 0.0, 2.7, 2.1); solid(5.2, 0, 2.48, 5.64, 1.2, 2.92); I.pot('clay', 8.0, 0.0, 2.75, 0.2, 0.36); I.blades('aloe', 8.0, 0.3, 2.75, 24, 0.45, 1.2, 0.045, -0.2); // pots beside the lawn door
  for (const p of ERF3555.EST.palms.slice(0, 2)) solid(p.x - 0.5, 0, p.z - 0.5, p.x + 0.5, 3, p.z + 0.5); // trunks of the two kept palms
  const post = (x, z) => { box('beam', x - 0.05, 0, z - 0.05, x + 0.05, 2.2, z + 0.05, { grain: 'y' }); };
  post(3.1, 19.75); B.cyl('brass', 2.78, 2.12, 19.75, 0.11, 0.11, 0.015, 20); beam('brass', [3.05, 2.15, 19.75], [2.78, 2.15, 19.75], 0.025, 0.025);   // unit B's outdoor shower for sandy feet
  post(3.1, 3.12); B.cyl('brass', 2.78, 2.12, 3.12, 0.11, 0.11, 0.015, 20); beam('brass', [3.05, 2.15, 3.12], [2.78, 2.15, 3.12], 0.025, 0.025);   // unit A's, beside the braai terrace and lawn

  // ---------- roof terrace: firepit with a built-in bench facing the sea, braai against the street parapet. A second braai stays on the north terrace for unit A ----------
  const { soft, lathe, cbox, cyl, place, geo } = B, y = 0.13, Y = PLAN.RT, lamps = H.lamps, TH = THREE_REF, FX = 5.9, FZ = 11.55;
  const flame = (x, yy, z, s) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.11 * s * Math.sqrt(i / 9), h = s * (0.42 - 0.03 * i) * (0.7 + 0.3 * rnd()); geo('flame', new TH.ConeGeometry(0.055 * s, h, 7, 3, true), T(x + Math.cos(a) * r, yy + h / 2, z + Math.sin(a) * r, 0, Math.sin(a) * 0.16, -Math.cos(a) * 0.16)); } };
  const logs = (x, yy, z, s) => { for (let i = 0; i < 5; i++) { const a = i * 1.257; beam('char', [x + Math.cos(a) * 0.3 * s, yy + 0.05, z + Math.sin(a) * 0.3 * s], [x - Math.cos(a) * 0.05, yy + 0.2 * s, z - Math.sin(a) * 0.05], 0.075 * s, 0.075 * s); } };
  // firepit: stone bowl on a paved base, drawn as a gas burner in pebbles
  lathe('stone', FX, Y, FZ, [[0.52, 0], [0.52, 0.34], [0.5, 0.36], [0.38, 0.36], [0.36, 0.34], [0.36, 0.24], [0, 0.24]], 36); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 0.33 * Math.sqrt(i / 60); geo(i % 3 ? 'char' : 'stone', new TH.SphereGeometry(0.035 + 0.012 * rnd(), 7, 5), T(FX + Math.cos(a) * r, Y + 0.25, FZ + Math.sin(a) * r)); } flame(FX, Y + 0.25, FZ, 0.85);
  lamps.push({ p: [FX, Y + 0.68, FZ], c: [1.5, 0.75, 0.28] }); solid(FX - 0.45, Y, FZ - 0.45, FX + 0.45, Y + 0.5, FZ + 0.45); B.items.push({ name: 'Firepit', x: FX, y: Y, z: FZ, a: 0, w: 1.04, d: 1.04 });
  // built-in bench: the long side looks over the fire to the sea, the short side leans on the south wing
  for (const [x0, z0, x1, z1] of [[7.75, 10.1, 8.3, 13.6], [4.6, 13.6, 8.3, 14.15]]) { box('plaster', x0, Y, z0, x1, Y + 0.36, z1); box('slat', x0 - 0.02, Y + 0.36, z0 - 0.02, x1, Y + 0.4, z1, { grain: x1 - x0 > 1 ? 'x' : 'z' }); solid(x0, Y, z0, x1, Y + 0.5, z1); B.items.push({ name: 'Bench', x: (x0 + x1) / 2, y: Y, z: (z0 + z1) / 2, a: 0, w: x1 - x0, d: z1 - z0 }); }
  box('plaster', 8.3, Y, 10.1, 8.42, Y + 0.85, 14.2); box('stone', 8.27, Y + 0.85, 10.07, 8.45, Y + 0.89, 14.2); solid(8.3, Y, 10.1, 8.42, Y + 0.89, 14.2);
  ['rust', 'linen2', 'tan', 'sage'].forEach((c, i) => { const z = 10.53 + i * 0.84; soft('linen', 7.99, Y + 0.4, z, 0.52, 0.1, 0.81, 0.035, 0.01); soft(c, 8.18, Y + 0.5, z, 0.13, 0.36, 0.46, 0.05, 0.03); }); ['tan', 'linen2', 'sage'].forEach((c, i) => { const x = 5.1 + i * 0.95; soft('linen', x, Y + 0.4, 13.86, 0.92, 0.1, 0.52, 0.035, 0.01); soft(c, x, Y + 0.5, 14.05, 0.46, 0.36, 0.13, 0.05, 0.03); });
  const fireChair = () => { for (const s of [-1, 1]) { beam('slat', [s * .31, 0, .28], [s * .31, .56, .28], .05, .05); beam('slat', [s * .31, 0, -.3], [s * .31, .76, -.36], .05, .05); beam('slat', [s * .31, .58, .32], [s * .31, .58, -.36], .08, .03); } soft('linen', 0, .27, 0, .56, .13, .6, .04, .01); soft('linen', 0, .38, -.3, .56, .42, .12, .05, .01); };
  for (const [x, z, a] of [[5.1, 10.1, 25], [6.35, 10.0, -14]]) place('Fire chair', x, Y, z, a, [0.72, 0.72, 0.75], fireChair); for (const z of [8.7, 9.5]) place('Beach chair', 2.5, y, z, 270, [0.72, 0.72, 0.75], fireChair);
  // table for eight between fire and braai, planters along the north wing, worktop beside the braai
  place('Roof table', 11.4, Y, 11.2, 90, [2.4, 0.95, 0.75], () => { cbox('beam', 0, .7, 0, 2.4, .05, .95, { grain: 'x' }); for (const x of [-1.05, 1.05]) for (const z of [-.36, .36]) cbox('beam', x, 0, z, .08, .7, .08, { grain: 'y' }); I.pot('clay', 0, .75, 0, .15, .12); I.blades('leaf', 0, .85, 0, 18, .2, 1.3, .014, .4); });
  for (const z of [10.3, 10.9, 11.5, 12.1]) { place('Outdoor chair', 10.72, Y, z, 90, [0.45, 0.45, 0.8], () => I.chair('jute')); place('Outdoor chair', 12.08, Y, z, 270, [0.45, 0.45, 0.8], () => I.chair('jute')); }
  box('plaster', 9.3, Y, 8.02, 12.3, Y + 0.45, 8.45); box('stone', 9.27, Y + 0.45, 8.0, 12.33, Y + 0.48, 8.48); solid(9.27, Y, 8.0, 12.33, Y + 0.5, 8.48); for (let i = 0; i < 9; i++) I.blades(i % 3 ? 'grass' : 'aloe', 9.5 + i * 0.32, Y + 0.46, 8.24, 24, i % 3 ? 0.5 : 0.35, 0.8, i % 3 ? 0.006 : 0.04, i % 3 ? 0.9 : -0.2);
  I.olive(14.6, Y, 8.5, 2.0); solid(14.35, Y, 8.25, 14.85, Y + 1.2, 8.75);
  place('Roof worktop', 14.77, Y, 12.85, 270, [1.7, 0.72, 0.9], () => { cbox('plaster', 0, 0, 0, 1.7, .74, .72); cbox('stone', 0, .74, .01, 1.74, .08, .76); for (const x of [-.42, .42]) { cbox('slat', x, .08, .36, .78, .6, .02, { grain: 'x' }); cbox('black', x, .58, .375, .3, .015, .02); } cbox('steel', .4, .815, 0, .5, .012, .38); cyl('brass', .4, .82, -.25, .013, .013, .28, 8); beam('brass', [.4, 1.1, -.25], [.4, 1.1, -.06], .02, .02); cbox('darkwood', -.4, .82, .05, .5, .03, .3, { grain: 'x' }); });
  for (const [x, z, s] of [[9.0, 8.0, 1], [12.75, 8.0, 1], [11.2, 14.2, -1], [13.0, 14.2, -1]]) { cyl('black', x, Y + 1.55, z + s * 0.06, 0.05, 0.05, 0.2, 14); cyl('bulb', x, Y + 1.545, z + s * 0.06, 0.04, 0.04, 0.005, 12); lamps.push({ p: [x, Y + 1.4, z + s * 0.15], c: [0.42, 0.3, 0.17] }); }
  // braai: open hearth at working height with grid and chimney, wood store below, stone worktop beside it
  const braai = () => {
    box('plaster', -1.1, 0, -.36, 1.1, .16, .36); for (const [a, b] of [[-1.1, -.98], [-.06, .06], [.98, 1.1]]) box('plaster', a, .16, -.36, b, .74, .36); box('plaster', -.98, .16, -.36, .98, .74, -.28); box('stone', -1.12, .74, -.36, 1.12, .82, .38);
    box('plaster', -1.1, .82, -.36, -.98, 1.6, .3); box('plaster', -.06, .82, -.36, .06, 1.6, .3); box('brickfire', -.98, .82, -.36, -.06, 1.6, -.28); box('plaster', -1.1, 1.6, -.36, .06, 1.78, .3); box('plaster', -.84, 1.78, -.34, -.2, 2.5, .16); box('stone', -.9, 2.5, -.38, -.14, 2.56, .2);
    for (let i = 0; i < 17; i++) beam('steel', [-.95 + i * .054, 1.06, -.26], [-.95 + i * .054, 1.06, .24], .008, .008); for (const z of [-.26, .24]) beam('steel', [-.98, 1.06, z], [-.06, 1.06, z], .012, .012); cyl('char', -.52, .82, 0, .3, .3, .02, 16); logs(-.52, .82, 0, .6); flame(-.52, .84, -.02, .5);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) geo('darkwood', new TH.CylinderGeometry(.058, .058, .5, 9), T(.17 + i * .122 + (r % 2) * .03 - .02, .22 + r * .115, .02, 0, Math.PI / 2)); for (let i = 0; i < 6; i++) geo('darkwood', new TH.CylinderGeometry(.058, .058, .5, 9), T(-.88 + i * .14, .22, .02, 0, Math.PI / 2));
    cbox('darkwood', .55, .82, .05, .5, .03, .3, { grain: 'x' }); B.lathe('clay', .92, .82, -.12, [[0, 0], [.07, 0], [.08, .16], [.05, .2], [0, .2]], 16); };
  place('Braai', 1.61, y, 0.56, 0, [2.2, 0.72, 2.3], braai); place('Roof braai', 14.77, Y, 10.85, 270, [2.2, 0.72, 2.3], braai); lamps.push({ p: [14.57, Y + 1.15, 10.33], c: [0.5, 0.25, 0.1] });
  lamps.push({ p: [1.13, y + 1.15, 1.0], c: [0.5, 0.25, 0.1] });
}
if (typeof module !== 'undefined') module.exports = buildGarden;
