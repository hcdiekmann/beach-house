/* Erf 3555, Swakopmund: the surroundings of the proposed house: street, beach, sea, neighbours, sky and the kept palm. Adapted from current-property/render-scene.js.
   Needs three r128 with Sky.js and Water.js, and site-data.js for the dimensions.
   Same frame as model.js: metres, x = east, y = up, z = south, origin = survey beacon "a".
   All textures are generated here, so the page loads no image files. */
function buildContext(THREE, renderer) {
  const { EST } = ERF3555, lv = EST.level;
  const scene = new THREE.Scene();
  const lin = hex => new THREE.Color(hex).convertSRGBToLinear();

  // ---------- noise and texture generation ----------
  const R = new Float32Array(65536); let sd = 11;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 65536; i++) R[i] = rnd();
  const hash = (x, y) => R[((y & 255) << 8) | (x & 255)];
  function vnoise(x, y, p) { // value noise that tiles every p cells (p is a power of two)
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), m = p - 1;
    const a = hash(xi & m, yi & m), b = hash((xi + 1) & m, yi & m), c = hash(xi & m, (yi + 1) & m), d = hash((xi + 1) & m, (yi + 1) & m);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }
  function fbm(u, v, p, oct) { let s = 0, a = 0.5; for (let o = 0; o < oct; o++) { s += a * vnoise(u * p, v * p, p); p *= 2; a *= 0.5; } return s; }
  function dataTex(data, size, srgb) {
    const t = new THREE.DataTexture(new Uint8Array(data.buffer), size, size, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    t.anisotropy = 8; if (srgb) t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; return t;
  }
  function surface(size, fn, bump) { // fn(u, v) returns [r, g, b, height], all 0..1. Gives a colour map and a normal map.
    const n = size * size, col = new Uint8ClampedArray(n * 4), hgt = new Float32Array(n), nor = new Uint8ClampedArray(n * 4), m = size - 1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const o = fn((x + 0.5) / size, (y + 0.5) / size), i = y * size + x;
      col[i * 4] = o[0] * 255; col[i * 4 + 1] = o[1] * 255; col[i * 4 + 2] = o[2] * 255; col[i * 4 + 3] = 255; hgt[i] = o[3];
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, dx = (hgt[y * size + ((x + 1) & m)] - hgt[y * size + ((x - 1) & m)]) * bump, dy = (hgt[((y + 1) & m) * size + x] - hgt[((y - 1) & m) * size + x]) * bump, l = 1 / Math.hypot(dx, dy, 1);
      nor[i * 4] = (-dx * l * 0.5 + 0.5) * 255; nor[i * 4 + 1] = (-dy * l * 0.5 + 0.5) * 255; nor[i * 4 + 2] = (l * 0.5 + 0.5) * 255; nor[i * 4 + 3] = 255;
    }
    return { map: dataTex(col, size, true), normalMap: dataTex(nor, size, false) };
  }
  const pbr = (t, tile, o) => { const m = new THREE.MeshStandardMaterial(Object.assign({ map: t.map, normalMap: t.normalMap, roughness: 0.9, metalness: 0 }, o)); m.userData.tile = tile; return m; };
  const plain = (hex, o) => new THREE.MeshStandardMaterial(Object.assign({ color: lin(hex), roughness: 0.8, metalness: 0 }, o));

  const paveT = surface(512, (u, v) => { // herringbone of 200 x 100 mm pavers
    const X = u * 8, Y = v * 8, cx = Math.floor(X), cy = Math.floor(Y), k = ((cx - cy) % 4 + 4) % 4; let ox = cx, oy = cy, e, f;
    if (k < 2) { ox = cx - k; const fx = (X - ox) / 2, fy = Y - oy; e = Math.min(fx, 1 - fx) * 200; f = Math.min(fy, 1 - fy) * 100; }
    else { oy = cy - (k === 2 ? 1 : 0); const fx = X - ox, fy = (Y - oy) / 2; e = Math.min(fx, 1 - fx) * 100; f = Math.min(fy, 1 - fy) * 200; }
    const t = hash(ox & 7, (oy & 7) + 40) * 0.1 - 0.05, n = fbm(u, v, 64, 2) * 0.1 - 0.05;
    return Math.min(e, f) < 3 ? [0.4, 0.38, 0.34, 0.3] : [0.6 + t + n, 0.58 + t + n, 0.53 + t + n, 0.8 + n];
  }, 2.5);
  const sandT = surface(1024, (u, v) => {
    const a = fbm(u, v, 4, 5), b = fbm(u + 0.37, v + 0.11, 32, 3); // b: footprint-sized hollows
    const c = 0.9 + 0.2 * (a - 0.5) + 0.12 * (b - 0.5) + hash(u * 1024 | 0, (v * 1024 | 0) + 91) * 0.06 - 0.03;
    return [0.63 * c, 0.56 * c, 0.46 * c, a * 0.3 + b * 0.7];
  }, 12);
  const lawnT = surface(512, (u, v) => {
    const a = fbm(u, v, 8, 4), s = hash(u * 512 | 0, (v * 512 | 0) + 7), c = 0.8 + 0.5 * (a - 0.5) + s * 0.14 - 0.07;
    return [0.29 * c, 0.43 * c, 0.16 * c, a * 0.4 + s * 0.6];
  }, 1.5);
  const plasterT = surface(256, (u, v) => { const n = fbm(u, v, 16, 4), c = 0.9 + 0.2 * (n - 0.5); return [c, c, c, n]; }, 1.2);
  const trunkT = surface(256, (u, v) => { // diamond pattern of old frond bases
    const y = v * 4, row = Math.floor(y), x = u * 4 + (row & 1) * 0.5, fx = x - Math.floor(x), fy = y - row;
    const h = Math.max(0, 1 - (Math.abs(fx - 0.5) + Math.abs(fy - 0.5)) * 1.8), c = 0.45 + 0.5 * h + fbm(u, v, 32, 2) * 0.2;
    return [0.42 * c, 0.34 * c, 0.26 * c, h];
  }, 5);
  const roadT = surface(512, (u, v) => { const a = fbm(u, v, 4, 5), c = 0.9 + 0.2 * (a - 0.5) + hash(u * 512 | 0, (v * 512 | 0) + 3) * 0.05; return [0.58 * c, 0.53 * c, 0.46 * c, a]; }, 3);
  const blockT = surface(256, (u, v) => { // far-off buildings: one window per bay and storey
    const w = Math.abs(u - 0.5) < 0.17 && v > 0.36 && v < 0.74, n = fbm(u, v, 16, 3) * 0.06;
    return w ? [0.3, 0.34, 0.38, 0.2] : [0.92 + n, 0.92 + n, 0.92 + n, 0.6];
  }, 2);
  const waterN = surface(512, (u, v) => [0, 0, 0, fbm(u, v, 8, 5)], 9).normalMap;
  for (const t of [trunkT.map, trunkT.normalMap]) t.repeat.set(4, 5);

  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }
  const frondTex = canvasTex(256, 1024, g => { // one pinnate frond, base at the bottom
    for (let i = 0; i < 96; i++) {
      const t = 0.08 + 0.91 * i / 95, y = 1024 * (1 - t), len = 128 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 0.6) * (0.85 + 0.15 * rnd()), fwd = len * (0.55 + 0.5 * t);
      for (const s of [-1, 1]) {
        g.fillStyle = 'hsl(' + (88 + rnd() * 24) + ',' + (30 + rnd() * 14) + '%,' + (16 + rnd() * 12) + '%)';
        g.beginPath(); g.moveTo(128, y + 4); g.lineTo(128 + s * len, y - fwd); g.lineTo(128, y - 4); g.fill();
      }
    }
    g.strokeStyle = '#5f6630'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 1024); g.lineTo(128, 40); g.stroke();
  });
  // ---------- materials ----------
  const paver = pbr(paveT, [0.8, 0.8], { roughness: 0.85 }), sand = pbr(sandT, [8, 8], { roughness: 1 });
  const parkLawn = pbr(lawnT, [3, 3], { roughness: 1, color: lin(0xcfc39a) });
  const plaster = (hex, o) => pbr(plasterT, [2, 2], Object.assign({ color: lin(hex) }, o)), road = pbr(roadT, [8, 8], { roughness: 1 });
  const glass = plain(0x3f4b54, { roughness: 0.03, metalness: 1, envMapIntensity: 1.2 });
  const trunkM = pbr(trunkT, null, { roughness: 1 });
  const frondM = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.45, side: THREE.DoubleSide, vertexColors: true, roughness: 0.9, envMapIntensity: 0.6 });
  const frondDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: frondTex, alphaTest: 0.45 });

  // ---------- geometry helpers ----------
  const add = (o, cast, recv) => { o.castShadow = cast !== false; o.receiveShadow = recv !== false; scene.add(o); return o; };
  function box(w, h, d, m, x, y, z) { // centred on x,z with its base at y. UVs are scaled so textures keep their real size.
    const g = new THREE.BoxGeometry(w, h, d), t = m.userData.tile;
    if (t) {
      const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / t[0], uv.getY(k) * dims[f][1] / t[1]); }
    }
    const o = new THREE.Mesh(g, m); o.position.set(x, y + h / 2, z); return add(o);
  }
  const rect = (x0, z0, x1, z1, y, h, m) => box(x1 - x0, h, z1 - z0, m, (x0 + x1) / 2, y, (z0 + z1) / 2);
  function mesh(pos, uv, m, cast) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    return add(new THREE.Mesh(g, m), cast);
  }
  function face(P, m, cast) { // flat convex polygon, counter-clockwise seen from outside, first edge along the bottom
    const A = new THREE.Vector3(...P[0]), e = new THREE.Vector3(...P[1]).sub(A).normalize(), n = new THREE.Vector3().crossVectors(e, new THREE.Vector3(...P[2]).sub(A)).normalize();
    const s = new THREE.Vector3().crossVectors(n, e), t = m.userData.tile || [1, 1], pos = [], uv = [];
    const put = p => { const d = new THREE.Vector3(...p).sub(A); pos.push(...p); uv.push(d.dot(e) / t[0], d.dot(s) / t[1]); };
    for (let i = 1; i < P.length - 1; i++) { put(P[0]); put(P[i]); put(P[i + 1]); }
    return mesh(pos, uv, m, cast);
  }
  function flat(x0, z0, x1, z1, y, m) { // ground rectangle with world-aligned UVs, so neighbouring patches line up
    const t = m.userData.tile || [1, 1], P = [[x0, z1], [x1, z1], [x1, z0], [x0, z1], [x1, z0], [x0, z0]];
    return mesh(P.flatMap(p => [p[0], y, p[1]]), P.flatMap(p => [p[0] / t[0], -p[1] / t[1]]), m, false);
  }
  // ---------- palms ----------
  function palm(x, z, trunk, L, n, clear) { // clear = boxes [x0, z0, x1, z1, height] kept free of fronds; a palm with clear is pruned, so only the upper leaves are left
    const prof = [[0.62, 0], [0.5, 0.35], [0.45, trunk * 0.6], [0.52, trunk - 0.5], [0.8, trunk], [0.76, trunk + 0.45], [0.3, trunk + 0.9]].map(p => new THREE.Vector2(p[0], p[1]));
    const tr = new THREE.Mesh(new THREE.LatheGeometry(prof, 16), trunkM); tr.position.set(x, 0, z); add(tr);
    const pos = [], uv = [], col = [], S = 7, w = 0.5, lift = w * Math.sin(0.5), wide = w * Math.cos(0.5);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), az = i * 2.39996 + rnd() * 0.3, el = 1.4 - (clear ? 1.2 : 2.0) * Math.pow(t, 1.2), len = L * (0.72 + 0.28 * rnd()) * (0.8 + 0.2 * Math.min(1, t * 3)), droop = 0.25 + (clear ? 0.15 : 0.5) * t, cx = Math.cos(az), cz = Math.sin(az);
      const k = clear ? 0 : Math.max(0, (t - 0.72) / 0.28), tint = [1 - 0.15 * k, 1 - 0.3 * k, 1 - 0.45 * k]; // the lowest fronds dry out
      const at = s => { const r = 0.3 + len * Math.cos(el) * s, y = trunk + 0.55 + len * Math.sin(el) * s - droop * len * s * s;
        return [[x + cx * r - cz * wide, y + lift, z + cz * r + cx * wide], [x + cx * r, y, z + cz * r], [x + cx * r + cz * wide, y + lift, z + cz * r - cx * wide]]; };
      if (clear && [.5, .6, .7, .8, .9, 1].some(s => at(s).some(p => clear.some(q => p[0] > q[0] && p[0] < q[2] && p[2] > q[1] && p[2] < q[3] && p[1] < q[4])))) continue;
      for (let j = 0; j < S; j++) {
        const p = at(j / S), q = at((j + 1) / S), v0 = j / S, v1 = (j + 1) / S;
        for (const [h0, h1, u0, u1] of [[0, 1, 0, 0.5], [1, 2, 0.5, 1]]) {
          for (const [P, u, v] of [[p[h0], u0, v0], [p[h1], u1, v0], [q[h1], u1, v1], [p[h0], u0, v0], [q[h1], u1, v1], [q[h0], u0, v1]]) { pos.push(...P); uv.push(u, v); col.push(...tint); }
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const crown = new THREE.Mesh(g, frondM); crown.customDepthMaterial = frondDepth; add(crown);
  }
  { const [p, q] = EST.palms; palm(p.x, p.z, p.trunk, p.crown, 100, [[14.8, -1.2, 16.6, 6, 2.3], [14.9, 1.5, 21.2, 4.9, 2.4]]); palm(q.x, q.z, q.trunk, q.crown, 100, [[12, 13.5, 16, 20.5, 7.3], [12, 7.7, 15.4, 14.5, 5.6], [15.2, 12.2, 17.5, 14.4, 5.7], [17.5, 9.5, 20.6, 14.4, 4.7]]); } // the two street palms stay; the second is kept clear of unit B's roof and of heads on the roof terrace
  for (let z = -150; z <= 190; z += 9.5) { palm(40 + rnd() * 3, z, 6.5 + rnd() * 1.5, 4.6, 44); palm(53 + rnd() * 4, z + 4.5, 7 + rnd() * 2, 4.6, 44); } // promenade palms across the street
  // ---------- surroundings (approximate) ----------
  scene.fog = new THREE.FogExp2(lin(0xbccad3), 0.0014);
  flat(-6, -700, 23.8, 700, -0.03, sand); flat(23.8, -700, 32, 700, -0.03, road); flat(32, -700, 96, 700, -0.03, parkLawn); flat(96, -700, 900, 700, -0.03, sand);
  flat(21.05, -32, 23.8, 62, -0.01, paver);
  const slope = (lv + 0.27) / 76, yb = -0.03 - 80 * slope, xw = -6 - (lv - 0.03) / slope; // xw = waterline
  face([[-86, yb, 700], [-6, -0.03, 700], [-6, -0.03, -700], [-86, yb, -700]], sand, false);
  {
    const strip = (x0, y0, x1, y1, u0, u1) => { const P = [[x0, y0, 700, u0], [x1, y1, 700, u1], [x1, y1, -700, u1], [x0, y0, 700, u0], [x1, y1, -700, u1], [x0, y0, -700, u0]]; return [P.flatMap(p => p.slice(0, 3)), P.flatMap(p => [p[3], -p[2] / 40])]; };
    const grad = canvasTex(64, 4, g => { const l = g.createLinearGradient(0, 0, 64, 0); l.addColorStop(0, '#fff'); l.addColorStop(0.25, '#aaa'); l.addColorStop(1, '#000'); g.fillStyle = l; g.fillRect(0, 0, 64, 4); });
    const wet = strip(xw - 1, -lv - slope + 0.015, xw + 17, -lv + 17 * slope + 0.015, 0, 1); // dark, glossy sand where the swash has been
    mesh(wet[0], wet[1], new THREE.MeshStandardMaterial({ color: lin(0x5a4c3d), roughness: 0.12, transparent: true, opacity: 0.85, alphaMap: grad, depthWrite: false }), false);
  }
  const foamTex = (() => {
    const W = 256, Hh = 1024, d = new Uint8ClampedArray(W * Hh * 4);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = y / Hh, n = fbm(u * 0.25, v, 16, 4), edge = Math.exp(-Math.pow((u - 0.8) / 0.05, 2)), band = Math.exp(-Math.pow((u - 0.62) / 0.22, 2));
      const al = Math.min(1, Math.max(0, (n - 0.47) * 9) * band + edge * (0.5 + n)), i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = al * 255;
    }
    const t = new THREE.DataTexture(new Uint8Array(d.buffer), W, Hh, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();
  const foamM = new THREE.MeshStandardMaterial({ map: foamTex, transparent: true, depthWrite: false, roughness: 0.7 });
  {
    const P = [], U = [], seg = (x0, y0, x1, y1, u0, u1) => { for (const [x, y, zz, u] of [[x0, y0, 700, u0], [x1, y1, 700, u1], [x1, y1, -700, u1], [x0, y0, 700, u0], [x1, y1, -700, u1], [x0, y0, -700, u0]]) { P.push(x, y, zz); U.push(u, -zz / 45); } };
    seg(xw - 11, -lv + 0.04, xw, -lv + 0.04, 0, 0.8); seg(xw, -lv + 0.04, xw + 2.8, -lv + 0.04 + 2.8 * slope, 0.8, 1);
    mesh(P, U, foamM, false);
  }
  // neighbours: blocks in roughly the right place, not surveyed
  const n0 = -EST.lane, s0 = 20.3 + EST.lane;
  rect(2, n0 - 12, 18, n0 - 0.1, 0, 3.1, plaster(0xd8d0bc)); rect(1.8, n0 - 12.2, 18.2, n0 + 0.1, 3.1, 0.12, plaster(0xa9a59b));
  rect(1.3, s0, 20.1, s0 + 14, 0, 3.2, plaster(0x363c42)); rect(4, s0 + 0.6, 20.1, s0 + 13, 3.2, 3.1, plaster(0xe4e2dc)); rect(3.7, s0 + 0.3, 20.4, s0 + 13.3, 6.3, 0.2, plaster(0xf0efea));
  for (const [x0, z0, x1, z1, y, h] of [[1.25, s0 + 2, 1.3, s0 + 12, 0.4, 2.3], [3.95, s0 + 2.5, 4, s0 + 11, 3.7, 2.2], [8.5, s0 + 0.55, 12.5, s0 + 0.6, 3.9, 1.6], [14.5, s0 + 0.55, 17.5, s0 + 0.6, 4.3, 0.8]]) rect(x0, z0, x1, z1, y, h, glass);
  // town behind the promenade
  for (let i = 0; i < 22; i++) { // two loose rows
    const row = i % 2, z = -260 + i * 24 + rnd() * 8, h = 6 + Math.floor(rnd() * 2) * 3, len = 26 + rnd() * 12, m = pbr(blockT, [3.4, 3], { color: lin([0xbfb49c, 0xb3a792, 0xc4bfb2, 0xb39f8b][i % 4]) });
    rect(98 + row * 55 + rnd() * 14, z, 120 + row * 55 + rnd() * 10, z + len, 0, h, m);
  }
  // the jetty, far to the south-west (position approximate)
  {
    const j = new THREE.Group(), wood = plain(0x4a4037, { roughness: 1 }), deckY = -lv + 4.6, L = 270;
    j.position.set(-60, 0, 250); j.rotation.y = Math.PI + 0.045; scene.add(j);
    const part = (g, x, y, z) => { const o = new THREE.Mesh(g, wood); o.position.set(x, y, z); o.castShadow = true; j.add(o); };
    part(new THREE.BoxGeometry(L, 0.5, 5), L / 2, deckY, 0); part(new THREE.BoxGeometry(L, 0.08, 0.08), L / 2, deckY + 1.3, 2.4); part(new THREE.BoxGeometry(L, 0.08, 0.08), L / 2, deckY + 1.3, -2.4);
    for (let x = 6; x < L; x += 13.5) for (const zz of [-2, 2]) part(new THREE.CylinderGeometry(0.28, 0.28, 8, 8), x, deckY - 4, zz);
    part(new THREE.BoxGeometry(22, 4, 10), L - 14, deckY + 2.2, 0);
  }

  // ---------- sky, sun and sea ----------
  const sunDir = new THREE.Vector3(0, 1, 0); // set in setSun
  const sky = new THREE.Sky(); sky.scale.setScalar(4000); scene.add(sky);
  Object.entries({ turbidity: 3, rayleigh: 1.5, mieCoefficient: 0.004, mieDirectionalG: 0.86 }).forEach(([k, v]) => { sky.material.uniforms[k].value = v; });
  const pmrem = new THREE.PMREMGenerator(renderer), dome = new THREE.Sky(), domeScene = new THREE.Scene(); let env = null; dome.scale.setScalar(50); dome.material.uniforms = sky.material.uniforms; domeScene.add(dome); // a small copy of the sky, for reflections and sky light

  const T = new THREE.Vector3(10, 0, 10), sun = new THREE.DirectionalLight(new THREE.Color(1, 0.8875, 0.7125), 4.0);
  sun.target.position.copy(T); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 60, far: 240 });
  scene.add(sun, sun.target);
  // The sky map has no ground in it, so add the warm light that sunlit sand throws back up, and let the sky fill a little less.
  const hemi = new THREE.HemisphereLight(0x000000, lin(0xd9c39f), 0.7), ambient = new THREE.AmbientLight(lin(0xffd9b0), 0.22), fogDay = scene.fog.color.clone(); scene.add(hemi, ambient);
  scene.traverse(o => { if (o.material && o.material.isMeshStandardMaterial && o.material.envMapIntensity === 1) o.material.envMapIntensity = 0.6; });

  const water = new THREE.Water(new THREE.PlaneGeometry(3000, 3000), { textureWidth: 512, textureHeight: 512, waterNormals: waterN, sunDirection: sunDir.clone(), sunColor: 0xffffff, waterColor: 0x16404c, distortionScale: 3, fog: true });
  water.material.fragmentShader = water.material.fragmentShader.replace('#include <fog_fragment>', '#include <encodings_fragment>\n#include <fog_fragment>');
  water.rotation.x = -Math.PI / 2; water.position.set(xw + 4 - 1500, -lv, 0); scene.add(water);

  function tick(t) { water.material.uniforms.time.value = t * 0.5; foamTex.offset.y = t * 0.004; foamM.opacity = 0.8 + 0.18 * Math.sin(t * 0.8); }
  /* s comes from SUN.at: direction, and strength of sun and sky compared with 25 December, 18:00 */
  function setSun(s) {
    sunDir.set(...s.dir); sky.material.uniforms.sunPosition.value.copy(sunDir); const old = env; env = pmrem.fromScene(domeScene); scene.environment = env.texture; if (old) old.dispose();
    sun.position.copy(T).addScaledVector(sunDir, 150); sun.color.setRGB(s.sun[0], 0.8875 * s.sun[1], 0.7125 * s.sun[2]); sun.visible = s.el > -0.8; renderer.shadowMap.needsUpdate = true;
    const up = Math.max(0, s.dir[1]); hemi.intensity = 0.7 * (0.3 * s.sky[1] + 0.7 * s.sun[1] * up / 0.372); ambient.intensity = 0.22 * s.sky[1] + 0.004;
    const low = Math.max(0, 1 - Math.abs(s.el - 2) / 9), k = Math.min(1.15, s.sky[1]); scene.fog.color.setRGB(fogDay.r * k * (1 + 0.25 * low), fogDay.g * k * (1 - 0.05 * low), fogDay.b * k * (1 - 0.2 * low));
    const w = water.material.uniforms; w.sunDirection.value.copy(sunDir); w.sunColor.value.setRGB(...s.sun.map(v => Math.min(1.2, v))); 
  }
  return { scene, sunDir, setSun, tick, water, sun, surface, canvasTex, fbm, hash };
}
