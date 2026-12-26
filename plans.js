/* Draws a floor plan as SVG from the same data that builds the 3D house, so the two cannot disagree. */
const UNIT = { A: { fill: '#dfe9ea' }, B: { fill: '#f3e0cf' }, S: { fill: '#fffdf8' } }; // floor colours on the plans
/* Label position, text (| = new line) and optional size for every room */
const LABEL = {
  'S0Living hall': [10.5, 12.9, 'Shared|living hall', .37], 'S0Guest toilet': [4.62, 8.5, 'WC', .26], 'S0Double garage': [11.9, 17.2, 'Double garage', .34],
  'S1Roof terrace': [9.9, 9.5, 'Roof terrace', .42],
  'B0Lobby and stairs': [8.07, 14.95, 'B', .24], 'B0Garden bedroom': [5.0, 15.6, 'Bedroom', .4], 'B0Garden bathroom': [5.3, 18.85, 'Bathroom', .26], 'B1Landing': [8.07, 19.58, 'Stairs', .22], 'B1Sea bedroom': [5.2, 17.35, 'Bedroom'], 'B1Sea bathroom': [5.4, 15.65, 'Bathroom', .26],
  'B1Street bedroom': [13.3, 17.35, 'Bedroom'], 'B1Hallway': [9.75, 18.9, 'Hallway', .32], 'B1Street bathroom': [12.95, 15.65, 'Bathroom', .26],
  'A0Small living kitchen': [9.6, 5.5, 'Living kitchen', .34], 'A0Entrance': [11.75, 5.5, 'Entrance A', .26], 'A1Landing': [8.3, 4.78, 'Landing', .27], 'A1Sea bedroom': [4.65, 4.75, 'Bedroom'], 'A1Bathroom': [8.45, 6.6, 'Bathroom', .26], 'A1Palm bedroom': [11.25, 5.0, 'Bedroom']
};
function planSVG(S, lv, big) {
  const { a, b, c, d } = ERF3555.SURVEY, P = S.plan[lv], f = n => +n.toFixed(3), F = lv ? PLAN.F1 : PLAN.F0, o = [];
  const site = big && !lv, vb = site ? [-1.6, -1.8, 24, 24] : big ? [0.6, 1.9, 16.4, 19.4] : [0, 0, 16.4, 20.6];
  const rc = (q, s) => `<rect x="${f(q[0])}" y="${f(q[1])}" width="${f(q[2] - q[0])}" height="${f(q[3] - q[1])}" ${s}/>`, tx = (x, y, s, z, e) => `<text x="${f(x)}" y="${f(y)}" font-size="${z}" text-anchor="middle" fill="#23201b" ${e || ''}>${s}</text>`;
  if (site) {
    o.push(`<polygon points="${[a, b, c, d].map(p => p.join()).join(' ')}" fill="#f3ead9" stroke="#9b4a2c" stroke-width=".06" stroke-dasharray=".4 .15"/>`);
    for (const q of [[1.2, 3, 3.25, 20], [5.75, 2.35, 7.75, 3], [.42, .2, 4.9, 3], [.42, 3, 1.2, 4.6], [13, 5.3, 16.6, 7.3], [15.25, 14.2, 20.36, 20], [15.25, 8, 20.3, 9.6]]) o.push(rc(q, 'fill="#e3d8c3"'));
    o.push(rc([4.96, .36, 20, 2.35], 'fill="#c3cf9f"'), tx(9.4, 1.55, 'Lawn', .5), rc([14.65, -.2, 15.75, .36], 'fill="#e3d8c3"'), ...[0, 1, 2, 3, 4, 5, 6].map(i => rc([14.7, .48 + i * .68, 15.7, 1 + i * .68], 'fill="#e3d8c3"')), tx(15.2, -.55, 'Gate A', .4)); for (const p of ERF3555.EST.palms.slice(0, 2)) o.push(`<circle cx="${p.x}" cy="${p.z}" r="${p.crown}" fill="#7d8a5a" fill-opacity=".25" stroke="#7d8a5a" stroke-width=".04" stroke-dasharray=".25 .15"/><circle cx="${p.x}" cy="${p.z}" r=".5" fill="#6d5c49"/>`, tx(p.x, p.z + 1.2, 'Palm kept', .5));
    o.push(tx(10, -.6, '20.26 m', .55, 'style="fill:#9b4a2c"'), tx(10, 21.15, '20.28 m, house wall on the border', .55, 'style="fill:#9b4a2c"'), tx(0, 0, '20.45 m, beach side', .55, 'style="fill:#9b4a2c" transform="translate(-.5 10) rotate(-90)"'), tx(0, 0, '20.34 m, street side', .55, 'style="fill:#9b4a2c" transform="translate(21.4 10) rotate(-90)"'), tx(17.4, 18.2, 'Driveway', .5), ...[[.2, 4.75, 1.2, 6.05], [.2, 10.48, 1.2, 12.83]].map(q => rc(q, 'fill="#e3d8c3"')), ...[[.31, .1, .51, 4.75], [.31, 6.05, .51, 10.48], [.31, 12.83, .51, 20.05]].map(q => rc(q, 'fill="#b3a68f"')), rc([.5, 7.92, 3.25, 8.04], 'fill="#23201b"'), ...[0, 1, 2, 3, 4, 5].map(i => rc([15.45, 10.05 + i * .7, 16.35, 10.6 + i * .7], 'fill="#e3d8c3"')), rc([19.85, 14.1, 19.97, 20], 'fill="#23201b"'), rc([20.02, 9.7, 20.22, 14.26], 'fill="#b3a68f"'), tx(0, 0, 'Electric gate', .34, 'transform="translate(19.65 18.45) rotate(-90)"'), tx(18.5, 8.95, 'Main entrance', .42), tx(14.75, 6.45, 'Entrance A', .34), tx(0, 0, 'Beach terrace', .45, 'transform="translate(2.1 13.2) rotate(-90)"'));
  }
  if (!big && !lv) o.push(rc([1.2, 3, 3.25, 20], 'fill="#e3d8c3"'), rc([.42, .2, 4.9, 3], 'fill="#e3d8c3"'));
  if (lv) o.push(rc([3.25, 7.7, 15.25, 14.5], 'fill="#e3d8c3"')); if (lv && big) o.push(...[['A', 3.2, 7.9], ['B', 14.3, 19.7]].flatMap(([u, s, e]) => [rc([1.85, s, 3.25, e], 'fill="#e3d8c3" stroke="#23201b" stroke-width=".03"'), tx(0, 0, 'Balcony ' + u, .36, `transform="translate(2.65 ${s + (u === 'A' ? 2.75 : 3.6)}) rotate(-90)"`)]));
  S.rooms.forEach((r, i) => { if (r.lv !== lv) return; const m = r.rects.map(q => rc(q, `class="fillr" fill="${r.out ? '#e3d8c3' : UNIT[r.unit].fill}"`)).join('');
    o.push(big ? `<g>${m}</g>` : `<g class="room" data-i="${i}" tabindex="0" role="button" aria-label="Go to ${r.unit === 'S' ? 'shared' : 'unit ' + r.unit}, ${r.name}">${m}</g>`); });
  const g = []; // furniture
  for (const t of S.items) if (Math.abs(t.y - F) < 0.31 && (site || t.x < 15.5)) g.push(`<rect x="${f(-t.w / 2)}" y="${f(-t.d / 2)}" width="${f(t.w)}" height="${f(t.d)}" rx="${t.name === 'Round table' ? t.w / 2 : .05}" transform="translate(${f(t.x)} ${f(t.z)}) rotate(${f(-t.a * 180 / Math.PI)})"/>`);
  o.push(`<g fill="${big ? '#f3eee4' : '#efe8da'}" stroke="#b3a68f" stroke-width=".025" pointer-events="none">${g.join('')}</g>`);
  if (!lv) o.push(tx(8.43, 17.42, 'W', .26), tx(8.43, 18.05, 'D', .26), tx(0, 0, 'Storage', .26, 'transform="translate(8.26 19.17) rotate(-90)"')); if (site) o.push('<circle cx="15.36" cy="13.7" r=".09" fill="#9b4a2c"/>', tx(15.9, 13.8, 'Tap', .32));
  { const A = PLAN.stairA, Q = PLAN.stairB, C = PLAN.stairC, line = d => o.push(`<path d="${d}" fill="none" stroke="#8a7f6c" stroke-width=".03" pointer-events="none"/>`), za = (A.z0 + A.z1) / 2, xb = (Q.x0 + Q.x1) / 2;
    for (let i = 0; i < A.n; i++) { const x = A.x1 - i * .25; if (!lv || x <= A.well) line(`M${f(x)} ${A.z0}V${A.z1}`); } for (let i = 0; i < Q.n; i++) line(`M${Q.x0} ${f(Q.z0 + i * .25)}H${Q.x1}`);
    for (let i = 0; i < C.n; i++) { const x = C.x1 - i * .25; if (lv ? x <= C.well : x >= 6.04) line(`M${f(x)} ${C.z0}V${C.z1}`); } line(`M${lv ? C.well - .2 : C.x1 - .2} 8.55H${lv ? C.x0 + .2 : 6.25}m.2 -.15l-.2 .15l.2 .15`);
    line(`M${lv ? A.well - .2 : A.x1 - .2} ${f(za)}H${A.x0 + .2}m.2 -.15l-.2 .15l.2 .15`); line(`M${f(xb)} ${Q.z0 + .2}V${Q.z1 - .2}m-.15 -.2l.15 .2l.15 -.2`); }
  o.push(`<g fill="#23201b" pointer-events="none">${P.walls.map(q => rc(q, '')).join('')}${(P.rails || []).map(q => rc(q, 'fill="#b3a68f"')).join('')}</g>`);
  for (const w of P.opens) { const s = w.a, e = w.a + w.w, m = (w.p0 + w.p1) / 2, L = (u, v, u2, v2) => w.ax === 'x' ? `M${f(u)} ${f(v)}L${f(u2)} ${f(v2)}` : `M${f(v)} ${f(u)}L${f(v2)} ${f(u2)}`; let p = '';
    if (w.t === 'door') { const h = w.hinge ? e : s, k = w.hinge ? s : e, y = w.side > 0 ? w.p1 : w.p0, z = y + w.side * w.w, sw = (w.ax === 'x') === ((w.side > 0) === !!w.hinge) ? 0 : 1; const pt = (u, v) => w.ax === 'x' ? `${f(u)} ${f(v)}` : `${f(v)} ${f(u)}`; p = `M${pt(h, y)}L${pt(h, z)}A${w.w} ${w.w} 0 0 ${sw} ${pt(k, y)}`; }
    else if (w.t !== 'open') p = L(s, w.p0, e, w.p0) + L(s, w.p1, e, w.p1) + L(s, m, e, m);
    if (p) o.push(`<path d="${p}" fill="none" stroke="#23201b" stroke-width=".03" pointer-events="none"/>`); }
  if (big) for (const r of S.rooms) if (r.lv === lv) { const at = LABEL[r.unit + lv + r.name], z = at[3] || (site ? .42 : .34), L = at[2].split('|').concat(r.area.toFixed(1) + ' m²');
    L.forEach((s, i) => o.push(tx(at[0], at[1] + (i - (L.length - 1) / 2) * z * 1.15 + z * .35, s, z, `font-weight="${i === L.length - 1 ? 400 : 600}" paint-order="stroke" stroke="${r.out ? '#e3d8c3' : UNIT[r.unit].fill}" stroke-width=".12" pointer-events="none"`))); }
  if (big && lv) o.push(tx(9.25, 20.85, '12.0 m', .36), tx(0, 0, '17.3 m', .36, 'transform="translate(15.9 11) rotate(90)"'));
  if (!big) o.push('<path id="me" d="M0 -.62L.42 .42L0 .2L-.42 .42Z" fill="#9b4a2c" stroke="#fff" stroke-width=".08" pointer-events="none"/>');
  if (site) o.push(tx(1.61, .69, 'Braai', .36)); if (lv && big) o.push(tx(5.9, 11.67, 'Fire', .34), tx(0, 0, 'Braai', .34, 'transform="translate(14.86 10.85) rotate(-90)"'));
  if (site) o.push('<path d="M19.6 21.9v-1.2m-.25 .4l.25 -.4l.25 .4" fill="none" stroke="#23201b" stroke-width=".06"/>', tx(19.1, 21.7, 'N', .5));
  return `<svg viewBox="${vb.join(' ')}" xmlns="http://www.w3.org/2000/svg" font-family="Figtree,Arial,sans-serif" role="${big ? 'img' : 'group'}" aria-label="${lv ? 'Upper floor' : 'Ground floor'} plan">${o.join('')}</svg>`;
}
