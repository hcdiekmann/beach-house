/* Page logic: outside views, first-person walking with collisions, mini plan. */
{
  const $ = id => document.getElementById(id), stage = $('stage'), say = (t, p) => { $('say').textContent = t; $('bar').style.width = p + '%'; return new Promise(r => setTimeout(r, 30)); };
  (async () => {
    let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('say').textContent = 'This browser cannot show 3D. Try a recent Chrome, Edge, Firefox or Safari.'; return; }
    const coarse = matchMedia('(pointer: coarse)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2)); renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    await say('Laying out the beach…', 20); const R = buildContext(THREE, renderer);
    await say('Building the house…', 45); const S = buildAll(THREE);
    await say('Making stone, timber and linen…', 65); const mats = buildMaterials(THREE, R);
    await say('Switching on the lights…', 92);
    const stored = await SUN.load(), light = new Float32Array(stored.n * 3), bakes = [], house = new THREE.Group(); let off = 0;
    for (const k in S.buckets) {
      const b = S.buckets[k], g = new THREE.BufferGeometry(), n = b.pos.length / 3;
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b.idx), 1));
      const bk = new THREE.BufferAttribute(light.subarray(off * 3, (off + n) * 3), 3); bk.usage = THREE.DynamicDrawUsage; g.setAttribute('bake', bk); bakes.push(bk); off += n;
      const m = new THREE.Mesh(g, mats[k]); m.name = k; m.castShadow = !['glass', 'frosted', 'carglass', 'shade', 'bulb', 'flame'].includes(k); m.receiveShadow = !['glass', 'shade', 'bulb', 'flame'].includes(k); if (k === 'glass') m.renderOrder = 5; if (k === 'frosted') m.renderOrder = 4; house.add(m);
    }
    if (off * 3 !== light.length) console.error('light.js does not match the model', off * 3, light.length);
    R.scene.add(house); { const wr = R.water.onBeforeRender; let n = 0; R.water.onBeforeRender = function (...a) { if (mode === 'walk' && n++ % 3) return; const v = house.visible; if (mode === 'walk') house.visible = false; wr.apply(this, a); house.visible = v; }; }

    // ---------- date and time ----------
    // eye adaptation: each room gets the exposure that suits its average light at that moment
    const P = S.buckets.plaster, walls = S.rooms.map(() => []); { let o = 0; for (const k in S.buckets) { if (k === 'plaster') break; o += S.buckets[k].pos.length; } for (let i = 0; i < P.pos.length; i += 3) S.rooms.forEach((r, j) => { const y = P.pos[i + 1], f = r.y || (r.lv ? 3.15 : .15); if (y > f + .2 && y < f + 2.4 && r.rects.some(q => P.pos[i] > q[0] - .02 && P.pos[i] < q[2] + .02 && P.pos[i + 2] > q[1] - .02 && P.pos[i + 2] < q[3] + .02)) walls[j].push(o + i + 1); }); }
    let OUT = .47, WALK = .62, now = null; const panel = { shade: mats.shade.color.clone(), bulb: mats.bulb.color.clone() };
    function setTime() {
      const day = +$('day').value, hour = $('hour').value / 60, s = now = SUN.at(day, hour), lamps = $('lamps').checked ? 1 : 0, d = SUN.date(day);
      R.setSun(s); stored.mix(s, lamps, light); for (const b of bakes) b.needsUpdate = true;
      S.rooms.forEach((r, j) => { let m = 0; for (const i of walls[j]) m += light[i]; r.exp = Math.max(.42, Math.min(2.6, .6 / Math.pow(m / Math.max(1, walls[j].length) + .002, .72))); });
      const k = Math.max(.72, Math.min(5, Math.pow(s.level, -.5))); OUT = .47 * k; WALK = .62 * k; for (const n of ['shade', 'bulb']) mats[n].color.copy(panel[n]).multiplyScalar(lamps ? 1 : Math.min(.4, .3 * s.sky[1]));
      $('dayText').textContent = d.text + ', ' + d.season; $('hourText').textContent = SUN.clock(hour); $('sunText').textContent = (s.el > 0 ? `Sun ${Math.round(s.el)}° high in the ${SUN.compass(s.az)}. ` : 'The sun is below the horizon. ') + `Sunrise ${SUN.clock(s.rise)}, sunset ${SUN.clock(s.set)}.`; $('day').setAttribute('aria-valuetext', d.text); $('hour').setAttribute('aria-valuetext', SUN.clock(hour));
    }
    let due = true; for (const id of ['day', 'hour', 'lamps']) $(id).addEventListener('input', () => { due = true; kick(); });
    const sunPanel = v => { $('sun').hidden = !v; $('b-sun').setAttribute('aria-expanded', v); }; $('b-sun').addEventListener('click', () => sunPanel($('sun').hidden)); $('sunHide').addEventListener('click', () => { sunPanel(false); $('b-sun').focus(); }); sunPanel(innerWidth > 1000);

    const cam = new THREE.PerspectiveCamera(38, 1.6, .3, 5000), orbit = new THREE.OrbitControls(cam, renderer.domElement); orbit.enableDamping = true; orbit.maxPolarAngle = Math.PI / 2 - .03; orbit.minDistance = 6; orbit.maxDistance = 200;
    const views = { beach: [[-17, 5.2, 1.5], [8.2, 2.7, 10.8], 'Seen from the beach'], street: [[36, 6.2, 19.5], [11, 2.7, 10.2], 'Seen from the street'], air: [[34, 23, -17], [10, 1, 10], 'Seen from the north-east'] };
    let mode = 'beach', exp = .47, raf = 0, last = 0, floorShown = -1, roomNow = null;
    const me = { x: 7.65, y: .15, z: 8, yaw: 0, pitch: 0 }, keys = {}, stick = { x: 0, y: 0 };

    // ---------- walking ----------
    const RAD = .2, EYE = 1.62, hit = (x, z, y) => { for (const c of S.colliders) { if (c[4] <= y + .32 || c[1] >= y + 1.7) continue; const dx = x - Math.max(c[0], Math.min(c[3], x)), dz = z - Math.max(c[2], Math.min(c[5], z)); if (dx * dx + dz * dz < RAD * RAD) return true; } return false; };
    const ground = (x, z, y) => { let h = x < -6 ? -(-6 - x) * .0522 : 0; for (const f of S.floors) { const r = f.r; if (x < r[0] || x > r[2] || z < r[1] || z > r[3]) continue; const v = f.ramp ? f.ramp(x, z) : f.y; if (v <= y + .42 && v > h) h = v; } return h; };
    const OUTSIDE = [[-60, -40, 31, -17.9], [-60, -17.9, 1.2, 60], [1.2, -5.6, 31, 25.8], [18.3, -40, 31, 60]], free = (x, z) => OUTSIDE.some(r => x > r[0] && x < r[2] && z > r[1] && z < r[3]);
    function step(dx, dz) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .06)); for (let i = 0; i < n; i++) for (const [a, b] of [[dx / n, 0], [0, dz / n]]) { const x = me.x + a, z = me.z + b, y = ground(x, z, me.y); if (free(x, z) && !hit(x, z, y)) { me.x = x; me.z = z; me.y = y; } } }
    const roomAt = () => { const lv = me.y > 2.2 ? 1 : 0; return S.rooms.find(r => r.lv === lv && r.rects.some(q => me.x > q[0] - .08 && me.x < q[2] + .08 && me.z > q[1] - .16 && me.z < q[3] + .16)); };
    let eyeY = 0;
    function walk(dt) {
      const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - stick.y, s = (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + stick.x, t = (keys.arrowright || keys.e ? 1 : 0) - (keys.arrowleft || keys.q ? 1 : 0);
      me.yaw += t * dt * 1.8; const l = Math.hypot(f, s); if (l > .05) { const v = (keys.shift ? 3.4 : 1.75) * dt / Math.max(1, l), sn = Math.sin(me.yaw), cs = Math.cos(me.yaw); step((sn * f + cs * s) * v, (-cs * f + sn * s) * v); }
      eyeY += (me.y - eyeY) * Math.min(1, dt * 11); cam.position.set(me.x, eyeY + EYE, me.z); cam.rotation.set(me.pitch, -me.yaw, 0, 'YXZ');
      const r = roomAt(), lv = me.y > 2.2 ? 1 : 0; if (r !== roomNow) { roomNow = r; label(); if (r) { $('b-walk').setAttribute('aria-pressed', r.unit === 'S' && !r.out); $('b-walkR').setAttribute('aria-pressed', r.name === 'Roof terrace'); $('b-walkG').setAttribute('aria-pressed', r.name === 'Gym deck'); $('b-walkA').setAttribute('aria-pressed', r.unit === 'A'); $('b-walkB').setAttribute('aria-pressed', r.unit === 'B'); } } if (lv !== floorShown) mini(lv); const m = $('me'); if (m) m.setAttribute('transform', floorShown === lv ? `translate(${me.x.toFixed(2)} ${me.z.toFixed(2)}) rotate(${(me.yaw * 57.2958).toFixed(1)})` : 'translate(-99 0)');
    }
    function label() { if (mode !== 'walk') { $('t').textContent = 'Erf 3555 beach house'; $('s').textContent = views[mode][2] + '. Drag to turn, scroll to zoom.'; return; } const r = roomNow, up = !r && me.y > .5 && me.z > 7.9 && me.z < 14.5, bal = !r && !up && me.y > 2.2; const side = unitNow(), front = me.x > .5 && me.z > 0 && me.z < 20.3, deck = front && me.x < 3.25; const spi = me.x > PLAN.stairU.x0 && me.x < PLAN.stairU.xe && me.z > PLAN.stairU.z0 && me.z < PLAN.stairU.z1 && (me.y > .2 || me.x < PLAN.stairU.xf); $('t').textContent = r ? r.name : spi ? 'Outside stair' : up ? 'Door to the roof terrace' : bal ? 'Balcony' : front && me.x < 7.75 && me.z < 3 ? 'Kitchen terrace' : front && me.z < 2.6 ? 'Lawn' : deck ? 'Beach terrace' : 'Garden'; $('s').textContent = r ? (r.unit === 'S' ? 'Shared, ' : 'Unit ' + r.unit + ', ') + r.area.toFixed(1) + ' m². ' + r.note : spi ? 'From the front garden to the roof terrace and the gym deck' : up ? 'Shared' : bal ? 'Private to unit ' + side : 'Outside, shared'; }
    let look = -1;
    function mini(lv) { floorShown = lv; $('mini').innerHTML = planSVG(S, lv, false); $('f0').setAttribute('aria-pressed', !lv); $('f1').setAttribute('aria-pressed', !!lv); $('mini').querySelectorAll('.room').forEach(g => { const f = () => go(+g.dataset.i); g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }); }
    const first = (u, lv) => S.rooms.findIndex(r => r.unit === u && r.lv === lv), unitNow = () => me.z < 7.85 ? 'A' : me.z > 14.35 ? 'B' : 'S';
    function go(i) { const r = S.rooms[i]; me.x = r.at[0]; me.z = r.at[1]; me.y = eyeY = r.y || (r.lv ? 3.15 : .15); me.yaw = r.yaw * Math.PI / 180; me.pitch = r.area < 3 ? -.62 : r.area < 7.5 ? -.36 : i ? -.08 : 0; if (r.out) exp = WALK; else if (r.exp) exp = r.exp; stage.focus({ preventScroll: true }); kick(); }
    $('f0').addEventListener('click', () => go(first(unitNow(), 0))); $('f1').addEventListener('click', () => go(first(unitNow(), 1)));

    function set(m) {
      const unit = m === 'walkA' ? 'A' : m === 'walkB' ? 'B' : 'S'; mode = m.startsWith('walk') ? 'walk' : m; const w = mode === 'walk'; document.body.classList.toggle('walk', w); for (const k of ['walk', 'walkA', 'walkB', 'walkR', 'walkG', 'beach', 'street', 'air']) $('b-' + k).setAttribute('aria-pressed', k === m); for (const k of ['map', 'hint', 'stick']) $(k).hidden = !w; orbit.enabled = !w; for (const k in keys) keys[k] = 0;
      if (!w && document.pointerLockElement) document.exitPointerLock();
      cam.near = w ? .06 : .5; fov(); if (w) { roomNow = null; go(m === 'walkG' ? S.rooms.findIndex(r => r.name === 'Gym deck') : unit === 'B' ? S.rooms.findIndex(r => r.unit === 'B' && /edroom/.test(r.name)) : first(unit, m === 'walkR' ? 1 : 0)); mini(m === 'walkR' || m === 'walkG' ? 1 : 0); } else { const [p, t] = views[m].slice(0, 2).map(v => new THREE.Vector3(...v)); orbit.target.copy(t); cam.position.copy(t).addScaledVector(p.sub(t), Math.max(1, Math.sqrt(1.35 / cam.aspect))); exp = OUT; } label(); kick();
    }
    const fov = () => { cam.fov = mode === 'walk' ? (cam.aspect > 1 ? 66 : 80) : 38; cam.updateProjectionMatrix(); };
    for (const k of ['walk', 'walkA', 'walkB', 'walkR', 'walkG', 'beach', 'street', 'air']) $('b-' + k).addEventListener('click', () => set(k));

    // ---------- input ----------
    addEventListener('keydown', e => { if (mode !== 'walk' || !$('plans').hidden || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'q', 'e', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys[k] = 1; if (k.startsWith('arrow')) e.preventDefault(); kick(); } });
    addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
    const turn = (dx, dy, k) => { me.yaw += dx * k; me.pitch = Math.max(-1.35, Math.min(1.35, me.pitch - dy * k)); kick(); };
    let px = 0, py = 0, moved = 0;
    stage.addEventListener('pointerdown', e => { if (mode !== 'walk' || look >= 0 || document.pointerLockElement) return; look = e.pointerId; px = e.clientX; py = e.clientY; moved = 0; stage.setPointerCapture(e.pointerId); stage.focus({ preventScroll: true }); });
    stage.addEventListener('pointermove', e => { if (document.pointerLockElement) { turn(Math.max(-120, Math.min(120, e.movementX)), Math.max(-120, Math.min(120, e.movementY)), .0022); return; } if (e.pointerId !== look) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; moved += Math.abs(dx) + Math.abs(dy); turn(-dx, -dy, .0042); });
    const up = e => { if (e.pointerId !== look) return; look = -1; if (e.type === 'pointerup' && e.pointerType === 'mouse' && moved < 5) try { const p = stage.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) {} };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    { const st = $('stick'), kn = st.firstElementChild; let id = -1; const mv = e => { const b = st.getBoundingClientRect(); let x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; kn.style.transform = `translate(${x * 38}px,${y * 38}px)`; kick(); }; const end = e => { if (e.pointerId === id) { id = -1; stick.x = stick.y = 0; kn.style.transform = ''; } };
      st.addEventListener('pointerdown', e => { id = e.pointerId; st.setPointerCapture(id); mv(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end); }

    // ---------- plans ----------
    $('p0').innerHTML = planSVG(S, 0, true); $('p1').innerHTML = planSVG(S, 1, true); const row = (t, v) => { const r = document.createElement('tr'); for (const x of [t, v]) r.appendChild(document.createElement('td')).textContent = x; return r; };
    for (const u of ['S', 'A', 'B']) { const R = S.rooms.filter(r => r.unit === u); R.forEach(r => $('areas' + u).appendChild(row(r.name + (r.name === 'Landing' || r.out || r.unit === 'S' ? '' : r.lv ? ', upstairs' : ', ground floor'), r.area.toFixed(1) + ' m²'))); $('areas' + u).appendChild(row(u === 'S' ? 'Total indoors without garage' : 'Total', R.filter(r => r.name !== 'Garage' && !r.out).reduce((n, r) => n + r.area, 0).toFixed(0) + ' m²')); }
    { const north = 9.75 * 5, hall = 12 * 6.2 + 2.25 * .3, south = 12 * 6.1, foot = north + hall + 17.5 * 6.1, up = north + south; // outside walls
      for (const q of [['Ground floor, outside walls', foot.toFixed(0) + ' m²'], ['Upper floor, outside walls', up.toFixed(0) + ' m²'], ['Total built area', (foot + up).toFixed(0) + ' m²'], ['Share of the erf covered', Math.round(foot / 413 * 100) + '%'], ['Ridge height above ground', (PLAN.plate + 3.05 * Math.tan(PLAN.pitch * Math.PI / 180) + .22).toFixed(1) + ' m'], ['Living hall, inside', '11.4 × 6.2 m'], ['Living hall, floor to ceiling', (PLAN.HC - PLAN.F0).toFixed(1) + ' m, 2.7 m under the beams'], ['Roof build-up above the hall ceiling', Math.round((PLAN.RT - PLAN.HC) * 100) + ' cm'], ['Roof terrace above ground', PLAN.RT.toFixed(1) + ' m'], ['Clear glass railing on the roof terrace', '1.1 m high'], ['Gym deck above ground', PLAN.DK.toFixed(2) + ' m'], ['Frosted glass around the gym deck', '1.8 m high'], ['Garage, inside', '11.7 × 5.5 m, less the pantry and utility room'], ['Garage door, clear height', '2.4 m'], ['Pickup with closed roof tent', '5.33 × 1.86 × 2.24 m'], ['Parking bay of unit A, gate closed', '5.4 × 3.2 m'], ['Opening of unit A\'s electric gate', '2.8 m'], ['Lawn on the north side', '13 × 2 m, with a hedge along the wall'], ['Distance to beach boundary', '2.6 m'], ['Distance to street boundary', '5.6 m, garage 0.15 m'], ['Distance to north boundary', '3.0 m'], ['Distance to south boundary', '0 m, on the border']]) $('size').appendChild(row(...q)); }
    const show = v => { $('plans').hidden = !v; $('b-plans').setAttribute('aria-pressed', v); if (v) $('close').focus(); else { $('b-plans').focus(); kick(); } }; $('b-plans').addEventListener('click', () => show(true)); $('close').addEventListener('click', () => show(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('plans').hidden) show(false); });

    // ---------- drawing ----------
    const inRoom = () => roomNow && !roomNow.out;
    const busy = () => look >= 0 || stick.x || stick.y || Object.values(keys).some(Boolean);
    function draw(t, dt) { if (due) { due = false; setTime(); if (mode === 'walk' && inRoom()) exp = roomNow.exp; else exp = mode === 'walk' ? WALK : OUT; } R.tick(t); mats.flame.color.setRGB(3.2, .9, .14).multiplyScalar(Math.min(1, .6 / exp)); mats.flame.opacity = .56 + .1 * Math.sin(t * 11) * Math.sin(t * 7.3); if (mode === 'walk') walk(dt); else orbit.update(); const want = mode === 'walk' && inRoom() ? roomNow.exp : mode === 'walk' ? WALK : OUT; exp += (want - exp) * Math.min(1, dt * 2.5); renderer.toneMappingExposure = exp; const w = mode === 'walk' && inRoom() ? 1 : 0; mats.wb.value.set(1 - .07 * w, 1, 1 + .11 * w); renderer.render(R.scene, cam); return Math.abs(want - exp) > .005; }
    function frame(ms) { raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; const more = draw(still ? 1 : ms / 1000, dt); if ((!still || more || busy()) && $('plans').hidden && !app.stop) kick(); }
    function kick() { if (!raf && !app.stop) raf = requestAnimationFrame(frame); } orbit.addEventListener('change', kick);
    const app = window.houseApp = { S, me, cam, set, go, draw, step, hit, ground, free, renderer, R, stop: location.hash === '#still' };
    stage.appendChild(renderer.domElement); let start = true;
    const ro = new ResizeObserver(() => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; if (start) { start = false; set('beach'); $('wait').remove(); app.ready = 1; } else { fov(); kick(); } }); ro.observe(stage);
  })().catch(e => { $('say').textContent = 'The model could not be loaded. Reload the page to try again.'; console.error(e); });
}
