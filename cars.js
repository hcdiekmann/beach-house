/* Three cars at their real sizes, in metres. Each body is one smooth skin drawn through cross-sections; windows, lights and door gaps lie on that skin.
   L, W, H and wheelbase are the makers' figures. The front points towards +z, the origin is the middle of the car on the ground. */
const CARS = {
  // double-cab pickup, 5325 x 1855 x 1815 mm, wheelbase 3085, with a folded roof tent of 1560 x 1471 x 369 mm
  hilux: { paint: 'carwhite', L: 5.325, W: 1.855, H: 1.815, axle: 1.72, base: 3.085, r: 0.388, arch: 0.47, sill: 0.42, belt: 1.17, lean: 0.03, dark: 0.1,
    top: [[-2.66, 1.13], [-2.56, 1.17], [-0.9, 1.18], [1.2, 1.18], [2.1, 1.15], [2.54, 1.1], [2.66, 1.02]], cab: [[-0.92, 1.12], [-0.78, 1.73], [-0.5, 1.8], [0, 1.815], [0.42, 1.79], [1.28, 1.12]], cw: 0.86, tumble: 0.27,
    win: [[[0.98, 1.22], [0.1, 1.22], [0.1, 1.7], [0.52, 1.7]], [[0.02, 1.22], [-0.72, 1.22], [-0.66, 1.68], [0.02, 1.7]]], screen: [0.52, 1.15], back: [-0.895, -0.81], doors: [1.02, 0.06, -0.8], bed: [-2.52, -0.98], rack: 1 },
  // compact family SUV, 4460 x 1825 x 1620 mm, wheelbase 2640
  suv: { paint: 'carblue', L: 4.46, W: 1.825, H: 1.62, axle: 1.31, base: 2.64, r: 0.34, arch: 0.4, sill: 0.3, belt: 1.02, lean: 0.12, dark: 0.13,
    top: [[-2.23, 0.93], [-2.12, 1.03], [-1.6, 1.08], [1.1, 1.05], [1.8, 0.96], [2.14, 0.84], [2.23, 0.74]], cab: [[-2.02, 1.0], [-1.72, 1.42], [-1.45, 1.55], [-0.6, 1.61], [0, 1.62], [0.32, 1.58], [1.3, 1.0]], cw: 0.86, tumble: 0.3,
    win: [[[0.9, 1.11], [0.06, 1.11], [0.06, 1.5], [0.36, 1.5]], [[-0.02, 1.11], [-0.88, 1.12], [-0.88, 1.47], [-0.02, 1.5]], [[-0.96, 1.13], [-1.55, 1.18], [-1.38, 1.4], [-0.96, 1.46]]], screen: [0.42, 1.18], back: [-1.94, -1.7], doors: [1.0, 0.02, -0.92] },
  // small box-shaped 4x4, 3480 x 1645 x 1725 mm, wheelbase 2250. The spare wheel stands behind the body.
  jimny: { paint: 'carsand', L: 3.48, W: 1.645, H: 1.725, axle: 1.13, base: 2.25, r: 0.345, arch: 0.42, sill: 0.42, belt: 1.05, lean: 0.0, dark: 0.12,
    top: [[-1.74, 1.02], [-1.7, 1.06], [0.7, 1.07], [1.6, 1.03], [1.7, 1.0], [1.74, 0.95]], cab: [[-1.72, 1.0], [-1.65, 1.68], [-1.4, 1.715], [-0.4, 1.725], [0.3, 1.7], [0.4, 1.67], [0.74, 1.02]], cw: 0.9, tumble: 0.12,
    win: [[[0.56, 1.12], [-0.42, 1.12], [-0.42, 1.6], [0.32, 1.6]], [[-0.54, 1.12], [-1.5, 1.12], [-1.5, 1.6], [-0.54, 1.6]]], screen: [0.42, 0.69], back: [-1.708, -1.662], doors: [0.62, -0.48], spare: 1 }
};
function buildCar(B, name) {
  const s = CARS[name], TH = THREE_REF, { geo, cbox, beam, soft, T } = B, E = s.L / 2, wheels = [s.axle, s.axle - s.base], sm = t => t * t * (3 - 2 * t);
  const line = (P, z) => { if (z <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (z <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (z - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
  const soften = (P, z) => (line(P, z - 0.04) + 2 * line(P, z) + line(P, z + 0.04)) / 4;
  const lean = (y, z) => z - Math.sign(z) * s.lean * sm(Math.max(0, 1 - (E - Math.abs(z)) / 0.5)) * Math.max(0, (y - 0.5) / 0.5) ** 2;
  const plan = z => { const d = E - Math.abs(z); return s.W / 2 * (d < 0.5 ? 1 - 0.13 * (1 - d / 0.5) ** 2.3 : 1); };
  const body = { x: (y, z) => plan(z) * (1 - 0.05 * ((y - 0.72) / 0.45) ** 2), lo: z => Math.max(s.sill, ...wheels.map(w => Math.abs(z - w) < s.arch ? s.r + Math.sqrt(s.arch ** 2 - (z - w) ** 2) : 0)), hi: z => soften(s.top, z), r: 0.07 };
  const cab = { x: (y, z) => s.W / 2 * s.cw * (1 - s.tumble * Math.max(0, y - s.belt) * (1 + 0.25 * (y - s.belt))) * (1 - 0.03 * (z - (s.cab[0][0] + s.cab[s.cab.length - 1][0]) / 2) ** 2), lo: () => s.belt - 0.1, hi: z => soften(s.cab, z), r: 0.07 };
  function mesh(m, pos, idx) { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (!n.getX(i) && !n.getY(i) && !n.getZ(i)) n.setY(i, 1); geo(m, g); }
  // skin: a ring of points at every station, from the right sill over the top to the left sill
  function skin(k, zs, pick, caps) {
    const J = 9, half = [], pos = [], sub = {}; let N = 0;
    for (const z of zs) {
      const lo = k.lo(z), hi = Math.max(lo + 0.02, k.hi(z)), r = Math.min(k.r, (hi - lo) / 2), P = [];
      for (let j = 0; j <= J; j++) { const y = lo + (hi - r - lo) * j / J; P.push([k.x(y, z), y]); }
      const X = P[J][0]; for (let j = 1; j <= 3; j++) { const a = j * Math.PI / 6; P.push([X - r * (1 - Math.cos(a)), hi - r + r * Math.sin(a) - 0.012]); }
      for (let j = 1; j <= 3; j++) { const q = 1 - j / 3; P.push([(X - r) * q, hi - 0.012 * q * q]); }
      const ring = P.concat(P.slice(0, -1).reverse().map(p => [-p[0], p[1]])); N = ring.length; half.push(P.length); for (const [x, y] of ring) pos.push(x, y, lean(y, z));
    }
    const g = new TH.BufferGeometry(), all = []; for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < N - 1; j++) { const a = i * N + j, t = [a, a + 1, a + 1 + N, a, a + 1 + N, a + N], y = (pos[a * 3 + 1] + pos[(a + N + 1) * 3 + 1]) / 2, side = j < J || j >= N - 1 - J; all.push(...t); const m = pick(y, (zs[i] + zs[i + 1]) / 2, side, j < N / 2 ? j : N - 2 - j); (sub[m] = sub[m] || []).push(...t); }
    g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.setIndex(all); g.computeVertexNormals(); const nor = g.attributes.normal.array;
    for (const m in sub) { const map = new Map(), p = [], n = [], ix = sub[m].map(i => { if (!map.has(i)) { map.set(i, p.length / 3); for (let c = 0; c < 3; c++) { p.push(pos[i * 3 + c]); n.push(nor[i * 3 + c]); } } return map.get(i); }); const h = new TH.BufferGeometry(); h.setAttribute('position', new TH.Float32BufferAttribute(p, 3)); h.setAttribute('normal', new TH.Float32BufferAttribute(n, 3)); h.setIndex(ix); geo(m, h); }
    if (caps) for (const e of [0, zs.length - 1]) { const p = [], ix = [], h = (N + 1) / 2; for (let j = 0; j < h; j++) for (const q of [j, N - 1 - j]) p.push(pos[(e * N + q) * 3], pos[(e * N + q) * 3 + 1], pos[(e * N + q) * 3 + 2]); for (let j = 0; j < h - 1; j++) { const a = j * 2, f = [a, a + 2, a + 3, a, a + 3, a + 1]; ix.push(...(e ? f : f.reverse())); } mesh(s.paint, p, ix); }
  }
  const range = (a, b, step, extra) => { const R = []; const n = Math.ceil((b - a) / step); for (let i = 0; i <= n; i++) R.push(a + (b - a) * i / n); for (const x of extra) if (x > a && x < b) R.push(x); return R.sort((p, q) => p - q).filter((v, i, A) => !i || v - A[i - 1] > 0.004); };
  skin(body, range(-E, E, 0.09, wheels.flatMap(w => [-1, 1].flatMap(d => [1, 0.985, 0.94, 0.86, 0.7, 0.4].map(k => w + d * s.arch * k)))), (y, z, side, j) => s.bed && j >= 10 && z > s.bed[0] && z < s.bed[1] ? 'black' : s.paint, 1);
  skin(cab, range(s.cab[0][0], s.cab[s.cab.length - 1][0], 0.08, s.cab.map(p => p[0])), () => s.paint);
  // patches that follow the skin
  const patch = (m, f, n, k, out) => { const pos = [], idx = []; for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) pos.push(...f(i / n, j / k)); for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
    const v = i => new TH.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), nn = v(1).sub(v(0)).cross(v(n + 2).sub(v(0))); if (nn.dot(new TH.Vector3(...out)) < 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; mesh(m, pos, idx); };
  const onSide = (m, k, q, off, n) => { for (const d of [-1, 1]) patch(m, (u, v) => { const l = (a, b, t) => a + (b - a) * t, z = l(l(q[0][0], q[1][0], u), l(q[3][0], q[2][0], u), v), y = l(l(q[0][1], q[1][1], u), l(q[3][1], q[2][1], u), v); return [d * (k.x(y, z) + off), y, lean(y, z)]; }, n || 5, n || 5, [d, 0, 0]); };
  const onTop = (m, k, z0, z1, f, off, dir) => patch(m, (u, v) => { const z = z0 + (z1 - z0) * v, y = k.hi(z), X = (k.x(y, z) - 0.05) * f; return [X * (2 * u - 1), y + off * 0.5, z + dir * off]; }, 8, 8, [0, 0.3, dir]);
  // dark plastic along the sills and round the wheel arches
  { const a0 = Math.asin((s.sill - s.r) / s.arch), hw = s.arch * Math.cos(a0) + 0.03, ends = [-E + 0.03, wheels[1] - hw, wheels[1] + hw, wheels[0] - hw, wheels[0] + hw, E - 0.03];
    for (const d of [-1, 1]) { for (const w of wheels) patch('black', (u, v) => { const a = a0 + (Math.PI - 2 * a0) * u, R = s.arch - 0.004 + 0.075 * v, y = Math.max(s.sill, s.r + R * Math.sin(a)), z = w + R * Math.cos(a); return [d * (body.x(y, z) + 0.012 + (v > 0.9 ? -0.01 : 0)), y, lean(y, z)]; }, 28, 4, [d, 0, 0]);
      for (let i = 0; i < 6; i += 2) patch('black', (u, v) => { const y = s.sill + s.dark * v, z = ends[i] + (ends[i + 1] - ends[i]) * u; return [d * (body.x(y, z) + 0.008), y, lean(y, z)]; }, 12, 2, [d, 0, 0]); } }
  const rect = (z0, y0, z1, y1) => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];
  for (const w of s.win) onSide('carglass', cab, w, 0.006); onTop('carglass', cab, s.screen[0], s.screen[1], 0.94, 0.01, 1); onTop('carglass', cab, s.back[0], s.back[1], 0.86, 0.012, -1);
  const lowDoor = z => Math.max(s.sill + s.dark + 0.01, body.lo(z) + 0.09);
  for (const z of s.doors) onSide('rubber', body, rect(z - 0.003, lowDoor(z), z + 0.003, body.hi(z) - 0.075), 0.002, 4); for (const z of s.doors.slice(0, name === 'jimny' ? 1 : 2)) { const h = z - (name === 'jimny' ? 0.98 : 0.8); onSide(s.rack ? 'steel' : 'black', body, rect(h, s.belt - 0.13, h + 0.17, s.belt - 0.095), 0.02, 2); }
  // front and rear
  const X = plan(E), face = (m, x0, y0, x1, y1, d, off) => { const z = d * (E + (off || 0.006)); patch(m, (u, v) => { const y = y0 + (y1 - y0) * v; return [x0 + (x1 - x0) * u, y, lean(y, d * E) + z - d * E]; }, 3, 3, [0, 0, d]); };
  const t = s.belt - (name === 'suv' ? 0.34 : 0.3), hh = name === 'jimny' ? 0.2 : 0.15;
  face('black', -X * 0.68, t - (name === 'suv' ? 0.1 : 0.12), X * 0.68, t + hh, 1); for (let i = 1; i < 4; i++) face('steel', -X * 0.62, t - 0.12 + i * 0.075, X * 0.62, t - 0.108 + i * 0.075, 1, 0.012);
  if (name === 'jimny') for (const d of [-1, 1]) { geo('steel', new TH.CylinderGeometry(0.1, 0.1, 0.03, 24), T(d * 0.52, t + 0.06, E + 0.01, 0, Math.PI / 2)); geo('ceramic', new TH.SphereGeometry(0.088, 18, 10), T(d * 0.52, t + 0.06, E + 0.005).multiply(new TH.Matrix4().makeScale(1, 1, 0.35))); }
  else for (const d of [-1, 1]) { face('ceramic', d * X * 0.7, t, d * X * 0.97, t + hh * 0.8, 1, 0.01); } if (name !== 'jimny') onSide('ceramic', body, rect(E - 0.02, t, E - 0.24, t + hh * 0.8), 0.006);
  cbox('black', 0, s.sill - 0.06, E - 0.06, s.W * 0.86, 0.2, 0.12); cbox(s.rack ? 'steel' : 'black', 0, s.sill - 0.02, -E + 0.06, s.W * 0.84, 0.16, 0.13); face('white', -0.26, s.sill + 0.02, 0.26, s.sill + 0.13, 1, 0.014); face('white', -0.26, s.sill + 0.2, 0.26, s.sill + 0.31, -1, 0.012);
  for (const d of [-1, 1]) face('taillight', d * X * 0.78, s.belt - (name === 'jimny' ? 0.52 : 0.38), d * X * 0.98, s.belt - (name === 'jimny' ? 0.4 : 0.12), -1, 0.01); if (name !== 'jimny') onSide('taillight', body, rect(-E + 0.02, s.belt - 0.38, -E + 0.12, s.belt - 0.12), 0.006, 2);
  cbox('black', 0, s.sill - 0.12, 0, s.W - 0.56, 0.42, s.L - 0.3); // chassis, seen through the wheel arches
  for (const d of [-1, 1]) { const z = s.cab[s.cab.length - 1][0] - 0.36, x = cab.x(s.belt + 0.1, z); beam('black', [d * x, s.belt + 0.06, z], [d * (x + 0.14), s.belt + 0.09, z], 0.04, 0.04); soft(s.paint, d * (x + 0.17), s.belt + 0.03, z, 0.17, 0.17, 0.09, 0.035); cbox('mirror', d * (x + 0.17), s.belt + 0.055, z - 0.048, 0.14, 0.12, 0.004); }
  // wheels: tyre, dark dish, five double spokes
  function wheel(x, y, z, d, turn) {
    const r = s.r, w = 0.13, M = (dx, ry, rx) => T(x, y, z, turn || 0).multiply(T(d * dx, 0, 0, 0, rx || 0, ry || 0)), rim = r * 0.68;
    geo('rubber', new TH.LatheGeometry([[rim, -w], [r * 0.93, -w], [r * 0.985, -w * 0.8], [r, -w * 0.5], [r, w * 0.5], [r * 0.985, w * 0.8], [r * 0.93, w], [rim, w], [rim, -w]].map(p => new TH.Vector2(p[0], p[1])), 36), M(0, Math.PI / 2)); geo('black', new TH.CylinderGeometry(rim, rim, 0.12, 28), M(0.02, Math.PI / 2));
    geo('steel', new TH.TorusGeometry(rim - 0.008, 0.013, 6, 36), M(w - 0.004, 0).multiply(T(0, 0, 0, Math.PI / 2))); geo('steel', new TH.CylinderGeometry(0.06, 0.06, 0.06, 16), M(w - 0.04, Math.PI / 2));
    for (let i = 0; i < 5; i++) for (const e of [-0.14, 0.14]) geo('steel', new TH.BoxGeometry(0.03, rim - 0.03, 0.028), M(w - 0.035, 0, i * Math.PI * 0.4 + e).multiply(T(0, rim / 2, 0)));
  }
  for (const d of [-1, 1]) for (const z of wheels) wheel(d * (s.W / 2 - 0.15), s.r, z, d); if (s.spare) wheel(0, 0.86, -E - 0.1, 1, Math.PI / 2);
  if (s.rack) { // roof bars and the folded tent in its cover
    for (const z of [-0.62, -0.1, 0.36]) { cbox('black', 0, 1.835, z, 1.34, 0.035, 0.06); for (const d of [-1, 1]) cbox('black', d * 0.62, 1.74, z, 0.05, 0.1, 0.08); }
    soft('black', 0, 1.87, -0.12, 1.471, 0.05, 1.56, 0.02); soft('canvas', 0, 1.915, -0.12, 1.45, 0.324, 1.54, 0.07, 0.01); for (const x of [-0.45, 0.45]) { box3('black', x, 2.241); }
    for (const d of [-1, 1]) cbox('black', d * 0.88, 0.36, 0.1, 0.12, 0.05, 1.75); // side steps
    beam('black', [-0.6, 1.2, -1.0], [-0.6, 1.6, -0.97], 0.05, 0.05); beam('black', [0.6, 1.2, -1.0], [0.6, 1.6, -0.97], 0.05, 0.05); beam('black', [-0.6, 1.62, -0.97], [0.6, 1.62, -0.97], 0.05, 0.05); // roll bar
  }
  function box3(m, x, y) { cbox(m, x, y, -0.12, 0.04, 0.004, 1.5); for (const z of [-0.893, 0.653]) cbox(m, x, 1.93, z, 0.04, 0.3, 0.006); } // straps
}
if (typeof module !== 'undefined') module.exports = { CARS, buildCar };
