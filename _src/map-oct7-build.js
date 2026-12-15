// "The Invasion, October 7, 2023" — full-page map for the Mideast Lens Israel Cheat Sheet.
// Redrawn in house style from the Israel Police History & Heritage Branch map ("Israel Police on October 7th, 2023").
// Coastline, Gaza fence and places hand-placed (approximate). Output: SVG (render to PNG with map-oct7-render.py).
const fs = require('fs');
const d3 = require('d3-geo');

const W = 1800, H = 2296;
const C = { sea: '#C9DDE4', seaInk: '#5E7F8A', egypt: '#EFEFEB', isr: '#FFFFFF', gaza: '#E3E4DC', gazaInk: '#A9ABA2',
  ink: '#1C1E19', body: '#33352F', muted: '#74776C', grey: '#9A9D94', rule: '#D9DAD3', road: '#D2D3CB',
  olive: '#8A9A1F', oliveD: '#6C7A12', red: '#C62F2F', orange: '#DC5D00', town: '#E9EAE4' };

const box = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[34.228, 31.693], [34.705, 31.163]] } };
const proj = d3.geoMercator().fitExtent([[0, 0], [W, H]], box);
const P = (lon, lat) => proj([lon, lat]).map(v => +v.toFixed(1));
const line = pts => 'M' + pts.map(p => P(...p).join(',')).join('L');
const smoothXY = q => { let d = `M${q[0]}`;
  for (let i = 0; i < q.length - 1; i++) {
    const p0 = q[i - 1] || q[i], p1 = q[i], p2 = q[i + 1], p3 = q[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1.map(v => v.toFixed(1))} ${c2.map(v => v.toFixed(1))} ${p2}`; }
  return d; };
const smooth = pts => smoothXY(pts.map(p => P(...p)));
const kmPx = (() => { const a = P(34.45, 31.40), b = P(34.45 + 1 / (111.32 * Math.cos(31.4 * Math.PI / 180)), 31.40); return b[0] - a[0]; })();

// ---- geography (lon, lat) ----
// Gaza Strip land border: OpenStreetMap boundary (via Nominatim, Dec 2026). Coast: Natural Earth 1:10m.
const coast = [[34.000, 31.150], [34.047, 31.2292], [34.150, 31.283], [34.2192, 31.3229], [34.2367, 31.3424], [34.2814, 31.3767], [34.3016, 31.4077],
  [34.3484, 31.4376], [34.3682, 31.4682], [34.4434, 31.5346], [34.4788, 31.5783], [34.4898, 31.5958], [34.5139, 31.6271], [34.545, 31.672], [34.575, 31.715]];
const fence = [[34.4898,31.5958],[34.545,31.5576],[34.5559,31.5487],[34.5667,31.5415],[34.5673,31.5401],[34.5654,31.5332],[34.5584,31.5276],[34.5582,31.5251],
  [34.5538,31.5212],[34.5542,31.5187],[34.5501,31.5167],[34.5468,31.513],[34.5314,31.5071],[34.5247,31.5029],[34.5127,31.5007],[34.4964,31.4892],
  [34.4865,31.4809],[34.4786,31.4768],[34.4647,31.4611],[34.4532,31.4521],[34.4470,31.4451],[34.4456,31.4438],[34.4419,31.4430],[34.4371,31.4403],
  [34.4305,31.4312],[34.4236,31.4234],[34.4164,31.4197],[34.4075,31.4116],[34.4042,31.4116],[34.3950,31.4019],[34.3803,31.3896],[34.3803,31.3876],
  [34.3740,31.3788],[34.3730,31.3738],[34.3714,31.3720],[34.3718,31.3702],[34.3705,31.3693],[34.3672,31.3696],[34.3651,31.3644],[34.3647,31.3617],
  [34.3733,31.3062],[34.3693,31.2955],[34.3665,31.2905],[34.3422,31.2783],[34.3364,31.2684],[34.3287,31.2603],[34.3162,31.2517],[34.3067,31.2482],
  [34.2919,31.2412],[34.2809,31.2306],[34.2675,31.2201]];
const egyptBorder = [[34.2675, 31.2201], [34.262, 31.150]];
const rafahBorder = [[34.2675, 31.2201], [34.2400, 31.2959], [34.2355, 31.2966], [34.2192, 31.3229]];
// built-up areas (lon, lat, km radius x, y)
const towns = [[34.596, 31.527, 1.4, 1.3], [34.5875, 31.423, 1.4, 1.2], [34.619, 31.310, 1.6, 1.3], [34.575, 31.672, 3.2, 2.4],
  [34.455, 31.510, 2.2, 2.6, 'g'], [34.306, 31.340, 1.8, 1.8, 'g'], [34.259, 31.287, 1.6, 1.4, 'g'], [34.350, 31.418, 1.1, 1.1, 'g'],
  [34.536, 31.535, 0.9, 0.9, 'g'], [34.4835, 31.527, 1.0, 1.0, 'g']];

const roads = {
  '4': [[34.585, 31.720], [34.571, 31.650], [34.559, 31.600], [34.556, 31.575], [34.552, 31.556]],
  '34': [[34.559, 31.597], [34.574, 31.565], [34.584, 31.536], [34.590, 31.510], [34.594, 31.480], [34.592, 31.445], [34.590, 31.425], [34.598, 31.390], [34.612, 31.350], [34.640, 31.300], [34.680, 31.250]],
  '232': [[34.590, 31.509], [34.568, 31.499], [34.548, 31.487], [34.537, 31.470], [34.513, 31.447], [34.496, 31.425], [34.475, 31.403], [34.462, 31.390], [34.447, 31.360], [34.437, 31.330], [34.431, 31.302], [34.418, 31.272], [34.395, 31.250], [34.360, 31.240], [34.320, 31.234], [34.296, 31.226]],
  '25': [[34.537, 31.470], [34.566, 31.460], [34.585, 31.440], [34.592, 31.428], [34.620, 31.405], [34.660, 31.380], [34.705, 31.355]],
  '241': [[34.431, 31.302], [34.470, 31.302], [34.523, 31.302], [34.570, 31.307], [34.612, 31.310]],
  '234': [[34.523, 31.302], [34.522, 31.270], [34.524, 31.230], [34.530, 31.190], [34.535, 31.160]],
};
const shields = [['4', 34.566, 31.630], ['34', 34.594, 31.470], ['232', 34.442, 31.345], ['25', 34.690, 31.362], ['234', 34.522, 31.245], ['34', 34.632, 31.312]];

// Israeli communities: [name, lon, lat, attacked?, label side, dx, dy, casualty note]
const places = [
  ['Zikim', 34.5221, 31.6094, 1, 'r'], ['Yad Mordechai', 34.5590, 31.5887, 1, 'r'], ['Netiv HaAsara', 34.5395, 31.5717, 1, 'r', 0, -4],
  ['Erez', 34.5666, 31.5605, 1, 'r'], ['Sderot', 34.5960, 31.5270, 1, 'r', 26, -6, '72 killed'], ['Nir Am', 34.5808, 31.5193, 1, 'l', -4, 14],
  ['Gevim', 34.5992, 31.5067, 1, 'r', 6, -14], ['Mefalsim', 34.5621, 31.5027, 1, 'b'], ['Kfar Aza', 34.5333, 31.4833, 1, 'r', 2, 0, '64 residents killed|19 abducted'],
  ['Yakhini', 34.6001, 31.4832, 1, 'r'], ['Nahal Oz', 34.4982, 31.4724, 1, 'r', 0, 10, '15 killed · 8 abducted'],
  ['Alumim', 34.5137, 31.4521, 1, 'r'], ['Be’eri', 34.4911, 31.4242, 1, 'r', 2, 0, '101 residents + 31 defenders killed|32 abducted'],
  ['Re’im', 34.4596, 31.3851, 1, 'r', 4, 16, '22 killed · 5 abducted'], ['Kissufim', 34.3994, 31.3742, 1, 'r', 4, 0],
  ['Ein HaShlosha', 34.4010, 31.3514, 1, 'r'], ['Nirim', 34.3950, 31.3352, 1, 'r'],
  ['Nir Oz', 34.4008, 31.3096, 1, 'r', 4, -2, '^47 killed · 76 abducted'], ['Magen', 34.4289, 31.2991, 1, 'r', 4, 18], ['Ein HaBesor', 34.4438, 31.2806, 1, 'r'],
  ['Mivtachim', 34.4073, 31.2418, 1, 'b'], ['Nir Yitzhak', 34.3578, 31.2379, 1, 't', 14, 0], ['Sufa', 34.3426, 31.2365, 1, 'b', 8, -2], ['Holit', 34.3265, 31.2319, 1, 'b', 0, 4],
  ['Kerem Shalom', 34.2840, 31.2277, 1, 'b', 6, 4], ['Pri Gan', 34.3529, 31.2229, 1, 'r'], ['Yated', 34.3274, 31.2060, 1, 'r'],
  ['Ofakim', 34.6195, 31.3100, 1, 'b', 0, 48, '33 killed'],
  ['Shuva', 34.5454, 31.4500, 0, 'r'], ['Tkuma', 34.5776, 31.4486, 0, 'r'],
  ['Netivot', 34.5875, 31.4230, 0, 'b', 0, 30], ['Yoshivia', 34.6091, 31.4435, 0, 'r'], ['Sharsheret', 34.6041, 31.4046, 0, 'r'], ['Melilot', 34.5959, 31.3900, 0, 'r'],
  ['Urim', 34.5220, 31.3042, 0, 't'], ['Patish', 34.5603, 31.3274, 0, 't'], ['Gilat', 34.6517, 31.3292, 0, 'r'],
  ['Yesha', 34.4033, 31.2464, 0, 't'], ['Amioz', 34.4140, 31.2483, 0, 'r'], ['Ohad', 34.4305, 31.2377, 0, 'r'], ['Sde Nitzan', 34.4174, 31.2285, 0, 'b'],
  ['Gvulot', 34.4652, 31.2111, 0, 'r'], ['Tze’elim', 34.5335, 31.2056, 0, 'r'],
  ['Sde Avraham', 34.3358, 31.2121, 0, 'r'], ['Avshalom', 34.3308, 31.1951, 0, 'r'], ['Talmei Yosef', 34.3618, 31.1997, 0, 'r'], ['Yevul', 34.3190, 31.1888, 0, 'l'],
];
const gazaPlaces = [['Gaza City', 34.4590, 31.5100], ['Beit Hanoun', 34.5358, 31.5353], ['Jabalia', 34.4835, 31.5272], ['Deir al-Balah', 34.3503, 31.4178],
  ['Khan Yunis', 34.3063, 31.3402], ['Rafah', 34.2595, 31.2870]];

// sites attacked
const sites = [['Zikim Beach', 34.5043, 31.6125, 'l'], ['Erez Crossing', 34.5462, 31.5578, 'l'], ['Black Arrow', 34.5450, 31.5050, 'l'],
  ['Nova Festival', 34.4697, 31.3981, 'l'], ['Psyduck Festival', 34.4120, 31.3440, 'r'], ['Sha’ar HaNegev Jct.', 34.5863, 31.5078, 'r', 24]];
// IDF bases attacked
const bases = [[34.5150, 31.6040], [34.5520, 31.5530], [34.4920, 31.4670], [34.4520, 31.3810], [34.3880, 31.3800], [34.3860, 31.3330], [34.3380, 31.2430], [34.2880, 31.2230], [34.5150, 31.3000], [34.4250, 31.2900]];
// police battlegrounds
const police = [[34.5975, 31.5250], [34.5920, 31.5320], [34.5850, 31.5220], [34.5790, 31.5160], [34.5863, 31.5060], [34.5985, 31.5045], [34.6000, 31.4800],
  [34.5880, 31.4330], [34.5300, 31.4870], [34.4960, 31.4760], [34.5340, 31.4675], [34.5120, 31.4490], [34.5450, 31.4470], [34.4880, 31.4285],
  [34.4660, 31.4020], [34.4740, 31.4000], [34.4680, 31.3940], [34.4570, 31.3820], [34.5000, 31.3560], [34.4030, 31.3545], [34.3970, 31.3380],
  [34.4320, 31.3030], [34.4400, 31.2860], [34.5180, 31.3070], [34.5500, 31.3050], [34.6230, 31.3130], [34.4090, 31.2450], [34.4160, 31.2510],
  [34.3580, 31.2410], [34.3440, 31.2395], [34.3270, 31.2345], [34.2860, 31.2300], [34.3540, 31.2255], [34.3280, 31.2090], [34.5650, 31.5630], [34.5580, 31.5915]];
// attack routes: [weight 3=hundreds 2=dozens 1=few, points…]
const toXY = (lo, la) => [(lo - 34.45) * 95.0, (la - 31.4) * 111.2];             // km, local
const toLL = (x, y) => [34.45 + x / 95.0, 31.4 + y / 111.2];
function fenceNear(lo, la, alongKm = 0) {                                       // nearest point on the fence, slid along it
  const t = toXY(lo, la); let best = null;
  const F = fence.map(p => toXY(...p)); const cum = [0];
  for (let i = 1; i < F.length; i++) cum.push(cum[i - 1] + Math.hypot(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1]));
  for (let i = 1; i < F.length; i++) { const a = F[i - 1], b = F[i], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    const u = Math.max(0, Math.min(1, ((t[0] - a[0]) * dx + (t[1] - a[1]) * dy) / L2)); const q = [a[0] + u * dx, a[1] + u * dy];
    const d = Math.hypot(q[0] - t[0], q[1] - t[1]); if (!best || d < best.d) best = { d, s: cum[i - 1] + u * Math.sqrt(L2) }; }
  const s = Math.max(0, Math.min(cum[cum.length - 1], best.s - alongKm));       // + alongKm = further north
  for (let i = 1; i < F.length; i++) if (cum[i] >= s) { const f = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return [F[i - 1][0] + f * (F[i][0] - F[i - 1][0]), F[i - 1][1] + f * (F[i][1] - F[i - 1][1])]; }
  return F[F.length - 1];
}
// from Gaza across the fence to a target: [weight, [lon, lat] target, slide along fence (km, + = north), depth inside Gaza (km)]
const fr = (w, tgt, along = 0, depth = 2.2) => {
  const T = toXY(...tgt), Fp = fenceNear(...tgt, along); let vx = Fp[0] - T[0], vy = Fp[1] - T[1]; const L = Math.hypot(vx, vy) || 1;
  const nrm = (() => { const a = fenceNear(...tgt, along + 0.3), b = fenceNear(...tgt, along - 0.3); let nx = -(a[1] - b[1]), ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if (nx * (Fp[0] - T[0]) + ny * (Fp[1] - T[1]) < 0) { nx = -nx; ny = -ny; } return [nx, ny]; })();
  const S = [Fp[0] + nrm[0] * depth, Fp[1] + nrm[1] * depth], M = [Fp[0] + (T[0] - Fp[0]) * 0.35 - nrm[0] * 0.1, Fp[1] + (T[1] - Fp[1]) * 0.35];
  return [w, toLL(...S), toLL(...Fp), toLL(...M), tgt];
};
const at = n => { const p = places.find(q => q[0] === n) || sites.find(q => q[0] === n); return [p[1], p[2]]; };
const off = (n, dlo, dla) => { const [a, b] = at(n); return [a + dlo, b + dla]; };
const routes = [
  // north: by sea to Zikim beach, and over the fence
  [2, [34.468, 31.605], [34.486, 31.610], [34.500, 31.612]], [1, [34.505, 31.611], [34.513, 31.609], [34.519, 31.609]],
  fr(1, at('Netiv HaAsara')), fr(1, at('Yad Mordechai'), 0.6), fr(2, off('Erez Crossing', 0.004, -0.001), 0, 1.6), fr(1, at('Erez'), -0.4),
  // Sderot, Nir Am, Black Arrow, Mefalsim
  fr(2, off('Sderot', -0.002, 0.001), 0.6, 2.4), fr(2, off('Sderot', -0.003, -0.002), -0.2, 2.4), fr(2, at('Nir Am'), -0.4),
  fr(3, off('Black Arrow', -0.001, 0), 0.2), fr(2, at('Mefalsim'), -0.6),
  [1, at('Sderot'), [34.5935, 31.5170], [34.5940, 31.5110], at('Sha’ar HaNegev Jct.')], [1, at('Sha’ar HaNegev Jct.'), [34.5940, 31.5060], at('Gevim')],
  // Kfar Aza, Nahal Oz, Alumim
  fr(3, off('Kfar Aza', -0.002, 0.002), 0.5), fr(3, off('Kfar Aza', -0.003, -0.001), -0.4),
  fr(3, at('Nahal Oz'), 0.3), fr(2, off('Nahal Oz', 0.001, -0.003), -0.8), fr(2, at('Alumim'), -0.3), [1, at('Alumim'), [34.5250, 31.4570], [34.5340, 31.4650]],
  [1, [34.5360, 31.4670], [34.5420, 31.4600], at('Shuva')],
  // Be'eri, Nova, Re'im
  fr(3, off('Be’eri', -0.002, 0.002), -0.4, 2.6), fr(3, off('Be’eri', -0.002, -0.002), -2.0, 2.6),
  fr(3, off('Nova Festival', -0.002, 0.001), -0.6, 2.6), fr(3, off('Re’im', -0.002, 0), -2.2, 2.6), [2, at('Nova Festival'), [34.4790, 31.4110], [34.4880, 31.4200]],
  [1, at('Re’im'), [34.4760, 31.3700], [34.4990, 31.3550], [34.5130, 31.3250], [34.5180, 31.3060]],
  // Kissufim, Ein HaShlosha, Nirim, Nir Oz, Magen
  fr(2, at('Kissufim')), fr(2, at('Ein HaShlosha')), fr(2, at('Nirim')),
  fr(3, off('Nir Oz', -0.001, 0.001), 0.2, 2.6), fr(3, off('Magen', -0.002, 0), -0.6, 2.6), [1, at('Magen'), [34.4380, 31.2900], at('Ein HaBesor')],
  [1, at('Magen'), [34.4700, 31.3010], [34.5180, 31.3020], [34.5600, 31.3060], [34.6000, 31.3090], at('Ofakim')],
  // south
  fr(2, at('Mivtachim'), -1.8, 2.4), fr(2, at('Nir Yitzhak')), fr(2, at('Sufa')), fr(2, at('Holit')), fr(2, at('Kerem Shalom'), 0, 1.4),
  [1, at('Holit'), [34.3400, 31.2270], at('Pri Gan')], [1, at('Holit'), [34.3280, 31.2190], at('Yated')],
  // inland toward Netivot
  [1, at('Gevim'), [34.6050, 31.4950], at('Yakhini'), [34.5950, 31.4600], [34.5880, 31.4330]],
];
// casualty / site labels and label placement
const out = [];
const T = (x, y, s, o = {}) => {
  const a = Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');
  return `<text x="${x}" y="${y}" ${a}>${s}</text>`; };
const halo = 'paint-order="stroke" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round"';

out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
out.push(`<defs>
<style>
.cn{font-family:Roboto;font-stretch:75%;}
.os{font-family:'Open Sans';}
.lo{font-family:Lora;font-style:italic;}
</style>
<clipPath id="cl"><rect width="${W}" height="${H}"/></clipPath>
<pattern id="gz" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="${C.gaza}"/><rect width="1.4" height="10" fill="#D6D7CE"/></pattern>
</defs><g clip-path="url(#cl)">`);
// land base (Israel white), Egypt, sea, Gaza
out.push(`<rect width="${W}" height="${H}" fill="${C.isr}"/>`);
const [ex, ey] = P(34.262, 31.150);
out.push(`<path d="${line([...rafahBorder, [34.150, 31.283], [34.047, 31.2292], [34.0, 31.15], [34.0, 31.10], [34.262, 31.10]])}Z" fill="${C.egypt}"/>`);
out.push(`<path d="${smooth(coast)}L${P(33.9, 31.75)}L${P(33.9, 31.10)}Z" fill="${C.sea}"/>`);
out.push(`<path d="${line(fence)}${line(rafahBorder.slice(1)).replace('M', 'L')}${smooth(coast.slice(3, 12)).replace('M', 'L')}Z" fill="url(#gz)" stroke="none"/>`);
// towns
for (const [lo, la, rx, ry, g] of towns) { if (!g) continue; const [x, y] = P(lo, la); out.push(`<ellipse cx="${x}" cy="${y}" rx="${rx * kmPx}" ry="${ry * kmPx}" fill="#D9DAD1"/>`); }
// built-up areas in Israel: OpenStreetMap landuse (residential, industrial, commercial, retail), fetched Dec 2026
const builtup = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'osm-builtup.json'), 'utf8'));
out.push(`<g fill="#DCDDD5" stroke="#CBCCC3" stroke-width="1" stroke-linejoin="round">` + builtup.map(([k, r]) => `<path d="${line(r)}Z"${k === 'ind' || k === 'com' || k === 'ret' ? ' fill="#E3E3DC"' : ''}/>`).join('') + `</g>`);
// borders
out.push(`<path d="${line(fence)}" fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>`);
out.push(`<path d="${line(rafahBorder)}" fill="none" stroke="${C.ink}" stroke-width="3.2"/>`);
out.push(`<path d="${line(egyptBorder)}" fill="none" stroke="${C.ink}" stroke-width="3.2"/>`);
out.push(`<path d="${smooth(coast)}" fill="none" stroke="#9FB9C2" stroke-width="2"/>`);
// roads
for (const k in roads) out.push(`<path d="${smooth(roads[k])}" fill="none" stroke="${C.road}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
for (const [n, lo, la] of shields) { const [x, y] = P(lo, la); const w = n.length * 13 + 16;
  out.push(`<rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="5" fill="#FFFFFF" stroke="${C.grey}" stroke-width="1.6"/>`);
  out.push(T(x, y + 7.5, n, { class: 'cn', 'font-size': 20, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' })); }

// Gaza labels
{ const [x, y] = P(34.335, 31.395);
  out.push(`<text x="${x}" y="${y}" class="cn" font-size="120" font-weight="800" letter-spacing="34" fill="#C4C6BC" text-anchor="middle" transform="rotate(-46 ${x} ${y})">GAZA STRIP</text>`); }
for (const [n, lo, la] of gazaPlaces) { const [x, y] = P(lo, la);
  out.push(`<circle cx="${x}" cy="${y}" r="5" fill="#FFFFFF" stroke="${C.gazaInk}" stroke-width="2.2"/>`);
  const r_ = n === 'Rafah'; out.push(T(x + (r_ ? 10 : -10), y + 7, n, { class: 'os', 'font-size': 21, 'font-weight': 600, fill: '#8E9187', 'text-anchor': r_ ? 'start' : 'end' })); }
// sea, Egypt, Israel labels
{ const [x, y] = P(34.300, 31.515); out.push(`<text x="${x}" y="${y}" class="lo" font-size="44" fill="${C.seaInk}" text-anchor="middle" transform="rotate(-47 ${x} ${y})">Mediterranean Sea</text>`); }
{ const [x, y] = P(34.155, 31.185); out.push(T(x, y, 'EGYPT', { class: 'cn', 'font-size': 52, 'font-weight': 800, 'letter-spacing': 6, fill: '#A6A99F', 'text-anchor': 'middle' })); }
{ const [x, y] = P(34.645, 31.215); out.push(T(x, y, 'ISRAEL', { class: 'cn', 'font-size': 84, 'font-weight': 800, 'letter-spacing': 10, fill: C.ink, 'text-anchor': 'middle' })); }
{ const [x, y] = P(34.578, 31.672); out.push(T(x + 70, y + 10, 'Ashkelon', { class: 'cn', 'font-size': 36, 'font-weight': 700, fill: C.muted })); }

// routes
const arrow = (w, pts) => {
  const q = pts.map(p => P(...p)); const sw = [0, 4, 7.5, 12][w], hl = [0, 20, 28, 38][w], hw = [0, 11, 16, 22][w];
  const a = q[q.length - 2], b = q[q.length - 1]; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const base = [b[0] - ux * hl, b[1] - uy * hl]; const q2 = q.slice(0, -1).concat([base]);
  const head = `M${b}L${(base[0] + uy * hw).toFixed(1)},${(base[1] - ux * hw).toFixed(1)}L${(base[0] - uy * hw).toFixed(1)},${(base[1] + ux * hw).toFixed(1)}Z`;
  return `<path d="${smoothXY(q2)}" fill="none" stroke="#FFFFFF" stroke-width="${sw + 4}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>` +
    `<path d="${smoothXY(q2)}" fill="none" stroke="${C.red}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/><path d="${head}" fill="${C.red}" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/>`; };
for (const [w, ...pts] of routes.slice().sort((a, b) => a[0] - b[0])) out.push(arrow(w, pts));

// bases (olive-dark squares)
for (const [lo, la] of bases) { const [x, y] = P(lo, la); out.push(`<rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="2" fill="${C.oliveD}" stroke="#FFFFFF" stroke-width="2.5" transform="rotate(45 ${x} ${y})"/>`); }

// communities
const labels = [];
for (const [n, lo, la, att, side = 'r', dx = 0, dy = 0, note] of places) {
  const [x, y] = P(lo, la);
  if (att) out.push(`<circle cx="${x}" cy="${y}" r="8.5" fill="${C.ink}" stroke="#FFFFFF" stroke-width="2.5"/>`);
  else out.push(`<circle cx="${x}" cy="${y}" r="5" fill="#FFFFFF" stroke="${C.grey}" stroke-width="2.2"/>`);
  const fs_ = att ? 27 : 21; const anchor = side === 'l' ? 'end' : (side === 'r' ? 'start' : 'middle');
  let lx = x + (side === 'r' ? 15 : side === 'l' ? -15 : 0) + dx, ly = y + (side === 't' ? -16 : side === 'b' ? 34 : 9) + dy;
  const st = att ? { class: 'cn', 'font-size': fs_, 'font-weight': 800, fill: C.ink } : { class: 'os', 'font-size': fs_, 'font-weight': 400, fill: C.muted };
  if (['Sderot', 'Ofakim', 'Netivot'].includes(n)) { st['font-size'] = 36; }
  labels.push(`<text x="${lx}" y="${ly}" text-anchor="${anchor}" ${halo} ${Object.entries(st).map(([k, v]) => `${k}="${v}"`).join(' ')}>${n}</text>`);
  if (note) { const up = note[0] === '^'; const ls = note.replace('^', '').split('|');
    ls.forEach((t, i) => labels.push(`<text x="${lx}" y="${up ? ly - 30 - (ls.length - 1 - i) * 22 : ly + 25 + i * 22}" text-anchor="${anchor}" ${halo} class="os" font-size="19" font-weight="700" fill="#A32626">${t}</text>`)); }
}
// police pins
for (const [lo, la] of police) { const [x, y] = P(lo, la);
  out.push(`<g transform="translate(${x},${y - 2})"><path d="M0,0C-3,-7 -11,-12 -11,-20A11,11 0 1 1 11,-20C11,-12 3,-7 0,0Z" fill="${C.olive}" stroke="#FFFFFF" stroke-width="2.2"/><circle cx="0" cy="-20" r="4.2" fill="#FFFFFF"/></g>`); }
// sites attacked (orange)
for (const [n, lo, la, side, sdy = 0] of sites) { const [x, y] = P(lo, la);
  out.push(`<rect x="${x - 9}" y="${y - 9}" width="18" height="18" fill="${C.orange}" stroke="#FFFFFF" stroke-width="2.5" transform="rotate(45 ${x} ${y})"/>`);
  labels.push(`<text x="${x + (side === 'l' ? -18 : 18)}" y="${y + 8 + sdy}" text-anchor="${side === 'l' ? 'end' : 'start'}" ${halo} class="cn" font-size="23" font-weight="800" letter-spacing="1" fill="${C.orange}">${n.toUpperCase()}</text>`); }
out.push(...labels);

// legend
{ const x0 = 60, y0 = 60, w = 600, h = 560;
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="12" fill="#FFFFFF" opacity=".96"/>`);
  let y = y0 + 58;
  out.push(T(x0 + 34, y, 'OCTOBER 7, 2023', { class: 'cn', 'font-size': 26, 'font-weight': 800, 'letter-spacing': 3, fill: C.olive }));
  y += 50; out.push(T(x0 + 34, y, 'The Invasion', { class: 'cn', 'font-size': 52, 'font-weight': 800, fill: C.ink }));
  y += 50; out.push(`<line x1="${x0 + 34}" x2="${x0 + w - 34}" y1="${y - 14}" y2="${y - 14}" stroke="${C.ink}" stroke-width="2"/>`);
  const row = (draw, label) => { out.push(draw(x0 + 64, y)); out.push(T(x0 + 112, y + 9, label, { class: 'os', 'font-size': 24, fill: C.body })); y += 46; };
  y += 16;
  const arr = w_ => (x, yy) => arrow(w_, [proj.invert([x - 26, yy]), proj.invert([x + 28, yy])].map(p => p));
  row(arr(3), 'Attack routes — <tspan font-weight="700">hundreds</tspan>');
  row(arr(2), '<tspan font-weight="700">Dozens</tspan>');
  row(arr(1), '<tspan font-weight="700">A few</tspan>');
  row((x, yy) => `<circle cx="${x}" cy="${yy}" r="8.5" fill="${C.ink}"/>`, 'Community attacked');
  row((x, yy) => `<circle cx="${x}" cy="${yy}" r="5" fill="#fff" stroke="${C.grey}" stroke-width="2.2"/>`, 'Other community');
  row((x, yy) => `<rect x="${x - 9}" y="${yy - 9}" width="18" height="18" fill="${C.orange}" transform="rotate(45 ${x} ${yy})"/>`, 'Site attacked');
  row((x, yy) => `<rect x="${x - 10}" y="${yy - 10}" width="20" height="20" rx="2" fill="${C.oliveD}" transform="rotate(45 ${x} ${yy})"/>`, 'IDF base attacked');
  row((x, yy) => `<g transform="translate(${x},${yy + 14})"><path d="M0,0C-3,-7 -11,-12 -11,-20A11,11 0 1 1 11,-20C11,-12 3,-7 0,0Z" fill="${C.olive}"/><circle cx="0" cy="-20" r="4.2" fill="#fff"/></g>`, 'Police battleground');
}
// scale + north
{ const x0 = 70, y0 = H - 70, L = 5 * kmPx;
  out.push(`<rect x="${x0}" y="${y0}" width="${L}" height="9" fill="${C.ink}"/><rect x="${x0 + L / 5}" y="${y0}" width="${L / 5}" height="9" fill="#fff"/><rect x="${x0 + 3 * L / 5}" y="${y0}" width="${L / 5}" height="9" fill="#fff"/><rect x="${x0}" y="${y0}" width="${L}" height="9" fill="none" stroke="${C.ink}" stroke-width="2"/>`);
  out.push(T(x0, y0 - 12, '0', { class: 'cn', 'font-size': 24, 'font-weight': 700, fill: C.ink }));
  out.push(T(x0 + L, y0 - 12, '5 km', { class: 'cn', 'font-size': 24, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' }));
  const nx = W - 80, ny = 90;
  out.push(`<path d="M${nx},${ny - 40}L${nx + 16},${ny + 14}L${nx},${ny + 4}L${nx - 16},${ny + 14}Z" fill="${C.ink}"/>`);
  out.push(T(nx, ny + 52, 'N', { class: 'cn', 'font-size': 32, 'font-weight': 800, fill: C.ink, 'text-anchor': 'middle' })); }
out.push(`<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="none" stroke="${C.rule}" stroke-width="2"/>`);
out.push('</g></svg>');
fs.writeFileSync(process.argv[2] || 'map-oct7.svg', out.join('\n'));
console.log('ok', kmPx.toFixed(1), 'px/km');
