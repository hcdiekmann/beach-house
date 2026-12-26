/* Where the sun stands over Swakopmund on a given day and clock time, and the stored light put together for that moment. */
const SUN = (() => {
  const RAD = Math.PI / 180, LAT = -22.678 * RAD, LON = 14.527, ZONE = 2, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const declination = day => -23.44 * Math.cos(2 * Math.PI * (day + 10) / 365.24);
  const noon = day => { const b = 2 * Math.PI * (day - 81) / 365; return 12 + ZONE - LON / 15 - (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)) / 60; }; // clock time at which the sun is highest
  const halfDay = dec => Math.acos(-Math.tan(LAT) * Math.tan(dec * RAD)); // hour angle of sunset
  /* What the sun and sky send, relative to 25 December at 18:00, the moment the look of the materials was set for. */
  const air = el => 1 / (Math.sin(Math.max(el, 0) * RAD) + 0.50572 * Math.pow(Math.max(el, 0) + 6.07995, -1.6364)), REF = 21.8;
  const beam = el => [0.1, 0.17, 0.32].map(t => el < -0.8 ? 0 : Math.exp(-t * (air(el) - air(REF))) * Math.min(1, (el + 0.8) / 0.8));
  const skyLevel = el => { const f = s => Math.pow(s + 0.06, 0.6), k = f(Math.sin(Math.max(el, 0) * RAD)) / f(Math.sin(REF * RAD)); return Math.max(0.004, el < 0 ? k * Math.exp(el / 2.4) : k); };
  function at(day, hour) {
    const dec = declination(day), ha = (hour - noon(day)) * 15 * RAD, d = dec * RAD, sinEl = Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(ha), el = Math.asin(sinEl) / RAD, cosEl = Math.cos(el * RAD);
    const az = Math.atan2(-Math.sin(ha) * Math.cos(d), Math.sin(d) * Math.cos(LAT) - Math.cos(d) * Math.sin(LAT) * Math.cos(ha)), H = halfDay(dec), sun = beam(el), sky = skyLevel(el), dusk = Math.min(1, Math.max(0, -el / 4));
    return { dec, el, az: (az / RAD + 360) % 360, dir: [Math.sin(az) * cosEl, sinEl, -Math.cos(az) * cosEl], frac: ha / H, rise: noon(day) - H / RAD / 15, set: noon(day) + H / RAD / 15, sun, sky: [1 - 0.25 * dusk, 1 - 0.08 * dusk, 1 + 0.25 * dusk].map(k => k * sky), level: 0.45 * sky + 0.55 * sun[1] };
  }
  const clock = h => { const m = Math.round(h * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const date = day => { const t = new Date(Date.UTC(2025, 0, day)), m = t.getUTCMonth(), k = m * 100 + t.getUTCDate(); return { text: t.getUTCDate() + ' ' + MONTHS[m], season: k >= 1121 || k < 220 ? 'summer' : k < 521 ? 'autumn' : k < 822 ? 'winter' : 'spring' }; }; // k counts months from 0
  const compass = az => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(az / 45) % 8];

  /* Stored light, see light-tools. The 21 stored suns are 3 declinations by 7 times of day (as a share of the way to sunset). */
  const DEC = [-23.44, 0, 23.44], FRAC = [-0.95, -0.7, -0.38, 0, 0.38, 0.7, 0.95];
  async function load() {
    const raw = atob(LIGHT.data), by = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) by[i] = raw.charCodeAt(i);
    const out = new Uint8Array(await new Response(new Blob([by]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), n = LIGHT.n, P = [];
    for (let k = 0; k < 28; k++) { const p = out.subarray(k * n, k * n + n); for (let i = 1; i < n; i++) p[i] = p[i] + p[i - 1]; P.push(p); }
    const cube = m => Float32Array.from({ length: 256 }, (_, i) => Math.pow(i / 255, 3) * m), c8 = cube(8), c16 = cube(16), sq = Float32Array.from({ length: 64 }, (_, i) => (i / 63) ** 2);
    const spot = (A, v) => { let i = 0; while (i < A.length - 2 && v > A[i + 1]) i++; return [i, Math.min(1, Math.max(0, (v - A[i]) / (A[i + 1] - A[i])))]; };
    return { n, mix(s, lamps, out) { // writes r g b for every vertex
      const [d, u] = spot(DEC, s.dec), [f, v] = spot(FRAC, s.frac), A = P[7 + d * 7 + f], B = P[8 + d * 7 + f], C = P[14 + d * 7 + f], D = P[15 + d * 7 + f], a = (1 - u) * (1 - v), b = (1 - u) * v, c = u * (1 - v), e = u * v, [R, G, Bl, L, Q, X, Z] = P, [r0, g0, b0] = s.sky, [r1, g1, b1] = s.sun, [r2, g2, b2] = LIGHT.lamp.map(k => k * lamps), t = 3 / 127, lit = g1 > 1e-4;
      for (let i = 0, j = 0; i < n; i++, j += 3) { const l = c8[L[i]], m = lit ? c16[Q[i]] * (a * sq[A[i]] + b * sq[B[i]] + c * sq[C[i]] + e * sq[D[i]]) : 0; out[j] = c8[R[i]] * r0 + l * r2 + m * X[i] * t * r1; out[j + 1] = c8[G[i]] * g0 + l * g2 + m * g1; out[j + 2] = c8[Bl[i]] * b0 + l * b2 + m * Z[i] * t * b1; } } };
  }
  return { at, clock, date, compass, load };
})();
if (typeof module !== 'undefined') module.exports = SUN;
