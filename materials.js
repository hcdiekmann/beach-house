/* Generated materials. Each surface is lit by the live sun plus the light stored per vertex in light.js (sky, bounced sun and lamps). */
function buildMaterials(THREE, ctx) {
  const { surface, canvasTex, fbm, hash } = ctx, G = v => Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2), out = {};
  const tone = (n, f, t) => { const a = ALBEDO[n]; t = t || 0; return [G(a[0] * f * (1 + t)), G(a[1] * f), G(a[2] * f * (1 - t))]; };
  const wb = { value: new THREE.Vector3(1, 1, 1) }; out.wb = wb;
  function lit(m) { // read baked light instead of the sky map's diffuse term, and dim sky reflections indoors
    m.onBeforeCompile = s => { s.uniforms.wb = wb;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bake; varying vec3 vBake;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBake = bake;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBake; uniform vec3 wb;').replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb *= wb;\n#include <tonemapping_fragment>').replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nirradiance = vec3(0.0); iblIrradiance = vBake * PI;\nfloat occ = clamp(dot(vBake, vec3(0.33)) * 1.1, 0.0, 1.0); radiance = mix(vBake * 1.2, radiance, occ * occ);');
    }; return m;
  }
  const std = (o) => lit(new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0 }, o)));
  const tex = (name, size, w, h, fn, bump, o) => { const t = surface(size, fn, bump); for (const k of ['map', 'normalMap']) t[k].repeat.set(1 / w, 1 / h); out[name] = std(Object.assign({ map: t.map, normalMap: t.normalMap }, o)); return t; };
  const flat = (name, o) => { const a = ALBEDO[name]; out[name] = std(Object.assign({ color: new THREE.Color(a[0], a[1], a[2]) }, o)); };
  const grain = (u, v, k, s) => fbm(u + k * 0.37, (v * s + k * 0.61) % 1, 8, 2) * 0.6 + fbm(u * 1 + k * 0.13, (v * s * 4 + k * 0.29) % 1, 8, 3) * 0.7; // streaks along u

  tex('plaster', 512, 2.4, 2.4, (u, v) => { const a = fbm(u, v, 4, 5), b = fbm(u + .3, v + .6, 32, 3); return [...tone('plaster', 1 + (a - .5) * .13 + (b - .5) * .05, (a - .5) * .03), a * .5 + b * .5]; }, 1.6, { roughness: 0.93 });
  const slabs = (name, n, joint, vary, o, w) => tex(name, 1024, w, w, (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), e = Math.min(x - i, 1 - x + i, y - j, 1 - y + j), a = fbm(u + hash(i, j) * .5, v + hash(j, i + 9) * .5, 8, 5), b = fbm(u, v, 128, 2); const f = 1 + (hash(i * 3 + 1, j * 5 + 2) - .5) * vary + (a - .5) * .16 + (b - .5) * .06; return e < joint ? [...tone(name, .7), .35] : [...tone(name, f, (a - .5) * .05), .75 + a * .1 + b * .04]; }, 2.2, o);
  slabs('floor', 2, 0.004, 0.09, { roughness: 0.5 }, 1.8); slabs('stone', 2, 0.005, 0.1, { roughness: 0.8 }, 1.4); slabs('tile', 4, 0.012, 0.12, { roughness: 0.55 }, 1.2);
  const planks = (name, size, n, w, len, vary, gr, bump, o, stag) => tex(name, size, len, w, (u, v) => { // n planks over w metres, running along u
    const y = v * n, k = Math.floor(y), fy = y - k, sh = stag ? hash(k, 31) : 0, x = (u + sh) % 1, seam = stag && x < 0.0012 * 4 / len, g = grain(u, fy, k, 1), kn = fbm(u + k * .23, v, 16, 2), knot = kn > .66 ? (kn - .66) * 3 : 0;
    const f = 1 + (hash(k, 5) - .5) * vary + (g - .62) * gr - knot; return fy < .014 || fy > .986 || seam ? [...tone(name, .42), 0] : [...tone(name, f, (g - .6) * .06), .8 + (g - .6) * .35]; }, bump, o);
  planks('boards', 1024, 8, 1.36, 3.2, .12, .34, 2.6, { roughness: .82, side: THREE.DoubleSide }); planks('oak', 1024, 6, 1.2, 2.4, .3, .55, 1.6, { roughness: .55 }, true); planks('deck', 512, 8, 1.12, 2.4, .3, .6, 3, { roughness: .9 });
  const wood = (name, gr, bump, o) => tex(name, 512, 1.3, .5, (u, v) => { const g = grain(u, v, 2, 1), c = fbm(u * 1, (v * 4) % 1, 4, 3) > .69 ? .4 : 0; return [...tone(name, 1 + (g - .62) * gr - c, (g - .6) * .08), g - c]; }, bump, o);
  wood('beam', .4, 3, { roughness: .88 }); wood('slat', .8, 2, { roughness: .9 }); wood('darkwood', 1.1, 3, { roughness: .6 }); wood('palewood', .6, 1.5, { roughness: .65 }); wood('frame', .35, .8, { roughness: .7 });
  const weave = (name, n, bump, w) => tex(name, 256, w || .25, w || .25, (u, v) => { const a = Math.sin(u * n * 6.283) * Math.sin(v * n * 6.283), b = fbm(u, v, 16, 3); return [...tone(name, 1 + a * .05 + (b - .5) * .12), .5 + a * .3 + b * .3]; }, bump, { roughness: .97 });
  for (const n of ['linen', 'linen2', 'tan', 'rust', 'sage']) weave(n, 28, 1.2);
  tex('jute', 512, 1, 1, (u, v) => { const r = v * 56, f = Math.sin((r % 1) * 3.1416), k = Math.floor(r), s = .5 + .5 * Math.sin(u * 251 + k * 2.1), n = fbm(u, v, 8, 4), st = fbm(u, (v * 1) % 1, 64, 2); return [...tone('jute', .62 + f * .4 + s * .1 + (n - .5) * .5 + (hash(k, 3) - .5) * .22 + (st - .4) * .2), f * .8 + s * .2]; }, 2.5, { roughness: 1 });
  tex('hide', 256, .6, .6, (u, v) => { const a = fbm(u, v, 4, 5), b = fbm(u, (v * 4) % 1, 64, 2); return [...tone('hide', 1 + (a - .5) * .7 + (b - .4) * .25), b]; }, .8, { roughness: .75 });
  tex('shingle', 512, 1.6, 1.6, (u, v) => { const y = v * 8, k = Math.floor(y), fy = y - k, x = u * 10 + (k & 1) * .5 + hash(k, 8) * .3, i = Math.floor(x) % 10, fx = x - Math.floor(x), n = fbm(u, v, 32, 3); const gap = fx < .03 || fy < .07; return gap ? [...tone('shingle', .35), 0] : [...tone('shingle', 1 + (hash(i + 3, k + 17) - .5) * .5 + (n - .5) * .4), .95 - fy * .5]; }, 4, { roughness: .92, side: THREE.DoubleSide });
  tex('zellige', 512, .8, .8, (u, v) => { const x = u * 8, y = v * 8, i = Math.floor(x), j = Math.floor(y), e = Math.min(x - i, 1 - x + i, y - j, 1 - y + j), n = fbm(u, v, 16, 3); return e < .02 ? [...tone('zellige', .72), .3] : [...tone('zellige', 1 + (hash(i, j + 60) - .5) * .24 + (n - .5) * .1), .8 + n * .12]; }, 2, { roughness: .22 });
  tex('lawn', 512, 1.4, 1.4, (u, v) => { const a = fbm(u, v, 8, 4), s = hash(u * 512 | 0, (v * 512 | 0) + 7); return [...tone('lawn', .85 + (a - .5) * .7 + s * .3, (a - .5) * .15), a * .4 + s * .6]; }, 2, { roughness: 1 });
  tex('gravel', 512, 1.6, 1.6, (u, v) => { const a = fbm(u, v, 64, 3), b = fbm(u, v, 4, 3), s = hash(u * 512 | 0, v * 512 | 0); return [...tone('gravel', .85 + (a - .4) * .7 + (b - .5) * .25 + s * .1), a]; }, 4, { roughness: 1 });
  tex('paver', 512, 1, 1, (u, v) => { const y = v * 10, k = Math.floor(y), x = u * 5 + (k & 1) * .5, i = Math.floor(x) % 5, fx = x - Math.floor(x), fy = y - k, n = fbm(u, v, 32, 3), e = Math.min(Math.min(fx, 1 - fx) * 2, fy, 1 - fy); return e < .05 ? [...tone('paver', .6), .2] : [...tone('paver', 1 + (hash(i, k + 90) - .5) * .28 + (n - .5) * .2), .8 + n * .1]; }, 2.5, { roughness: .92 });
  tex('onyx', 256, 1, 1, (u, v) => { const a = fbm(u, v, 8, 4); return [...tone('onyx', .7 + a * .6, (a - .5) * .3), .5]; }, 0, { roughness: .3, emissive: new THREE.Color(.05, .025, .01) });
  tex('glaze', 256, 1, 1, (u, v) => { const a = fbm(u, v, 16, 4); return [...tone('glaze', .75 + a * .45), a]; }, 1, { roughness: .28 });

  flat('black', { roughness: .5 }); flat('satin', { roughness: .32 }); flat('trim', { roughness: .8 }); flat('joinery', { roughness: .72 }); flat('screed', { roughness: .75 }); flat('zinc', { roughness: .5, metalness: .4 });
  flat('paper'); flat('bronze', { roughness: .4 }); flat('clay', { roughness: .9 }); flat('lemon', { roughness: .5 }); flat('white', { roughness: .9 }); flat('counter', { roughness: .35 }); flat('ceramic', { roughness: .15 }); flat('water', { roughness: .05 }); flat('rubber'); flat('char'); flat('brickfire', { roughness: .95 }); flat('petal'); flat('car', { roughness: .3, metalness: .25 }); flat('carwhite', { roughness: .28 }); flat('carblue', { roughness: .3 }); flat('carsand', { roughness: .32 }); flat('taillight', { roughness: .15 }); flat('canvas', { roughness: .9 });
  flat('brass', { roughness: .35, metalness: .75 }); flat('steel', { roughness: .3, metalness: .8 }); flat('mirror', { roughness: .12, metalness: 1, color: new THREE.Color(.42, .43, .43), envMapIntensity: .4 });
  for (const n of ['leaf', 'olive', 'coral', 'grass', 'aloe', 'sageleaf', 'turf']) flat(n, { side: THREE.DoubleSide, roughness: .8 }); flat('curtain', { side: THREE.DoubleSide, roughness: .95 });
  out.shade = new THREE.MeshBasicMaterial({ color: new THREE.Color(.6, .5, .38), side: THREE.DoubleSide }); out.flame = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.15, .22), transparent: true, opacity: .62, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }); out.bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1.1) });
  out.glass = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .03, metalness: 0, transparent: true, opacity: .07, depthWrite: false, envMapIntensity: .8 }); out.carglass = new THREE.MeshStandardMaterial({ color: 0x0a0c0e, roughness: .1, envMapIntensity: .3, side: THREE.DoubleSide });

  for (const k in out) if (out[k].isMaterial) out[k].shadowSide = THREE.DoubleSide; // thin joints stay light-tight

  // pictures, painted here
  let sd = 3; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const paint = (name, w, h, draw) => { const t = canvasTex(w, h, g => draw(g, w, h)); out[name] = std({ map: t, roughness: .75 }); };
  const mottle = (g, w, h, cols, n) => { for (let i = 0; i < n; i++) { g.globalAlpha = .1 + r() * .16; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(r() * w - 60, r() * h - 40, 30 + r() * 200, 6 + r() * 60); } g.globalAlpha = 1; };
  paint('art1', 768, 512, (g, w, h) => { g.fillStyle = '#26312f'; g.fillRect(0, 0, w, h); mottle(g, w, h, ['#3b4a48', '#151c1b', '#4a5652', '#1d2625'], 260);
    for (let i = 0; i < 13; i++) { const x = 90 + r() * (w - 180), y = 70 + r() * (h - 140), s = 34 + r() * 26, up = r() < .5 ? 1 : -1; g.save(); g.translate(x, y); g.rotate(-.5 + r()); g.scale(s / 50, s / 50); g.fillStyle = ['#e6d9b8', '#d8c79c', '#efe6cf'][i % 3];
      g.beginPath(); g.moveTo(-46, 4); g.quadraticCurveTo(-12, -14, 20, -8); g.quadraticCurveTo(42, -10, 54, -2); g.quadraticCurveTo(36, 4, 18, 8); g.quadraticCurveTo(-10, 16, -46, 4); g.fill();
      g.beginPath(); g.moveTo(-10, -4); g.quadraticCurveTo(-34, -40 * up, -20, -74 * up); g.quadraticCurveTo(4, -52 * up, 16, -4); g.fill(); g.beginPath(); g.moveTo(-2, 0); g.quadraticCurveTo(18, -34 * up, 50, -54 * up); g.quadraticCurveTo(38, -18 * up, 14, 4); g.fill(); g.restore(); } mottle(g, w, h, ['#26312f'], 26); });
  paint('art2', 768, 512, (g, w, h) => { g.fillStyle = '#3d1613'; g.fillRect(0, 0, w, h); mottle(g, w, h, ['#5a1f19', '#2a0f0e', '#6b2a20', '#1f1211'], 260); g.strokeStyle = '#8e6656'; g.lineWidth = 5;
    for (let b = 0; b < 5; b++) { let x = -20, y = 60 + b * 100 + r() * 40, a = -.15 + r() * .3; g.beginPath(); g.moveTo(x, y); const L = []; while (x < w + 20) { x += 46; a += -.12 + r() * .24; y += Math.sin(a) * 34; g.lineTo(x, y); L.push([x, y]); } g.stroke();
      L.forEach((p, i) => { g.save(); g.translate(p[0], p[1]); g.rotate((i % 2 ? 1 : -1) * (.7 + r() * .6)); g.fillStyle = ['#d9b3a0', '#c99a86', '#e6cbb8'][Math.floor(r() * 3)]; const l = 62 + r() * 30; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -26, l, 0); g.quadraticCurveTo(l * .5, 26, 0, 0); g.fill(); g.strokeStyle = 'rgba(90,40,32,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .9, 0); g.stroke(); g.restore(); }); } mottle(g, w, h, ['#3d1613'], 24); });
  paint('art3', 768, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); for (const [t, c] of [[0, '#cfd2cb'], [.45, '#e6dfcf'], [.5, '#8c9c9a'], [.62, '#a9b1a8'], [.68, '#e9e0cc'], [1, '#c9b793']]) q.addColorStop(t, c); g.fillStyle = q; g.fillRect(0, 0, w, h); mottle(g, w, h, ['#e8e2d3', '#b7b9b0', '#d3c4a4'], 200); });
  paint('art4', 512, 700, (g, w, h) => { g.fillStyle = '#ddd2bd'; g.fillRect(0, 0, w, h); mottle(g, w, h, ['#cfc1a6', '#e7dfcf'], 120); g.fillStyle = '#5a4131'; g.beginPath(); g.ellipse(w * .5, h * .62, 130, 170, .2, 0, 7); g.fill(); g.fillStyle = '#b9764f'; g.beginPath(); g.ellipse(w * .47, h * .3, 96, 90, 0, 0, 7); g.fill(); mottle(g, w, h, ['#ddd2bd'], 30); });
  return out;
}
