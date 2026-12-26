/* Erf 3555, Swakopmund: option 3, two private wings joined by one shared living hall that opens to the sea, with a roof terrace on top of the hall. Furniture is in interior.js.
   PLAN holds the main dimensions. F0 / F1 = finished floor levels, heights above natural ground. */
const PLAN = { F0: 0.15, F1: 3.15, C0: 2.85, C1: 5.75, plate: 5.85, pitch: 17, south: 20.3, HC: 3.15, RT: 3.45, // HC = hall ceiling, RT = roof terrace floor
  stairA: { x0: 7.7, x1: 11.45, z0: 3.3, z1: 4.25, n: 16, well: 10.95, rail: 9.35 }, stairB: { x0: 7.55, x1: 8.6, z0: 15.4, z1: 19.15, n: 16 }, stairC: { x0: 5.05, x1: 9.3, z0: 8.0, z1: 9.1, n: 18, well: 8.2 } };
/* Unit B = south wing, the main home. Unit A = north wing, the small guest home. S = shared by both. */
function buildHouse(B) {
  const { F0, F1, C0, C1, HC, RT } = PLAN, { box, cbox, quad, beam, cyl, solid } = B;
  const br = {
x: [3.25, 3.55, 6.6, 6.75, 7.4, 7.55, 8.6, 8.75, 9, 9.15, 9.35, 9.5, 10.7, 10.95, 11.1, 11.15, 11.3, 12.7, 13, 14.95, 15.25],
    z: [3, 3.3, 4.25, 4.4, 5.3, 5.45, 7.7, 8.0, 9.0, 9.1, 14.2, 14.5, 16.15, 16.3, 18, 18.15, 20, 20.3], y: [F0, C0, F1, RT, C1]
  };
  const plan = [{ walls: [], opens: [] }, { walls: [], opens: [] }], lamps = [], rooms = [], floors = [];

  // ---------- walls with openings ----------
  /* ax 'x': the wall runs along x between z = p0 and p1. Openings: {a, w, sill, h, t: type, ...}, sill and h above that storey's floor. */
  const todo = [], wall = (...w) => todo.push(w);
  function raise(ax, p0, p1, a0, a1, y0, y1, lv, opens) {
    const mat = 'plaster', inWall = (u, v) => todo.some(w => { const q = rectOf(w[0], w[1], w[2], w[3], w[4]), x = ax === 'x' ? u : v, z = ax === 'x' ? v : u; return w[7] === lv && x > q[0] && x < q[2] && z > q[1] && z < q[3]; });
    if (inWall(a0 - 0.01, p0 + 0.01) && inWall(a0 - 0.01, p1 - 0.01)) a0 -= 0.02; if (inWall(a1 + 0.01, p0 + 0.01) && inWall(a1 + 0.01, p1 - 0.01)) a1 += 0.02; // tuck ends in, so no light slips through the joint
    opens = (opens || []).slice().sort((a, b) => a.a - b.a); const F = lv ? F1 : F0;
    const seg = (s, e, lo, hi) => {
      if (e - s < 0.005 || hi - lo < 0.005) return;
      const q = ax === 'x' ? [s, lo, p0, e, hi, p1] : [p0, lo, s, p1, hi, e]; box(mat, ...q, { br, cell: 0.22 }); solid(...q);
    };
    let c = a0;
    for (const o of opens) {
      const s = o.a, e = o.a + o.w, lo = F + (o.sill || 0), hi = F + (o.sill || 0) + o.h;
      seg(c, s, y0, y1); if (o.sill) seg(s, e, y0, lo); else if (lo - y0 > 0.01) seg(s, e, y0, lo); seg(s, e, hi, y1);
      if (!o.plain) plan[lv].walls.push(rectOf(ax, p0, p1, c, s)); plan[lv].opens.push(Object.assign({ ax, p0, p1 }, o)); c = e; fit(ax, p0, p1, s, e, lo, hi, o);
    }
    seg(c, a1, y0, y1); plan[lv].walls.push(rectOf(ax, p0, p1, c, a1));
  }
  const rectOf = (ax, p0, p1, s, e) => ax === 'x' ? [s, p0, e, p1] : [p0, s, p1, e];

  // ---------- windows and doors ----------
  function fit(ax, p0, p1, s, e, lo, hi, o) {
    const m = (p0 + p1) / 2, put = (mat, a, b, y0, y1, t, off, op) => { const c = m + (off || 0); ax === 'x' ? box(mat, a, y0, c - t / 2, b, y1, c + t / 2, op) : box(mat, c - t / 2, y0, a, c + t / 2, y1, b, op); };
    const block = (a, b) => ax === 'x' ? solid(a, lo, m - 0.04, b, hi, m + 0.04) : solid(m - 0.04, lo, a, m + 0.04, hi, b);
    const G = { grain: 'y' }, H = { grain: ax === 'x' ? 'x' : 'z' };
    const sash = (a, b, y0, y1, off, nx, ny, st) => { // one glazed leaf with slim glazing bars
      put('frame', a, a + st, y0, y1, 0.045, off, G); put('frame', b - st, b, y0, y1, 0.045, off, G); put('frame', a + st, b - st, y0, y0 + st * 1.3, 0.045, off, H); put('frame', a + st, b - st, y1 - st, y1, 0.045, off, H);
      for (let i = 1; i < nx; i++) { const x = a + st + (b - a - 2 * st) * i / nx; put('frame', x - 0.011, x + 0.011, y0 + st, y1 - st, 0.03, off, G); }
      for (let j = 1; j < ny; j++) { const y = y0 + st + (y1 - y0 - 2 * st) * j / ny; put('frame', a + st, b - st, y - 0.011, y + 0.011, 0.03, off, H); }
      put('glass', a + st, b - st, y0 + st, y1 - st, 0.008, off, { cell: 3 });
    };
    if (o.t === 'open') return;
    if (o.t === 'door') { // interior door, standing open. hinge: 0 = low end, 1 = high end. side: which way it swings (+1 / -1)
      const f = 0.03, th = p1 - p0;
      put('trim', s, s + f, lo, hi, th + 0.03); put('trim', e - f, e, lo, hi, th + 0.03); put('trim', s + f, e - f, hi - f, hi, th + 0.03);
      const hp = o.hinge ? e - f : s + f, w = o.w - 2 * f - 0.01, face = o.side > 0 ? p1 + 0.012 : p0 - 0.012, far = face + o.side * w, k = o.hinge ? [hp - 0.04, hp] : [hp, hp + 0.04];
      const leaf = (mat, q0, q1, y0, y1, ex) => { const a = Math.min(q0, q1), b = Math.max(q0, q1); ax === 'x' ? box(mat, k[0] - ex, y0, a, k[1] + ex, y1, b, G) : box(mat, a, y0, k[0] - ex, b, y1, k[1] + ex, G); };
      leaf('joinery', face, far, lo + 0.01, hi - f - 0.004, 0);
      for (const [y0, y1] of [[lo + 0.16, lo + 0.92], [lo + 1.08, hi - 0.2]]) leaf('joinery', face + o.side * 0.12, far - o.side * 0.12, y0, y1, 0.006);
      leaf('black', far - o.side * 0.1, far - o.side * 0.06, lo + 0.98, lo + 1.02, 0.05); return;
    }
    if (o.t === 'garage') { // sectional door in weathered boards, closed
      const n = 5, hh = (hi - lo) / n; for (let i = 0; i < n; i++) put('slat', s, e, lo + i * hh + 0.006, lo + (i + 1) * hh - 0.006, 0.05, 0.05, H); put('trim', s, e, lo, hi, 0.03, 0.01, { cell: .3 }); for (let i = 1; i < n; i++) put('black', s, e, lo + i * hh - .004, lo + i * hh + .004, .034, .01, H); block(s, e); return;
    }
    const f = 0.05; put('frame', s, s + f, lo, hi, 0.13, 0, G); put('frame', e - f, e, lo, hi, 0.13, 0, G); put('frame', s + f, e - f, hi - f, hi, 0.13, 0, H); if (o.sill) put('frame', s + f, e - f, lo, lo + f, 0.13, 0, H);
    const y0 = lo + (o.sill ? f : 0.012), y1 = hi - f, w = e - s - 2 * f, n = o.n || 2, pw = w / n, ny = o.ny || 4;
    if (o.sill) { const out = o.out || 1, c = out > 0 ? p1 : p0; ax === 'x' ? box('stone', s - 0.06, lo - 0.05, Math.min(c, c + out * 0.05), e + 0.06, lo, Math.max(c, c + out * 0.05)) : box('stone', Math.min(c, c + out * 0.05), lo - 0.05, s - 0.06, Math.max(c, c + out * 0.05), lo, e + 0.06); }
    if (o.t === 'win') { for (let i = 0; i < n; i++) sash(s + f + i * pw, s + f + (i + 1) * pw, y0, y1, 0, o.nx || 1, ny, 0.045); block(s, e); }
    if (o.t === 'slide') { // panels listed in o.stack slide behind their neighbour, leaving a clear way through
      for (let i = 0; i < n; i++) { const to = o.stack && o.stack[i] !== undefined ? o.stack[i] : i, a = s + f + to * pw; sash(a, a + pw, y0, y1, to === i ? -0.03 : 0.03, o.nx || 1, o.ny || 3, 0.06); if (to === i) block(a, a + pw); }
    }
    if (o.t === 'french') { // pair of doors folded back outside. o.out = outward direction
      for (const [hp, sg] of [[s + f, 1], [e - f, -1]]) {
        const lw = w / 2, face = o.out > 0 ? p1 + 0.02 : p0 - 0.02; // leaf flat against the outside face
        const a = sg > 0 ? hp - lw : hp, b = sg > 0 ? hp : hp + lw, off = face + o.out * 0.03 - m; sash(a, b, y0, y1, off, o.nx || 2, ny, 0.07);
      }
    }
    if (o.t === 'front') { // pivot door standing open, with a glazed sidelight at the high end
      const dw = 1.05; sash(s + f + dw, e - f, y0, y1, 0, 1, 4, 0.045); block(s + f + dw, e - f); put('frame', s + f + dw - 0.03, s + f + dw, lo, hi, 0.13, 0, G);
      const xi = p0 - 0.02; box('slat', xi - dw + 0.04, lo + 0.012, s + f, xi, y1, s + f + 0.055, G);
      for (let i = 1; i < 6; i++) box('black', xi - dw + 0.04 + i * (dw - 0.04) / 6 - 0.004, lo + 0.05, s + f + 0.054, xi - dw + 0.04 + i * (dw - 0.04) / 6 + 0.004, y1 - 0.05, s + f + 0.057);
      box('black', xi - dw + 0.12, lo + 0.75, s + f + 0.055, xi - dw + 0.15, lo + 1.35, s + f + 0.1);
    }
  }
  const D = (a, hinge, side, w) => ({ a, w: w || 0.85, h: 2.1, t: 'door', hinge, side });

  // ---- ground floor: unit A, north wing ----
  wall('z', 3.25, 3.55, 3.0, 8.0, 0, F1, 0, [{ a: 4.1, w: 2.6, h: 2.4, t: 'slide', n: 3, stack: { 1: 2 } }]);
  wall('x', 3.0, 3.3, 3.55, 12.7, 0, F1, 0, [{ a: 6.0, w: 1.5, h: 2.4, t: 'slide', n: 2, stack: { 1: 0 } }]);
  wall('x', 7.7, 8.0, 3.55, 12.7, 0, F1, 0, [D(11.6, 0, 1, 0.8)]);
  wall('z', 12.7, 13.0, 3.0, 8.0, 0, F1, 0, [{ a: 3.45, w: 0.75, sill: 0.95, h: 1.3, t: 'win', n: 1, ny: 3 }, { a: 5.6, w: 1.45, h: 2.3, t: 'front' }]);
  // guest toilet: between the beach terrace and the roof stair, reaching under its top steps. Sliding door to the hall
  wall('x', 9.0, 9.1, 3.55, 6.05, 0, HC, 0, [{ a: 4.1, w: 0.75, h: 2.1, t: 'open' }]);
  wall('z', 5.95, 6.05, 8.0, 9.0, 0, 2.46, 0, []);
  // ---- ground floor: shared hall ----
  wall('z', 3.25, 3.55, 8.0, 14.2, 0, HC, 0, [{ a: 8.2, w: 0.6, sill: 1.45, h: 0.75, t: 'win', n: 1, ny: 2, out: -1 }, { a: 9.3, w: 4.7, h: 2.6, t: 'slide', n: 4, stack: { 1: 0, 2: 3 } }]);
  wall('z', 14.95, 15.25, 7.7, 14.2, 0, HC, 0, [{ a: 8.2, w: 1.45, h: 2.3, t: 'front' }, { a: 10.0, w: 2.6, sill: 0.95, h: 1.4, t: 'win', n: 3, nx: 1, ny: 3 }]);
  wall('x', 7.7, 8.0, 13.0, 14.95, 0, HC, 0, []);
  // ---- ground floor: unit B, south wing, and garage ----
  wall('z', 3.25, 3.55, 14.2, 20.3, 0, F1, 0, [{ a: 14.9, w: 2.3, h: 2.4, t: 'slide', n: 2, stack: { 1: 0 } }, { a: 18.55, w: 1.0, sill: 1.25, h: 1.05, t: 'win', n: 2, ny: 2, out: -1 }]);
  wall('x', 14.2, 14.5, 3.55, 14.95, 0, F1, 0, [{ a: 7.55, w: 1.05, h: 2.5, t: 'open' }, D(9.2, 0, 1, 0.75)]);
  wall('z', 14.95, 15.25, 14.2, 20.3, 0, F1, 0, [{ a: 14.8, w: 4.9, h: 2.4, t: 'garage' }]);
  wall('x', 20.0, 20.3, 3.55, 14.95, 0, F1, 0, []); // south wall on the erf border: solid, no openings
  wall('z', 7.4, 7.55, 14.5, 20.0, 0, C0, 0, [D(14.56, 0, -1, 0.8)]);
  // niches from the garage into the space under unit B's stair: low cubby, washing machine and dryer (its top steps up with the stair), tall storage
  const nicheTop = i => i * (F1 - F0) / PLAN.stairB.n - 0.06; // clear height under step i
  wall('z', 8.6, 8.75, 14.5, 20.0, 0, C0, 0, [[16.18, 16.88, 0.48], [17.0, 17.15, nicheTop(6)], ...[7, 8, 9, 10].map(i => [15.4 + i * 0.25, 15.65 + i * 0.25, nicheTop(i)]), [18.15, 18.3, nicheTop(11)], [18.42, 19.92, 2.0]].map(([a, b, h]) => ({ a, w: b - a, h, t: 'open' })));
  solid(8.6, F0, 16.1, 8.75, 2.2, 20.0);
  wall('x', 18.0, 18.15, 3.55, 7.4, 0, C0, 0, [{ a: 4.95, w: 0.8, h: 2.1, t: 'open' }]);
  box('joinery', 4.09, F0 + 0.01, 17.945, 4.93, F0 + 2.12, 17.995, { grain: 'y', cell: 0.3 }); box('black', 4.06, F0 + 2.13, 17.94, 5.78, F0 + 2.16, 17.99, { grain: 'x' }); box('black', 4.85, F0 + 0.95, 17.92, 4.87, F0 + 1.2, 17.945); solid(4.09, F0, 17.94, 4.93, F0 + 2.1, 18.0); plan[0].walls.push([4.09, 17.94, 4.93, 17.98]); // sliding bathroom door on the bedroom side, standing open
  // ---- upper floor: unit A ----
  wall('z', 3.25, 3.55, 3.0, 8.0, F1, PLAN.plate, 1, [{ a: 4.75, w: 2.2, h: 2.25, t: 'slide', n: 2, stack: { 0: 1 } }]);
  wall('x', 3.0, 3.3, 3.55, 12.7, F1, PLAN.plate, 1, [{ a: 8.2, w: 1.6, sill: 1.1, h: 1.15, t: 'win', n: 2, nx: 2, ny: 2, out: -1 }]);
  wall('x', 7.7, 8.0, 3.55, 12.7, F1, PLAN.plate, 1, []);
  wall('z', 12.7, 13.0, 3.0, 8.0, F1, PLAN.plate, 1, [{ a: 4.5, w: 1.6, sill: 0.85, h: 1.4, t: 'win', n: 2, nx: 2, ny: 3 }]);
  wall('z', 6.6, 6.75, 3.3, 7.7, F1, C1, 1, [D(4.42, 0, -1)]);
  wall('x', 5.3, 5.45, 6.75, 9.35, F1, C1, 1, [D(8.3, 1, 1, 0.8)]);
  wall('z', 9.35, 9.5, 4.25, 7.7, F1, C1, 1, [D(4.42, 0, 1)]);
  wall('x', 4.25, 4.4, 9.5, 11.1, F1, C1, 1, []); wall('z', 10.95, 11.1, 3.3, 4.25, F1, C1, 1, []);
  // ---- upper floor: unit B ----
  wall('z', 3.25, 3.55, 14.2, 20.3, F1, PLAN.plate, 1, [{ a: 14.85, w: 1.0, sill: 1.5, h: 0.75, t: 'win', n: 2, nx: 1, ny: 2, out: -1 }, { a: 17.0, w: 2.4, h: 2.25, t: 'slide', n: 3, stack: { 1: 2 } }]);
  wall('x', 14.2, 14.5, 3.55, 14.95, F1, PLAN.plate, 1, [{ a: 9.0, w: 1.9, sill: RT - F1, h: 2.05, t: 'slide', n: 2, ny: 3, stack: { 0: 1 }, out: -1 }]); // door from the hallway to the roof terrace
  wall('z', 14.95, 15.25, 14.2, 20.3, F1, PLAN.plate, 1, [{ a: 14.85, w: 1.0, sill: 1.5, h: 0.75, t: 'win', n: 2, nx: 1, ny: 2 }, { a: 17.25, w: 1.8, sill: 0.85, h: 1.4, t: 'win', n: 2, nx: 2, ny: 3 }]);
  wall('x', 20.0, 20.3, 3.55, 14.95, F1, PLAN.plate, 1, [{ a: 7.55, w: 3.6, sill: 1.575, h: 0.675, t: 'win', n: 3, ny: 1, out: -1 }]); // one long fixed window across stair and hallway, flush with the border
  wall('z', 7.4, 7.55, 14.5, 20.0, F1, C1, 1, [D(19.18, 1, -1, 0.78)]);
  box('plaster', 8.6, F1, 14.5, 8.75, F1 + 1.06, 19.15); box('oak', 8.58, F1 + 1.06, 14.5, 8.77, F1 + 1.1, 19.17, { grain: 'z' }); solid(8.6, F1, 14.5, 8.75, F1 + 1.1, 19.15); plan[1].rails = [[8.6, 14.5, 8.75, 19.15]]; // solid balustrade, 1.10 m: stair and hallway are one space
  wall('x', 16.15, 16.3, 3.55, 7.4, F1, C1, 1, [D(6.5, 1, 1, 0.8)]);
  wall('x', 16.15, 16.3, 11.3, 14.95, F1, C1, 1, []);
  wall('z', 11.15, 11.3, 14.5, 20.0, F1, C1, 1, [D(15.25, 1, 1, 0.8), D(19.18, 1, 1, 0.78)]);
  // ---- roof terrace: glazed stair house in the lee of the north wing, with its first panel slid open ----
  { const o = RT - F1, h = 2.05; wall('x', 9.1, 9.2, 3.8, 8.3, RT, 5.55, 1, [{ a: 3.95, w: 4.25, sill: o, h, t: 'slide', n: 4, ny: 1, stack: { 0: 1 } }]);
    wall('z', 3.8, 3.9, 8.0, 9.1, RT, 5.55, 1, [{ a: 8.1, w: 0.95, sill: o, h, t: 'win', n: 1, ny: 1, out: -1 }]); wall('z', 8.2, 8.3, 8.0, 9.1, RT, 5.55, 1, [{ a: 8.1, w: 0.95, sill: o, h, t: 'win', n: 1, ny: 1 }]); }
  todo.forEach(w => raise(...w));

  // ---------- floors and ceilings ----------
  for (const q of [[3.25, 3.0, 13.0, 8.0], [13.0, 7.7, 15.25, 8.0], [3.25, 8.0, 15.25, 14.2], [3.25, 14.2, 15.25, 20.3]]) { box('stone', q[0], 0, q[1], q[2], F0 - 0.004, q[3], { skip: 't' }); floors.push({ r: q, y: F0 }); }
  // structural slabs in the wings, with the stairwells left open
  for (const q of [[3.55, 3.3, 7.7, 7.7], [7.7, 4.25, 12.7, 7.7], [10.95, 3.3, 12.7, 4.25], [3.55, 14.5, 7.55, 20.0], [8.6, 14.5, 14.95, 20.0], [7.55, 19.15, 8.6, 20.0]]) box('plaster', q[0], C0 + 0.004, q[1], q[2], F1 - 0.004, q[3], { cell: 0.4 });
  for (const q of [[3.25, 3.0, 7.7, 8.0], [7.7, 4.25, 13.0, 8.0], [10.95, 3.0, 13.0, 4.25], [3.25, 14.2, 7.55, 20.3], [8.6, 14.2, 15.25, 20.3], [7.55, 19.15, 8.6, 20.3]]) floors.push({ r: q, y: F1 });
  /* room(unit, level, name, rects, floor, ceiling, where you land, which way you look). ceiling null = open to the roof */
  function room(unit, lv, name, rects, fl, ceil, at, yaw, note) {
    const f = lv ? F1 : F0, c = lv ? C1 : C0;
    for (const r of rects) {
      const e = 0.012, [a, b, g, h] = [r[0] - e, r[1] - e, r[2] + e, r[3] + e];
      quad(fl, [a, f, h], [g, f, h], [g, f, b], [a, f, b], { cell: 0.2 }); if (ceil) quad(ceil, [a, c, b], [g, c, b], [g, c, h], [a, c, h], { cell: 0.25 });
    }
    rooms.push({ unit, lv, name, rects, area: rects.reduce((s, r) => s + (r[2] - r[0]) * (r[3] - r[1]), 0), at, yaw, note });
  }
  // yaw in degrees: 0 looks north, 90 east, 180 south, 270 west
  const H0 = 8.0, H1 = 14.2;
  room('S', 0, 'Living hall', [[3.55, 9.1, 14.95, H1], [6.05, H0, 14.95, 9.1]], 'floor', null, [13.7, 12.75], 287, 'Kitchen, dining and living, open to the sea');
  room('S', 0, 'Guest toilet', [[3.55, H0, 5.95, 9.0]], 'tile', null, [4.45, 8.6], 80, 'Beside the beach terrace, with its own window');
  room('S', 0, 'Double garage', [[8.75, 14.5, 14.95, 20.0]], 'screed', 'plaster', [9.72, 15.55], 142, 'Washer, dryer and storage built in under the stair, and a door high enough for the roof tent');
  room('B', 0, 'Lobby and stairs', [[7.55, 14.5, 8.6, 15.4]], 'floor', null, [8.07, 14.95], 180, 'Open to the living hall');
  room('B', 0, 'Garden bedroom', [[3.55, 14.5, 7.4, 18.0]], 'floor', 'boards', [6.9, 15.1], 238, 'Steps out to the beach terrace');
  room('B', 0, 'Garden bathroom', [[3.55, 18.15, 7.4, 20.0]], 'tile', 'plaster', [5.35, 18.55], 115, 'En suite, with a window to the sea');
  room('B', 1, 'Landing', [[7.55, 19.15, 8.6, 20.0]], 'oak', null, [8.07, 19.55], 75, 'Open to the hallway, with a long window');
  room('B', 1, 'Sea bedroom', [[3.55, 16.3, 7.4, 20.0]], 'oak', 'boards', [6.95, 17.6], 245, 'Sea view and private balcony');
  room('B', 1, 'Sea bathroom', [[3.55, 14.5, 7.4, 16.15]], 'tile', 'plaster', [6.7, 15.7], 292, 'En suite, with a walk-in shower and a high window to the sea');
  room('B', 1, 'Street bedroom', [[11.3, 16.3, 14.95, 20.0]], 'oak', 'boards', [11.75, 17.6], 115, 'Morning sun, with the bathroom across the hallway');
  room('B', 1, 'Street bathroom', [[11.3, 14.5, 14.95, 16.15]], 'tile', 'plaster', [12.0, 15.7], 68, 'Entered from the hallway, with a walk-in shower and a high window');
  room('B', 1, 'Hallway', [[8.75, 14.5, 11.15, 20.0]], 'oak', 'boards', [9.7, 15.9], 178, 'Open to the stairs, leads to the roof terrace');
  room('A', 0, 'Small living kitchen', [[3.55, 3.3, 7.6, 7.7], [7.6, 4.25, 10.1, 7.7]], 'floor', 'boards', [10.6, 6.0], 272, 'TV wall, table for four, opens to the sea and to the lawn');
  room('A', 0, 'Entrance', [[10.1, 4.25, 12.7, 7.7], [11.45, 3.3, 12.7, 4.25]], 'floor', 'boards', [11.3, 6.3], 60, 'Own front door, with a bench for sandy shoes');
  room('A', 1, 'Landing', [[6.75, 3.3, 7.7, 5.3], [7.7, 4.25, 9.35, 5.3]], 'oak', 'boards', [9.0, 4.85], 275, 'Window over the stairs');
  room('A', 1, 'Sea bedroom', [[3.55, 3.3, 6.6, 7.7]], 'oak', 'boards', [6.15, 5.3], 262, 'Sea view and private balcony');
  room('A', 1, 'Bathroom', [[6.75, 5.45, 9.35, 7.7]], 'tile', 'plaster', [8.6, 5.9], 235, 'Between the two bedrooms');
  room('A', 1, 'Palm bedroom', [[9.5, 4.4, 12.7, 7.7], [11.1, 3.3, 12.7, 4.4]], 'oak', 'boards', [9.95, 4.8], 118, 'Morning sun, looking onto the palm');
  rooms.push({ unit: 'S', lv: 1, out: 1, y: RT, name: 'Roof terrace', rects: [[3.35, 9.2, 15.13, H1], [8.3, H0, 15.13, 9.2]], area: 11.78 * 5 + 6.83 * 1.2, at: [12.9, 9.4], yaw: 248, note: 'Firepit, braai and sea view, up the stair from the living hall' });
  quad('boards', [7.69, C1, 3.29], [10.96, C1, 3.29], [10.96, C1, 4.26], [7.69, C1, 4.26]); quad('boards', [7.54, C1, 14.488], [8.738, C1, 14.488], [8.738, C1, 20.012], [7.54, C1, 20.012]); // over the stairwells
  // door thresholds and wall openings through the floor finish
  for (const [m, y, x0, z0, x1, z1] of [['floor', F0, 3.25, 4.1, 3.55, 6.7], ['floor', F0, 11.6, 7.7, 12.4, 8.0], ['tile', F0, 4.1, 9.0, 4.85, 9.1], ['floor', F0, 12.7, 5.6, 13.0, 7.05], ['floor', F0, 6.0, 3.0, 7.5, 3.3], ['floor', F0, 3.25, 9.3, 3.55, 14.0], ['floor', F0, 14.95, 8.2, 15.25, 9.65], ['floor', F0, 3.25, 14.9, 3.55, 17.2], ['floor', F0, 7.55, 14.2, 8.6, 14.5], ['screed', F0, 9.2, 14.2, 9.95, 14.5], ['floor', F0, 7.4, 14.56, 7.55, 15.36], ['tile', F0, 4.95, 18, 5.75, 18.15],
    ['oak', F1, 3.25, 4.75, 3.55, 6.95], ['oak', F1, 6.6, 4.42, 6.75, 5.27], ['tile', F1, 8.3, 5.3, 9.1, 5.45], ['oak', F1, 9.35, 4.42, 9.5, 5.27], ['oak', F1, 3.25, 17.0, 3.55, 19.4], ['oak', F1, 7.4, 19.18, 7.55, 19.96], ['oak', F1, 8.6, 19.15, 8.75, 20.0], ['tile', F1, 6.5, 16.15, 7.3, 16.3], ['tile', F1, 11.15, 15.25, 11.3, 16.05], ['oak', F1, 11.15, 19.18, 11.3, 19.96], ['oak', RT, 9.0, 14.2, 10.9, 14.5]])
    quad(m, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], { cell: 0.2 });
  box('oak', 8.75, F1, 14.5, 11.15, F1 + 0.15, 15.2, { grain: 'x' }); floors.push({ r: [8.75, 14.5, 11.15, 15.2], y: F1 + 0.15 }, { r: [9.0, 14.2, 10.9, 14.5], y: RT }); // one broad step, then the raised sill of the terrace door
  // exposed ceiling beams, whitewashed like the reference
  for (const [x0, x1, up, zs] of [[3.55, 12.7, 0, [4.4, 5.5, 6.6]], [3.55, 7.4, 0, [15.4, 16.3, 17.2]], [3.55, 6.6, 1, [4.4, 5.5, 6.6]], [9.5, 12.7, 1, [5.3, 6.5]], [3.55, 7.4, 1, [17.1, 18.1, 19.1]], [11.3, 14.95, 1, [17.1, 18.1, 19.1]], [7.55, 11.15, 1, [15.1, 16.1, 17.1, 18.1, 19.1]]])
    for (const z of zs) box('beam', x0, (up ? C1 : C0) - 0.15, z - 0.075, x1, up ? C1 : C0, z + 0.075, { grain: 'x' });

  // ---------- stairs ----------
  { // unit A: along the north wall, climbing west
    const S = PLAN.stairA, rise = (F1 - F0) / S.n, go = 0.25, e = S.z1;
    for (let i = 0; i < S.n - 1; i++) { const x1 = S.x1 - i * go, x0 = x1 - go, y = F0 + (i + 1) * rise; box('oak', x0, y - 0.045, S.z0, x1 + 0.025, y, e, { grain: 'z' }); box('plaster', x0 - 0.004, Math.max(F0, y - rise - 0.06), S.z0, x1, y - 0.045, e); }
    box('plaster', S.x0, F1 - rise, S.z0, S.x0 + 0.02, F1 - 0.004, e); box('plaster', 7.6, F0, S.z0, S.x0, C0, e + 0.002);
    const line = x => F0 + (S.x1 - x) / go * rise - 0.02; const a = 7.78, b = 8.48, t = F0 + 1.72, side = (x0, x1, y0) => quad('plaster', [x0, y0, e + 0.004], [x1, y0, e + 0.004], [x1, line(x1), e + 0.004], [x0, line(x0), e + 0.004]); side(7.6, a, F0); side(a, b, t); side(b, S.x1 - 0.1, F0); // a..b = cupboard for the washing machine
    box('plaster', a - 0.08, F0, S.z0, a, t, e); box('plaster', a - 0.08, 0.05, S.z0, b + 0.03, F0 + 0.004, e + 0.01); box('plaster', a, F0, S.z0, b, t, S.z0 + 0.03); box('plaster', b, F0, S.z0, b + 0.03, t, e); box('plaster', a, t, S.z0, b, t + 0.03, e); box('joinery', a, F0 + 1.05, S.z0, b, F0 + 1.08, e - 0.08);
    box('joinery', a - 0.015, F0 + 0.02, e + 0.006, b + 0.015, t + 0.015, e + 0.028, { grain: 'y' }); cbox('black', b - 0.06, F0 + 0.95, e + 0.035, 0.015, 0.16, 0.02); // its door, closed
    solid(7.6, F0, e - 0.1, S.x1, 2.35, e); plan[0].walls.push([7.6, e - 0.1, a, e], [b, e - 0.1, S.x1 - 0.35, e]);
    const zr = e - 0.08; for (let i = 0; i < S.n - 1; i++) for (const k of [0.045, 0.128, 0.211]) { const x = S.x1 - i * go - k, y = F0 + (i + 1) * rise, t = Math.min(y + 0.94 + k * rise / go, C0 + 0.02); if (y < C0 - 0.1) cyl('black', x, y, zr, 0.008, 0.008, t - y, 6); } // bars on every step, up to the handrail or the edge of the upper floor
    beam('oak', [S.x1, F0 + rise + 0.95, zr], [S.x0, F1 + 0.95, zr], 0.05, 0.05); box('oak', S.x1 - 0.03, F0, zr - 0.03, S.x1 + 0.03, F0 + rise + 1.0, zr + 0.03, { grain: 'y' }); // handrail from the first step to the landing
    const zu = e + 0.03; for (let x = S.x0 + 0.08; x < S.rail; x += 0.095) cyl('black', x, F1, zu, 0.008, 0.008, 0.96, 6); box('oak', S.x0 - 0.03, F1 + 0.95, zu - 0.03, S.rail, F1 + 1.0, zu + 0.03, { grain: 'x' }); box('oak', S.x0 - 0.03, F1, zr - 0.03, S.x0 + 0.03, F1 + 1.0, zu + 0.03, { grain: 'y' }); // guard rail along the landing, joined to the handrail by one post
    solid(S.x0, 2.36, zr - 0.03, S.well, F1 + 1.0, e); solid(S.x0, F1, e, S.rail, F1 + 1.0, e + 0.06); solid(S.well, 0.9, zr - 0.03, S.x1, 2.2, e);
    floors.push({ r: [S.x0, S.z0, S.x1, S.z1], ramp: x => F0 + (S.x1 - x) / (S.x1 - S.x0) * (F1 - F0) });
  }
  { // shared stair to the roof terrace: along the north wall of the hall, climbing west, with cupboards below
    const S = PLAN.stairC, rise = (RT - F0) / S.n, go = 0.25, e = S.z1, xw = 6.05, at = x => F0 + (S.x1 - x) / go * rise;
    for (let i = 0; i < S.n - 1; i++) { const x1 = S.x1 - i * go, x0 = x1 - go, y = F0 + (i + 1) * rise, ze = x0 < xw - 0.01 ? 9.0 : e; box('oak', x0, y - 0.045, S.z0, x1 + 0.025, y, ze, { grain: 'z' }); box('plaster', x0, Math.max(F0, y - rise - 0.06), S.z0, x1, y - 0.045, ze); }
    quad('plaster', [xw - 0.02, F0, e + 0.004], [S.x1 - 0.1, F0, e + 0.004], [S.x1 - 0.1, at(S.x1 - 0.1) - 0.02, e + 0.004], [xw - 0.02, at(xw) - 0.02, e + 0.004]); // xw = where the guest toilet ends and the cupboards begin
    box('plaster', 3.55, 2.42, S.z0, xw - 0.1, 2.44, 9.0); box('joinery', 4.87, F0 + 0.01, 9.105, 5.66, F0 + 2.12, 9.15, { grain: 'y', cell: 0.3 }); box('black', 4.05, F0 + 2.13, 9.11, 5.7, F0 + 2.16, 9.16, { grain: 'x' }); box('black', 4.93, F0 + 0.95, 9.15, 4.95, F0 + 1.2, 9.175); solid(4.87, F0, 9.1, 5.66, F0 + 2.1, 9.15); // low ceiling and sliding door, standing open
    for (let i = 0; i < 3; i++) { const a = 6.12 + i * 0.72, y = at(a + 0.7) - 0.2; box('joinery', a, F0 + 0.06, e + 0.004, a + 0.7, y, e + 0.024, { grain: 'y' }); cbox('black', a + 0.62, F0 + Math.min(0.95, y - 0.45), e + 0.03, 0.015, 0.16, 0.02); }
    solid(xw, 0, e - 0.1, S.x1, 2.35, e); solid(S.x0, 2.36, e - 0.05, S.well, RT + 1, e + 0.05); plan[0].walls.push([xw, e - 0.1, S.x1 - 0.35, e]);
    const zr = e - 0.05; for (let i = 0; i < S.n - 1; i++) for (const k of [0.06, 0.185]) { const x = S.x1 - i * go - k, y = F0 + (i + 1) * rise, y0 = x < xw ? Math.max(y, HC) : y; cyl('black', x, y0, zr, 0.008, 0.008, y + 0.94 + k * rise / go - y0, 6); }
    beam('oak', [S.x1, F0 + rise + 0.95, zr], [S.x0, RT + 0.95, zr], 0.05, 0.05);
    floors.push({ r: [S.x0, S.z0, S.x1, S.z1], ramp: at });
  }
  { // unit B: between two walls, climbing south
    const S = PLAN.stairB, rise = (F1 - F0) / S.n, go = 0.25;
    for (let i = 0; i < S.n - 1; i++) { const z0 = S.z0 + i * go, y = F0 + (i + 1) * rise; box('oak', S.x0, y - 0.045, z0 - 0.025, S.x1, y, z0 + go, { grain: 'x' }); box('plaster', S.x0, Math.max(F0, y - rise - 0.06), z0, S.x1, y - 0.045, z0 + go); }
    box('plaster', S.x0, F1 - rise - 0.05, S.z1 - 0.02, S.x1, F1 - 0.004, S.z1); beam('oak', [S.x1 - 0.06, F0 + rise + 0.95, S.z0], [S.x1 - 0.06, F1 + 0.95, S.z1], 0.045, 0.045);
    for (const [a, b, back, t] of [[16.18, 16.88, 8.0, 0.48], [17.0, 18.3, 8.05, 0], [18.42, 19.92, 7.6, 2.0]]) { // linings of the garage niches; the middle one has a sloping ceiling
      const y = z => F0 + (t || (z - S.z0) * 0.75 - 0.25), f = 8.754;
      box('screed', back, 0.05, a, 8.75, F0 + 0.004, b, { cell: 0.3 }); quad('plaster', [back, F0, b], [back, F0, a], [back, y(a), a], [back, y(b), b]);
      quad('plaster', [back, F0, a], [f, F0, a], [f, y(a), a], [back, y(a), a]); quad('plaster', [f, F0, b], [back, F0, b], [back, y(b), b], [f, y(b), b]); quad('plaster', [back, y(a), a], [f, y(a), a], [f, y(b), b], [back, y(b), b]);
    }
    const skin = (z0, z1, y0, y1) => quad('plaster', [8.754, y1, z1 + 0.004], [8.754, y0, z0 - 0.004], [8.754, C0, z0 - 0.004], [8.754, C0, z1 + 0.004]); // smooth plaster around the niches, and on the stair side of the same wall
    skin(14.5, 16.18, F0, F0); skin(16.18, 16.88, F0 + 0.48, F0 + 0.48); skin(16.88, 17.0, F0, F0); skin(17.0, 18.3, F0 + 0.95, F0 + 1.925); skin(18.3, 18.42, F0, F0); skin(18.42, 19.92, F0 + 2, F0 + 2); skin(19.92, 20.0, F0, F0);
    quad('plaster', [8.596, F0, 14.5], [8.596, F0, S.z0], [8.596, C0, S.z0], [8.596, C0, 14.5]); quad('plaster', [8.596, F0, S.z0], [8.596, C0 - 0.004, 19.0], [8.596, C0, 19.0], [8.596, C0, S.z0]);
    floors.push({ r: [S.x0, S.z0, S.x1, S.z1], ramp: (x, z) => F0 + (z - S.z0) / (S.z1 - S.z0) * (F1 - F0) });
  }

  // ---------- roofs ----------
  const tm = Math.tan(PLAN.pitch * Math.PI / 180), sb = PLAN.south, th = 0.17;
  const roof = (h, polys, under) => polys.forEach(P => { // polygons given as [x, z, distance in from the wall line]
    const up = P.map(p => [p[0], h.y + p[2] * h.t + th, p[1]]), dn = P.map(p => [p[0], h.y + p[2] * h.t, p[1]]); if (up.length === 3) { up.push(up[2]); dn.push(dn[2]); }
    quad('shingle', ...up, { cell: 0.4 }); quad(under || 'boards', dn[1], dn[0], dn[3], dn[2], { cell: 0.22 });
  });
  const edge = (h, x0, z0, x1, z1) => { const y = h.y - 0.5 * h.t; x0 === x1 ? box('trim', x0 - 0.025, y - 0.03, Math.min(z0, z1), x0 + 0.025, y + th + 0.02, Math.max(z0, z1)) : box('trim', Math.min(x0, x1) - 0.025, y - 0.03, z0 - 0.025, Math.max(x0, x1) + 0.025, y + th + 0.02, z0 + 0.025); };
  const Mr = { y: PLAN.plate, t: tm };
  { // living hall: flat roof carrying the terrace, two steps above the upper floors. Slab, falls and waterproofing are inside the 30 cm.
    const S = PLAN.stairC, parts = [[3.25, 9.1, 15.25, 14.2], [3.25, 8.0, S.x0, 9.1], [S.well, 8.0, 15.25, 9.1]];
    for (const q of parts) { box('plaster', q[0], HC + 0.004, q[1], q[2], RT - 0.05, q[3], { cell: 0.4 }); box('stone', q[0], RT - 0.05, q[1], q[2], RT, q[3], { cell: 0.22 }); floors.push({ r: q, y: RT }); quad('boards', [q[0], HC, q[1]], [q[2], HC, q[1]], [q[2], HC, q[3]], [q[0], HC, q[3]], { cell: 0.22 }); }
    box('plaster', 13.0, HC, 7.7, 15.25, RT, 8.0);
    for (const x of [3.95, 5.0, 6.05, 7.1, 8.15, 9.2, 10.25, 11.3, 12.35, 13.4, 14.4]) box('beam', x - 0.07, HC - 0.26, x > S.x0 && x < S.well ? 9.1 : 8.0, x + 0.07, HC, 14.2, { grain: 'z' });
    box('beam', S.x0 - 0.07, HC - 0.26, 9.1, S.well + 0.07, HC + 0.01, 9.22, { grain: 'x' });
    box('zinc', 3.72, 5.55, 8.0, 8.38, 5.62, 9.28);                                                    // roof of the stair house, tucked under the eaves
    const wallTop = (...q) => { box('plaster', q[0], RT, q[1], q[2], RT + 1.1, q[3]); box('stone', q[0] - 0.03, RT + 1.1, q[1] - 0.03, q[2] + 0.03, RT + 1.14, q[3] + 0.03); solid(q[0], RT, q[1], q[2], RT + 1.14, q[3]); plan[1].walls.push(q); };
    wallTop(15.13, 7.7, 15.25, 14.2); wallTop(13.0, 7.7, 15.13, 7.82);                                   // solid towards the street
    for (let i = 0; i < 5; i++) { const a = 8.02 + i * 1.232; box('glass', 3.3, RT + 0.05, a + 0.03, 3.312, RT + 1.4, a + 1.2, { cell: 4 }); box('black', 3.285, RT, a - 0.02, 3.325, RT + 1.42, a + 0.02); }
    box('black', 3.285, RT, 14.16, 3.325, RT + 1.42, 14.2); box('black', 3.285, RT + 1.4, 8.0, 3.325, RT + 1.43, 14.2); solid(3.25, RT, 8.0, 3.35, RT + 1.43, 14.2); plan[1].walls.push([3.28, 8.0, 3.33, 14.2]); // glass towards the sea, 1.4 m high against the wind
  }
  // north wing: hipped all round
  roof(Mr, [[[13.5, 2.5, -.5], [2.75, 2.5, -.5], [5.75, 5.5, 2.5], [10.5, 5.5, 2.5]], [[2.75, 2.5, -.5], [2.75, 8.5, -.5], [5.75, 5.5, 2.5]], [[2.75, 8.5, -.5], [13.5, 8.5, -.5], [10.5, 5.5, 2.5], [5.75, 5.5, 2.5]], [[13.5, 8.5, -.5], [13.5, 2.5, -.5], [10.5, 5.5, 2.5]]]);
  // south wing: the same hipped shape and pitch. Its south eave stops at the border, with a gutter inside the wall line, so nothing hangs over or drains to the neighbour.
  const zr = (14.2 + sb) / 2, dr = zr - 14.2, r0 = 3.25 + dr, r1 = 15.25 - dr; // ridge line
  roof(Mr, [[[15.75, 13.7, -.5], [2.75, 13.7, -.5], [r0, zr, dr], [r1, zr, dr]], [[2.75, 13.7, -.5], [2.75, sb, -.5], [3.25, sb, 0], [r0, zr, dr]], [[3.25, sb, 0], [15.25, sb, 0], [r1, zr, dr], [r0, zr, dr]], [[15.75, sb, -.5], [15.75, 13.7, -.5], [r1, zr, dr], [15.25, sb, 0]]]);
  box('trim', 3.25, PLAN.plate - 0.01, sb - 0.04, 15.25, PLAN.plate + th + 0.09, sb, { grain: 'x' }); box('zinc', 3.25, PLAN.plate + th, sb - 0.17, 15.25, PLAN.plate + th + 0.055, sb - 0.04, { grain: 'x' });
  for (const [a, b] of [[2.75, 3.25], [15.75, 15.25]]) beam('trim', [a, PLAN.plate - 0.5 * tm + th / 2, sb - 0.031], [b, PLAN.plate + th / 2, sb - 0.031], 0.06, th + 0.05);
  for (const e of [[2.75, 2.5, 13.5, 2.5], [2.75, 8.5, 13.5, 8.5], [2.75, 2.5, 2.75, 8.5], [13.5, 2.5, 13.5, 8.5], [2.75, 13.7, 15.75, 13.7], [2.75, 13.7, 2.75, sb], [15.75, 13.7, 15.75, sb]]) edge(Mr, ...e);
  const cap = (h, a, b, w) => beam('zinc', [a[0], h.y + a[2] * h.t + th, a[1]], [b[0], h.y + b[2] * h.t + th, b[1]], w || 0.16, 0.05, -0.035);
  for (const [a, b] of [[[2.75, 2.5, -.5], [5.75, 5.5, 2.5]], [[2.75, 8.5, -.5], [5.75, 5.5, 2.5]], [[13.5, 2.5, -.5], [10.5, 5.5, 2.5]], [[13.5, 8.5, -.5], [10.5, 5.5, 2.5]], [[5.75, 5.5, 2.5], [10.5, 5.5, 2.5]], [[2.75, 13.7, -.5], [r0, zr, dr]], [[15.75, 13.7, -.5], [r1, zr, dr]], [[3.4, sb - .15, .15], [r0, zr, dr]], [[15.1, sb - .15, .15], [r1, zr, dr]], [[r0, zr, dr], [r1, zr, dr]]]) cap(Mr, a, b);
  // rafter tails under the eaves
  const tail = (h, x, z, dx, dz) => beam('beam', [x + dx * 0.47, h.y - 0.47 * h.t, z + dz * 0.47], [x - dx * 0.05, h.y + 0.05 * h.t, z - dz * 0.05], 0.07, 0.11);
  for (let x = 3.5; x < 13; x += 0.7) { tail(Mr, x, 3.0, 0, -1); tail(Mr, x, 8.0, 0, 1); } for (let z = 3.25; z < 7.9; z += 0.7) { tail(Mr, 3.25, z, -1, 0); tail(Mr, 13.0, z, 1, 0); }
  for (let x = 3.5; x < 15.2; x += 0.7) tail(Mr, x, 14.2, 0, -1); for (let z = 14.5; z < 20.2; z += 0.7) { tail(Mr, 3.25, z, -1, 0); tail(Mr, 15.25, z, 1, 0); }
  // ---------- one balcony on the beach end of each wing ----------
  for (const [za, zb] of [[3.2, 7.9], [14.3, 19.7]]) {
    const y = F1 - 0.02; box('deck', 1.85, F1 - 0.06, za, 3.25, y, zb, { grain: 'z' }); box('slat', 1.85, F1 - 0.24, za, 1.97, F1 - 0.06, zb, { grain: 'z' });
    for (let z = za + 0.06; z < zb; z += 0.6) box('slat', 1.97, F1 - 0.2, z - 0.04, 3.25, F1 - 0.06, z + 0.04, { grain: 'x' });
    for (const z of [za + 0.08, zb - 0.08]) { box('slat', 1.85, 0.13, z - 0.07, 1.99, F1 - 0.24, z + 0.07, { grain: 'y' }); solid(1.85, 0, z - 0.07, 1.99, F1 - 0.24, z + 0.07); }
    const r = (x0, z0, x1, z1) => { box('slat', x0, y + 1.0, z0, x1, y + 1.05, z1, { grain: x1 - x0 > z1 - z0 ? 'x' : 'z' }); solid(x0, y, z0, x1, y + 1.05, z1); };
    r(1.86, za, 1.93, zb); r(1.93, za, 3.25, za + 0.07); r(1.93, zb - 0.07, 3.25, zb);
    for (const z of [za + 0.05, (za + zb) / 2, zb - 0.05]) box('slat', 1.86, y, z - 0.035, 1.93, y + 1.0, z + 0.035, { grain: 'y' });
    box('glass', 1.89, y + 0.06, za + 0.1, 1.9, y + 0.97, zb - 0.1, { cell: 5 }); for (const z of [za + 0.03, zb - 0.04]) box('glass', 1.95, y + 0.06, z, 3.23, y + 0.97, z + 0.01, { cell: 5 });
    floors.push({ r: [1.85, za, 3.25, zb], y });
  }
  // shutters on the street and north windows
  const shut = (ax, p, s, a, w, y0, y1) => { const n = Math.floor((y1 - y0) / 0.07); const put = (m, a0, a1, b0, b1, o0, o1) => { const q = [p + s * o0, p + s * o1].sort((x, y) => x - y); ax === 'x' ? box(m, a0, b0, q[0], a1, b1, q[1]) : box(m, q[0], b0, a0, q[1], b1, a1); };
    put('slat', a, a + 0.06, y0, y1, 0.01, 0.045); put('slat', a + w - 0.06, a + w, y0, y1, 0.01, 0.045); for (let i = 0; i < n; i++) put('slat', a + 0.06, a + w - 0.06, y0 + i * 0.07, y0 + i * 0.07 + 0.055, 0.012, 0.036); };
  for (const [a, w] of [[17.25, 1.8]]) for (const e of [a - 0.56, a + w + 0.02]) shut('z', 15.25, 1, e, 0.54, F1 + 0.8, F1 + 2.3);
  for (const e of [3.92, 6.12]) shut('z', 13.0, 1, e, 0.55, F1 + 0.8, F1 + 2.3);
  // porches: the shared front door, and unit A's own
  for (const [x, z0] of [[15.25, 8.0], [13.0, 5.4]]) {
    const z1 = z0 + 1.85; for (const z of [z0, z1 - 0.12]) { box('slat', x, 2.5, z, x + 1.2, 2.62, z + 0.12, { grain: 'x' }); box('slat', x + 1.05, 0.02, z, x + 1.17, 2.5, z + 0.12, { grain: 'y' }); solid(x + 1.05, 0, z, x + 1.17, 2.5, z + 0.12); }
    for (let z = z0 + 0.06; z < z1; z += 0.19) box('slat', x, 2.62, z - 0.03, x + 1.25, 2.7, z + 0.03, { grain: 'x' });
  }
  return { plan, rooms, floors, lamps };
}
if (typeof module !== 'undefined') module.exports = { PLAN, buildHouse };
