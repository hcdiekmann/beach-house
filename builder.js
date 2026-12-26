/* Geometry builder shared by the browser page and the offline light calculation.
   Everything is static and merged per material. Units are metres: x = east, y = up, z = south, origin = survey beacon "a". */
function makeBuilder(THREE) {
  const buckets = {}, colliders = [], stack = [new THREE.Matrix4()];
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), top = () => stack[stack.length - 1];
  const bucket = m => buckets[m] || (buckets[m] = { pos: [], nor: [], uv: [], idx: [], smp: [] });
  function vert(b, p, n, u, v, s) { b.pos.push(p.x, p.y, p.z); b.nor.push(n.x, n.y, n.z); b.uv.push(u, v); b.smp.push(s.x, s.y, s.z); return b.pos.length / 3 - 1; }

  /* Flat patch a-b-c-d, counter-clockwise from outside. smp = where light is measured: nudged off the surface and in from the patch edge. */
  function quad(mat, a, b, c, d, o) {
    o = o || {}; const M = top(), bk = bucket(mat);
    const L = [a, b, c, d].map(p => Array.isArray(p) ? V(...p) : p);
    const e1 = L[1].clone().sub(L[0]), nl = e1.clone().cross(L[2].clone().sub(L[0])).normalize();
    const uh = e1.clone().normalize(), vh = nl.clone().cross(uh);
    const W = L.map(p => p.clone().applyMatrix4(M)), n = nl.clone().transformDirection(M);
    const lu = Math.max(W[0].distanceTo(W[1]), W[3].distanceTo(W[2])), lv = Math.max(W[0].distanceTo(W[3]), W[1].distanceTo(W[2])), cell = o.cell || 0.25;
    const nu = Math.max(1, Math.ceil(lu / cell - 0.01)), nv = Math.max(1, Math.ceil(lv / cell - 0.01)), eu = Math.min(0.03, lu * 0.2) / lu, ev = Math.min(0.03, lv * 0.2) / lv;
    const at = (Q, s, t) => Q[0].clone().multiplyScalar((1 - s) * (1 - t)).addScaledVector(Q[1], s * (1 - t)).addScaledVector(Q[2], s * t).addScaledVector(Q[3], (1 - s) * t);
    const ju = o.jit || 0, jv = ju ? rnd() * 3 : 0, base = bk.pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const s = i / nu, t = j / nv, p = at(W, s, t), q = at(L, s, t);
      let u = q.dot(uh), v = q.dot(vh);
      if (o.uv01) { u = s; v = t; } else if (o.swap) { const k = u; u = v; v = k; }
      vert(bk, p, n, u + ju * jv, v + jv, at(W, Math.min(1 - eu, Math.max(eu, s)), Math.min(1 - ev, Math.max(ev, t))).addScaledVector(n, 0.012));
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = base + j * (nu + 1) + i; bk.idx.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1); }
  }
  const cuts = (a, b, list) => { const r = [a]; if (list) for (const v of list) if (v > a + 0.02 && v < b - 0.02) r.push(v); r.push(b); return r; };
  /* Box from corner to corner. br = {x,y,z} coordinates where other walls meet it, so light never smears across a junction. */
  function box(mat, x0, y0, z0, x1, y1, z1, o) {
    o = o || {}; const br = o.br || {}, X = cuts(x0, x1, br.x), Y = cuts(y0, y1, br.y), Z = cuts(z0, z1, br.z), sk = o.skip || '';
    const g = o.grain, jit = g ? 1 : 0, f = (sw) => ({ cell: o.cell, swap: sw, jit });
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
      const a = X[i], b = X[i + 1], c = Y[j], d = Y[j + 1], s = g === 'y';
      if (!sk.includes('s')) quad(mat, [a, c, z1], [b, c, z1], [b, d, z1], [a, d, z1], f(s));
      if (!sk.includes('n')) quad(mat, [b, c, z0], [a, c, z0], [a, d, z0], [b, d, z0], f(s));
    }
    for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
      const a = Z[i], b = Z[i + 1], c = Y[j], d = Y[j + 1], s = g === 'y';
      if (!sk.includes('e')) quad(mat, [x1, c, b], [x1, c, a], [x1, d, a], [x1, d, b], f(s));
      if (!sk.includes('w')) quad(mat, [x0, c, a], [x0, c, b], [x0, d, b], [x0, d, a], f(s));
    }
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) {
      const a = X[i], b = X[i + 1], c = Z[j], d = Z[j + 1], s = g === 'z';
      if (!sk.includes('t')) quad(mat, [a, y1, d], [b, y1, d], [b, y1, c], [a, y1, c], f(s));
      if (!sk.includes('b')) quad(mat, [a, y0, c], [b, y0, c], [b, y0, d], [a, y0, d], f(s));
    }
  }
  const cbox = (mat, cx, y, cz, w, h, d, o) => box(mat, cx - w / 2, y, cz - d / 2, cx + w / 2, y + h, cz + d / 2, o); // centred on x,z, base at y

  /* Any three.js geometry. */
  function geo(mat, g, m, uvs) {
    const M = top().clone(); if (m) M.multiply(m); const N = new THREE.Matrix3().getNormalMatrix(M), bk = bucket(mat), base = bk.pos.length / 3;
    const P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv; uvs = uvs || [1, 1];
    for (let i = 0; i < P.count; i++) {
      const p = V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(M), n = V(Q.getX(i), Q.getY(i), Q.getZ(i)).applyMatrix3(N).normalize();
      vert(bk, p, n, U ? U.getX(i) * uvs[0] : 0, U ? U.getY(i) * uvs[1] : 0, p.clone().addScaledVector(n, 0.012));
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) bk.idx.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) bk.idx.push(base + i);
  }
  const T = (x, y, z, ry, rx, rz) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')));
  const cyl = (mat, x, y, z, r0, r1, h, seg, uvs) => geo(mat, new THREE.CylinderGeometry(r1, r0, h, seg || 14), T(x, y + h / 2, z), uvs || [r0 * 6.28, h]); // r0 = bottom radius
  const ball = (mat, x, y, z, rx, ry, rz) => geo(mat, new THREE.SphereGeometry(1, 16, 10), T(x, y, z).multiply(new THREE.Matrix4().makeScale(rx, ry || rx, rz || rx)));
  const lathe = (mat, x, y, z, prof, seg) => geo(mat, new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), seg || 20), T(x, y, z), [1, 1]);
  /* Cushion-like box with rounded edges, centred on x,z with its base at y. puff swells the faces. */
  function soft(mat, cx, y, cz, w, h, d, r, puff, m) {
    r = Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002); puff = puff || 0;
    const S = 3, ax = len => { const a = []; for (let i = 0; i <= S; i++) a.push(-len / 2 + r * (1 - Math.cos(i / S * Math.PI / 2)) * 0 + r * i / S); const mid = Math.max(1, Math.round((len - 2 * r) / 0.22)); for (let i = 1; i < mid; i++) a.push(-len / 2 + r + (len - 2 * r) * i / mid); for (let i = S; i >= 0; i--) a.push(len / 2 - r * i / S); return a; };
    const D = [w, h, d], A = D.map(ax), pos = [], nor = [], uv = [], idx = [], H = D.map(v => v / 2 - r), cl = (v, m) => Math.max(-m, Math.min(m, v));
    for (let f = 0; f < 3; f++) for (const s of [-1, 1]) {
      const i1 = (f + 1) % 3, i2 = (f + 2) % 3, U = A[i1], W = A[i2], base = pos.length / 3;
      for (const b of W) for (const a of U) {
        const p = [0, 0, 0]; p[f] = s * D[f] / 2; p[i1] = a; p[i2] = b; const q = p.map((v, k) => cl(v, H[k])), n = V(p[0] - q[0], p[1] - q[1], p[2] - q[2]).normalize();
        const pf = r + puff * (1 - (a * 2 / D[i1]) ** 2) * (1 - (b * 2 / D[i2]) ** 2);
        pos.push(q[0] + n.x * pf, q[1] + n.y * pf, q[2] + n.z * pf); nor.push(n.x, n.y, n.z); uv.push(a, b);
      }
      for (let j = 0; j < W.length - 1; j++) for (let i = 0; i < U.length - 1; i++) { const k = base + j * U.length + i, l = k + U.length; s > 0 ? idx.push(k, k + 1, l + 1, k, l + 1, l) : idx.push(k, l + 1, k + 1, k, l, l + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    geo(mat, g, T(cx, y + h / 2, cz).multiply(m || new THREE.Matrix4()));
  }
  /* Straight member between two points, w wide and h deep. drop = distance from the line down to its top face. */
  function beam(mat, p, q, w, h, drop) {
    const P = V(...p), Q = V(...q), x = Q.clone().sub(P), L = x.length(); x.normalize(); let z = x.clone().cross(V(0, 1, 0)); if (z.length() < 1e-3) z = V(0, 0, 1); z.normalize(); const y = z.clone().cross(x);
    stack.push(top().clone().multiply(new THREE.Matrix4().makeBasis(x, y, z).setPosition(P)));
    box(mat, 0, -(drop || 0) - h, -w / 2, L, -(drop || 0), w / 2, { grain: 'x' }); stack.pop();
  }
  /* Flat slab from an outline [[x,z],...] (clockwise seen from above), top at y1, with an eased edge. */
  function slab(mat, pts, y0, y1, ease) {
    const n = pts.length, e = ease || 0, c = pts.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), pos = [], uv = [], idx = [];
    const ring = (y, k) => pts.forEach(p => { const dx = p[0] - c[0], dz = p[1] - c[1], l = Math.hypot(dx, dz); pos.push(p[0] - dx / l * k, y, p[1] - dz / l * k); uv.push(p[0], p[1]); });
    const rings = e ? [[y0, e], [y0 + e, 0], [y1 - e, 0], [y1 - e * 0.3, e * 0.3], [y1, e]] : [[y0, 0], [y1, 0]]; rings.forEach(r => ring(...r));
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const cap = (y, k, s) => { const p2 = [c[0], y, c[1]], u2 = [c[0], c[1]], i2 = []; pts.forEach(p => { const dx = p[0] - c[0], dz = p[1] - c[1], l = Math.hypot(dx, dz); for (const t of [0.5, 1]) { p2.push(c[0] + (dx - dx / l * k) * t, y, c[1] + (dz - dz / l * k) * t); u2.push(p2[p2.length - 3], p2[p2.length - 1]); } });
      for (let i = 0; i < n; i++) { const a = 1 + i * 2, b = 1 + (i + 1) % n * 2; for (const t of [[0, a, b], [a, a + 1, b + 1], [a, b + 1, b]]) s > 0 ? i2.push(...t) : i2.push(t[0], t[2], t[1]); }
      const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(u2, 2)); h.setIndex(i2); h.computeVertexNormals(); geo(mat, h); };
    // orientation test so either winding works
    const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
    if (area > 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    geo(mat, g); cap(y1, e, area > 0 ? -1 : 1); cap(y0, e, area > 0 ? 1 : -1);
  }
  /* Put a piece of furniture on the floor: origin at its centre, front facing +z before turning. size = [w, d, h] blocks the walker. */
  const items = [];
  function place(name, x, y, z, deg, size, fn) {
    const a = deg * Math.PI / 180; stack.push(top().clone().multiply(T(x, y, z, a))); fn(); stack.pop();
    if (size) {
      const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), w = size[0] * c + size[1] * s, d = size[0] * s + size[1] * c;
      if (size[2]) colliders.push([x - w / 2, y, z - d / 2, x + w / 2, y + size[2], z + d / 2]);
      items.push({ name, x, y, z, a, w: size[0], d: size[1] });
    }
  }
  const solid = (x0, y0, z0, x1, y1, z1) => colliders.push([x0, y0, z0, x1, y1, z1]);
  return { buckets, colliders, items, quad, box, cbox, geo, cyl, ball, lathe, soft, beam, slab, place, solid, T, rnd, stack, top };
}
if (typeof module !== 'undefined') module.exports = makeBuilder;
