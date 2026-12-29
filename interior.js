/* Furniture and fittings for option 3. Every piece is built around its own centre with its front towards +z, then placed. */
function buildInterior(B, H) {
  const { F0, F1, C0, C1 } = PLAN, { box, cbox, quad, geo, cyl, ball, lathe, soft, beam, slab, place, solid, T, rnd } = B, { lamps } = H;
  const lamp = (x, y, z, k, warm) => lamps.push({ p: [x, y, z], c: [k, k * (warm === 0 ? 0.95 : 0.86), k * (warm === 0 ? 0.88 : 0.68)] });
  const TH = THREE_REF;

  // ---------- small reusable pieces ----------
  const pillow = (m, x, y, z, w, h, ry, lean) => { B.stack.push(B.top().clone().multiply(T(x, y + h / 2, z, ry, lean || -0.25))); soft(m, 0, -h / 2, 0, w, h, 0.1, 0.045, 0.05); B.stack.pop(); };
  const book = (x, y, z, w, d, h, m, a) => { B.stack.push(B.top().clone().multiply(T(x, y, z, a || 0))); cbox(m, 0, 0, 0, w, h, d); cbox('paper', 0.004, 0.004, 0, w, h - 0.008, d - 0.01); B.stack.pop(); };
  function blades(m, x, y, z, n, len, spread, w, arch) { // strap-leaved plant
    for (let i = 0; i < n; i++) {
      const az = i * 2.4 + rnd(), L = len * (0.65 + 0.35 * rnd()), el = 1.45 - spread * (i / n) * (0.7 + 0.3 * rnd()), S = 5, pos = [], nor = [], uv = [], idx = [], c = Math.cos(az), s = Math.sin(az);
      for (let k = 0; k <= S; k++) { const t = k / S, r = L * Math.cos(el) * t + arch * L * 0.35 * t * t, h = L * Math.sin(el) * t - arch * L * 0.55 * t * t, ww = w * (0.5 + 1.2 * t) * (1 - t) + 0.001; for (const q of [-1, 1]) { pos.push(c * r - s * ww * q, h, s * r + c * ww * q); nor.push(-c * 0.3, 0.95, -s * 0.3); uv.push(q, t); } }
      for (let k = 0; k < S; k++) { const a = k * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
      const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setIndex(idx); geo(m, g, T(x, y, z));
    }
  }
  const pot = (m, x, y, z, r, h) => { lathe(m, x, y, z, [[0, 0], [r * 0.7, 0], [r, h * 0.45], [r * 0.95, h * 0.8], [r * 0.82, h], [r * 0.74, h], [r * 0.8, h * 0.86], [0, h * 0.86]], 22); };
  const vase = (m, x, y, z, r, h) => lathe(m, x, y, z, [[0, 0], [r * 0.6, 0], [r, h * 0.35], [r * 0.85, h * 0.62], [r * 0.35, h * 0.8], [r * 0.42, h], [r * 0.3, h], [r * 0.25, h * 0.8]], 20);
  function olive(x, y, z, h) { // small tree in a pot: thin stem and leaf clusters
    pot('clay', x, y, z, 0.24, 0.42); cyl('darkwood', x, y + 0.35, z, 0.022, 0.014, h - 0.6, 7);
    for (let i = 0; i < 44; i++) { const a = rnd() * 6.28, r = 0.42 * Math.sqrt(rnd()), t = rnd(); blades('olive', x + Math.cos(a) * r, y + h - 0.75 + t * 0.7, z + Math.sin(a) * r, 7, 0.17, 1.7, 0.012, 0.3); }
  }
  function tableLamp(x, y, z, base, r, h) { base === 'black' ? lathe('black', x, y, z, [[0, 0], [r * 0.55, 0], [r * 0.6, .02], [r * 0.3, h * .16], [r * .62, h * .3], [r * .3, h * .42], [r * .5, h * .5], [r * .12, h * .62], [r * .1, h * .8]], 18) : (ball(base, x, y + h * 0.3, z, r * 0.62, h * 0.3), cyl('brass', x, y + h * 0.55, z, 0.012, 0.012, h * 0.2, 8));
    geo('shade', new TH.CylinderGeometry(r * 0.42, r * 1.15, h * 0.36, 24, 1, true), T(x, y + h * 0.84, z)); lamp(x, y + h * 0.72, z, 0.16); }
  const downlight = (x, y, z, k) => { cyl('black', x, y - 0.09, z, 0.035, 0.035, 0.09, 12); cyl('bulb', x, y - 0.094, z, 0.026, 0.026, 0.005, 10); lamp(x, y - 0.14, z, k || 0.22); };
  function curtain(ax, p, a, w, y0, y1) { // softly folded linen
    const n = Math.ceil(w / 0.022), pos = [], nor = [], uv = [], idx = [], ph = rnd() * 6;
    for (let j = 0; j <= 6; j++) for (let i = 0; i <= n; i++) { const t = i / n * w, k = 38, am = 0.035 * (0.8 + 0.2 * j / 6), o = am * Math.sin(t * k + ph + 0.3 * Math.sin(t * 7)), d = -am * k * Math.cos(t * k + ph), l = Math.hypot(1, d), y = y1 + (y0 - y1) * j / 6; if (ax === 'z') { pos.push(p + o, y, a + t); nor.push(1 / l, 0, d / l); } else { pos.push(a + t, y, p + o); nor.push(d / l, 0, 1 / l); } uv.push(t, y); }
    for (let j = 0; j < 6; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; idx.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); }
    const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new TH.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new TH.Float32BufferAttribute(uv, 2)); g.setIndex(idx); geo('curtain', g);
  }
  const rod = (ax, p, a, w, y) => ax === 'z' ? box('black', p - 0.01, y, a, p + 0.01, y + 0.02, a + w) : box('black', a, y, p - 0.01, a + w, y + 0.02, p + 0.01);
  /* Framed picture on a wall. n = direction the picture faces: 'n','s','e','w' */
  function art(tex, x, y, z, w, h, n) {
    const a = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 }[n]; B.stack.push(B.top().clone().multiply(T(x, y, z, a)));
    quad(tex, [-w / 2, -h / 2, 0.03], [w / 2, -h / 2, 0.03], [w / 2, h / 2, 0.03], [-w / 2, h / 2, 0.03], { uv01: 1 });
    for (const q of [[-w / 2 - .025, -h / 2 - .025, w / 2 + .025, -h / 2], [-w / 2 - .025, h / 2, w / 2 + .025, h / 2 + .025], [-w / 2 - .025, -h / 2, -w / 2, h / 2], [w / 2, -h / 2, w / 2 + .025, h / 2]]) box('palewood', q[0], q[1], 0, q[2], q[3], 0.045);
    B.stack.pop();
  }
  const rug = (m, x0, z0, x1, z1, y) => box(m, x0, y, z0, x1, y + 0.014, z1, { cell: 0.2 });

  // ---------- furniture ----------
  const sofa = w => { // slip-covered, skirt to the floor, flared arms
    soft('linen', 0, 0.02, 0, w, 0.4, 0.98, 0.05); soft('linen', 0, 0.3, -0.4, w - 0.1, 0.5, 0.2, 0.08);
    for (const s of [-1, 1]) soft('linen', s * (w / 2 - 0.1), 0.05, 0.02, 0.22, 0.6, 0.96, 0.09);
    const n = w > 2 ? 2 : 1, cw = (w - 0.44) / n; for (let i = 0; i < n; i++) { const x = -w / 2 + 0.22 + cw * (i + 0.5); soft('linen', x, 0.36, 0.07, cw - 0.01, 0.17, 0.82, 0.06, 0.025); pillow('linen', x, 0.5, -0.2, cw - 0.04, 0.42, 0, -0.18); }
    pillow('tan', -w / 2 + 0.42, 0.52, 0.0, 0.42, 0.34, 0.35, -0.35); pillow('linen', w / 2 - 0.42, 0.52, 0.0, 0.48, 0.4, -0.35, -0.35); if (w > 2) pillow('rust', w / 2 - 0.62, 0.52, 0.12, 0.44, 0.28, -0.2, -0.4);
  };
  const blob = (pts, sx, sz) => { const c = pts.map(p => new TH.Vector2(p[0] * sx, p[1] * sz)); const s = new TH.SplineCurve(c.concat([c[0]])); return s.getPoints(64).slice(0, -1).map(p => [p.x, p.y]); };
  const amoeba = f => { // black biomorphic coffee table on two blocks
    slab('satin', blob([[0, -1], [0.75, -0.8], [0.8, -0.15], [0.6, 0.35], [0.85, 0.8], [0.2, 1.02], [-0.6, 0.85], [-0.75, 0.2], [-0.95, -0.35], [-0.65, -0.88]].map(p => [p[0] * f, p[1]]), 0.42, 0.85), 0.31, 0.37, 0.03);
    cbox('black', 0, 0, 0.42, 0.26, 0.32, 0.3); cbox('black', 0, 0, -0.42, 0.26, 0.32, 0.3);
  };
  const hideChair = () => { // low barrel armchair in tan hide
    soft('hide', 0, 0.12, 0.02, 0.62, 0.3, 0.72, 0.08, 0.03); for (const s of [-1, 1]) soft('hide', s * 0.38, 0.08, 0.0, 0.17, 0.52, 0.8, 0.083); soft('hide', 0, 0.1, -0.36, 0.86, 0.68, 0.17, 0.083);
    for (const x of [-0.32, 0.32]) for (const z of [-0.32, 0.32]) cyl('darkwood', x, 0, z, 0.02, 0.028, 0.13, 8);
  };
  const consoleTable = w => { // weathered bench-built console with diagonal struts
    cbox('darkwood', 0, 0.72, 0, w, 0.06, 0.4, { grain: 'x' });
    for (const s of [-1, 1]) { const x = s * (w / 2 - 0.26); cbox('darkwood', x, 0, 0, 0.09, 0.72, 0.09, { grain: 'y' }); cbox('darkwood', x, 0, 0, 0.12, 0.07, 0.36); cbox('darkwood', x, 0.66, 0, 0.1, 0.06, 0.36); beam('darkwood', [x - s * 0.02, 0.2, 0], [x - s * 0.36, 0.72, 0], 0.05, 0.05); }
    beam('darkwood', [-w / 2 + 0.26, 0.22, 0], [w / 2 - 0.26, 0.22, 0], 0.045, 0.045);
  };
  const chair = m => { // dining chair, timber frame, woven seat
    for (const s of [-1, 1]) { cyl('darkwood', s * 0.21, 0, 0.2, 0.014, 0.018, 0.44, 8); beam('darkwood', [s * 0.21, 0, -0.22], [s * 0.2, 0.84, -0.27], 0.032, 0.032); beam('darkwood', [s * 0.21, 0.4, 0.2], [s * 0.21, 0.4, -0.23], 0.024, 0.04); }
    soft(m, 0, 0.42, 0, 0.46, 0.055, 0.46, 0.025, 0.008); soft(m, 0, 0.6, -0.255, 0.42, 0.22, 0.035, 0.016);
  };
  const bed = (w, m, head) => { // linen bed with a folded throw
    if (head !== false) soft('linen2', 0, 0.1, -1.05, w + 0.16, 1.05, 0.11, 0.05); cbox('palewood', 0, 0.1, -0.02, w + 0.04, 0.2, 2.02, { grain: 'x' }); for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) for (const z of [-0.85, 0.85]) cbox('darkwood', x, 0, z, 0.08, 0.1, 0.08);
    soft('white', 0, 0.28, 0, w, 0.24, 2.0, 0.06); soft('linen', 0, 0.32, 0.28, w + 0.07, 0.25, 1.48, 0.07, 0.012); soft('linen2', 0, 0.335, -0.46, w + 0.075, 0.25, 0.26, 0.06, 0.005); soft(m, 0, 0.33, 0.62, w + 0.09, 0.26, 0.55, 0.06, 0.01);
    const n = w > 1.3 ? 2 : 1; for (let i = 0; i < n; i++) { const x = n > 1 ? (i ? 1 : -1) * w / 4 : 0; pillow('white', x, 0.5, -0.8, w / n - 0.1, 0.44, 0, -0.5); pillow('linen2', x, 0.52, -0.66, w / n - 0.22, 0.38, 0, -0.55); } pillow(m, 0, 0.53, -0.52, 0.5, 0.28, 0, -0.6);
  };
  const nightstand = lampBase => { cbox('darkwood', 0, 0.12, 0, 0.42, 0.38, 0.38, { grain: 'x' }); cbox('black', 0, 0.36, 0.19, 0.1, 0.012, 0.012); for (const x of [-.17, .17]) for (const z of [-.15, .15]) cbox('darkwood', x, 0, z, 0.035, 0.12, 0.035); };
  /* built-in: runs up to the ceiling */ const cupboard = (w, n, m) => { m = m || 'joinery'; const h = C1 - F1; cbox(m, 0, 0, 0, w, h, 0.6, {}); const dw = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + dw * (i + 0.5); cbox(m, x, 0.08, 0.29, dw - 0.008, h - 0.1, 0.02, { grain: 'y' }); cbox(m, x, 0.16, 0.302, dw - 0.14, h - 0.26, 0.006, { grain: 'y' }); cbox('black', x + (i % 2 ? -1 : 1) * (dw / 2 - 0.05), h * 0.42, 0.32, 0.014, 0.22, 0.02); } };
  const basket = (x, z, r, h) => { lathe('jute', x, 0, z, [[0, 0], [r * 0.85, 0], [r, h * 0.5], [r * 0.92, h], [r * 0.86, h], [r * 0.9, h * 0.5], [r * 0.78, 0.03], [0, 0.03]], 20); };
  // ========== kitchen and dining pieces, used in both units ==========
  const diningTable = (w, d) => { cbox('darkwood', 0, 0.7, 0, w, 0.06, d, { grain: 'x' }); const k = w / 2 - 0.4; for (const s of [-k, k]) { cbox('darkwood', s, 0, 0, 0.12, 0.7, d - 0.36, { grain: 'y' }); cbox('darkwood', s, 0, 0, 0.16, 0.06, d - 0.2); } beam('darkwood', [-k, 0.3, 0], [k, 0.3, 0], 0.07, 0.1);
    pot('bronze', 0, 0.76, 0, 0.17, 0.12); for (const [x, z] of [[-.06, .03], [.07, .05], [0, -.07], [.01, .02]]) ball('lemon', x, 0.89, z, 0.045, 0.036, 0.036); vase('clay', w * 0.24, 0.76, 0.05, 0.08, 0.24); blades('olive', w * 0.24, 0.98, 0.05, 16, 0.36, 1.0, 0.015, 0.25); };
  const pendant = (x, y, z, k, top) => { cyl('black', x, y + 0.35, z, 0.005, 0.005, (top || C0) - y - 0.35, 6); lathe('jute', x, y, z, [[0.27, 0], [0.2, 0.2], [0.08, 0.33], [0.02, 0.36], [0.015, 0.35], [0.07, 0.32], [0.19, 0.19], [0.262, 0]], 26); ball('bulb', x, y + 0.13, z, 0.04); lamp(x, y + 0.02, z, k); };
  const cups = (x, y, z, n, step) => { for (let k = 0; k < n; k++) lathe(['paper', 'clay', 'glaze'][k % 3], x + k * step, y, z, [[0, 0], [.04, 0], [.045, .08], [.034, .085], [0, .085]], 14); };
  const unit = (x, y, w, h) => { cbox('joinery', x, y, 0.29, w - 0.013, h, 0.018); cbox('black', x, y + h - 0.07, 0.305, 0.16, 0.012, 0.018); };
  const hobRun = () => { // garage wall, 2.1 m: corner at the low end, oven under the hob, drawers on both sides
    cbox('joinery', 0, 0, 0, 2.1, 0.86, 0.58); for (const x of [-0.225, 0.825]) { unit(x, 0.09, 0.45, 0.3); unit(x, 0.4, 0.45, 0.43); } cbox('black', 0.3, 0.12, 0.29, 0.59, 0.7, 0.02); cbox('steel', 0.3, 0.72, 0.32, 0.46, 0.018, 0.02); cbox('counter', 0, 0.86, 0.01, 2.1, 0.04, 0.62); box('zellige', -1.05, 0.9, -0.3, 1.05, 1.62, -0.285);
    cbox('black', 0.3, 0.9, 0.02, 0.76, 0.008, 0.5); for (const [x, z] of [[-.22, -.1], [.22, -.1], [-.22, .13], [.22, .13]]) cyl('steel', 0.3 + x, 0.908, z, 0.08, 0.08, 0.003, 20);
    cbox('plaster', 0.3, 1.7, -0.08, 0.95, 1.3, 0.44); cbox('darkwood', 0.3, 1.62, -0.08, 1.0, 0.08, 0.48, { grain: 'x' }); cbox('darkwood', -0.63, 1.5, -0.18, 0.8, 0.035, 0.24, { grain: 'x' }); cups(-0.9, 1.535, -0.18, 4, 0.17); vase('clay', -0.75, 0.9, -0.1, 0.08, 0.22); };
  const sinkRun = (w, win) => { // win = under a window: sink off centre, no tiles or shelf in front of the glass
    const sx = win === undefined ? 0.62 : win; const n = Math.round(w / 0.57), u = w / n; cbox('joinery', 0, 0, 0, w, 0.86, 0.58); for (let i = 0; i < n; i++) { const x = -w / 2 + u * (i + 0.5); cbox('joinery', x, 0.09, 0.29, u - 0.013, 0.74, 0.018); cbox('black', x, 0.76, 0.305, 0.14, 0.012, 0.018); } cbox('counter', 0, 0.86, 0.01, w, 0.04, 0.62); box('zellige', win === undefined ? -w / 2 : w / 2 - 0.9, 0.9, -0.3, w / 2, 1.5, -0.285); cbox('white', sx, 0.72, 0.14, 0.72, 0.186, 0.36); cbox('steel', sx, 0.907, 0.06, 0.6, 0.004, 0.32); cyl('brass', sx, 0.9, -0.2, 0.014, 0.014, 0.3, 10); beam('brass', [sx, 1.2, -0.2], [sx, 1.2, 0.02], 0.022, 0.022);
    if (win !== undefined) { cbox('darkwood', w / 2 - 0.45, 1.5, -0.18, 0.8, 0.035, 0.24, { grain: 'x' }); cups(w / 2 - 0.75, 1.535, -0.18, 5, 0.15); cbox('darkwood', 0.5, 0.9, 0.02, 0.45, 0.025, 0.28, { grain: 'x' }); pot('clay', -1.45, 0.9, -0.08, 0.1, 0.12); blades('leaf', -1.45, 1.0, -0.08, 18, 0.22, 1.2, 0.014, 0.4); return; }
    cbox('black', -0.62, 0.12, 0.295, 0.59, 0.7, 0.02); cbox('steel', -0.62, 0.72, 0.325, 0.46, 0.018, 0.02); cbox('black', -0.62, 0.9, 0.02, 0.58, 0.008, 0.5); for (const [x, z] of [[-.15, -.1], [.15, -.1], [-.15, .13], [.15, .13]]) cyl('steel', -0.62 + x, 0.908, z, 0.075, 0.075, 0.003, 20);
    cbox('plaster', -0.62, 1.7, -0.08, 0.7, 1.0, 0.44); cbox('darkwood', -0.62, 1.62, -0.08, 0.75, 0.08, 0.48, { grain: 'x' }); // oven, hob and hood
    cbox('darkwood', 0.64, 1.5, -0.18, 1.7, 0.035, 0.24, { grain: 'x' }); for (let x = -0.08; x < 1.42; x += 0.17) lathe(['paper', 'clay', 'glaze'][Math.floor(rnd() * 3)], x, 1.535, -0.18, [[0, 0], [.05, 0], [.06, .1], [.045, .11], [0, .11]], 14); };
  const tall = (n, u) => { const w = n * u; cbox('joinery', 0, 0, 0, w, 2.68, 0.58); for (let i = 0; i < n; i++) { const x = -w / 2 + u * (i + 0.5); cbox('joinery', x, 0.08, 0.29, u - 0.01, 2.57, 0.018, { grain: 'y' }); cbox('joinery', x, 0.18, 0.3, u - 0.15, 2.37, 0.008, { grain: 'y' }); cbox('black', x - u / 2 + 0.05, 1.0, 0.315, 0.014, 0.4, 0.022); } }; // n plain full-height doors of width u

  const sandBench = w => { // seat for taking off sandy shoes, baskets below, pegs above
    cbox('darkwood', 0, 0.44, 0, w, 0.05, 0.38, { grain: 'x' }); for (const s of [-1, 1]) cbox('darkwood', s * (w / 2 - 0.03), 0, 0, 0.05, 0.44, 0.36, { grain: 'y' }); cbox('darkwood', 0, 0.12, 0, w - 0.1, 0.025, 0.34, { grain: 'x' });
    const n = Math.floor(w / 0.42); for (let i = 0; i < n; i++) cbox('jute', (i - (n - 1) / 2) * 0.42, 0.146, 0.01, 0.36, 0.2, 0.28); soft('linen2', 0, 0.49, 0, w - 0.04, 0.05, 0.36, 0.02);
    cbox('palewood', 0, 1.6, -0.17, w, 0.1, 0.025, { grain: 'x' }); for (let i = 0; i < 5; i++) cbox('black', (i - 2) * w / 5.5, 1.62, -0.13, 0.02, 0.02, 0.07); soft('white', -w / 2.75, 1.0, -0.12, 0.2, 0.62, 0.05, 0.02); lathe('jute', w / 5.5, 1.5, -0.1, [[0, 0], [0.2, 0.0], [0.2, 0.012], [0.1, 0.02], [0.09, 0.1], [0, 0.12]], 18); };

  // ========== shared living hall ==========
  const HC = PLAN.HC;
  rug('jute', 4.4, 9.75, 7.9, 12.4, F0); place('Sofa', 5.6, F0, 12.4, 180, [2.8, 1.0, 0.8], () => sofa(2.8)); for (const [z, a] of [[9.95, 285], [11.25, 263]]) place('Armchair', 8.15, F0, z, a, [0.8, 0.8, 0.75], hideChair);
  place('Fireplace', 5.6, F0, 8.275, 0, [1.5, 0.55, 3.0], () => { // closed wood fire behind glass in a chimney breast up to the ceiling, stone hearth in front
    const H = HC - F0; cbox('plaster', 0, 0, -0.01, 1.5, 0.4, 0.57); for (const s of [-1, 1]) cbox('plaster', s * 0.61, 0.4, -0.01, 0.28, 0.7, 0.57); cbox('plaster', 0, 1.1, -0.01, 1.5, H - 1.1, 0.57);
    cbox('char', 0, 0.4, -0.24, 0.94, 0.7, 0.03); for (const s of [-1, 1]) cbox('char', s * 0.46, 0.4, 0, 0.02, 0.7, 0.5); cbox('char', 0, 0.4, 0, 0.94, 0.02, 0.5); cbox('char', 0, 1.08, 0, 0.94, 0.02, 0.5);
    for (const s of [-1, 1]) { cbox('stone', s * 0.53, 0.3, 0.285, 0.12, 0.9, 0.03); cbox('black', s * 0.455, 0.4, 0.275, 0.03, 0.7, 0.03); } cbox('stone', 0, 1.1, 0.285, 0.94, 0.1, 0.03); cbox('stone', 0, 0.3, 0.285, 0.94, 0.1, 0.03); for (const y of [0.4, 1.07]) cbox('black', 0, y, 0.275, 0.88, 0.03, 0.03);
    cbox('glass', 0, 0.43, 0.27, 0.88, 0.64, 0.006); cbox('black', 0.4, 0.68, 0.3, 0.014, 0.16, 0.02); cbox('stone', 0, 0, 0.5, 1.5, 0.02, 0.45); cbox('darkwood', 0, 1.36, 0.32, 1.5, 0.08, 0.2, { grain: 'x' }); vase('clay', -0.52, 1.44, 0.33, 0.07, 0.22); vase('glaze', -0.33, 1.44, 0.33, 0.05, 0.14);
    for (const [z, y, r] of [[-0.08, 0.48, 0.1], [0.08, 0.48, -0.12], [0, 0.57, 0.25]]) geo('char', new TH.CylinderGeometry(0.055, 0.055, 0.58, 9), T(0, y, z, r).multiply(new TH.Matrix4().makeRotationZ(Math.PI / 2)));
    for (const [x, z, f, r] of [[-0.24, 0.02, 0.15, 0.04], [-0.15, -0.06, 0.27, 0.055], [-0.07, 0.05, 0.2, 0.045], [0.0, -0.03, 0.38, 0.065], [0.03, 0.06, 0.2, 0.04], [0.1, -0.05, 0.3, 0.055], [0.17, 0.04, 0.18, 0.045], [0.25, -0.02, 0.13, 0.035]]) for (const q of [1, 0.6]) lathe('flame', x, 0.54, z, [[0, 0], [0.7, 0.06], [1, 0.2], [0.85, 0.4], [0.45, 0.65], [0.15, 0.87], [0, 1]].map(p => [p[0] * r * q, p[1] * f * q]), 10); });
  lamps.push({ p: [5.6, F0 + 0.75, 8.8], c: [0.5, 0.22, 0.07] });
  place('Low cabinet', 7.78, F0, 8.2, 0, [2.83, 0.4, 0.5], () => { // firewood at the fire end, then drawers
    cbox('stone', 0, 0.44, 0.005, 2.83, 0.05, 0.42); cbox('joinery', 0.35, 0.06, 0, 2.13, 0.38, 0.36); cbox('black', 0, 0, -0.02, 2.83, 0.06, 0.32); cbox('joinery', -1.4, 0.06, 0, 0.03, 0.38, 0.38); cbox('black', -1.05, 0.06, -0.17, 0.68, 0.38, 0.02);
    for (let k = 0; k < 3; k++) { cbox('joinery', -0.36 + k * 0.71, 0.075, 0.185, 0.695, 0.35, 0.018); cbox('black', -0.36 + k * 0.71, 0.36, 0.2, 0.2, 0.012, 0.018); }
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) geo('darkwood', new TH.CylinderGeometry(0.052, 0.052, 0.32, 9), T(-1.32 + k * 0.106 + (r % 2) * 0.03, 0.115 + r * 0.103, 0.01, 0, 0).multiply(new TH.Matrix4().makeRotationX(Math.PI / 2)));
    tableLamp(1.0, 0.49, 0, 'glaze', 0.2, 0.52); book(0.35, 0.49, 0, 0.3, 0.22, 0.03, 'tan', 0.1); book(0.36, 0.52, 0, 0.26, 0.2, 0.03, 'paper', -0.1); });
  place('Coffee table', 5.6, F0 + 0.014, 10.85, 90, [0.72, 1.5, 0.37], () => { B.stack.push(B.top().clone().multiply(new TH.Matrix4().makeScale(0.9, 1, 0.88))); amoeba(1); B.stack.pop(); book(-0.05, 0.37, -0.35, 0.3, 0.24, 0.03, 'paper', 0.3); for (const [x, z, r, h] of [[0.05, 0.32, 0.055, 0.14], [0.17, 0.25, 0.04, 0.09], [0.12, 0.45, 0.045, 0.1]]) lathe('onyx', x, 0.37, z, [[0, 0], [r * .8, 0], [r, .01], [r, h], [r * .85, h], [r * .85, .02], [0, .02]], 16); });
  place('Console', 5.6, F0, 13.94, 180, [2.2, 0.42, 0.8], () => { consoleTable(2.2); tableLamp(-0.8, 0.78, 0, 'glaze', 0.24, 0.62); tableLamp(0.8, 0.78, 0, 'glaze', 0.24, 0.62); book(0, 0.78, 0, 0.32, 0.24, 0.03, 'tan'); });
  art('art1', 5.6, F0 + 1.95, 14.2, 1.7, 1.1, 'n'); art('art4', 7.7, F0 + 1.7, 8.0, 1.5, 1.0, 's'); art('art3', 9.75, F0 + 1.7, 8.0, 0.6, 0.8, 's'); place('Olive tree', 4.1, F0, 8.42, 0, [0.6, 0.6, 1.9], () => olive(0, 0, 0, 2.1)); place('Bench', 13.2, F0, 8.2, 0, [1.1, 0.38, 0.5], () => sandBench(1.1));
  place('Dining table', 11.35, F0, 11.3, 0, [2.8, 1.0, 0.76], () => diningTable(2.8, 1.0)); for (const x of [10.3, 11.0, 11.7, 12.4]) { place('Dining chair', x, F0, 10.61, 0, [0.46, 0.45, 0.8], () => chair('jute')); place('Dining chair', x, F0, 11.99, 180, [0.46, 0.45, 0.8], () => chair('jute')); }
  place('Dining chair', 9.78, F0, 11.3, 90, [0.46, 0.45, 0.8], () => chair('jute')); place('Dining chair', 12.92, F0, 11.3, 270, [0.46, 0.45, 0.8], () => chair('jute'));
  pendant(10.8, 1.85, 11.3, 0.4, HC); pendant(11.85, 1.85, 11.3, 0.4, HC); // table centred on the sink and its window
  // L-shaped kitchen: plain high cabinets and hob on the garage wall, sink under the street window
  place('High cabinets', 11.45, F0, 13.9, 180, [2.8, 0.6, 2.68], () => tall(5, 0.56)); place('Hob counter', 13.9, F0, 13.9, 180, [2.1, 0.6, 0.92], hobRun); lamp(13.6, 1.7, 13.75, 0.15);
  place('Sink run', 14.65, F0, 11.825, 270, [3.55, 0.6, 0.92], () => sinkRun(3.55, -0.525));
  for (const [x, z] of [[4.5, 9.7], [4.5, 12.9], [6.6, 11.0], [7.6, 13.2], [8.7, 9.5], [9.75, 12.9], [10.75, 9.0], [13.9, 8.9], [13.75, 12.9], [13.75, 11.2], [11.75, 12.9]]) downlight(x, HC, z, 0.3);
  curtain('z', 3.72, 9.16, 0.4, F0 + 0.01, 2.96); curtain('z', 3.72, 13.72, 0.4, F0 + 0.01, 2.96); rod('z', 3.72, 9.14, 5.0, 2.95);

  const wc = () => { soft('ceramic', 0, 0.0, 0.05, 0.36, 0.4, 0.52, 0.1); soft('ceramic', 0, 0.4, 0.06, 0.38, 0.035, 0.46, 0.017); cbox('plaster', 0, 0, -0.28, 0.6, 1.1, 0.14); cbox('stone', 0, 1.1, -0.28, 0.62, 0.025, 0.16); cbox('brass', 0, 0.92, -0.205, 0.2, 0.12, 0.012); };
  const basin = (w) => { cbox('darkwood', 0, 0.3, 0, w, 0.48, 0.46, { grain: 'x' }); cbox('counter', 0, 0.78, 0, w + 0.02, 0.04, 0.48); const n = w > 1.1 ? [-w / 4, w / 4] : [0]; for (const x of n) { lathe('ceramic', x, 0.82, 0.02, [[0, 0], [.12, 0], [.2, .1], [.19, .1], [.11, .012], [0, .012]], 26); cyl('brass', x, 0.82, -0.18, 0.012, 0.012, 0.2, 8); beam('brass', [x, 1.02, -0.18], [x, 1.02, -0.05], 0.02, 0.02); } };
  const mirror = (x, y, z, w, h, n) => { const a = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 }[n]; B.stack.push(B.top().clone().multiply(T(x, y, z, a))); cbox('brass', 0, -h / 2 - 0.015, 0.012, w + 0.03, h + 0.03, 0.02); cbox('mirror', 0, -h / 2, 0.02, w, h, 0.012); B.stack.pop(); };
  const shower = (F, x0, x1, zw, zf, side, free) => { // walk-in shower at the end of a room. F = floor, zw = tiled end wall, zf = glass line, side: which wall carries the shower head (-1 west, 1 east), free: x of a side that is glass instead of wall
    const CT = F > 2 ? C1 : C0;
    const d = zw > zf ? 1 : -1, bz = (m, xa, ya, za, xb, yb, zb, o) => box(m, xa, ya, Math.min(za, zb), xb, yb, Math.max(za, zb), o), h = side < 0 ? x0 + 0.5 : x1 - 0.5, gl = side < 0 ? [x0, x0 + (x1 - x0) * 0.58] : [x1 - (x1 - x0) * 0.58, x1];
    bz('zellige', x0, F, zw - d * 0.015, x1, CT, zw); for (const x of [x0, x1 - 0.015]) if (free !== undefined && Math.abs(x - free) < 0.02) { bz('glass', free - 0.005, F + 0.01, zf, free + 0.005, F + 2.05, zw - d * 0.015, { cell: 4 }); solid(free - 0.03, F, Math.min(zf, zw), free + 0.03, F + 2, Math.max(zf, zw)); } else bz('zellige', x, F, zf, x + 0.015, CT, zw - d * 0.015);
    box('glass', gl[0], F + 0.01, zf - 0.005, gl[1], F + 2.05, zf + 0.005, { cell: 4 }); box('black', gl[0], F + 2.05, zf - 0.01, gl[1], F + 2.07, zf + 0.01); solid(gl[0], F, zf - 0.03, gl[1], F + 2, zf + 0.03);
    cyl('brass', h, F + 0.9, zw - d * 0.05, 0.012, 0.012, 1.25, 8); beam('brass', [h, F + 2.15, zw - d * 0.05], [h, F + 2.15, zw - d * 0.4], 0.02, 0.02); cyl('brass', h, F + 2.11, zw - d * 0.4, 0.12, 0.12, 0.012, 22); B.items.push({ name: 'Shower', x: (x0 + x1) / 2, y: F, z: (zw + zf) / 2, a: 0, w: x1 - x0, d: Math.abs(zw - zf) });
  };
  const towel = (x, y, z) => { cbox('brass', x, y + 1.2, z, 0.02, 0.02, 0.6); soft('white', x, y + 0.6, z, 0.05, 0.62, 0.45, 0.02); };
  const shelves = (w, linen) => { for (const y of [0.4, 0.85, 1.3, 1.75, 2.15]) { cbox('palewood', 0, y, 0, w, 0.03, 0.32, { grain: 'x' }); if (linen) { for (let x = -w / 2 + 0.22; x < w / 2 - 0.15; x += 0.42) if (rnd() < 0.85) for (let k = 0, n = 2 + Math.floor(rnd() * 3); k < n; k++) soft(['white', 'linen', 'linen2'][Math.floor(rnd() * 3)], x, y + 0.03 + k * 0.065, 0, 0.36, 0.06, 0.28, 0.025); }
    else for (let x = -w / 2 + 0.08; x < w / 2 - 0.05; x += 0.13) if (rnd() < 0.8) { const h = 0.12 + rnd() * 0.14; cyl(['paper', 'clay', 'jute', 'glaze'][Math.floor(rnd() * 4)], x, y + 0.03, rnd() * 0.08 - 0.04, 0.05, 0.05, h, 12); } } for (const s of [-1, 1]) cbox('black', s * (w / 2 - 0.015), 0, -0.14, 0.02, 2.2, 0.02); };
  const vanity = (x, y, z, deg, w, n) => { place('Basin', x, y, z, deg, [w, 0.48, 0.85], () => basin(w)); const s = { e: -0.24, w: 0.24, s: 0, n: 0 }[n], t = { s: -0.24, n: 0.24, e: 0, w: 0 }[n]; mirror(x + s, y + 1.5, z + t, w - 0.12, 0.85, n); lamp(x - s, y + 2.1, z - t, 0.16); };
  // guest toilet
  place('Basin', 11.72, F0, 6.66, 0, [0.5, 0.32, 0.85], () => { cbox('darkwood', 0, 0.5, 0, 0.5, 0.28, 0.3, { grain: 'x' }); cbox('counter', 0, 0.78, 0, 0.52, 0.04, 0.32); lathe('ceramic', 0, 0.82, 0.02, [[0, 0], [.09, 0], [.135, .09], [.125, .09], [.08, .012], [0, .012]], 24); cyl('brass', 0.18, 0.82, -0.1, 0.01, 0.01, 0.18, 8); beam('brass', [0.18, 0.99, -0.1], [0.06, 0.99, -0.04], 0.016, 0.016); });
  mirror(11.72, F0 + 1.5, 6.5, 0.5, 0.85, 's'); place('Toilet', 12.34, F0, 7.1, 270, [0.4, 0.62, 0.42], wc); downlight(11.9, 2.42, 7.1, 0.28);
  // unit A bathroom
  shower(F1, 6.75, 7.85, 7.7, 6.4, -1, 7.85); vanity(8.36, F1, 7.46, 180, 0.75, 'n'); place('Toilet', 9.05, F1, 7.34, 180, [0.4, 0.62, 0.42], wc); downlight(8.6, C1, 6.4, 0.3); downlight(7.3, C1, 6.9, 0.22);
  // unit B baths
  shower(F0, 6.2, 7.4, 20, 19.0, 1, 6.2); vanity(5.3, F0, 19.76, 180, 1.1, 'n'); place('Toilet', 4.2, F0, 19.64, 180, [0.4, 0.62, 0.42], wc); downlight(5.4, C0, 19.0, 0.3); downlight(6.8, C0, 19.4, 0.18); towel(7.35, F0, 18.68);
  for (const m of [x => x, x => 18.5 - x]) { // walk-in shower across the window end of both upper bathrooms, mirrored: tiles round the high window, glass screen, shower head on the thick north wall, way in on the south side
    const y = F1, X = 4.8, a = 1.5, b = 2.25, e = 0.015, bx = (mat, x0, y0, z0, x1, y1, z1, o) => box(mat, Math.min(m(x0), m(x1)), y0, z0, Math.max(m(x0), m(x1)), y1, z1, o); bx('zellige', 3.55, y, 14.5, X, C1, 14.5 + e);
    for (const [z0, y0, z1, y1] of [[14.5, 0, 16.15, a], [14.5, a, 14.85, b], [15.85, a, 16.15, b], [14.5, b, 16.15, C1 - y]]) bx('zellige', 3.55, y + y0, z0, 3.55 + e, y + y1, z1); bx('zellige', 3.55, y, 16.15 - e, X, C1, 16.15);
    bx('glass', X - 0.005, y + 0.01, 14.5 + e, X + 0.005, y + 2.05, 15.43, { cell: 4 }); bx('black', X - 0.01, y + 2.05, 14.5, X + 0.01, y + 2.07, 15.43); solid(m(X) - 0.03, y, 14.5, m(X) + 0.03, y + 2, 15.43);
    cyl('brass', m(4.15), y + 0.9, 14.55, 0.012, 0.012, 1.25, 8); beam('brass', [m(4.15), y + 2.15, 14.55], [m(4.15), y + 2.15, 14.9], 0.02, 0.02); cyl('brass', m(4.15), y + 2.11, 14.9, 0.12, 0.12, 0.012, 22); B.items.push({ name: 'Shower', x: m(4.175), y, z: 15.325, a: 0, w: 1.25, d: 1.65 }); }
  vanity(6.75, F1, 14.74, 0, 1.1, 's'); place('Toilet', 5.5, F1, 14.86, 0, [0.4, 0.62, 0.42], wc); downlight(5.2, C1, 15.5, 0.26); downlight(6.6, C1, 15.5, 0.22);
  vanity(11.75, F1, 14.74, 0, 1.1, 's'); place('Toilet', 13.0, F1, 14.86, 0, [0.4, 0.62, 0.42], wc); downlight(13.3, C1, 15.5, 0.26); downlight(11.9, C1, 15.5, 0.22);

  const washer = () => { cbox('white', 0, 0.01, 0, 0.6, 0.84, 0.58); geo('black', new TH.TorusGeometry(0.17, 0.03, 8, 26), T(0, 0.42, 0.3)); geo('steel', new TH.CircleGeometry(0.16, 24), T(0, 0.42, 0.295)); cbox('paper', -0.18, 0.72, 0.292, 0.18, 0.08, 0.008); cyl('steel', 0.1, 0.75, 0.29, 0.03, 0.03, 0.02, 16); };
  // ========== garage ==========
  // Pickup behind the small 4x4 along the south wall, the family SUV in a lane of its own. The pickup is 5.33 m long and stands 2.24 m high with the tent closed. The door is 2.4 m high.
  place('Pickup with roof tent', 12.82, F0, 18.5, 270, [1.92, 5.33, 2.24], () => buildCar(B, 'hilux')); place('Small 4x4', 18.2, F0, 18.5, 270, [1.68, 3.7, 1.72], () => buildCar(B, 'jimny')); place('Family SUV', 18.0, F0, 16.05, 270, [1.85, 4.46, 1.62], () => buildCar(B, 'suv'));
  [['paper', 0.52], ['sage', 1.07], ['rust', 1.6]].forEach(([c, y]) => { geo(c, new TH.SphereGeometry(1, 20, 12), T(14.2, F0 + y, 14.6).multiply(new TH.Matrix4().makeScale(0.92, 0.26, 0.035))); for (const x of [13.7, 14.7]) cbox('black', x, F0 + y - 0.28, 14.58, 0.03, 0.03, 0.16); }); // surfboards on racks beside the side door
  place('Washing machine', 8.43, F0, 17.33, 90, [0.6, 0.6, 0.85], washer); place('Tumble dryer', 8.43, F0, 17.96, 90, [0.6, 0.6, 0.85], washer); // built in under unit B's stair
  B.items.push({ name: 'Storage niche', x: 8.17, y: F0, z: 19.17, a: 0, w: 1.06, d: 1.48 });
  { const crate = (c, x, y, z, w, h, d) => { cbox(c, x, y, z, w, h, d); cbox('black', x + w / 2, y + h * 0.65, z, 0.006, 0.02, 0.1); };
    for (const z of [16.36, 16.7]) crate('jute', 8.42, F0 + 0.01, z, 0.5, 0.3, 0.28);
    for (const y of [0.45, 0.95, 1.45]) box('palewood', 7.62, F0 + y, 18.43, 8.7, F0 + y + 0.03, 19.91, { grain: 'z' }); // storage niche, 1.5 m wide and 1.1 m deep
    for (const [c, y, z, h, d] of [['clay', 0.01, 18.75, 0.34, 0.5], ['paper', 0.01, 19.4, 0.3, 0.62], ['jute', 0.48, 18.72, 0.3, 0.42], ['jute', 0.48, 19.2, 0.3, 0.42], ['sage', 0.48, 19.67, 0.26, 0.38], ['paper', 0.98, 18.8, 0.28, 0.6], ['clay', 0.98, 19.5, 0.32, 0.55], ['jute', 1.48, 18.75, 0.26, 0.45], ['sage', 1.48, 19.45, 0.24, 0.6]]) crate(c, 8.32, F0 + y, z, 0.6, h, d);
    for (const y of [1.9, 2.3]) { box('palewood', 13.3, F0 + y, 14.5, 15.15, F0 + y + 0.03, 14.9, { grain: 'x' }); for (const x of [13.4, 14.2, 15.05]) box('black', x - 0.012, F0 + y - 0.16, 14.5, x + 0.012, F0 + y, 14.53), beam('black', [x, F0 + y - 0.15, 14.52], [x, F0 + y - 0.01, 14.86], 0.02, 0.02); } // two shelves beside the side door
    for (const [c, x, y, w, h] of [['jute', 13.7, 1.93, 0.55, 0.26], ['clay', 14.6, 1.93, 0.7, 0.28], ['paper', 13.8, 2.33, 0.7, 0.2], ['sage', 14.65, 2.33, 0.55, 0.18]]) { cbox(c, x, F0 + y, 14.7, w, h, 0.34); cbox('black', x, F0 + y + h * 0.65, 14.872, 0.1, 0.02, 0.006); }
    // pantry: worktop with drawers and a second fridge towards the kitchen, open shelves opposite
    place('Pantry fridge', 10.99, F0, 16.55, 270, [0.6, 0.6, 2.2], () => { cbox('black', 0, 0, 0, .56, .05, .54); cbox('steel', 0, .05, -.01, .6, 2.1, .58); for (const [a, b] of [[.06, .74], [.76, 2.14]]) cbox('steel', 0, a, .29, .59, b - a, .02); cbox('black', 0, .745, .285, .59, .01, .02); for (const [a, b] of [[.45, .7], [.82, 1.25]]) cbox('black', -.24, a, .315, .015, b - a, .02); });
    place('Pantry worktop', 11.0, F0, 15.36, 270, [1.7, 0.6, 0.92], () => { cbox('black', 0, 0, -.03, 1.7, .08, .5); cbox('joinery', 0, .08, -.01, 1.7, .8, .56); cbox('counter', 0, .88, 0, 1.7, .04, .6); for (const x of [-.565, 0, .565]) for (const [a, b] of [[.09, .36], [.37, .62], [.63, .87]]) { cbox('joinery', x, a, .28, .555, b - a, .018); cbox('black', x, b - .035, .292, .2, .012, .016); }
      cbox('steel', .5, .92, -.08, .5, .28, .36); cbox('black', .45, .95, .105, .36, .22, .006); for (const [x, c, h] of [[0, 'clay', .2], [.15, 'glaze', .16]]) cyl(c, x, .92, -.14, .06, .06, h, 16); cbox('palewood', -.5, .92, .02, .34, .03, .26); });
    for (const y of [1.5, 1.88]) { box('palewood', 11.0, F0 + y, 14.53, 11.3, F0 + y + 0.03, 16.2, { grain: 'z' }); for (const z of [14.65, 15.36, 16.08]) { box('black', 11.28, F0 + y - 0.13, z - 0.01, 11.3, F0 + y, z + 0.01); beam('black', [11.29, F0 + y - 0.12, z], [11.04, F0 + y - 0.005, z], 0.016, 0.016); } for (let i = 0; i < 11; i++) if (rnd() < 0.85) cyl(['paper', 'clay', 'glaze', 'jute'][Math.floor(rnd() * 4)], 11.15, F0 + y + 0.03, 14.62 + i * 0.148, 0.05, 0.05, 0.12 + rnd() * 0.12, 12); }
    place('Pantry shelves', 8.93, F0, 15.72, 90, [0.86, 0.34, 2.2], () => shelves(0.86)); cbox('jute', 8.93, F0 + 0.01, 15.72, 0.3, 0.3, 0.6);
    // utility room: heat-pump cylinder that breathes through two ducts from the garage, main switchboard and internet cabinet well away from it
    place('Hot water cylinder', 11.82, F0, 14.92, 0, [0.68, 0.68, 2.0], () => { cbox('zinc', 0, 0, 0, .72, .05, .72); cyl('white', 0, .05, 0, .32, .32, 1.4, 32); cyl('black', 0, 1.45, 0, .315, .315, .03, 32); cyl('white', 0, 1.48, 0, .32, .32, .42, 32); cbox('black', 0, 1.62, .315, .2, .1, .02); for (const x of [-.12, .12]) cyl(x < 0 ? 'zinc' : 'brass', x, .05, .345, .011, .011, .5, 8); });
    for (const [z, y] of [[14.78, 2.3], [15.08, 2.3]]) { cyl('zinc', 11.82, F0 + 1.9, z, .08, .08, .48, 16); geo('zinc', new TH.CylinderGeometry(.08, .08, 1.1, 16), T(12.35, F0 + y, z, 0, 0, Math.PI / 2)); box('black', 13.05, F0 + y - .11, z - .11, 13.06, F0 + y + .11, z + .11); for (let i = 0; i < 5; i++) box('steel', 13.06, F0 + y - .09 + i * .04, z - .1, 13.072, F0 + y - .075 + i * .04, z + .1); }
    const cabinet = (x, y, z, w, h, d, m) => { box(m, x, y, z - w / 2, x + d, y + h, z + w / 2); box('black', x + d, y + h * .45, z + w / 2 - .06, x + d + .012, y + h * .6, z + w / 2 - .045); };
    cabinet(11.4, F0 + 1.2, 15.98, .6, .85, .14, 'white'); box('black', 11.54, F0 + 1.72, 15.76, 11.545, F0 + 1.92, 16.2); for (let i = 0; i < 12; i++) box('white', 11.545, F0 + 1.77, 15.785 + i * .034, 11.555, F0 + 1.87, 15.81 + i * .034); // main switchboard with its row of breakers
    cabinet(11.4, F0 + 1.35, 16.58, .42, .55, .22, 'black'); for (let i = 0; i < 4; i++) box('bulb', 11.62, F0 + 1.8, 16.45 + i * .04, 11.624, F0 + 1.81, 16.46 + i * .04); box('zinc', 11.4, F0 + 2.05, 15.93, 11.46, C0, 16.03); box('zinc', 11.4, F0 + 1.9, 16.55, 11.44, C0, 16.61); } // internet cabinet, cable ducts to the ceiling
  for (const [x, z] of [[9.95, 15.75], [12.2, 15.85], [14.3, 15.9], [10.8, 18.5], [13.3, 18.5], [16.4, 15.9], [18.9, 15.9], [16.4, 18.5], [18.9, 18.5]]) { const y = x > 15.25 ? C0 - 0.15 : C0; cbox('bulb', x, y - 0.03, z, 1.0, 0.02, 0.06); lamp(x, y - 0.1, z, 0.4, 0); }

  box('white', 11.09, F0 + 1.35, 6.75, 11.15, F0 + 1.85, 7.15); box('black', 11.084, F0 + 1.55, 6.8, 11.09, F0 + 1.67, 7.1); // unit A's own switchboard, with meter and internet, beside the door to the hall
  // ========== unit A, ground floor: small living kitchen ==========
  place('Fridge', 6.25, F0, 7.4, 180, [0.6, 0.6, 2.6], () => tall(1, 0.6)); place('Kitchen', 8.1, F0, 7.4, 180, [3.1, 0.6, 0.92], () => { sinkRun(3.1); B.stack.push(B.top().clone().multiply(T(-1.24, 0, 0.03))); washer(); B.stack.pop(); }); lamp(8.1, 1.6, 7.1, 0.12); place('Tall cabinet', 9.95, F0, 7.4, 180, [0.6, 0.6, 2.6], () => tall(1, 0.6));
  place('Round table', 7.2, F0, 5.3, 0, [1.1, 1.1, 0.76], () => { cyl('darkwood', 0, 0.715, 0, 0.55, 0.53, 0.045, 48); cyl('darkwood', 0, 0.03, 0, 0.07, 0.11, 0.69, 24); cyl('darkwood', 0, 0, 0, 0.27, 0.29, 0.035, 36); pot('bronze', 0, 0.76, 0, 0.13, 0.1); ball('lemon', -.04, .865, .01, .04); ball('lemon', .05, .865, -.01, .04); });
  for (const a of [45, 135, 225, 315]) { const k = a * Math.PI / 180; place('Dining chair', 7.2 + 0.68 * Math.sin(k), F0, 5.3 + 0.68 * Math.cos(k), a + 180, [0.46, 0.45, 0.8], () => chair('jute')); }

  place('TV unit', 4.8, F0, 7.49, 180, [2.2, 0.4, 0.5], () => { cbox('darkwood', 0, 0.2, 0, 2.2, 0.3, 0.4, { grain: 'x' }); for (const x of [-.735, 0, .735]) cbox('darkwood', x, 0.22, 0.2, 0.72, 0.26, 0.015, { grain: 'x' }); vase('clay', -0.9, 0.5, 0, 0.08, 0.24); blades('olive', -0.9, 0.72, 0, 14, 0.3, 1.0, 0.014, 0.25); book(0.88, 0.5, 0, 0.28, 0.2, 0.03, 'tan', 0.3); });
  cbox('black', 4.8, F0 + 0.8, 7.67, 1.45, 0.83, 0.05); cbox('satin', 4.8, F0 + 0.815, 7.643, 1.42, 0.8, 0.005); // 65 inch TV opposite the sofa
  rug('jute', 3.9, 4.0, 6.0, 6.0, F0); place('Sofa', 4.8, F0, 3.85, 0, [2.1, 1.0, 0.8], () => sofa(2.1)); place('Side table', 4.8, F0, 4.98, 0, [0.6, 0.6, 0.36], () => { cyl('satin', 0, 0.33, 0, 0.3, 0.3, 0.035, 28); cyl('black', 0, 0, 0, 0.15, 0.06, 0.33, 14); book(0.05, 0.365, 0, 0.26, 0.2, 0.03, 'tan', 0.4); }); art('art3', 4.8, F0 + 1.75, 3.3, 1.2, 0.75, 's');
  pendant(7.2, 1.75, 5.3, 0.3); for (const [x, z] of [[6.6, 4.9], [8.3, 6.05], [6.2, 6.05], [9.9, 6.05]]) downlight(x, C0, z, 0.24);
  curtain('z', 3.7, 3.4, 0.6, F0 + .01, C0 - 0.17); curtain('z', 3.7, 6.72, 0.5, F0 + .01, C0 - 0.17); rod('z', 3.7, 3.38, 3.95, C0 - 0.18);
  rug('jute', 11.6, 5.25, 12.4, 6.15, F0); place('Bench', 12.51, F0, 4.72, 270, [0.85, 0.38, 0.5], () => sandBench(0.85)); for (const [x, z] of [[10.4, 4.8], [10.65, 7.05], [12.1, 4.8], [11.7, 5.75]]) downlight(x, C0, z, 0.24);
  // ========== unit A, upper floor ==========
  downlight(7.2, C1, 4.8, 0.22); downlight(8.8, C1, 4.85, 0.22);
  rug('jute', 3.95, 4.4, 6.25, 6.5, F1); place('King bed', 4.95, F1, 6.58, 180, [1.75, 2.15, 0.6], () => bed(1.7, 'rust')); place('Nightstand', 6.09, F1, 7.47, 180, [0.42, 0.4, 0.5], () => { nightstand(); tableLamp(0, 0.5, 0, 'glaze', 0.15, 0.46); }); place('Nightstand', 3.81, F1, 7.47, 180, [0.42, 0.4, 0.5], nightstand);
  place('Built-in cupboard', 5.075, F1, 3.6, 0, [3.05, 0.6, 2.6], () => cupboard(3.05, 6)); art('art2', 4.95, F1 + 1.75, 7.7, 1.2, 0.75, 'n'); for (const [x, z] of [[4.3, 4.95], [5.9, 4.95]]) downlight(x, C1, z, 0.2);
  curtain('z', 3.7, 4.45, 0.3, F1 + .01, C1 - 0.16); curtain('z', 3.7, 6.86, 0.3, F1 + .01, C1 - 0.16); rod('z', 3.7, 4.43, 2.75, C1 - 0.17);
  rug('jute', 10.0, 5.2, 12.4, 7.1, F1); place('Queen bed', 11.25, F1, 6.58, 180, [1.65, 2.15, 0.6], () => bed(1.6, 'tan')); for (const x of [10.13, 12.37]) place('Nightstand', x, F1, 7.47, 180, [0.42, 0.4, 0.5], () => { nightstand(); tableLamp(0, 0.5, 0, 'glaze', 0.15, 0.46); });
  place('Built-in cupboard', 11.9, F1, 3.6, 0, [1.6, 0.6, 2.6], () => cupboard(1.6, 4)); art('art1', 11.25, F1 + 1.75, 7.7, 1.2, 0.75, 'n'); downlight(10.1, C1, 5.9, 0.2); downlight(12.0, C1, 4.6, 0.2);
  // ========== unit B, ground floor ==========
  downlight(8.07, C1, 15.6, 0.5); downlight(8.07, C1, 17.6, 0.35);
  rug('jute', 4.2, 15.6, 6.6, 17.3, F0); place('King bed', 6.28, F0, 16.62, 270, [1.85, 2.15, 0.6], () => bed(1.8, 'tan')); place('Nightstand', 7.17, F0, 17.77, 270, [0.42, 0.4, 0.5], () => { nightstand(); tableLamp(0, 0.5, 0, 'glaze', 0.15, 0.46); });
  art('art1', 7.4, F0 + 1.75, 16.62, 1.2, 0.75, 'w'); for (const [x, z] of [[4.4, 15.0], [6.5, 15.0], [5.0, 17.3]]) downlight(x, C0, z, 0.2);
  curtain('z', 3.7, 14.56, 0.36, F0 + .01, C0 - 0.17); curtain('z', 3.7, 17.0, 0.34, F0 + .01, C0 - 0.17); rod('z', 3.7, 14.54, 2.85, C0 - 0.18);
  // ========== unit B, upper floor ==========
  rug('jute', 4.1, 17.0, 6.4, 19.4, F1); place('King bed', 5.2, F1, 18.88, 180, [1.85, 2.15, 0.6], () => bed(1.8, 'sage')); for (const x of [4.03, 6.37]) place('Nightstand', x, F1, 19.77, 180, [0.42, 0.4, 0.5], () => { nightstand(); tableLamp(0, 0.5, 0, 'glaze', 0.15, 0.46); });
  place('Built-in cupboard', 4.99, F1, 16.6, 0, [2.88, 0.6, 2.6], () => cupboard(2.88, 6)); art('art3', 5.2, F1 + 1.75, 20.0, 1.2, 0.75, 'n'); for (const [x, z] of [[4.5, 17.3], [6.9, 17.5], [6.9, 19.2]]) downlight(x, C1, z, 0.2);
  curtain('z', 3.7, 16.93, 0.2, F1 + .01, C1 - 0.16); curtain('z', 3.7, 19.38, 0.4, F1 + .01, C1 - 0.16); rod('z', 3.7, 16.92, 2.9, C1 - 0.17);
  // hallway between the two bedrooms, with the door to the roof terrace
  place('Sideboard', 8.96, F1, 17.2, 90, [2.4, 0.42, 0.8], () => { // low sideboard with an open middle, against the stair balustrade
    for (const x of [-1.1, 1.1]) for (const z of [-0.15, 0.15]) cbox('black', x, 0, z, 0.03, 0.14, 0.03); cbox('darkwood', 0, 0.14, 0, 2.4, 0.03, 0.42, { grain: 'x' }); cbox('darkwood', 0, 0.77, 0, 2.4, 0.03, 0.42, { grain: 'x' }); cbox('darkwood', 0, 0.17, -0.2, 2.4, 0.6, 0.02, { grain: 'x' }); cbox('darkwood', 0, 0.46, 0, 0.8, 0.02, 0.38, { grain: 'x' });
    for (const s of [-1, 1]) { cbox('darkwood', s * 1.185, 0.17, 0, 0.03, 0.6, 0.42, { grain: 'y' }); cbox('darkwood', s * 0.41, 0.17, 0, 0.02, 0.6, 0.4, { grain: 'y' }); cbox('darkwood', s * 0.795, 0.18, 0.195, 0.74, 0.58, 0.02, { grain: 'y' }); cbox('black', s * 0.48, 0.42, 0.212, 0.014, 0.14, 0.016); soft('jute', s * 0.19, 0.17, 0.02, 0.32, 0.2, 0.28, 0.02); }
    for (let k = 0; k < 3; k++) soft(['white', 'linen', 'linen2'][k], -0.18, 0.48 + k * 0.065, 0, 0.34, 0.06, 0.28, 0.025); for (let k = 0; k < 2; k++) soft(['linen2', 'white'][k], 0.2, 0.48 + k * 0.065, 0, 0.34, 0.06, 0.28, 0.025);
    tableLamp(-0.9, 0.8, 0, 'glaze', 0.15, 0.46); book(0.1, 0.8, 0.02, 0.3, 0.22, 0.03, 'tan'); vase('clay', 0.85, 0.8, 0, 0.09, 0.26); });
  art('art4', 10.95, F1 + 1.6, 17.4, 0.7, 0.9, 'w'); rug('jute', 9.45, 15.8, 10.45, 18.9, F1); downlight(9.95, C1, 15.6, 0.28); downlight(9.95, C1, 17.6, 0.28); downlight(9.95, C1, 19.55, 0.28);
  rug('jute', 12.1, 17.0, 14.4, 19.4, F1); place('King bed', 13.3, F1, 18.88, 180, [1.85, 2.15, 0.6], () => bed(1.8, 'tan')); for (const x of [12.13, 14.47]) place('Nightstand', x, F1, 19.77, 180, [0.42, 0.4, 0.5], () => { nightstand(); tableLamp(0, 0.5, 0, 'glaze', 0.15, 0.46); }); art('art2', 13.3, F1 + 1.75, 20.0, 1.2, 0.75, 'n');
  place('Built-in cupboard', 13.025, F1, 16.6, 0, [3.85, 0.6, 2.6], () => cupboard(3.85, 8)); for (const [x, z] of [[14.2, 17.4], [11.6, 17.5], [11.6, 19.2]]) downlight(x, C1, z, 0.2);
  for (const [a, w] of [[16.93, 0.3], [19.07, 0.34]]) curtain('z', 14.78, a, w, F1 + .01, C1 - 0.16);

  // ========== balconies and terraces ==========
  for (const z of [3.95, 15.2]) place('Balcony chair', 2.45, F1 - 0.02, z, 270, [0.7, 0.7, 0.7], () => { for (const s of [-1, 1]) { beam('beam', [s * .3, 0, .28], [s * .3, .58, .28], .045, .045); beam('beam', [s * .3, 0, -.3], [s * .3, .78, -.36], .045, .045); beam('beam', [s * .3, .6, .3], [s * .3, .6, -.34], .06, .03); } soft('linen', 0, .3, 0, .56, .12, .6, .04, .01); soft('linen', 0, .4, -.3, .56, .42, .12, .05, .01); });
  const lounge = () => { for (const s of [-.3, .3]) beam('beam', [s, .26, -.9], [s, .26, .9], .05, .07); for (const s of [-.3, .3]) for (const z of [-.8, .8]) cbox('beam', s, 0, z, .05, .22, .05); soft('linen', 0, .26, .2, .64, .09, 1.4, .03); B.stack.push(B.top().clone().multiply(T(0, .27, -.48, 0, 0.75))); soft('linen', 0, 0, -.32, .64, .09, .66, .03); B.stack.pop(); };
  for (const z of [18.0, 19.0]) place('Sun lounger', 2.27, 0.13, z, 270, [0.7, 1.9, 0.5], lounge);
  place('Outdoor table', 2.45, 0.13, 1.45, 0, [1.8, 0.8, 0.74], () => { cbox('beam', 0, .68, 0, 1.8, .05, .8, { grain: 'x' }); for (const x of [-.8, .8]) for (const z of [-.3, .3]) cbox('beam', x, 0, z, .07, .68, .07, { grain: 'y' }); pot('clay', 0, .73, 0, .14, .12); blades('leaf', 0, .82, 0, 18, .2, 1.3, .014, .4); });
  for (const x of [1.95, 2.95]) { place('Outdoor chair', x, 0.13, 0.88, 0, [0.45, 0.45, 0.8], () => chair('jute')); place('Outdoor chair', x, 0.13, 2.02, 180, [0.45, 0.45, 0.8], () => chair('jute')); }
  return { blades, pot, olive, chair };
}
if (typeof module !== 'undefined') module.exports = buildInterior;
