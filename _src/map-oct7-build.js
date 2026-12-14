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
const coast = [[34.000, 31.140], [34.100, 31.236], [34.170, 31.282], [34.2175, 31.3166], [34.265, 31.360], [34.300, 31.392],
  [34.335, 31.422], [34.370, 31.455], [34.405, 31.492], [34.433, 31.523], [34.458, 31.550], [34.478, 31.575], [34.4885, 31.5925],
  [34.505, 31.615], [34.522, 31.640], [34.540, 31.664], [34.556, 31.686], [34.575, 31.715]];
const fence = [[34.4885, 31.5925], [34.512, 31.577], [34.537, 31.561], [34.552, 31.553], [34.563, 31.546], [34.566, 31.531],
  [34.557, 31.513], [34.541, 31.501], [34.523, 31.491], [34.502, 31.480], [34.486, 31.471], [34.469, 31.458], [34.455, 31.444],
  [34.438, 31.430], [34.420, 31.415], [34.402, 31.397], [34.388, 31.380], [34.383, 31.362], [34.385, 31.342], [34.386, 31.322],
  [34.381, 31.303], [34.366, 31.285], [34.343, 31.266], [34.313, 31.248], [34.287, 31.233], [34.2672, 31.2205]];
const egyptBorder = [[34.2672, 31.2205], [34.262, 31.150]];
const gazaPoly = [...fence, [34.2175, 31.3166], ...coast.slice(4, 13)];  // fence S → Rafah coast → coast N

// built-up areas (lon, lat, km radius x, y)
const towns = [[34.592, 31.524, 1.4, 1.3], [34.590, 31.421, 1.4, 1.2], [34.620, 31.312, 1.6, 1.3], [34.580, 31.672, 3.2, 2.4],
  [34.455, 31.515, 2.2, 2.6, 'g'], [34.300, 31.345, 1.8, 1.8, 'g'], [34.250, 31.290, 1.6, 1.4, 'g'], [34.345, 31.418, 1.1, 1.1, 'g'],
  [34.535, 31.540, 0.9, 0.9, 'g'], [34.490, 31.535, 1.0, 1.0, 'g']];

const roads = {
  '4': [[34.585, 31.720], [34.571, 31.650], [34.559, 31.600], [34.556, 31.575], [34.552, 31.556]],
  '34': [[34.559, 31.597], [34.574, 31.565], [34.584, 31.536], [34.590, 31.510], [34.594, 31.480], [34.592, 31.445], [34.590, 31.425], [34.598, 31.390], [34.612, 31.350], [34.640, 31.300], [34.680, 31.250]],
  '232': [[34.590, 31.509], [34.568, 31.499], [34.548, 31.487], [34.537, 31.470], [34.513, 31.447], [34.496, 31.425], [34.475, 31.403], [34.462, 31.390], [34.447, 31.360], [34.437, 31.330], [34.431, 31.302], [34.418, 31.272], [34.395, 31.250], [34.360, 31.240], [34.320, 31.234], [34.296, 31.226]],
  '25': [[34.537, 31.470], [34.566, 31.460], [34.585, 31.440], [34.592, 31.428], [34.620, 31.405], [34.660, 31.380], [34.705, 31.355]],
  '241': [[34.431, 31.302], [34.470, 31.302], [34.523, 31.302], [34.570, 31.307], [34.612, 31.310]],
  '234': [[34.523, 31.302], [34.522, 31.270], [34.524, 31.230], [34.530, 31.190], [34.535, 31.160]],
};
const shields = [['4', 34.566, 31.630], ['34', 34.594, 31.470], ['232', 34.442, 31.345], ['25', 34.690, 31.362], ['241', 34.488, 31.302], ['234', 34.522, 31.245], ['34', 34.632, 31.312]];

// Israeli communities: [name, lon, lat, attacked?, label side, dx, dy, casualty note]
const places = [
  ['Zikim', 34.518, 31.607, 1, 'r'], ['Yad Mordechai', 34.556, 31.589, 1, 'r'], ['Netiv HaAsara', 34.538, 31.569, 1, 'r', 0, -4],
  ['Erez', 34.570, 31.558, 1, 'r'], ['Sderot', 34.598, 31.524, 1, 'r', 26, -6, '72 killed'], ['Nir Am', 34.580, 31.515, 1, 'l', -4, 14],
  ['Gevim', 34.607, 31.503, 1, 'r'], ['Mefalsim', 34.565, 31.499, 1, 'b'], ['Kfar Aza', 34.533, 31.484, 1, 'r', 2, 0, '64 residents killed|19 abducted'],
  ['Yakhini', 34.617, 31.481, 1, 'r'], ['Nahal Oz', 34.497, 31.473, 1, 'r', 0, 10, '15 killed · 8 abducted'], 
  ['Alumim', 34.512, 31.450, 1, 'r'], ['Be’eri', 34.493, 31.424, 1, 'r', 2, 0, '101 residents + 31 defenders killed|32 abducted'],
  ['Re’im', 34.459, 31.388, 1, 'r', 4, 16, '22 killed · 5 abducted'], ['Kissufim', 34.399, 31.374, 1, 'r', 4, 0],
  ['Ein HaShlosha', 34.396, 31.354, 1, 'r'], ['Nirim', 34.395, 31.338, 1, 'r'],
  ['Nir Oz', 34.401, 31.310, 1, 'r', 4, -2, '^47 killed · 76 abducted'], ['Magen', 34.430, 31.298, 1, 'r', 4, 18], ['Ein HaBesor', 34.441, 31.280, 1, 'r'],
  ['Mivtachim', 34.403, 31.259, 1, 'b'], ['Nir Yitzhak', 34.362, 31.236, 1, 'r', -10, -20], ['Sufa', 34.342, 31.236, 1, 't'], ['Holit', 34.322, 31.224, 1, 'b', 0, 6],
  ['Kerem Shalom', 34.297, 31.230, 1, 't'], ['Pri Gan', 34.350, 31.214, 1, 'r'], ['Yated', 34.327, 31.199, 1, 'b'],
  ['Ofakim', 34.619, 31.313, 1, 'b', 0, 48, '33 killed'],
  ['Shuva', 34.571, 31.462, 0, 'r'], ['Tkuma', 34.582, 31.448, 0, 'r'], 
  ['Netivot', 34.590, 31.421, 0, 'b', 0, 30], ['Yoshivia', 34.612, 31.432, 0, 'r'], ['Sharsheret', 34.605, 31.395, 0, 'r'], ['Melilot', 34.578, 31.385, 0, 'l'],
  ['Urim', 34.526, 31.310, 0, 't'], ['Patish', 34.560, 31.325, 0, 't'], ['Gilat', 34.665, 31.330, 0, 'r'],
  ['Amioz', 34.417, 31.247, 0, 'r'], ['Ohad', 34.440, 31.238, 0, 'r'], ['Sde Nitzan', 34.420, 31.225, 0, 'b'],
  ['Gvulot', 34.466, 31.214, 0, 'r', 0, 0], ['Tze’elim', 34.532, 31.205, 0, 'r'],
  ['Sde Avraham', 34.340, 31.191, 0, 'r'], ['Avshalom', 34.312, 31.186, 0, 'b'], ['Talmei Yosef', 34.352, 31.180, 0, 'r'], ['Yevul', 34.296, 31.176, 0, 'b'],
];
const gazaPlaces = [['Gaza City', 34.453, 31.515], ['Beit Hanoun', 34.535, 31.538], ['Jabalia', 34.490, 31.532], ['Deir al-Balah', 34.350, 31.418],
  ['Khan Yunis', 34.302, 31.345], ['Rafah', 34.250, 31.290]];

// sites attacked
const sites = [['Zikim Beach', 34.503, 31.602, 'l'], ['Erez Crossing', 34.546, 31.556, 'l'], ['Black Arrow', 34.553, 31.506, 'l'],
  ['Nova Festival', 34.471, 31.398, 'l'], ['Psyduck Festival', 34.412, 31.344, 'r'], ['Sha’ar HaNegev Jct.', 34.592, 31.509, 'r']];
// IDF bases attacked
const bases = [[34.512, 31.598], [34.553, 31.546], [34.490, 31.467], [34.452, 31.383], [34.392, 31.381], [34.389, 31.333], [34.338, 31.243], [34.285, 31.223], [34.519, 31.296], [34.430, 31.290]];
// police battlegrounds
const police = [[34.600, 31.522], [34.594, 31.531], [34.587, 31.519], [34.578, 31.510], [34.592, 31.506], [34.606, 31.499], [34.616, 31.477],
  [34.589, 31.432], [34.529, 31.489], [34.494, 31.477], [34.541, 31.465], [34.510, 31.446], [34.567, 31.457], [34.489, 31.428],
  [34.466, 31.402], [34.475, 31.400], [34.468, 31.393], [34.457, 31.386], [34.502, 31.356], [34.398, 31.357], [34.396, 31.340],
  [34.433, 31.302], [34.436, 31.285], [34.519, 31.305], [34.550, 31.305], [34.623, 31.316], [34.400, 31.262], [34.417, 31.250],
  [34.362, 31.239], [34.343, 31.239], [34.321, 31.227], [34.298, 31.233], [34.351, 31.216], [34.327, 31.202], [34.569, 31.561], [34.557, 31.591]];

// attack routes: [weight 3=hundreds 2=dozens 1=few, points…]
const routes = [
  // north: by sea and land
  [2, [34.470, 31.600], [34.488, 31.603], [34.500, 31.604]], [1, [34.499, 31.596], [34.508, 31.601], [34.514, 31.606]],
  [1, [34.516, 31.570], [34.528, 31.571], [34.535, 31.569]], [1, [34.528, 31.563], [34.542, 31.575], [34.552, 31.586]],
  [2, [34.533, 31.548], [34.544, 31.553], [34.552, 31.549]], [1, [34.552, 31.549], [34.562, 31.556], [34.567, 31.558]],
  // Sderot & Erez–Nir Am
  [2, [34.545, 31.533], [34.562, 31.533], [34.578, 31.531], [34.592, 31.527]], [2, [34.548, 31.522], [34.563, 31.522], [34.577, 31.517]],
  [1, [34.596, 31.520], [34.598, 31.510], [34.604, 31.503]],
  // Black Arrow / Mefalsim
  [3, [34.528, 31.512], [34.540, 31.511], [34.551, 31.507]], [2, [34.551, 31.507], [34.558, 31.503], [34.563, 31.500]],
  // Kfar Aza
  [3, [34.505, 31.500], [34.517, 31.495], [34.530, 31.487]], [3, [34.500, 31.491], [34.516, 31.488], [34.528, 31.484]],
  // Nahal Oz
  [3, [34.468, 31.484], [34.480, 31.479], [34.493, 31.475]], [2, [34.462, 31.474], [34.474, 31.469], [34.489, 31.468]],
  // Sa'ad / Alumim
  [2, [34.475, 31.462], [34.495, 31.462], [34.509, 31.454]], [2, [34.512, 31.452], [34.522, 31.462], [34.535, 31.469]],
  [1, [34.546, 31.466], [34.556, 31.463], [34.566, 31.459]],
  // Be'eri
  [3, [34.430, 31.446], [34.452, 31.440], [34.472, 31.431], [34.489, 31.426]], [3, [34.425, 31.428], [34.448, 31.424], [34.470, 31.424], [34.488, 31.421]],
  // Nova / Re'im
  [3, [34.405, 31.418], [34.428, 31.410], [34.450, 31.403], [34.466, 31.400]], [3, [34.395, 31.402], [34.420, 31.397], [34.443, 31.392], [34.455, 31.388]],
  [2, [34.468, 31.397], [34.478, 31.410], [34.486, 31.420]],
  [1, [34.462, 31.390], [34.478, 31.370], [34.500, 31.355], [34.514, 31.325], [34.519, 31.302]],
  // Kissufim, Ein HaShlosha, Nirim
  [2, [34.366, 31.386], [34.380, 31.380], [34.394, 31.375]], [2, [34.362, 31.357], [34.377, 31.356], [34.392, 31.355]],
  [2, [34.362, 31.340], [34.377, 31.339], [34.391, 31.338]],
  // Nir Oz, Magen, Ein HaBesor
  [3, [34.358, 31.318], [34.375, 31.314], [34.396, 31.311]], [3, [34.356, 31.303], [34.380, 31.302], [34.404, 31.300], [34.426, 31.298]],
  [1, [34.430, 31.296], [34.437, 31.290], [34.440, 31.283]],
  [1, [34.433, 31.300], [34.470, 31.300], [34.519, 31.300], [34.560, 31.305], [34.600, 31.310], [34.614, 31.313]],
  // south
  [2, [34.350, 31.282], [34.372, 31.272], [34.392, 31.263]], [2, [34.336, 31.262], [34.350, 31.250], [34.360, 31.239]],
  [2, [34.318, 31.254], [34.332, 31.245], [34.340, 31.239]], [2, [34.300, 31.246], [34.312, 31.235], [34.320, 31.227]],
  [2, [34.272, 31.236], [34.284, 31.233], [34.294, 31.231]], [1, [34.322, 31.224], [34.336, 31.218], [34.347, 31.215]],
  [1, [34.320, 31.222], [34.324, 31.210], [34.326, 31.202]],
  // inland toward Netivot
  [1, [34.607, 31.500], [34.618, 31.492], [34.617, 31.481], [34.605, 31.455], [34.592, 31.435]],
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
out.push(`<path d="${line([[34.2672, 31.2205], [34.2175, 31.3166], [34.17, 31.282], [34.10, 31.236], [34.0, 31.14], [34.0, 31.10], [34.262, 31.10]])}Z" fill="${C.egypt}"/>`);
out.push(`<path d="${smooth(coast)}L${P(33.9, 31.75)}L${P(33.9, 31.10)}Z" fill="${C.sea}"/>`);
out.push(`<path d="${line(fence)}L${P(34.2175, 31.3166)}${smooth(coast.slice(3, 13)).replace('M', 'L')}Z" fill="url(#gz)" stroke="none"/>`);
// towns
for (const [lo, la, rx, ry, g] of towns) { const [x, y] = P(lo, la); out.push(`<ellipse cx="${x}" cy="${y}" rx="${rx * kmPx}" ry="${ry * kmPx}" fill="${g ? '#D9DAD1' : C.town}"/>`); }
// borders
out.push(`<path d="${line(fence)}" fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>`);
out.push(`<path d="${line([[34.2672, 31.2205], [34.2175, 31.3166]])}" fill="none" stroke="${C.ink}" stroke-width="3.2"/>`);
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
for (const [n, lo, la, side] of sites) { const [x, y] = P(lo, la);
  out.push(`<rect x="${x - 9}" y="${y - 9}" width="18" height="18" fill="${C.orange}" stroke="#FFFFFF" stroke-width="2.5" transform="rotate(45 ${x} ${y})"/>`);
  labels.push(`<text x="${x + (side === 'l' ? -18 : 18)}" y="${y + 8}" text-anchor="${side === 'l' ? 'end' : 'start'}" ${halo} class="cn" font-size="23" font-weight="800" letter-spacing="1" fill="${C.orange}">${n.toUpperCase()}</text>`); }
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
