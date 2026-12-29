/* Erf 3555, Swakopmund: option 3, two private wings joined by one shared living hall that opens to the sea, with a roof terrace on top of the hall. Furniture is in interior.js.
   PLAN holds the main dimensions. F0 / F1 = finished floor levels, heights above natural ground. */
const PLAN = { F0: 0.15, F1: 3.15, C0: 2.85, C1: 5.75, plate: 5.85, pitch: 17, south: 20.3, HC: 3.15, RT: 3.6, DK: 3.15, // DK = gym deck on the garage. HC = hall ceiling, RT = roof terrace floor. The 45 cm between them holds ceiling boards, slab, insulation, falls, waterproofing and paving on pads
  stairU: { x0: 15.25, xu: 16.119, xf: 16.25, xl: 18.669, xe: 19.66, z0: 12.1, zm: 13.1, z1: 14.2, y0: 0.04, nu: 10, nl: 8, g: 0.255 }, // outside stair: top landing x0 to xu, where the gym deck is entered, upper flight xu to xl with nu treads, landing xl to xe, lower flight with nl treads back from xl; the store starts at xf
 
  stairA: { x0: 7.7, x1: 11.45, z0: 3.3, z1: 4.25, n: 16, well: 10.95, rail: 9.35 }, stairB: { x0: 7.55, x1: 8.6, z0: 15.4, z1: 19.15, n: 16 } };
/* Unit B = south wing, the main home. Unit A = north wing, the small guest home. S = shared by both. */
function buildHouse(B) {
  const { F0, F1, C0, C1, HC, RT } = PLAN, { box, cbox, quad, beam, cyl, solid } = B;
  const wires = (x0, z0, x1, z1, y, h) => { for (let t = 0.09; t < h - 0.05; t += 0.09) box('steel', x0 - (x0 === x1 ? 0.003 : 0), y + t, z0 - (z0 === z1 ? 0.003 : 0), x1 + (x0 === x1 ? 0.003 : 0), y + t + 0.006, z1 + (z0 === z1 ? 0.003 : 0), { cell: 0.6 }); }; // stainless wires of a railing, 9 cm apart
  const br = {
x: [3.25, 3.55, 4.855, 6.345, 6.6, 6.75, 7.4, 7.55, 8.6, 8.75, 9, 9.15, 9.35, 9.5, 10.7, 10.95, 11.1, 11.15, 11.25, 11.3, 11.4, 12.7, 12.9, 13, 13.05, 14.95, 15.25, 20.45, 20.75],
    z: [3, 3.3, 4.25, 4.4, 5.3, 5.45, 6.4, 6.5, 7.7, 8.0, 13.1, 14.2, 14.5, 16.15, 16.3, 16.88, 17, 18.2, 18.35, 20, 20.3], y: [F0, C0, F1, RT, C1]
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
      seg(c, s, y0, y1); if (o.sill) seg(s - 0.004, e + 0.004, y0, lo); else if (lo - y0 > 0.01) seg(s, e, y0, lo - 0.006); seg(s - 0.004, e + 0.004, hi, y1); // overlaps the wall beside it by 4 mm, and stays just under the floor finish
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
      if (o.shut) { // sound door, closed: thick solid leaf on seals and a drop-down threshold, lever and lock on both sides
        const a = s + f, b = e - f, q = o.hinge ? [a + 0.05, a + 0.17] : [b - 0.17, b - 0.05]; put('joinery', a, b, lo + 0.012, hi - f, 0.09, 0, G); put('black', a, b, lo, lo + 0.012, 0.07);
        for (const t of [-1, 1]) { put('black', a, a + 0.006, lo, hi - f, 0.004, t * 0.047); put('black', b - 0.006, b, lo, hi - f, 0.004, t * 0.047); put('black', a, b, hi - f - 0.006, hi - f, 0.004, t * 0.047);
          for (const [y0, y1] of [[lo + 0.16, lo + 0.86], [lo + 1.22, hi - 0.2]]) put('joinery', a + 0.12, b - 0.12, y0, y1, 0.012, t * 0.048, G);
          put('black', ...q, lo + 1.03, lo + 1.05, 0.02, t * 0.085); const c = o.hinge ? q[0] : q[1]; put('black', c - 0.025, c + 0.025, lo + 0.9, lo + 1.09, 0.008, t * 0.049); put('black', c - 0.01, c + 0.01, lo + 1.03, lo + 1.05, 0.04, t * 0.065); put('brass', c - 0.014, c + 0.014, lo + 0.93, lo + 0.96, 0.014, t * 0.053); }
        block(s, e); return;
      }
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
      if (o.solo) { // no sidelight: leaf hinged at the high end, standing open against the wall there
        const x1 = p0 - 0.02, z1 = e - f, z0 = z1 - 0.055; box('slat', x1 - w, lo + 0.012, z0, x1, y1, z1, G); for (let i = 1; i < 6; i++) box('black', x1 - w + i * w / 6 - 0.004, lo + 0.05, z0 - 0.002, x1 - w + i * w / 6 + 0.004, y1 - 0.05, z0 + 0.001);
        box('black', x1 - w + 0.08, lo + 0.75, z0 - 0.045, x1 - w + 0.11, lo + 1.35, z0); return;
      }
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
  wall('x', 7.7, 8.0, 3.55, 12.7, 0, F1, 0, [Object.assign(D(10.3, 0, 1, 0.8), { shut: 1 }), D(11.3, 0, -1, 0.7)]);
  wall('z', 12.7, 13.0, 3.0, 8.0, 0, F1, 0, [{ a: 3.45, w: 0.75, sill: 0.95, h: 1.3, t: 'win', n: 1, ny: 3 }, { a: 5.15, w: 1.15, h: 2.3, t: 'front', solo: 1 }, { a: 6.75, w: 0.7, sill: 1.6, h: 0.65, t: 'win', n: 1, ny: 1 }]);
  // guest toilet: set into the corner of the north wing and entered from the hall, so the hall itself stays open from the entrance to the sea
  wall('x', 6.4, 6.5, 11.15, 12.7, 0, C0, 0, []);
  wall('z', 11.15, 11.25, 6.5, 7.7, 0, C0, 0, []);
  // ---- ground floor: shared hall ----
  wall('z', 3.25, 3.55, 8.0, 14.2, 0, HC, 0, [{ a: 8.25, w: 0.7, sill: 0.45, h: 2.15, t: 'win', n: 1, ny: 3, out: -1 }, { a: 9.3, w: 4.7, h: 2.6, t: 'slide', n: 4, stack: { 1: 0, 2: 3 } }]);
  wall('z', 14.95, 15.25, 7.7, 14.2, 0, HC, 0, [{ a: 8.2, w: 1.45, h: 2.3, t: 'front' }, { a: 10.0, w: 2.6, sill: 0.95, h: 1.4, t: 'win', n: 3, nx: 1, ny: 3 }]);
  wall('x', 7.7, 8.0, 13.0, 14.95, 0, HC, 0, []);
  // ---- ground floor: unit B, south wing, and garage ----
  wall('z', 3.25, 3.55, 14.2, 20.3, 0, F1, 0, [{ a: 14.9, w: 2.3, h: 2.4, t: 'slide', n: 2, stack: { 1: 0 } }, { a: 18.55, w: 1.0, sill: 1.25, h: 1.05, t: 'win', n: 2, ny: 2, out: -1 }]);
  wall('x', 14.2, 14.5, 3.55, 14.95, 0, F1, 0, [{ a: 7.55, w: 1.05, h: 2.5, t: 'open' }, D(9.2, 0, 1, 0.75)]);
  wall('z', 14.95, 15.25, 14.2, 20.3, 0, F1, 0, [{ a: 14.5, w: 5.5, h: 2.35, t: 'open' }]); // a steel beam over the full width carries the upstairs street wall
  const GP = 2.7; // top of the garage extension's walls and its ceiling, 15 cm lower than under the wing
  wall('x', 14.2, 14.5, 15.2, 20.45, 0, GP, 0, [D(15.35, 0, -1, 0.85)]); wall('x', 20.0, 20.3, 15.25, 20.45, 0, GP, 0, []); wall('z', 20.45, 20.75, 14.2, 20.3, 0, GP, 0, [{ a: 14.8, w: 4.9, sill: -0.1, h: 2.5, t: 'garage' }]); // garage extension to the street
  wall('x', 20.0, 20.3, 3.55, 14.95, 0, F1, 0, []); // south wall on the erf border: solid, no openings
  wall('z', 7.4, 7.55, 14.5, 20.0, 0, C0, 0, [D(14.56, 0, -1, 0.8)]);
  wall('x', 16.88, 17.0, 8.75, 13.05, 0, C0, 0, [D(9.15, 1, -1, 0.85)]); wall('z', 12.9, 13.05, 14.5, 16.88, 0, C0, 0, [D(15.95, 1, 1, 0.85)]); wall('z', 11.3, 11.4, 14.5, 16.88, 0, C0, 0, []); // pantry in the corner of the garage beside the kitchen, and a utility room behind it, entered from the garage
  // niches from the garage into the space under unit B's stair: low cubby, washing machine and dryer (its top steps up with the stair), tall storage
  const nicheTop = i => i * (F1 - F0) / PLAN.stairB.n - 0.06; // clear height under step i
  wall('z', 8.6, 8.75, 14.5, 20.0, 0, C0, 0, [[16.18, 16.88, 0.48], [17.0, 17.15, nicheTop(6)], ...[7, 8, 9, 10].map(i => [15.4 + i * 0.25, 15.65 + i * 0.25, nicheTop(i)]), [18.15, 18.3, nicheTop(11)], [18.42, 19.92, 2.0]].map(([a, b, h]) => ({ a, w: b - a, h, t: 'open' })));
  solid(8.6, F0, 16.1, 8.75, 2.2, 20.0);
  wall('x', 18.2, 18.35, 3.55, 7.4, 0, C0, 0, [{ a: 4.95, w: 0.8, h: 2.1, t: 'open' }]);
  box('joinery', 4.09, F0 + 0.01, 18.145, 4.93, F0 + 2.12, 18.195, { grain: 'y', cell: 0.3 }); box('black', 4.06, F0 + 2.13, 18.14, 5.78, F0 + 2.16, 18.19, { grain: 'x' }); box('black', 4.85, F0 + 0.95, 18.12, 4.87, F0 + 1.2, 18.145); solid(4.09, F0, 18.14, 4.93, F0 + 2.1, 18.2); plan[0].walls.push([4.09, 18.14, 4.93, 18.18]); // sliding bathroom door on the bedroom side, standing open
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
  wall('x', 20.0, 20.3, 3.55, 14.95, F1, PLAN.plate, 1, [{ a: 7.55, w: 3.4, sill: 1.575, h: 0.675, t: 'win', n: 3, ny: 1, out: -1 }]); // one long fixed window across stair and hallway, flush with the border
  wall('z', 7.4, 7.55, 14.5, 20.0, F1, C1, 1, [D(19.18, 1, -1, 0.78)]);
  box('plaster', 8.6, F1, 14.5, 8.75, F1 + 1.06, 19.15); box('oak', 8.58, F1 + 1.06, 14.5, 8.77, F1 + 1.1, 19.17, { grain: 'z' }); solid(8.6, F1, 14.5, 8.75, F1 + 1.1, 19.15); plan[1].rails = [[8.6, 14.5, 8.75, 19.15]]; // solid balustrade, 1.10 m: stair and hallway are one space
  wall('x', 16.15, 16.3, 3.55, 7.4, F1, C1, 1, [D(6.5, 1, 1, 0.8)]);
  wall('x', 16.15, 16.3, 11.1, 14.95, F1, C1, 1, []);
  wall('z', 10.95, 11.1, 14.5, 20.0, F1, C1, 1, [D(15.25, 1, 1, 0.8), D(19.18, 1, 1, 0.78)]);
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
  room('S', 0, 'Living hall', [[3.55, H0, 14.95, H1]], 'floor', null, [13.7, 12.75], 287, 'Kitchen, dining and living around the fireplace, open to the sea');
  room('S', 0, 'Guest toilet', [[11.25, 6.5, 12.7, 7.7]], 'tile', null, [11.65, 7.3], 75, 'Behind the side wall of the hall, with its own window');
  room('S', 0, 'Garage', [[13.05, 14.5, 19.5, 20.0], [8.75, 17.0, 13.05, 20.0]], 'screed', 'plaster', [14.3, 15.7], 118, 'Room for a large pickup and two smaller SUVs, with washer, dryer and storage under the stair');
  { const R = rooms[rooms.length - 1]; R.rects.push([19.5, 14.5, 20.45, 20.0]); R.area = 11.7 * 5.5 - 4.3 * 2.5; quad('screed', [19.5, F0, 20.0], [20.4, 0.05, 20.0], [20.4, 0.05, 14.5], [19.5, F0, 14.5], { cell: 0.2 }); quad('screed', [20.4, 0.055, 20.0], [20.88, 0.05, 20.0], [20.88, 0.05, 14.5], [20.4, 0.055, 14.5], { cell: 0.2 }); // the last metre slopes down to the street
    floors.push({ r: [14.95, 14.2, 19.5, 20.3], y: F0 }, { r: [19.5, 14.5, 20.88, 20.0], ramp: x => Math.max(0.05, F0 - (x - 19.5) / 0.9 * 0.1) }); quad('screed', [15.35, F0, 14.5], [16.2, F0, 14.5], [16.2, F0, 14.2], [15.35, F0, 14.2], { cell: 0.2 }); }
  room('S', 0, 'Pantry', [[8.75, 14.5, 11.3, 16.88]], 'tile', 'plaster', [9.55, 16.0], 62, 'Between kitchen and garage, with a second fridge, worktop and shelves');
  room('S', 0, 'Utility room', [[11.4, 14.5, 12.9, 16.88]], 'screed', 'plaster', [12.6, 16.55], 318, 'Main switchboard, internet, and hot water for unit B and the kitchen');
  room('B', 0, 'Lobby and stairs', [[7.55, 14.5, 8.6, 15.4]], 'floor', null, [8.07, 14.95], 180, 'Open to the living hall');
  room('B', 0, 'Garden bedroom', [[3.55, 14.5, 7.4, 18.2]], 'floor', 'boards', [6.9, 15.1], 238, 'Steps out to the beach terrace');
  room('B', 0, 'Garden bathroom', [[3.55, 18.35, 7.4, 20.0]], 'tile', 'plaster', [5.35, 18.75], 115, 'En suite, with a window to the sea');
  room('B', 1, 'Landing', [[7.55, 19.15, 8.6, 20.0]], 'oak', null, [8.07, 19.55], 75, 'Open to the hallway, with a long window');
  room('B', 1, 'Sea bedroom', [[3.55, 16.3, 7.4, 20.0]], 'oak', 'boards', [6.95, 17.6], 245, 'Sea view and private balcony');
  room('B', 1, 'Sea bathroom', [[3.55, 14.5, 7.4, 16.15]], 'tile', 'plaster', [6.7, 15.7], 292, 'En suite, with a walk-in shower and a high window to the sea');
  room('B', 1, 'Street bedroom', [[11.1, 16.3, 14.95, 20.0]], 'oak', 'boards', [11.55, 17.6], 115, 'Morning sun, with the bathroom across the hallway');
  room('B', 1, 'Street bathroom', [[11.1, 14.5, 14.95, 16.15]], 'tile', 'plaster', [11.8, 15.7], 68, 'Entered from the hallway, with a walk-in shower and a high window');
  room('B', 1, 'Hallway', [[8.75, 14.5, 10.95, 20.0]], 'oak', 'boards', [9.7, 15.9], 178, 'Open to the stairs, leads to the roof terrace');
  room('A', 0, 'Small living kitchen', [[3.55, 3.3, 7.6, 7.7], [7.6, 4.25, 10.1, 7.7]], 'floor', 'boards', [10.6, 6.0], 272, 'TV wall, table for four, opens to the sea and to the lawn');
  room('A', 0, 'Entrance', [[10.1, 4.25, 12.7, 6.4], [10.1, 6.4, 11.15, 7.7], [11.45, 3.3, 12.7, 4.25]], 'floor', 'boards', [10.9, 5.9], 60, 'Own front door, with a bench for sandy shoes');
  room('A', 1, 'Landing', [[6.75, 3.3, 7.7, 5.3], [7.7, 4.25, 9.35, 5.3]], 'oak', 'boards', [9.0, 4.85], 275, 'Window over the stairs');
  room('A', 1, 'Sea bedroom', [[3.55, 3.3, 6.6, 7.7]], 'oak', 'boards', [6.15, 5.3], 262, 'Sea view and private balcony');
  room('A', 1, 'Bathroom', [[6.75, 5.45, 9.35, 7.7]], 'tile', 'plaster', [8.6, 5.9], 235, 'Between the two bedrooms');
  room('A', 1, 'Palm bedroom', [[9.5, 4.4, 12.7, 7.7], [11.1, 3.3, 12.7, 4.4]], 'oak', 'boards', [9.95, 4.8], 118, 'Morning sun, looking onto the palm');
  rooms.push({ unit: 'S', lv: 1, out: 1, y: RT, name: 'Roof terrace', rects: [[3.35, H0, 15.13, H1]], area: 11.78 * 6.2, at: [12.9, 9.4], yaw: 248, note: 'Firepit, braai and sea view, reached by the outside stair or from the upstairs hallway of unit B' });
  quad('boards', [7.69, C1, 3.29], [10.96, C1, 3.29], [10.96, C1, 4.26], [7.69, C1, 4.26]); quad('boards', [7.54, C1, 14.488], [8.738, C1, 14.488], [8.738, C1, 20.012], [7.54, C1, 20.012]); // over the stairwells
  // door thresholds and wall openings through the floor finish
  for (const [m, y, x0, z0, x1, z1] of [['floor', F0, 3.25, 4.1, 3.55, 6.7], ['floor', F0, 10.3, 7.7, 11.1, 8.0], ['tile', F0, 11.3, 7.7, 12.0, 8.0], ['floor', F0, 12.7, 5.15, 13.0, 6.3], ['floor', F0, 6.0, 3.0, 7.5, 3.3], ['floor', F0, 3.25, 9.3, 3.55, 14.0], ['floor', F0, 14.95, 8.2, 15.25, 9.65], ['floor', F0, 3.25, 14.9, 3.55, 17.2], ['floor', F0, 7.55, 14.2, 8.6, 14.5], ['tile', F0, 9.2, 14.2, 9.95, 14.5], ['tile', F0, 9.15, 16.88, 10.0, 17.0], ['screed', F0, 12.9, 15.95, 13.05, 16.8], ['floor', F0, 7.4, 14.56, 7.55, 15.36], ['tile', F0, 4.95, 18.2, 5.75, 18.35],
    ['oak', F1, 3.25, 4.75, 3.55, 6.95], ['oak', F1, 6.6, 4.42, 6.75, 5.27], ['tile', F1, 8.3, 5.3, 9.1, 5.45], ['oak', F1, 9.35, 4.42, 9.5, 5.27], ['oak', F1, 3.25, 17.0, 3.55, 19.4], ['oak', F1, 7.4, 19.18, 7.55, 19.96], ['oak', F1, 8.6, 19.15, 8.75, 20.0], ['tile', F1, 6.5, 16.15, 7.3, 16.3], ['tile', F1, 10.95, 15.25, 11.1, 16.05], ['oak', F1, 10.95, 19.18, 11.1, 19.96], ['oak', RT, 9.0, 14.2, 10.9, 14.5]])
    quad(m, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], { cell: 0.2 });
  box('oak', 8.75, F1, 14.5, 10.95, F1 + 0.15, 15.2, { grain: 'x' }); box('oak', 8.75, F1 + 0.15, 14.5, 10.95, F1 + 0.3, 14.85, { grain: 'x' }); floors.push({ r: [8.75, 14.5, 10.95, 15.2], y: F1 + 0.15 }, { r: [8.75, 14.5, 10.95, 14.85], y: F1 + 0.3 }, { r: [9.0, 14.2, 10.9, 14.5], y: RT }); // two steps, then the sill of the terrace door
  // exposed ceiling beams, whitewashed like the reference
  for (const [x0, x1, up, zs] of [[3.55, 12.7, 0, [4.4, 5.5, 6.6]], [3.55, 7.4, 0, [15.4, 16.3, 17.2]], [3.55, 6.6, 1, [4.4, 5.5, 6.6]], [9.5, 12.7, 1, [5.3, 6.5]], [3.55, 7.4, 1, [17.1, 18.1, 19.1]], [11.1, 14.95, 1, [17.1, 18.1, 19.1]], [7.55, 10.95, 1, [15.1, 16.1, 17.1, 18.1, 19.1]]])
    for (const z of zs) box('beam', x0, (up ? C1 : C0) - 0.15, z - 0.075, x1, up ? C1 : C0, z + 0.075, { grain: 'x' });

  // ---------- stairs ----------
  { // unit A: along the north wall, climbing west
    const S = PLAN.stairA, rise = (F1 - F0) / S.n, go = 0.25, e = S.z1;
    for (let i = 0; i < S.n - 1; i++) { const x1 = S.x1 - i * go, x0 = x1 - go, y = F0 + (i + 1) * rise; box('oak', x0, y - 0.045, S.z0, x1 + 0.025, y, e, { grain: 'z' }); box('plaster', x0 - 0.004, Math.max(F0, y - rise - 0.06), S.z0, x1, y - 0.045, e); }
    box('plaster', S.x0, F1 - rise, S.z0, S.x0 + 0.02, F1 - 0.004, e); box('plaster', 7.6, F0, S.z0, S.x0, C0, e + 0.002);
    const line = x => F0 + (S.x1 - x) / go * rise - 0.02; const a = 7.78, b = 8.48, t = F0 + 1.72, side = (x0, x1, y0) => quad('plaster', [x0, y0, e + 0.004], [x1, y0, e + 0.004], [x1, line(x1), e + 0.004], [x0, line(x0), e + 0.004]); side(7.6, a, F0); side(a, b, t); side(b, S.x1 - 0.1, F0); // a..b = cupboard with unit A's geyser
    box('plaster', a - 0.08, F0, S.z0, a, t, e); box('plaster', a - 0.08, 0.05, S.z0, b + 0.03, F0 + 0.004, e + 0.01); box('plaster', a, F0, S.z0, b, t, S.z0 + 0.03); box('plaster', b, F0, S.z0, b + 0.03, t, e); box('plaster', a, t, S.z0, b, t + 0.03, e); cyl('white', 8.13, F0 + 0.12, 3.64, 0.27, 0.27, 1.3, 28); box('zinc', 7.83, F0 + 0.04, 3.35, 8.43, F0 + 0.1, 3.95); // unit A's geyser on a drip tray, 150 l
    box('joinery', a - 0.015, F0 + 0.02, e + 0.006, b + 0.015, t + 0.015, e + 0.028, { grain: 'y' }); cbox('black', b - 0.06, F0 + 0.95, e + 0.035, 0.015, 0.16, 0.02); // its door, closed
    solid(7.6, F0, e - 0.1, S.x1, 2.35, e); plan[0].walls.push([7.6, e - 0.1, a, e], [b, e - 0.1, S.x1 - 0.35, e]);
    const zr = e - 0.08; for (let i = 0; i < S.n - 1; i++) for (const k of [0.045, 0.128, 0.211]) { const x = S.x1 - i * go - k, y = F0 + (i + 1) * rise, t = Math.min(y + 0.94 + k * rise / go, C0 + 0.02); if (y < C0 - 0.1) cyl('black', x, y, zr, 0.008, 0.008, t - y, 6); } // bars on every step, up to the handrail or the edge of the upper floor
    beam('oak', [S.x1, F0 + rise + 0.95, zr], [S.x0, F1 + 0.95, zr], 0.05, 0.05); box('oak', S.x1 - 0.03, F0, zr - 0.03, S.x1 + 0.03, F0 + rise + 1.0, zr + 0.03, { grain: 'y' }); // handrail from the first step to the landing
    const zu = e + 0.03; for (let x = S.x0 + 0.08; x < S.rail; x += 0.095) cyl('black', x, F1, zu, 0.008, 0.008, 0.96, 6); box('oak', S.x0 - 0.03, F1 + 0.95, zu - 0.03, S.rail, F1 + 1.0, zu + 0.03, { grain: 'x' }); box('oak', S.x0 - 0.03, F1, zr - 0.03, S.x0 + 0.03, F1 + 1.0, zu + 0.03, { grain: 'y' }); // guard rail along the landing, joined to the handrail by one post
    solid(S.x0, 2.36, zr - 0.03, S.well, F1 + 1.0, e); solid(S.x0, F1, e, S.rail, F1 + 1.0, e + 0.06); solid(S.well, 0.9, zr - 0.03, S.x1, 2.2, e);
    floors.push({ r: [S.x0, S.z0, S.x1, S.z1], ramp: x => F0 + (S.x1 - x) / (S.x1 - S.x0) * (F1 - F0) });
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

  const frost = (ax, p, a, b, y0, y1) => { // one pane of frosted glass between two pillars, in a slim steel channel
    const put = (m, s, e, lo, hi, t, o) => ax === 'x' ? box(m, s, lo, p - t, e, hi, p + t, o) : box(m, p - t, lo, s, p + t, hi, e, o); put('steel', a, b, y0, y0 + 0.05, 0.025); put('frosted', a + 0.01, b - 0.01, y0 + 0.05, y1, 0.009, { cell: 0.25 }); };
  // ---------- roofs ----------
  const tm = Math.tan(PLAN.pitch * Math.PI / 180), sb = PLAN.south, se = sb + 0.5, th = 0.17;
  const roof = (h, polys, under) => polys.forEach(P => { // polygons given as [x, z, distance in from the wall line]
    const up = P.map(p => [p[0], h.y + p[2] * h.t + th, p[1]]), dn = P.map(p => [p[0], h.y + p[2] * h.t, p[1]]); if (up.length === 3) { up.push(up[2]); dn.push(dn[2]); }
    quad('shingle', ...up, { cell: 0.4 }); quad(under || 'boards', dn[1], dn[0], dn[3], dn[2], { cell: 0.22 });
  });
  const edge = (h, x0, z0, x1, z1) => { const y = h.y - 0.5 * h.t; x0 === x1 ? box('trim', x0 - 0.025, y - 0.03, Math.min(z0, z1), x0 + 0.025, y + th + 0.02, Math.max(z0, z1)) : box('trim', Math.min(x0, x1) - 0.025, y - 0.03, z0 - 0.025, Math.max(x0, x1) + 0.025, y + th + 0.02, z0 + 0.025); };
  const Mr = { y: PLAN.plate, t: tm };
  { // living hall: flat roof carrying the terrace, 45 cm thick above the ceiling
    box('plaster', 3.25, HC + 0.004, 8.0, 15.25, RT - 0.05, 14.2, { cell: 0.4 }); box('stone', 3.25, RT - 0.05, 8.0, 15.25, RT, 14.2, { cell: 0.22 }); floors.push({ r: [3.25, 8.0, 15.25, 14.2], y: RT }); quad('boards', [3.25, HC, 8.0], [15.25, HC, 8.0], [15.25, HC, 14.2], [3.25, HC, 14.2], { cell: 0.22 });
    box('plaster', 13.0, HC, 7.7, 15.25, RT, 8.0);
    for (const x of [3.95, 5.0, 6.05, 7.1, 8.15, 9.2, 10.25, 11.3, 12.35, 13.4, 14.4]) box('beam', x - 0.09, HC - 0.28, 8.0, x + 0.09, HC, 14.2, { grain: 'z' }); // steel beams clad in timber: they carry the terrace from wing to wing
    box('plaster', 11.25, 2.42, 6.5, 12.7, 2.44, 7.7);                                                      // lower ceiling of the guest toilet
    box('plaster', 12.67, 2.395, 6.72, 12.7, 2.42, 7.48);                                                    // head trim between its window and that ceiling
    box('plaster', 5.3, RT, 8.0, 5.9, RT + 1.7, 8.56); box('plaster', 5.3, RT + 1.7, 8.0, 6.5, 7.35, 8.56); box('zinc', 5.26, 5.66, 7.96, 6.54, 6.16, 8.6); box('stone', 5.24, 7.35, 7.94, 6.56, 7.41, 8.62); for (const x of [5.6, 6.2]) { cyl('black', x, 7.41, 8.28, 0.1, 0.1, 0.16, 16); cyl('black', x, 7.57, 8.28, 0.17, 0.17, 0.02, 16); } solid(5.3, RT, 8.0, 5.9, 7.3, 8.56); plan[1].walls.push([5.3, 8.0, 5.9, 8.56]); // one chimney with two flues, for the fireplace in the hall and the braai beside it, through the eave and above the ridge
    const wallTop = (...q) => { box('plaster', q[0], RT, q[1], q[2], RT + 1.1, q[3]); box('stone', q[0] - 0.03, RT + 1.1, q[1] - 0.03, q[2] + 0.03, RT + 1.14, q[3] + 0.03); solid(q[0], RT, q[1], q[2], RT + 1.14, q[3]); plan[1].walls.push(q); };
    wallTop(15.13, 7.7, 15.25, 13.2); wallTop(13.0, 7.7, 15.13, 7.82); box('stone', 13.0, RT - 0.05, 7.7, 15.13, RT, 8.0, { cell: 0.22 }); // solid towards the street, open at the outside stair
    { const n = 4, w = 6.2 / n; // towards the sea: frameless clear glass, clamped in a steel channel sunk into the floor build-up, with a slim rail on top that is fixed to both wings
      box('steel', 3.265, RT, 8.0, 3.345, RT + 0.03, 14.2); box('steel', 3.285, RT + 1.075, 8.0, 3.325, RT + 1.1, 14.2); for (let i = 0; i < n; i++) box('glass', 3.294, RT + 0.03, 8.0 + i * w + 0.006, 3.316, RT + 1.075, 8.0 + (i + 1) * w - 0.006, { cell: 3 }); }
    solid(3.25, RT, 8.0, 3.355, RT + 1.1, 14.2); plan[1].walls.push([3.28, 8.0, 3.33, 14.2]);
  }
  // north wing: hipped all round
  roof(Mr, [[[13.5, 2.5, -.5], [2.75, 2.5, -.5], [5.75, 5.5, 2.5], [10.5, 5.5, 2.5]], [[2.75, 2.5, -.5], [2.75, 8.5, -.5], [5.75, 5.5, 2.5]], [[2.75, 8.5, -.5], [13.5, 8.5, -.5], [10.5, 5.5, 2.5], [5.75, 5.5, 2.5]], [[13.5, 8.5, -.5], [13.5, 2.5, -.5], [10.5, 5.5, 2.5]]]);
  // south wing: the same hipped shape, pitch and eaves all round. The south eave hangs 50 cm over the border.
  const zr = (14.2 + sb) / 2, dr = zr - 14.2, r0 = 3.25 + dr, r1 = 15.25 - dr; // ridge line
  roof(Mr, [[[15.75, 13.7, -.5], [2.75, 13.7, -.5], [r0, zr, dr], [r1, zr, dr]], [[2.75, 13.7, -.5], [2.75, se, -.5], [r0, zr, dr]], [[2.75, se, -.5], [15.75, se, -.5], [r1, zr, dr], [r0, zr, dr]], [[15.75, se, -.5], [15.75, 13.7, -.5], [r1, zr, dr]]]);
  for (const e of [[2.75, 2.5, 13.5, 2.5], [2.75, 8.5, 13.5, 8.5], [2.75, 2.5, 2.75, 8.5], [13.5, 2.5, 13.5, 8.5], [2.75, 13.7, 15.75, 13.7], [2.75, se, 15.75, se], [2.75, 13.7, 2.75, se], [15.75, 13.7, 15.75, se]]) edge(Mr, ...e);
  const cap = (h, a, b, w) => beam('zinc', [a[0], h.y + a[2] * h.t + th, a[1]], [b[0], h.y + b[2] * h.t + th, b[1]], w || 0.16, 0.05, -0.035);
  for (const [a, b] of [[[2.75, 2.5, -.5], [5.75, 5.5, 2.5]], [[2.75, 8.5, -.5], [5.75, 5.5, 2.5]], [[13.5, 2.5, -.5], [10.5, 5.5, 2.5]], [[13.5, 8.5, -.5], [10.5, 5.5, 2.5]], [[5.75, 5.5, 2.5], [10.5, 5.5, 2.5]], [[2.75, 13.7, -.5], [r0, zr, dr]], [[15.75, 13.7, -.5], [r1, zr, dr]], [[2.75, se, -.5], [r0, zr, dr]], [[15.75, se, -.5], [r1, zr, dr]], [[r0, zr, dr], [r1, zr, dr]]]) cap(Mr, a, b);
  // rafter tails under the eaves
  const tail = (h, x, z, dx, dz) => beam('beam', [x + dx * 0.47, h.y - 0.47 * h.t, z + dz * 0.47], [x - dx * 0.05, h.y + 0.05 * h.t, z - dz * 0.05], 0.07, 0.11);
  for (let x = 3.5; x < 13; x += 0.7) { tail(Mr, x, 3.0, 0, -1); tail(Mr, x, 8.0, 0, 1); } for (let z = 3.25; z < 7.9; z += 0.7) { tail(Mr, 3.25, z, -1, 0); tail(Mr, 13.0, z, 1, 0); }
  for (let x = 3.5; x < 15.2; x += 0.7) { tail(Mr, x, 14.2, 0, -1); tail(Mr, x, sb, 0, 1); } for (let z = 14.5; z < 20.2; z += 0.7) { tail(Mr, 3.25, z, -1, 0); tail(Mr, 15.25, z, 1, 0); }
  // ---------- one balcony on the beach end of each wing ----------
  for (const [za, zb] of [[3.2, 7.9], [14.3, 19.7]]) {
    const y = F1 - 0.02; box('deck', 1.85, F1 - 0.06, za, 3.25, y, zb, { grain: 'z' }); box('slat', 1.85, F1 - 0.24, za, 1.97, F1 - 0.06, zb, { grain: 'z' });
    for (let z = za + 0.06; z < zb; z += 0.6) box('slat', 1.97, F1 - 0.2, z - 0.04, 3.25, F1 - 0.06, z + 0.04, { grain: 'x' });
    for (const z of [za + 0.08, zb - 0.08]) { box('slat', 1.85, 0.25, z - 0.07, 1.99, F1 - 0.24, z + 0.07, { grain: 'y' }); box('steel', 1.89, 0.13, z - 0.03, 1.95, 0.25, z + 0.03); box('steel', 1.86, 0.13, z - 0.06, 1.98, 0.142, z + 0.06); // stands clear of the deck on a stainless shoe
      solid(1.85, 0, z - 0.07, 1.99, F1 - 0.24, z + 0.07); }
    const r = (x0, z0, x1, z1) => { box('slat', x0, y + 1.0, z0, x1, y + 1.05, z1, { grain: x1 - x0 > z1 - z0 ? 'x' : 'z' }); solid(x0, y, z0, x1, y + 1.05, z1); };
    r(1.86, za, 1.93, zb); r(1.93, za, 3.25, za + 0.07); r(1.93, zb - 0.07, 3.25, zb);
    for (let i = 0; i < 5; i++) { const z = za + 0.05 + i * (zb - za - 0.1) / 4; box('slat', 1.86, y, z - 0.035, 1.93, y + 1.0, z + 0.035, { grain: 'y' }); }
    wires(1.895, za + 0.05, 1.895, zb - 0.05, y, 1.0); for (const z of [za + 0.035, zb - 0.035]) wires(1.93, z, 3.25, z, y, 1.0);
    floors.push({ r: [1.85, za, 3.25, zb], y });
  }
  // shutters on the street and north windows
  const shut = (ax, p, s, a, w, y0, y1) => { const n = Math.floor((y1 - y0) / 0.07); const put = (m, a0, a1, b0, b1, o0, o1) => { const q = [p + s * o0, p + s * o1].sort((x, y) => x - y); ax === 'x' ? box(m, a0, b0, q[0], a1, b1, q[1]) : box(m, q[0], b0, a0, q[1], b1, a1); };
    put('slat', a, a + 0.06, y0, y1, 0.01, 0.045); put('slat', a + w - 0.06, a + w, y0, y1, 0.01, 0.045); for (let i = 0; i < n; i++) put('slat', a + 0.06, a + w - 0.06, y0 + i * 0.07, y0 + i * 0.07 + 0.055, 0.012, 0.036); };
  for (const [a, w] of [[17.25, 1.8]]) for (const e of [a - 0.56, a + w + 0.02]) shut('z', 15.25, 1, e, 0.54, F1 + 0.8, F1 + 2.3);
  for (const e of [3.92, 6.12]) shut('z', 13.0, 1, e, 0.55, F1 + 0.8, F1 + 2.3);
  // porches: the shared front door, and unit A's own
  for (const [x, z0, w] of [[15.25, 8.0, 1.85], [13.0, 4.95, 1.55]]) { // each is 20 cm wider than its door on both sides
    const z1 = z0 + w, n = Math.round((w - 0.12) / 0.19); for (const z of [z0, z1 - 0.12]) { box('slat', x, 2.5, z, x + 1.2, 2.62, z + 0.12, { grain: 'x' }); box('slat', x + 1.05, 0.02, z, x + 1.17, 2.5, z + 0.12, { grain: 'y' }); solid(x + 1.05, 0, z, x + 1.17, 2.5, z + 0.12); }
    for (let i = 0; i <= n; i++) { const z = z0 + 0.06 + i * (w - 0.12) / n; box('slat', x, 2.62, z - 0.03, x + 1.25, 2.7, z + 0.03, { grain: 'x' }); }
  }
  // ---------- overhang above the sea doors of the hall, in line with the edges of the two balconies ----------
  box('trim', 2.5, 2.97, 7.96, 3.25, 3.1, 14.24, { cell: 0.25, skip: 'b' }); quad('boards', [2.5, 2.97, 7.96], [3.25, 2.97, 7.96], [3.25, 2.97, 14.24], [2.5, 2.97, 14.24], { cell: 0.22 }); box('zinc', 2.48, 3.1, 7.94, 3.25, 3.125, 14.26);
  // ---------- water: gutters where both roofs drain towards the terrace and along the south border, downpipes, floor channels ----------
  const { cyl: pipe } = B, gy = PLAN.plate - 0.5 * tm + 0.02;
  for (const [x0, x1, z0, z1] of [[2.75, 13.5, 8.525, 8.63], [2.75, 15.75, 13.57, 13.675], [2.75, 15.75, se + 0.025, se + 0.13]]) { box('zinc', x0, gy, z0, x1, gy + 0.012, z1); for (const z of [z0, z1 - 0.008]) box('zinc', x0, gy, z, x1, gy + 0.1, z + 0.008); for (const x of [x0, x1 - 0.008]) box('zinc', x, gy, z0, x + 0.008, gy + 0.1, z1); }
  for (const [x, zg, zw] of [[12.92, 8.58, 8.06], [13.45, 13.62, 14.14]]) { beam('zinc', [x, gy + 0.03, zg], [x, gy - 0.2, zw], 0.07, 0.07); pipe('zinc', x, RT + 0.02, zw, 0.035, 0.035, gy - 0.2 - RT, 12); }
  beam('zinc', [15.3, gy + 0.03, se + 0.07], [15.3, gy - 0.25, 19.86], 0.07, 0.07); pipe('zinc', 15.32, PLAN.DK + 0.02, 19.86, 0.035, 0.035, gy - 0.27 - PLAN.DK, 12); // the south gutter drains into the floor channel of the gym deck
  const grate = (x0, z0, x1, z1) => { box('black', x0, RT, z0, x1, RT + 0.003, z1); const long = x1 - x0 > z1 - z0, L = long ? x1 - x0 : z1 - z0, n = Math.round(L / 0.12); for (let i = 0; i < n; i++) { const a = i * L / n + 0.01, b = (i + 1) * L / n - 0.01; long ? box('steel', x0 + a, RT + 0.003, z0 + 0.01, x0 + b, RT + 0.006, z1 - 0.01) : box('steel', x0 + 0.01, RT + 0.003, z0 + a, x1 - 0.01, RT + 0.006, z0 + b); } };
  grate(8.95, 14.06, 10.95, 14.19); grate(3.36, 8.1, 3.5, 14.0);                                          // in front of the hallway door, and along the railing
  pipe('zinc', 3.2, 0.13, 8.1, 0.035, 0.035, RT - 0.2 - 0.13, 12); box('zinc', 13.02, RT - 0.42, 7.5, 13.22, RT - 0.2, 7.7); pipe('zinc', 13.12, 0.02, 7.6, 0.035, 0.035, RT - 0.44, 12); // down the beach front, and in the corner beside unit A

  // ---------- flat roof of the garage extension: the gym deck, level with the upper floor. Its wall beside the stair follows with the stair ----------
  const DK = PLAN.DK, DW = 15.25, DE = 20.75, DN = 14.2, DS = 20.3, DT = DK + 1.1; // DT = top of the guard walls
  {
    box('plaster', DW, GP, DN + 0.1, DE - 0.15, DK - 0.05, DS - 0.15, { cell: 0.3, skip: 'nsew' }); quad('stone', [DW, DK, DS - 0.15], [DE - 0.15, DK, DS - 0.15], [DE - 0.15, DK, DN + 0.1], [DW, DK, DN + 0.1], { cell: 0.2 }); floors.push({ r: [DW, DN + 0.1, DE, DS], y: DK });
    // the neighbour's side and the street side match: a solid base of 44 cm, plastered pillars with stone caps like those of the front fence, and frosted glass up to 1.8 m above the deck
    const DB = DK + 0.4, DG = DK + 1.8, PW = 0.25, PT = DG + 0.05, WT = 0.15, bays = (a, b) => [0, 1, 2, 3].map(i => a + i * (b - a - PW) / 3); // PW = pillar width, PT = pillar top, bays = where each pillar starts
    box('plaster', DW, GP, DS - WT, DE, DB, DS, { cell: 0.25, skip: 'w' }); box('plaster', DE - WT, GP, DN, DE, DB, DS - WT, { cell: 0.25, skip: 's' }); solid(DW, GP, DS - WT, DE, PT, DS); solid(DE - WT, GP, DN, DE, PT, DS);
    const px = bays(DW, DE), pz = bays(DN, DS);
    px.forEach((x, i) => { const e = i === 3 ? DE - WT : x + PW, c = i === 3 ? 0 : 0.02; box('plaster', x, DB, DS - WT, e, PT, DS, { cell: 0.25, skip: i === 3 ? 'be' : i ? 'b' : 'bw' }); box('stone', i ? x - 0.02 : x, PT, DS - WT - 0.02, e + c - (i === 3 ? 0.02 : 0), PT + 0.04, DS); // the corner pillar is an L: 25 cm wide on both sides
      if (i < 3) { box('stone', e, DB, DS - WT - 0.02, px[i + 1], DB + 0.04, DS); frost('x', DS - WT / 2, e, px[i + 1], DB + 0.04, DG); } });
    pz.forEach((z, i) => { const e = z + PW; box('plaster', DE - WT, DB, z, DE, PT, e, { cell: 0.25, skip: 'b' }); box('stone', DE - WT - 0.02, PT, z - 0.02, DE + 0.02, PT + 0.04, i === 3 ? DS : e + 0.02);
      if (i < 3) { box('stone', DE - WT - 0.02, DB, e, DE + 0.02, DB + 0.04, pz[i + 1]); frost('z', DE - WT / 2, e, pz[i + 1], DB + 0.04, DG); } });
    box('black', DW + 0.1, DK, DS - 0.3, DE - 0.2, DK + 0.003, DS - 0.18); for (let x = DW + 0.12; x < DE - 0.3; x += 0.12) box('steel', x, DK + 0.003, DS - 0.29, x + 0.1, DK + 0.006, DS - 0.19); // floor channel, also takes the gutter of the wing
    box('zinc', DE, DK - 0.32, DS - 0.32, DE + 0.12, DK - 0.1, DS - 0.16); pipe('zinc', DE + 0.06, 0.08, DS - 0.24, 0.035, 0.035, DK - 0.4, 12); // rainwater head and downpipe at the street corner
    plan[1].walls.push([DW, DS - 0.15, DE, DS], [DE - 0.15, DN, DE, DS]);
    rooms.push({ unit: 'S', lv: 1, out: 1, y: DK, name: 'Gym deck', rects: [[DW, DN + 0.1, DE - 0.15, DS - 0.15]], area: 5.35 * 5.85, at: [16.35, 17.0], yaw: 72, note: 'On top of the garage, with a sauna and an outdoor shower. Sheltered from the sea wind, sunny in the morning' });
  }
  // ---------- outside stair to the roof terrace: a landing at the terrace edge, an upper flight, a second landing and a lower flight beside it, 20 rises of 17.8 cm, between solid walls ----------
  {
    const { x0: X0, xu: XU, xf: XF, xl: XL, xe: XE, z0: Z0, zm: ZM, z1: Z1, y0, nu, nl, g } = PLAN.stairU, r = (RT - y0) / 20, yl = y0 + (nl + 1) * r, S = 0.1, XB = XL - nl * g; // XB = foot of the lower flight, XF = front of the store, XL..XE = landing, ZM = wall between the flights, S = wall thickness
    const up = x => yl + (Math.min((XL - x) / g, nu) + 0.5) * r + 1.1, low = x => y0 + ((x - XB) / g + 0.5) * r + 1.1; // tops of the raked walls: 1 m above the front edge of each step
    const sof = x => yl + Math.min((XL - x) / g, nu) * r - 0.092, top = low(XL), XG = XL - (GP + 0.092 - yl) / r * g, XR = XL - ((DT - 1.1 - yl) / r - 0.5) * g, wt = x => Math.max(DT, up(x)); // sof = ceiling below the upper flight, XG = where it passes the top of the garage wall, XR = where the wall between stair and gym deck stops sloping, wt = its top
    const side = (d, z, a, b, a0, b0, a1, b1) => quad('plaster', ...(d > 0 ? [[a, a0, z], [b, b0, z], [b, b1, z], [a, a1, z]] : [[b, b0, z], [a, a0, z], [a, a1, z], [b, b1, z]]), { cell: 0.3 }); // wall face looking to +z or -z, from a0/b0 up to a1/b1
    const end = (d, x, z0, z1, y0, y1) => quad('plaster', ...(d > 0 ? [[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]] : [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]]), { cell: 0.3 });
    const rake = (a, b, z, top, base) => { // wall along x with a sloping top and a stone coping: underside, coping and colliders. Its faces follow below, cut at the steps so that no light crosses from the store to the stair
      quad('plaster', [a, base(a), z], [b, base(b), z], [b, base(b), z + S], [a, base(a), z + S]);
      beam('stone', [a, top(a) + 0.04, z + S / 2], [b, top(b) + 0.04, z + S / 2], S + 0.04, 0.045); const m = Math.ceil((b - a) / 0.27); for (let k = 0; k < m; k++) { const p = a + (b - a) * k / m, q = a + (b - a) * (k + 1) / m, c = (p + q) / 2; solid(p, base(c), z, q, top(c), z + S); } };
    const ground = () => 0;
    rake(XB, XL, Z0, low, ground); side(-1, Z0, XB, XL, 0, 0, low(XB), low(XL)); end(-1, XB, Z0, Z0 + S, 0, low(XB)); // outer wall of the lower flight
    rake(XF, XL, ZM, up, ground); side(-1, ZM, XF, XL, 0, 0, up(XF), up(XL)); for (const [a, b] of [[X0, XU], [XU, XF]]) { rake(a, b, ZM, up, sof); side(-1, ZM, a, b, sof(a), sof(b), up(a), up(b)); } side(1, ZM + S, XF, XL, 0, 0, sof(XF), sof(XL)); end(-1, XF, ZM, ZM + S, 0, sof(XF)); end(1, XL, ZM, ZM + S, 0, yl); end(1, XL, ZM, ZM + S, yl, up(XL)); // wall between the flights
{ // wall between the stair and the gym deck: it stands on the garage wall, at least 1.1 m above the deck and 1 m above the steps
      box('plaster', XU, GP, Z1, XL, DT, Z1 + S, { cell: 0.25, skip: 'n' }); box('plaster', XL, GP, Z1, DE - 0.15, DT, Z1 + S, { cell: 0.25, skip: 'w' }); solid(XU, GP, Z1, DE, DT + 0.04, Z1 + S);
      side(1, Z1 + S, XU, XR, DT, DT, up(XU), DT + 0.002); end(-1, XU, Z1, Z1 + S, DT, up(XU)); beam('stone', [XU, up(XU) + 0.04, Z1 + S / 2], [XR, DT + 0.04, Z1 + S / 2], S + 0.04, 0.045); box('stone', XR, DT, Z1 - 0.02, DE - 0.15, DT + 0.04, Z1 + S + 0.02);
      side(-1, Z1, X0, XU, GP, GP, sof(X0), sof(XU)); side(-1, Z1, XU, XG, GP, GP, sof(XU), GP + 0.002); // seen from the passage and the store
      // way in from the top landing: threshold, then three low steps of 15 cm down to the deck, and a slatted gate standing open
      box('plaster', X0, GP, Z1, XU, RT - 0.04, Z1 + S, { skip: 'wn' }); box('stone', X0, RT - 0.04, Z1, XU, RT, Z1 + S + 0.02, { skip: 'wn' });
      for (let i = 1; i < 3; i++) { const y = RT - i * (RT - DK) / 3, z = Z1 + S + (i - 1) * 0.28; box('plaster', X0, DK, z, XU, y - 0.04, z + 0.28, { skip: 'wbn' }); box('stone', X0, y - 0.04, z, XU, y, z + 0.3, { skip: 'wn' }); floors.push({ r: [X0, z, XU, z + 0.28], y }); }
      for (const y of [0.1, 0.94]) box('black', XU - 0.045, RT + y, Z1 + S + 0.02, XU - 0.02, RT + y + 0.04, Z1 + S + 0.82); for (let z = Z1 + S + 0.03; z < Z1 + S + 0.8; z += 0.105) box('slat', XU - 0.02, RT + 0.06, z, XU, RT + 1.0, z + 0.07, { grain: 'y', cell: 0.5 });
    }
    for (let k = 1; k <= nl; k++) { const y = y0 + k * r, a = XB + (k - 1) * g; box('plaster', a, 0, Z0 + S, a + g, y - 0.04, ZM); box('stone', a - 0.02, y - 0.04, Z0 + S, a + g, y, ZM); solid(a, 0, Z0 + S, a + g, y - 0.35, ZM); side(1, Z0 + S, a, a + g, y, y, low(a), low(a + g)); } // lower flight on solid masonry
    for (let k = 1; k <= nu; k++) { const u = yl + k * r, c = XL - k * g, lo = Math.max(u, GP); end(1, c + g, ZM + S, Z1, u - r, u - 0.04); box('stone', c, u - 0.04, ZM + S, c + g + 0.02, u, Z1); // upper flight climbs west over the store and the passage
      side(1, ZM + S, c, c + g, u, u, up(c), up(c + g)); side(-1, Z1, c, c + g, lo, lo, wt(c), wt(c + g)); if (u < GP) side(-1, Z1 - 0.004, c, c + g, u, u, GP, GP); }
    end(1, XU, ZM + S, Z1, yl + nu * r, RT - 0.04); box('stone', X0, RT - 0.04, ZM + S, XU + 0.02, RT, Z1, { skip: 'w' }); side(1, ZM + S, X0, XU, RT, RT, up(X0), up(XU)); // top landing
    quad('plaster', [X0 - 0.02, sof(X0), ZM + S], [XU, sof(XU), ZM + S], [XU, sof(XU), Z1], [X0 - 0.02, sof(X0), Z1], { cell: 0.25 }); quad('plaster', [XU, sof(XU), ZM + S], [XL, sof(XL), ZM + S], [XL, sof(XL), Z1], [XU, sof(XU), Z1], { cell: 0.25 }); // closed ceiling under the upper flight
    end(1, X0 + 0.004, ZM, Z1 + 0.01, 0.13, sof(X0)); end(-1, XL - 0.003, ZM + S, Z1, yl - 0.2, sof(XL) + 0.01); end(-1, X0, ZM, ZM + S, sof(X0), up(X0)); // house wall in the passage, edge of the landing, upper end of the wall
    floors.push({ r: [XB, Z0, XL, ZM], ramp: x => y0 + ((x - XB) / g + 0.6) * r }, { r: [XU, ZM, XL, Z1], ramp: x => yl + ((XL - x) / g + 0.6) * r }, { r: [X0, ZM, XU, Z1 + S], y: RT }, { r: [XL, Z0, XE, Z1], y: yl });
    box('plaster', XL, yl - 0.2, Z0 + S, XE - S, yl - 0.04, Z1); box('stone', XL, yl - 0.04, Z0 + S, XE - S, yl, Z1); side(-1, Z1 - 0.004, XL, XE - S, yl, yl, GP, GP); // landing
    for (const q of [[XL, Z0, XE, Z0 + S], [XE - S, Z0 + S, XE, Z1]]) { box('plaster', q[0], 0, q[1], q[2], yl, q[3], { skip: 't' }); box('plaster', q[0], yl, q[1], q[2], top, q[3], { skip: 'b' }); box('stone', q[0] - (q[0] === XL ? 0 : 0.02), top, q[1] - 0.02, q[2] + 0.02, top + 0.04, q[3] + 0.02); solid(q[0], 0, q[1], q[2], top, q[3]); }
    // store under the stair: front wall with a double door, drawn open inwards
    const d0 = ZM + S + 0.03, d1 = Z1 - 0.03, hd = 2.05; box('plaster', XF, hd, ZM + S, XF + 0.08, sof(XF) + 0.03, Z1); for (const z of [d0, d1]) { const a = XF + 0.05, b = a + 0.42; for (const y of [0.16, hd - 0.05]) box('black', a, y, z - 0.015, b, y + 0.04, z + 0.015); for (let y = 0.22; y < hd - 0.1; y += 0.115) box('slat', a, y, z - 0.012, b, y + 0.095, z + 0.012, { grain: 'x', cell: 0.5 }); }
    box('screed', XF, 0, ZM + S, XE - S, 0.13, Z1, { cell: 0.25 }); box('screed', XL, 0, Z0 + S, XE - S, 0.13, ZM + S, { cell: 0.25 }); floors.push({ r: [XF, ZM + S, XL + 0.3, Z1], y: 0.13 }); solid(XL + 0.02, 0, Z0, XE, yl - 0.35, Z1); lamps.push({ p: [XF + 0.6, 1.95, ZM + 0.45], c: [0.35, 0.26, 0.16] });
    const bike = (x, z, c) => { const y = 0.13 + 0.34; for (const s of [-0.53, 0.53]) { B.geo('black', new THREE_REF.TorusGeometry(0.32, 0.022, 8, 28), B.T(x + s, y, z)); cyl('steel', x + s, y - 0.02, z, 0.03, 0.03, 0.04, 8); }
      const P = [[-0.53, 0], [-0.08, -0.04], [-0.22, 0.5], [0.36, 0.52], [0.53, 0]].map(q => [x + q[0], y + q[1], z]); for (const [i, j] of [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4]]) beam(c, P[i], P[j], 0.035, 0.035); box('black', x - 0.36, y + 0.6, z - 0.07, x - 0.12, y + 0.65, z + 0.07); beam(c, P[2], [x - 0.24, y + 0.6, z], 0.03, 0.03); beam('black', P[3], [x + 0.34, y + 0.66, z], 0.03, 0.03); beam('black', [x + 0.34, y + 0.67, z - 0.28], [x + 0.34, y + 0.67, z + 0.28], 0.03, 0.03); };
    bike(17.45, 13.95, 'rust'); solid(16.55, 0, 13.75, 18.35, 1.1, 14.2); // a bicycle along the garage wall, beach things under the landing
    for (const [c, x, z, w, h, d] of [['jute', 18.9, 12.6, 0.5, 0.35, 0.4], ['sage', 18.9, 12.62, 0.4, 0.3, 0.35], ['paper', 19.25, 13.3, 0.4, 0.4, 0.5]]) box(c, x - w / 2, 0.13 + (c === 'sage' ? 0.36 : 0), z - d / 2, x + w / 2, 0.13 + (c === 'sage' ? 0.36 : 0) + h, z + d / 2);
    // bins between the stair and the street wall, behind a low slatted door
    for (const z of [13.0, 13.7]) { const x = (XE + 20.55) / 2; box('joinery', x - 0.36, 0.1, z - 0.28, x + 0.36, 0.98, z + 0.28); box('black', x - 0.38, 0.98, z - 0.3, x + 0.38, 1.04, z + 0.3); for (const s of [-0.24, 0.24]) B.geo('black', new THREE_REF.CylinderGeometry(0.1, 0.1, 0.06, 14), B.T(x - 0.3, 0.14, z + s, 0, Math.PI / 2)); B.items.push({ name: 'Bin', x, y: F0, z, a: 0, w: 0.72, d: 0.56 }); solid(x - 0.36, 0, z - 0.28, x + 0.36, 1.04, z + 0.28); }
    for (const y of [0.1, 1.12]) box('black', XE + 0.02, y, Z0 + 0.02, 20.55, y + 0.04, Z0 + 0.06); for (let y = 0.17; y < 1.08; y += 0.115) box('slat', XE + 0.02, y, Z0 + 0.03, 20.55, y + 0.095, Z0 + 0.05, { grain: 'x', cell: 0.5 }); solid(XE, 0, Z0, 20.57, 1.16, Z0 + 0.08);
    plan[0].walls.push([XF, ZM, XL, ZM + S], [XB, Z0, XE, Z0 + S], [XE - S, Z0, XE, Z1]); plan[1].walls.push([X0, ZM, XL, ZM + S], [XB, Z0, XE, Z0 + S], [XE - S, Z0, XE, Z1], [XU, Z1, DE, Z1 + S]); plan[0].stairU = plan[1].stairU = PLAN.stairU;
  }
  return { plan, rooms, floors, lamps };
}
if (typeof module !== 'undefined') module.exports = { PLAN, buildHouse };
