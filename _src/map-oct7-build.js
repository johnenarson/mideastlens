// "Hamas Invasion & Massacres, October 7, 2023" — full-page map for the Mideast Lens Israel Cheat Sheet.
// After the Israel Police History & Heritage Branch map ("Israel Police on October 7th, 2023").
// Geography from OpenStreetMap (Dec 2026): Gaza border (Nominatim), places (Nominatim), built-up areas in Israel
// (landuse, osm-builtup.json) and in Gaza (built-up share of the OpenStreetMap street map, osm-gaza-raster.json -> osm-gaza-urban.json). Coast: Natural Earth 1:10m.
// Labels are placed automatically so that none overlap; a label moved away from its point gets a thin leader line.
// Output: SVG (render to PNG with map-oct7-render.py).
const fs = require('fs');
const path = require('path');
const d3 = require('d3-geo');

const W = 1800, H = 2296;
const C = { sea: '#C9DDE4', seaInk: '#5E7F8A', egypt: '#EFEFEB', isr: '#FFFFFF', gaza: '#E3E4DC', gazaInk: '#9C9F95',
  ink: '#1C1E19', body: '#33352F', muted: '#74776C', grey: '#9A9D94', rule: '#D9DAD3', road: '#D2D3CB',
  olive: '#8A9A1F', oliveD: '#5E6B10', red: '#C62F2F', note: '#C62F2F', orange: '#DC5D00', urban: '#D3D4CB', urbanEdge: '#C2C3B9' };

// map extent: zoomed in 5%, cropping the top and the right
if (process.env.ACCENT === 'orange') { C.red = '#DC5D00'; C.note = '#C25200'; }   // test: signature orange instead of red
const box = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[34.228, 31.6665], [34.681, 31.163]] } };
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
const esc = s => s.replace(/&/g, '&amp;');

// ---------------- geography (lon, lat) ----------------
const coast = [[34.000, 31.150], [34.047, 31.2292], [34.150, 31.283], [34.2192, 31.3229], [34.2367, 31.3424], [34.2814, 31.3767], [34.3016, 31.4077],
  [34.3484, 31.4376], [34.3682, 31.4682], [34.4434, 31.5346], [34.4788, 31.5783], [34.4898, 31.5958], [34.5139, 31.6271], [34.545, 31.672], [34.575, 31.715]];
const fence = [[34.4898,31.5958],[34.545,31.5576],[34.5559,31.5487],[34.5667,31.5415],[34.5673,31.5401],[34.5654,31.5332],[34.5584,31.5276],[34.5582,31.5251],
  [34.5538,31.5212],[34.5542,31.5187],[34.5501,31.5167],[34.5468,31.513],[34.5314,31.5071],[34.5247,31.5029],[34.5127,31.5007],[34.4964,31.4892],
  [34.4865,31.4809],[34.4786,31.4768],[34.4647,31.4611],[34.4532,31.4521],[34.4470,31.4451],[34.4456,31.4438],[34.4419,31.4430],[34.4371,31.4403],
  [34.4305,31.4312],[34.4236,31.4234],[34.4164,31.4197],[34.4075,31.4116],[34.4042,31.4116],[34.3950,31.4019],[34.3803,31.3896],[34.3803,31.3876],
  [34.3740,31.3788],[34.3730,31.3738],[34.3714,31.3720],[34.3718,31.3702],[34.3705,31.3693],[34.3672,31.3696],[34.3651,31.3644],[34.3647,31.3617],
  [34.3733,31.3062],[34.3693,31.2955],[34.3665,31.2905],[34.3422,31.2783],[34.3364,31.2684],[34.3287,31.2603],[34.3162,31.2517],[34.3067,31.2482],
  [34.2919,31.2412],[34.2809,31.2306],[34.2675,31.2201]];
const rafahBorder = [[34.2675, 31.2201], [34.2400, 31.2959], [34.2355, 31.2966], [34.2192, 31.3229]];
const builtupIL = JSON.parse(fs.readFileSync(path.join(__dirname, 'osm-builtup.json'), 'utf8'));
const urbanGZ = JSON.parse(fs.readFileSync(path.join(__dirname, 'osm-gaza-urban.json'), 'utf8'));

const roads = {
  '4': [[34.612, 31.688], [34.610, 31.679], [34.608, 31.671], [34.605, 31.661], [34.599, 31.654], [34.593, 31.646], [34.591, 31.638], [34.580, 31.620], [34.574, 31.606], [34.569, 31.599], [34.565, 31.591], [34.564, 31.586], [34.556, 31.579], [34.550, 31.569], [34.545, 31.560]],   // past Ashkelon to Erez (OSM)
  '232n': [[34.590, 31.509], [34.596, 31.512], [34.604, 31.523], [34.612, 31.532], [34.618, 31.541], [34.629, 31.553], [34.642, 31.568], [34.646, 31.582], [34.651, 31.602], [34.659, 31.618], [34.663, 31.640], [34.663, 31.654], [34.661, 31.665], [34.655, 31.673]],   // 232 north-east out of Sderot (OSM)
  '34': [[34.564, 31.587], [34.574, 31.565], [34.584, 31.536], [34.590, 31.510], [34.594, 31.480], [34.592, 31.445], [34.590, 31.425], [34.598, 31.390], [34.612, 31.350], [34.640, 31.300], [34.680, 31.250]],
  '232': [[34.590, 31.509], [34.568, 31.499], [34.548, 31.487], [34.537, 31.470], [34.513, 31.447], [34.496, 31.425], [34.475, 31.403], [34.462, 31.390], [34.447, 31.360], [34.437, 31.330], [34.431, 31.302], [34.418, 31.272], [34.395, 31.250], [34.360, 31.240], [34.320, 31.234], [34.296, 31.226]],
  '25': [[34.537, 31.470], [34.566, 31.460], [34.585, 31.440], [34.592, 31.428], [34.620, 31.405], [34.660, 31.380], [34.705, 31.355]],
  '241': [[34.431, 31.302], [34.470, 31.302], [34.523, 31.302], [34.570, 31.307], [34.612, 31.310]],
  '293': [[34.607, 31.416], [34.615, 31.420], [34.623, 31.426], [34.629, 31.429], [34.633, 31.435], [34.638, 31.442], [34.643, 31.446], [34.651, 31.448], [34.655, 31.445], [34.658, 31.441], [34.674, 31.435], [34.685, 31.438]],   // Netivot – Mabu’im (OSM)
  '234': [[34.452, 31.387], [34.468, 31.373], [34.490, 31.359], [34.515, 31.332], [34.525, 31.316], [34.533, 31.304], [34.536, 31.299], [34.539, 31.292], [34.542, 31.283], [34.537, 31.262], [34.539, 31.241], [34.541, 31.228], [34.543, 31.218], [34.538, 31.216], [34.531, 31.213]],   // Re'im – Urim – Tze'elim (OSM)
};
const shields = [['4', 34.5855, 31.629], ['34', 34.632, 31.312], ['232', 34.4345, 31.318], ['232', 34.4893, 31.4135], ['232', 34.6545, 31.6085], ['25', 34.640, 31.3925], ['234', 34.5385, 31.250], ['234', 34.503, 31.3455], ['241', 34.488, 31.302], ['293', 34.628, 31.4285]];

// ---------------- places ----------------
// communities: [name, lon, lat, kind (a = attacked, o = other, A = attacked city, O = other city), casualty note ('|' = new line)]
const places = [
  ['Zikim', 34.5221, 31.6094, 'a'], ['Yad Mordechai', 34.5590, 31.5887, 'a'], ['Netiv HaAsara', 34.5395, 31.5717, 'a', '17 killed'],
  ['Erez', 34.5666, 31.5605, 'a'], ['Sderot', 34.5960, 31.5270, 'A', '53 killed'], ['Nir Am', 34.5808, 31.5193, 'a'],
  ['Gevim', 34.5992, 31.5067, 'a'], ['Mefalsim', 34.5621, 31.5027, 'a'], ['Kfar Aza', 34.5333, 31.4833, 'a', '64 residents killed|19 abducted'],
  ['Yakhini', 34.6001, 31.4832, 'a'], ['Nahal Oz', 34.4982, 31.4724, 'a', '~Kibbutz: 15 killed,|8 abducted|Base: 53 soldiers killed,|10 abducted'], ['Sa’ad', 34.5338, 31.4700, 'a'],
  ['Alumim', 34.5137, 31.4521, 'a', '22 killed|5 abducted'], ['Be’eri', 34.4911, 31.4242, 'a', '101 residents + 31 defenders|killed · 32 abducted'],
  ['Re’im', 34.4596, 31.3851, 'a', '~7 residents + 15 defenders|killed · 5 abducted'], ['Kissufim', 34.3994, 31.3742, 'a', '^17 civilians|27 soldiers|killed'],
  ['Ein HaShlosha', 34.4010, 31.3514, 'a', '3 residents + 1 civil defense|member killed'], ['Nirim', 34.3950, 31.3352, 'a', '5 residents + 10 soldiers|killed · 5 abducted'],
  ['Nir Oz', 34.4008, 31.3096, 'a', '47 killed · 76 abducted'], ['Magen', 34.4289, 31.2991, 'a'], ['Ein HaBesor', 34.4438, 31.2806, 'a'],
  ['Mivtachim', 34.4073, 31.2418, 'a'], ['Nir Yitzhak', 34.3578, 31.2379, 'a', '6 civil defense members|killed · 5 abducted'], ['Sufa', 34.3426, 31.2365, 'a'], ['Holit', 34.3265, 31.2319, 'a', '13 residents + 3 soldiers killed · 6 abducted'],
  ['Kerem Shalom', 34.2840, 31.2277, 'a', '6 defenders killed'], ['Pri Gan', 34.3529, 31.2229, 'a'], ['Yated', 34.3274, 31.2060, 'a'],
  ['Ofakim', 34.6195, 31.3100, 'A', '33 killed'],
  ['Shuva', 34.5454, 31.4500, 'o'], ['Tkuma', 34.5776, 31.4486, 'o'], ['Netivot', 34.5875, 31.4230, 'O'], ['Yoshivia', 34.6091, 31.4435, 'o'], ['Mabu’im', 34.6548, 31.4493, 'o'], ['Shokeda', 34.5247, 31.4222, 'o'], ['Dorot', 34.6453, 31.5064, 'o'], ['Bror Hayil', 34.6477, 31.5581, 'o'], ['Mavki’im', 34.5771, 31.6222, 'o'], ['Ariel Sharon’s|farm & grave', 34.6336, 31.5118, 'o'], ['Talmei Bilu', 34.6455, 31.4377, 'o'], ['Eshbol', 34.6664, 31.4475, 'o'], ['Zru’a', 34.6235, 31.4594, 'o'], ['Shavei Darom', 34.6358, 31.4656, 'o'],
  ['Sharsheret', 34.6041, 31.4046, 'o'], ['Melilot', 34.5959, 31.3900, 'o'], ['Urim', 34.5220, 31.3042, 'o'], ['Patish', 34.5603, 31.3274, 'o'],
  ['Gilat', 34.6517, 31.3292, 'o'], ['Yesha', 34.4033, 31.2464, 'o'], ['Amioz', 34.4140, 31.2483, 'o'], ['Ohad', 34.4305, 31.2377, 'o'],
  ['Sde Nitzan', 34.4174, 31.2285, 'o'], ['Gvulot', 34.4652, 31.2111, 'o'], ['Tze’elim', 34.5335, 31.2056, 'o'], ['Sde Avraham', 34.3358, 31.2121, 'o'],
  ['Avshalom', 34.3308, 31.1951, 'o'], ['Talmei Yosef', 34.3618, 31.1997, 'o'], ['Yevul', 34.3190, 31.1888, 'o'], ['Ashkelon', 34.5752, 31.6739, 'O'],
];
const gazaPlaces = [['Gaza City', 34.4590, 31.5100], ['Beit Hanoun', 34.5358, 31.5353], ['Jabalia', 34.4835, 31.5272], ['Deir al-Balah', 34.3503, 31.4178],
  ['Khan Yunis', 34.3063, 31.3402], ['Rafah', 34.2595, 31.2870]];
// sites attacked: [name, lon, lat, note]
const sites = [['Zikim Beach', 34.5043, 31.6125, '!17 civilians + 1 soldier killed'], ['Erez Crossing', 34.5462, 31.5578, '9 soldiers killed · 3 abducted'],
  ['Black Arrow Jct.', 34.5470, 31.5052, '!13 defenders killed'], ['Nova Festival', 34.4697, 31.3981, '344 + 34 defenders killed|44 abducted'],
  ['Psyduck Festival', 34.4120, 31.3440, '17 killed'], ['Sha’ar HaNegev Jct.', 34.5863, 31.5078]];
// IDF bases attacked: [lon, lat, name, note]
const bases = [[34.5160, 31.6015], [34.5135, 31.5905], [34.5520, 31.5530], [34.4920, 31.4670],
  [34.4790, 31.4560], [34.4520, 31.3810], [34.3880, 31.3800], [34.3860, 31.3640], [34.3790, 31.3180], [34.4320, 31.2680],
  [34.3380, 31.2430], [34.2880, 31.2230], [34.2740, 31.2190], [34.5150, 31.3000],
  [34.5000, 31.6030], [34.4985, 31.5915], [34.5620, 31.5440], [34.5705, 31.5300], [34.2705, 31.2150]];   // 14-18: after the police map
// police battlegrounds
const police = [[34.5975, 31.5250], [34.5920, 31.5320], [34.5850, 31.5220], [34.5790, 31.5160], [34.5863, 31.5047], [34.5985, 31.5045], [34.6000, 31.4800],
  [34.5880, 31.4330], [34.5300, 31.4870], [34.4960, 31.4760], [34.5390, 31.4660], [34.5120, 31.4490], [34.5450, 31.4470], [34.4880, 31.4285],
  [34.4660, 31.4020], [34.4740, 31.4000], [34.4680, 31.3940], [34.4570, 31.3820], [34.5000, 31.3560], [34.4030, 31.3545], [34.3970, 31.3380],
  [34.4320, 31.3030], [34.4400, 31.2860], [34.5180, 31.3070], [34.5500, 31.3050], [34.6230, 31.3130], [34.4090, 31.2450], [34.4160, 31.2510],
  [34.3580, 31.2410], [34.3440, 31.2395], [34.3270, 31.2345], [34.2860, 31.2300], [34.3540, 31.2255], [34.3280, 31.2090], [34.5650, 31.5630], [34.5580, 31.5915],
  [34.5525, 31.5068], [34.5600, 31.5038], [34.6035, 31.4850], [34.5320, 31.4725], [34.4990, 31.4790], [34.4700, 31.3958], [34.5990, 31.5305], [34.5900, 31.5150]];

// ---------------- attack routes (after the police map) ----------------
const toXY = (lo, la) => [(lo - 34.45) * 95.0, (la - 31.4) * 111.2];             // km, local
const toLL = (x, y) => [34.45 + x / 95.0, 31.4 + y / 111.2];
const FXY = fence.map(p => toXY(...p)); const CUM = [0];
for (let i = 1; i < FXY.length; i++) CUM.push(CUM[i - 1] + Math.hypot(FXY[i][0] - FXY[i - 1][0], FXY[i][1] - FXY[i - 1][1]));
const fenceAt = s => { s = Math.max(0, Math.min(CUM[CUM.length - 1], s));
  for (let i = 1; i < FXY.length; i++) if (CUM[i] >= s) { const f = (s - CUM[i - 1]) / (CUM[i] - CUM[i - 1] || 1);
    return [FXY[i - 1][0] + f * (FXY[i][0] - FXY[i - 1][0]), FXY[i - 1][1] + f * (FXY[i][1] - FXY[i - 1][1])]; } return FXY[FXY.length - 1]; };
const fenceS = (lo, la) => { const t = toXY(lo, la); let best = null;
  for (let i = 1; i < FXY.length; i++) { const a = FXY[i - 1], b = FXY[i], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    const u = Math.max(0, Math.min(1, ((t[0] - a[0]) * dx + (t[1] - a[1]) * dy) / L2)); const d = Math.hypot(a[0] + u * dx - t[0], a[1] + u * dy - t[1]);
    if (!best || d < best.d) best = { d, s: CUM[i - 1] + u * Math.sqrt(L2) }; } return best.s; };
// from inside Gaza across the fence to a target. along: km to slide the crossing point (+ = north); depth: km inside Gaza.
const fr = (w, tgt, along = 0, depth = 2.0) => { depth = Math.min(0.75, depth * 0.35);                 // start just inside Gaza
  const s = fenceS(...tgt) - along, F = fenceAt(s), a = fenceAt(s - 0.3), b = fenceAt(s + 0.3), T = toXY(...tgt);
  let nx = -(a[1] - b[1]), ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
  if (nx * (F[0] - T[0]) + ny * (F[1] - T[1]) < 0) { nx = -nx; ny = -ny; }                 // point into Gaza
  const S = [F[0] + nx * depth, F[1] + ny * depth], M = [F[0] + (T[0] - F[0]) * 0.4, F[1] + (T[1] - F[1]) * 0.4];
  return [w, toLL(...S), toLL(...F), toLL(...M), tgt];
};
const at = n => { const p = places.find(q => q[0] === n) || sites.find(q => q[0] === n) || bases.find(q => q[2] === n); return p[0].toFixed ? [p[0], p[1]] : [p[1], p[2]]; };
const off = (n, dlo, dla) => { const [a, b] = at(n); return [a + dlo, b + dla]; };
const B = i => [bases[i][0], bases[i][1]];
const routes = [
  // north: by sea, Zikim, Yad Mordechai, Netiv HaAsara
  [2, [34.470, 31.580], [34.478, 31.596], [34.489, 31.607], at('Zikim Beach')], [1, at('Zikim Beach'), [34.510, 31.609], B(0)], [1, at('Zikim Beach'), [34.512, 31.614], at('Zikim')],
  fr(2, [34.5075, 31.6005], -0.25, 1.8), fr(2, B(0), 0.05, 1.8),   // the police map's two land routes at Zikim
   fr(2, at('Yad Mordechai'), 0.9, 1.8), fr(1, at('Netiv HaAsara'), 0.2, 1.6),
  // Erez Crossing and on to Erez, the base and Sderot
  fr(3, off('Erez Crossing', -0.001, -0.0005), 0.2, 1.8), fr(3, off('Erez Crossing', 0.001, -0.002), -0.5, 1.8),
  [2, at('Erez Crossing'), [34.556, 31.561], at('Erez')], [2, at('Erez Crossing'), [34.550, 31.554], B(2)],
  [1, B(2), [34.567, 31.546], [34.580, 31.538], [34.592, 31.530], [34.5975, 31.5255]],
  // Nir Am and Sderot
  fr(1, B(16), 0, 1.6), fr(2, B(17), 0.4, 1.8), fr(2, off('Nir Am', -0.001, 0.002), 0.2, 1.8), fr(2, off('Sderot', -0.012, 0.004), 0.2, 2.0), [2, at('Nir Am'), [34.588, 31.523], [34.5950, 31.5255]],
  // Black Arrow, Mefalsim, Sha'ar HaNegev junction, Gevim, Yakhini, down Route 34
  fr(3, off('Black Arrow Jct.', -0.001, 0.0005), 0.3, 2.0), fr(3, off('Black Arrow Jct.', 0.000, -0.001), -0.4, 2.0),
  [2, at('Black Arrow Jct.'), [34.555, 31.5045], at('Mefalsim')], [2, at('Mefalsim'), [34.574, 31.505], at('Sha’ar HaNegev Jct.')],
  [1, at('Sha’ar HaNegev Jct.'), [34.593, 31.5055], at('Gevim')], [1, at('Gevim'), [34.604, 31.495], at('Yakhini')],
  [1, at('Yakhini'), [34.596, 31.465], [34.5905, 31.440], [34.5880, 31.4335]],
  // Kfar Aza
  fr(3, off('Kfar Aza', -0.002, 0.002), 0.6, 2.2), fr(3, off('Kfar Aza', -0.003, -0.001), -0.3, 2.2), fr(2, off('Kfar Aza', 0.001, -0.002), -1.1, 2.0),
  // Nahal Oz (base and kibbutz), Sa'ad
  fr(3, B(3), 0.2, 2.2), fr(3, off('Nahal Oz', 0.000, 0.001), 0.6, 2.4), fr(2, off('Nahal Oz', 0.001, -0.002), -0.7, 2.0),
  [2, at('Nahal Oz'), [34.515, 31.468], at('Sa’ad')], [1, at('Sa’ad'), [34.540, 31.458], at('Shuva')],
  // Alumim
  fr(3, off('Alumim', -0.002, 0.001), 0.2, 2.4), fr(2, off('Alumim', -0.001, -0.002), -0.8, 2.2), fr(1, B(4), 0, 1.4),
  // Be'eri, and the column south along Route 232 to Re'im
  fr(3, off('Be’eri', -0.002, 0.002), -0.2, 2.6), fr(3, off('Be’eri', -0.002, -0.001), -1.4, 2.6), fr(2, off('Be’eri', -0.001, -0.003), -2.6, 2.4),
  [3, at('Be’eri'), [34.4985, 31.4130], [34.4870, 31.3980], [34.4660, 31.3880]],
  // Nova and Re'im
  fr(2, off('Nova Festival', -0.002, 0.002), 0.2, 2.6), fr(2, off('Nova Festival', -0.002, 0.000), -0.8, 2.6), fr(2, off('Nova Festival', -0.001, -0.002), -1.8, 2.6),
  fr(2, B(5), -2.6, 2.4), [1, at('Re’im'), B(5)],
  [1, at('Nova Festival'), [34.4700, 31.3780], [34.4800, 31.3660], [34.4900, 31.3590], [34.5030, 31.3460], [34.5150, 31.3320], [34.5220, 31.3190], [34.5200, 31.3080]],   // along Route 234
  // Kissufim, Ein HaShlosha, Nirim
  fr(2, off('Kissufim', -0.001, 0.002), 0.4, 1.8), fr(2, B(6), -0.4, 1.6), fr(2, off('Kissufim', 0.000, -0.002), -0.9, 1.8),
  fr(2, off('Ein HaShlosha', -0.001, 0.002), 0.4, 1.8), fr(2, off('Ein HaShlosha', 0.000, -0.001), -0.4, 1.8),
  fr(2, off('Nirim', -0.001, 0.002), 0.3, 1.8), fr(2, B(7), -0.4, 1.6),
  // Nir Oz, Magen, Ein HaBesor, and the drive along Route 241 to Ofakim
  fr(3, off('Nir Oz', -0.001, 0.002), 0.6, 2.4), fr(3, off('Nir Oz', -0.001, -0.001), -0.2, 2.4), fr(2, B(8), 0.4, 1.6),
  fr(2, off('Magen', -0.002, 0.000), -1.0, 2.2), [1, at('Magen'), [34.4380, 31.2900], at('Ein HaBesor')],
  [1, at('Magen'), [34.4700, 31.3010], [34.5180, 31.3020], [34.5600, 31.3060], [34.6000, 31.3090], at('Ofakim')],
  // south
  fr(2, B(9), 0.4, 2.0), fr(2, off('Mivtachim', -0.002, 0.004), -0.4, 2.2),
  fr(2, off('Nir Yitzhak', -0.001, 0.002), 0.5, 2.0), fr(2, off('Nir Yitzhak', 0.001, 0.000), -0.2, 2.0),
  fr(2, off('Sufa', -0.001, 0.002), 0.3, 2.0), fr(2, B(10), -0.4, 1.8),
  fr(2, off('Holit', -0.001, 0.002), 0.2, 2.0), fr(2, off('Holit', 0.001, -0.001), -0.5, 1.8),
  fr(2, off('Kerem Shalom', 0.000, 0.002), 0.3, 1.6), [1, at('Kerem Shalom'), [34.2800, 31.2240], B(12)], [1, B(12), B(18)], [1, at('Kerem Shalom'), [34.3030, 31.2270], at('Holit')],
  [1, at('Holit'), [34.3400, 31.2270], at('Pri Gan')], [1, at('Holit'), [34.3280, 31.2190], at('Yated')],
];

// ---------------- drawing helpers ----------------
const out = [];
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" ${Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ')}>${s}</text>`;
const HALO = 'paint-order="stroke" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round"';
const SW = { 3: 10.45, 2: 5.9, 1: 5.9 }, HL = 22, HW = 12;                        // line widths; one arrowhead size for all
function arrowPath(w, q) {
  const a = q[q.length - 2], b = q[q.length - 1]; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const base = [b[0] - ux * HL, b[1] - uy * HL]; const q2 = q.slice(0, -1).concat([base]);
  const head = `M${b}L${(base[0] + uy * HW).toFixed(1)},${(base[1] - ux * HW).toFixed(1)}L${(base[0] - uy * HW).toFixed(1)},${(base[1] + ux * HW).toFixed(1)}Z`;
  return { body: smoothXY(q2), head };
}
const drawArrow = (w, q) => { const { body, head } = arrowPath(w, q);
  return `<path d="${body}" fill="none" stroke="${C.red}" stroke-width="${SW[w]}" stroke-linecap="butt" stroke-linejoin="round"${w === 1 ? ' stroke-dasharray="8 5"' : ''}/>` +
    `<path d="${head}" fill="${C.red}"/>`; };
const swords = (x, y, s = 1, halo = true) => {                                  // police battle: crossed swords
  const g = (c, w) => `<g stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none">` +
    `<path d="M-9,-9L9,9M9,-9L-9,9"/><path d="M-9.5,2.5L-2.5,9.5M9.5,2.5L2.5,9.5"/></g>`;
  return `<g transform="translate(${x},${y}) scale(${s})">${halo ? g('#FFFFFF', 7) : ''}${g(C.ink, 3.2)}</g>`; };
const blast = (x, y, s = 1.3, halo = true) => { let d = '';                                        // site attacked: explosion
  const n = 9; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? 7 : (i % 4 === 0 ? 17 : 14); const a = -Math.PI / 2 + i * Math.PI / n;
    d += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1); }
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="${d}Z" fill="${C.red}"${halo ? ' stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"' : ''}/></g>`; };
const baseMark = (x, y, s = 1, halo = true) => `<rect x="${x - 10 * s}" y="${y - 10 * s}" width="${20 * s}" height="${20 * s}" rx="2" fill="${C.ink}"${halo ? ' stroke="#FFFFFF" stroke-width="2.5"' : ''} transform="rotate(45 ${x} ${y})"/>`;

// ---------------- base layers ----------------
out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
out.push(`<defs><style>.cn{font-family:Roboto;font-stretch:75%;}.os{font-family:'Open Sans';}.lo{font-family:Lora;font-style:italic;}</style>
<clipPath id="cl"><rect width="${W}" height="${H}"/></clipPath>
<pattern id="gzhatch" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" fill="#FFFFFF"/><rect width="22" height="9" fill="#E2E3DC"/></pattern>
</defs><g clip-path="url(#cl)">`);
out.push(`<rect width="${W}" height="${H}" fill="${C.isr}"/>`);
out.push(`<path d="${line([...rafahBorder, [34.150, 31.283], [34.047, 31.2292], [34.0, 31.15], [34.0, 31.10], [34.262, 31.10], [34.2675, 31.2201]])}Z" fill="${C.egypt}"/>`);
out.push(`<path d="${smooth(coast)}L${P(33.9, 31.75)}L${P(33.9, 31.10)}Z" fill="${C.sea}"/>`);
out.push(`<path d="${line(fence)}${line(rafahBorder.slice(1)).replace('M', 'L')}${smooth(coast.slice(3, 12)).replace('M', 'L')}Z" fill="${process.env.GAZA_HATCH === '1' ? 'url(#gzhatch)' : '#E6E7E1'}"/>`);   // Gaza: solid grey, a shade deeper than Egypt (GAZA_HATCH=1 for stripes)
// built-up areas with no labelled community on or beside them are faded by a third
const labelPts = [...places, ...sites].map(q => (q[0].toFixed ? [q[0], q[1]] : [q[1], q[2]]));
const labelledArea = r => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of r) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
  const m = 0.0025; return labelPts.some(([x, y]) => x > a - m && x < b + m && y > c - m && y < d + m); };
// built-up areas: Israel (OSM landuse) and Gaza (OSM building density), same urban tone
out.push(`<g fill="${C.urban}" stroke="${C.urbanEdge}" stroke-width="1" stroke-linejoin="round">` +
  builtupIL.map(([k, r]) => `<path d="${line(r)}Z"${k === 'ind' || k === 'com' || k === 'ret' ? ' fill="#DDDED6"' : ''}${labelledArea(r) ? '' : ' opacity=".67" stroke="none"'}/>`).join('') + `</g>`);
out.push(`<path d="${urbanGZ.map(rings => rings.map(r => line(r) + 'Z').join('')).join('')}" fill="#DBDCD4" fill-rule="evenodd" stroke="#D2D3CB" stroke-width="1"/>`);   // Gaza: faded
// borders: the Gaza fence dotted, the Egypt border solid
out.push(`<path d="${line(fence)}" fill="none" stroke="${C.ink}" stroke-width="5.2" stroke-dasharray="8 5" stroke-linejoin="round"/>`);
out.push(`<path d="${line([...rafahBorder].reverse().concat([[34.262, 31.150]]))}" fill="none" stroke="${C.ink}" stroke-width="5.5" stroke-linejoin="round"/>`);   // Egypt border
out.push(`<path d="${smooth(coast)}" fill="none" stroke="#9FB9C2" stroke-width="2"/>`);
for (const k in roads) out.push(`<path d="${smooth(roads[k])}" fill="none" stroke="${C.road}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
{ const [x0, y0] = P(34.389, 31.454); const x = x0, y = y0 - 12;            // middle of the Strip                                               // GAZA STRIP: Israel-label style, grey, horizontal
  const st = 'class="cn" font-size="84" font-weight="800" letter-spacing="10" fill="#A6A99F" text-anchor="middle"';
  out.push(`<text x="${x}" y="${y}" ${st}>GAZA</text><text x="${x}" y="${y + 84}" ${st}>STRIP</text>`); }
{ const [x, y] = P(34.4196, 31.5584); out.push(`<text x="${x}" y="${y}" class="os" font-style="italic" font-size="42" letter-spacing="12" fill="#8FAAB3" text-anchor="middle" transform="rotate(-47 ${x} ${y})">Mediterranean Sea</text>`); }
{ const [x, y] = P(34.155, 31.185); out.push(T(x, y, 'EGYPT', { class: 'cn', 'font-size': 52, 'font-weight': 800, 'letter-spacing': 6, fill: '#A6A99F', 'text-anchor': 'middle' })); }
{ const [x0_, y] = P(34.578, 31.274), x = x0_ - 101; out.push(T(x, y, 'ISRAEL', { class: 'cn', 'font-size': 84, 'font-weight': 800, 'letter-spacing': 10, fill: C.ink, 'text-anchor': 'middle' })); }

// routes (thin first, so the heavy columns sit on top)
const routeXY = routes.map(([w, ...pts]) => [w, pts.map(p => P(...p))]);
for (const [w, q] of routeXY.slice().sort((a, b) => a[0] - b[0])) out.push(drawArrow(w, q));
// callout: Route 232, the "Highway of Death"
{ const [sx, sy] = P(34.4345, 31.318), [tx, ty] = P(34.4525, 31.3225);
  out.push(`<path d="M${(sx + 22).toFixed(1)},${sy.toFixed(1)}L${(tx - 8).toFixed(1)},${(ty - 6).toFixed(1)}" stroke="${C.muted}" stroke-width="1.4"/>`);
  out.push(T(tx, ty - 10, 'Route 232:', { class: 'os', 'font-size': 19, 'font-weight': 600, fill: C.muted, ...{} }));
  out.push(T(tx, ty + 12, '“Road of Death”', { class: 'os', 'font-size': 19, 'font-weight': 600, fill: C.muted })); }
// road numbers on top of the routes
for (const [n, lo, la] of shields) { const [x, y] = P(lo, la); const w = n.length * 13 + 16;
  out.push(`<rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="5" fill="#FFFFFF" stroke="${C.grey}" stroke-width="1.6"/>`);
  out.push(T(x, y + 7.5, n, { class: 'cn', 'font-size': 20, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' })); }

// ---------------- point symbols ----------------
const marks = [];                                                                // obstacles for labels: [x, y, r]
for (const b of bases) { const [x, y] = P(b[0], b[1]); out.push(baseMark(x, y)); marks.push([x, y, 15]); }
const softMarks = [];
for (const [lo, la] of police) { const [x, y] = P(lo, la); out.push(swords(x, y)); softMarks.push([x, y, 12]); }
for (const [n, lo, la, k] of places) { const [x, y] = P(lo, la);
  if (k === 'a' || k === 'A') out.push(`<circle cx="${x}" cy="${y}" r="8.5" fill="${C.ink}" stroke="#FFFFFF" stroke-width="2.5"/>`);
  else out.push(`<circle cx="${x}" cy="${y}" r="5" fill="#FFFFFF" stroke="${C.grey}" stroke-width="2.2"/>`);
  marks.push([x, y, 11]); }
for (const [, lo, la] of sites) { const [x, y] = P(lo, la); out.push(blast(x, y)); marks.push([x, y, 21]); }
for (const [, lo, la] of gazaPlaces) { const [x, y] = P(lo, la); out.push(`<circle cx="${x}" cy="${y}" r="5" fill="#FFFFFF" stroke="${C.gazaInk}" stroke-width="2.2"/>`); marks.push([x, y, 8]); }

// ---------------- labels, placed so that none overlap ----------------
const textW = (s, size, kind) => s.length * size * ({ cn: 0.47, cnCaps: 0.56, os: 0.56, osb: 0.58 }[kind]);
const routeSamples = [];
for (const [w, q] of routeXY) for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let t = 0; t <= L; t += 9) routeSamples.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L, SW[w] / 2 + 3]); }
const placed = [[40, 40, 840, 904], ...shields.map(([n, lo, la]) => { const [x, y] = P(lo, la); const w = n.length * 13 + 16; return [x - w / 2, y - 13, x + w / 2, y + 13]; })];                                            // the key
const boxHit = (r, s) => r[0] < s[2] && r[2] > s[0] && r[1] < s[3] && r[3] > s[1];
const circHit = (r, c) => { const x = Math.max(r[0], Math.min(c[0], r[2])), y = Math.max(r[1], Math.min(c[1], r[3])); return Math.hypot(x - c[0], y - c[1]) < c[2]; };
const labelsOut = [];
const named = [...places.map(p => P(p[1], p[2])), ...sites.map(p => P(p[1], p[2])), ...gazaPlaces.map(p => P(p[1], p[2]))];
const GZXY = [...fence, ...rafahBorder.slice(1), ...coast.slice(3, 12).reverse().reverse()].map(p => P(...p));
const inGazaXY = (x, y) => { let c = false; for (let i = 0, j = GZXY.length - 1; i < GZXY.length; j = i++) { const a = GZXY[i], b = GZXY[j];
  if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// hand placements for the crowded border belt: [dx, dy of the first baseline, anchor]
const FIX = {
  'Zikim Beach': [-14, -36, 'end'], 'Netiv HaAsara': [16, -6, 'start'], 'Erez Crossing': [104, 40, 'start'], 'Erez': [16, 6, 'start'],
  'Sderot': [22, 6, 'start'], 'Nir Am': [-14, -16, 'end'], 'Black Arrow Jct.': [-44, -78, 'end', 2], 'Mefalsim': [0, 40, 'middle'],
  'Sha’ar HaNegev Jct.': [22, 70, 'start', 1], 'Gevim': [18, -4, 'start'], 'Kfar Aza': [18, -2, 'start'], 'Sa’ad': [16, 24, 'start'],
  'Nahal Oz': process.env.NOTES !== '0' ? [132, 170, 'start'] : [-14, -14, 'end'], 'Alumim': [0, 42, 'middle'], 'Be’eri': [44, 58, 'start'], 'Netivot': [16, 9, 'start'],
  'Nova Festival': [84, 18, 'start'], 'Kissufim': [16, -50, 'start'], 'Mabu’im': [0, -16, 'middle'], 'Eshbol': [-4, 28, 'middle'], 'Shokeda': [-24, -12, 'middle'], 'Ariel Sharon’s|farm & grave': [26, -70, 'start', 1], 'Re’im': [-44, 46, 'start'], 'Ein HaShlosha': [24, -20, 'start'], 'Psyduck Festival': [20, 21, 'start'],
  'Nirim': [16, 8, 'start'], 'Nir Oz': [16, -6, 'start'], 'Magen': [16, 10, 'start'], 'Mivtachim': [60, 100, 'start'], 'Pri Gan': [16, 6, 'start'],
  'Nir Yitzhak': [14, -10, 'start'], 'Sufa': [0, 38, 'middle'], 'Holit': [46, 72, 'start'], 'Kerem Shalom': [16, 86, 'middle'], 'Yated': [16, 8, 'start'],
};
function fixedLabel(x, y, ownR, lines, f) {
  const lh = lines.map(l => l.size * 1.12), w = Math.max(...lines.map(l => textW(l.s, l.size, l.kind))), h = lh.reduce((a, b) => a + b, 0);
  const [dx, dy, anchor, lead] = f, tx = x + dx, by = y + dy;
  const left = anchor === 'start' ? tx : anchor === 'end' ? tx - w : tx - w / 2, top = by - lines[0].size * 0.88;
  const r = [left - 3, top - 2, left + w + 3, top + h + 2]; placed.push(r);
  let nx = Math.max(r[0], Math.min(x, r[2])), ny = Math.max(r[1], Math.min(y, r[3]));
  if (lead === 2) { const w1 = textW(lines[0].s, lines[0].size, lines[0].kind); nx = (anchor === 'end' ? tx : anchor === 'start' ? tx + w1 : tx + w1 / 2) - 3; ny = by + 2; }   // leader to the end of the first line (its period)
  const D = Math.hypot(nx - x, ny - y);
  if (D > ownR + 26 || (lead && D > ownR + 4)) { const sx = x + (nx - x) / D * (ownR + 2), sy = y + (ny - y) / D * (ownR + 2);
    labelsOut.push(`<path d="M${sx.toFixed(1)},${sy.toFixed(1)}L${nx.toFixed(1)},${ny.toFixed(1)}" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/><path d="M${sx.toFixed(1)},${sy.toFixed(1)}L${nx.toFixed(1)},${ny.toFixed(1)}" stroke="${C.body}" stroke-width="1.3" stroke-linecap="round"/>`); }
  let yy = by; lines.forEach((l, i) => { if (i) yy += lh[i]; labelsOut.push(`<text x="${tx.toFixed(1)}" y="${yy.toFixed(1)}" text-anchor="${anchor}" ${l.bare ? '' : HALO} ${l.attrs}>${esc(l.s)}</text>`); });
}
function label(x, y, ownR, lines, prefer = 'r', gazaLabel = false, maxGap = 999) {
  const hd = lines.find(l => !l.isNote) || lines[0], key = hd.s0 || hd.s; if (FIX[key]) return fixedLabel(x, y, ownR, lines, FIX[key]);
  // lines: [{s, size, kind, attrs}] ; block width = max line width
  const lh = lines.map(l => l.size * 1.12), w = Math.max(...lines.map(l => textW(l.s, l.size, l.kind))), h = lh.reduce((a, b) => a + b, 0);
  const dirs = { r: [1, 0], l: [-1, 0], t: [0, -1], b: [0, 1], tr: [0.75, -0.75], br: [0.75, 0.75], tl: [-0.75, -0.75], bl: [-0.75, 0.75] };
  const order = [prefer, ...['r', 'l', 'tr', 'br', 't', 'b', 'tl', 'bl'].filter(d => d !== prefer)];
  let best = null;
  for (const [gi, gap] of [4, 22, 44, 70, 100, 135, 175, 220, 270].entries()) for (const [di, d] of order.entries()) {
    if (gap > maxGap) continue;
    const [ux, uy] = dirs[d]; const cx = x + ux * (ownR + gap), cy = y + uy * (ownR + gap);
    const left = ux > 0.1 ? cx : ux < -0.1 ? cx - w : cx - w / 2;
    const top = uy > 0.1 ? cy : uy < -0.1 ? cy - h : cy - lh[0] * 0.62;
    const r = [left - 3, top - 2, left + w + 3, top + h + 2];
    if (r[0] < 8 || r[2] > W - 8 || r[1] < 8 || r[3] > H - 8) continue;
    if (placed.some(s => boxHit(r, s))) continue;
    if (marks.some(m => !(m[0] === x && m[1] === y) && circHit(r, m))) continue;
    const dist = (px, py) => Math.hypot(Math.max(r[0], Math.min(px, r[2])) - px, Math.max(r[1], Math.min(py, r[3])) - py);
    const dOwn = dist(x, y);
    if (gap <= 44 && named.some(m => !(m[0] === x && m[1] === y) && dist(m[0], m[1]) < dOwn)) continue;   // near labels: never closer to another place (far ones get a leader)
    const routeHits = routeSamples.filter(c => circHit(r, c)).length;
    const inGaza = !gazaLabel && [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]], [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]].some(([a, b]) => inGazaXY(a, b));
    if (inGaza) continue;
    const softHits = softMarks.filter(m => circHit(r, m)).length;
    const score = softHits * 30 + gi * 12 + di * 2 + Math.min(routeHits, 35) * 4 + (inGaza ? 400 : 0);
    if (!best || score < best.score) best = { score, r, left, top, gap, d };
    if (best && best.score < gi * 12 + 4) break;
  }
  if (!best) { console.error('DROPPED', lines[0].s); return; }
  placed.push(best.r);
  const { left, top, gap, d } = best; const anchor = dirs[d][0] > 0.1 ? 'start' : dirs[d][0] < -0.1 ? 'end' : 'middle';
  const tx = anchor === 'start' ? left : anchor === 'end' ? left + w : left + w / 2;
  if (gap > 4) {                                                                // leader line from the point to the label
    const nx = Math.max(best.r[0], Math.min(x, best.r[2])), ny = Math.max(best.r[1], Math.min(y, best.r[3]));
    const L = Math.hypot(nx - x, ny - y) || 1, sx = x + (nx - x) / L * (ownR + 2), sy = y + (ny - y) / L * (ownR + 2);
    labelsOut.push(`<path d="M${sx.toFixed(1)},${sy.toFixed(1)}L${nx.toFixed(1)},${ny.toFixed(1)}" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/><path d="M${sx.toFixed(1)},${sy.toFixed(1)}L${nx.toFixed(1)},${ny.toFixed(1)}" stroke="${C.body}" stroke-width="1.3" stroke-linecap="round"/>`);
  }
  let yy = top;
  lines.forEach((l, i) => { yy += lh[i]; labelsOut.push(`<text x="${tx.toFixed(1)}" y="${(yy - l.size * 0.24).toFixed(1)}" text-anchor="${anchor}" ${l.bare ? '' : HALO} ${l.attrs}>${esc(l.s)}</text>`); });
}
const L_ATT = s => ({ s, size: 27, kind: 'cn', attrs: `class="cn" font-size="27" font-weight="800" fill="${C.ink}"` });
const L_CITY = s => ({ s, size: 36, kind: 'cn', attrs: `class="cn" font-size="36" font-weight="800" fill="${C.ink}"` });
const L_OTH = s => ({ s, size: 21, kind: 'os', attrs: `class="os" font-size="21" fill="${C.muted}"` });
const L_OCITY = s => ({ s, size: 30, kind: 'os', attrs: `class="os" font-size="30" fill="${C.muted}"` });
const L_NOTE = s => ({ s, size: 16.5, kind: 'osb', bare: true, isNote: true, attrs: `class="os" font-size="16.5" font-weight="600" fill="${C.note}"` });   // fine print, no outline
const L_SITE = s => ({ s0: s, s: s.toUpperCase(), size: 22, kind: 'cnCaps', attrs: `class="cn" font-size="22" font-weight="800" letter-spacing="1" fill="${C.ink}"` });
const L_BASE = s => ({ s, size: 22, kind: 'cn', attrs: `class="cn" font-size="22" font-weight="800" fill="${C.ink}"` });
const L_GAZA = s => ({ s, size: 21, kind: 'os', attrs: `class="os" font-size="21" font-weight="600" fill="#8A8D83"` });
const SHOW_NOTES = process.env.NOTES !== '0';                                   // casualty figures on the map: NOTES=0 to hide
const notes = n => (SHOW_NOTES && n ? n.replace(/^[\^~!]+/, '').split('|').map(/^[\^~]*!/.test(n) ? L_NOTE : (t => ({ ...L_NOTE(t), bare: false }))) : []);   // figures get a white outline, except '!' (over the sea or in Gaza)
const stack = (head, n) => (n && n[0] === '^' && SHOW_NOTES ? [...notes(n), head] : [head, ...notes(n)]);   // '^' = figures above the name
const jobs = [];                                                                // [priority, fn]
for (const [n, lo, la, k, note] of places) { const [x, y] = P(lo, la);
  const sty = k === 'A' ? L_CITY : k === 'a' ? L_ATT : k === 'O' ? L_OCITY : L_OTH;
  const heads = n.split('|').map((t, i) => (i ? sty(t) : { ...sty(t), s0: n }));   // '|' in a name = line break; FIX keyed by the full name
  jobs.push([FIX[n] ? -1 : note ? 0 : k === 'A' || k === 'a' ? 2 : 4, -(note || '').length, () => label(x, y, 10, heads.length > 1 ? heads : stack(heads[0], note), 'r', false, k === 'o' ? 70 : 999)]); }
for (const [n, lo, la, note] of sites) { const [x, y] = P(lo, la); jobs.push([FIX[n] ? -1 : note ? 0 : 1, -(note || '').length, () => label(x, y, 20, [L_SITE(n), ...notes(note)], 'r')]); }
for (const [lo, la, n, note] of bases) if (n) { const [x, y] = P(lo, la); jobs.push([0, -(note || '').length, () => label(x, y, 14, [L_BASE(n), ...notes(note)], 'r')]); }
for (const [n, lo, la] of gazaPlaces) { const [x, y] = P(lo, la); jobs.push([5, 0, () => label(x, y, 6, [L_GAZA(n)], 'l', true)]); }
jobs.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(j => j[2]());
out.push(...labelsOut);

// ---------------- key ----------------
{ const x0 = 60, y0 = 60, w = 600, h = 728;
  let y = y0 + 58;
  out.push(T(x0 + 34, y, 'OCTOBER 7, 2023', { class: 'cn', 'font-size': 26, 'font-weight': 800, 'letter-spacing': 3, fill: C.red }));
  y += 64; out.push(T(x0 + 34, y, 'Hamas Invasion', { class: 'cn', 'font-size': 60, 'font-weight': 800, fill: C.ink }));
  y += 62; out.push(T(x0 + 34, y, '&amp; Massacres', { class: 'cn', 'font-size': 60, 'font-weight': 800, fill: C.ink }));
  y += 46; out.push(T(x0 + 34, y, '<tspan font-weight="700">~5,600</tspan> invaders, in <tspan font-weight="700">3</tspan> waves, breach the border at', { class: 'os', 'font-size': 23, fill: C.body }));
  y += 34; out.push(T(x0 + 34, y, '<tspan font-weight="700">114</tspan> locations. <tspan font-weight="700">1,200</tspan> killed, <tspan font-weight="700">251</tspan> abducted into Gaza.', { class: 'os', 'font-size': 23, fill: C.body }));
  y += 34; out.push(T(x0 + 34, y, '82% of victims listed on the map.', { class: 'os', 'font-size': 23, fill: C.body }));
  y += 28; out.push(`<line x1="${x0 + 34}" x2="${x0 + w - 34}" y1="${y}" y2="${y}" stroke="${C.ink}" stroke-width="2"/>`);
  y += 42;
  const row = (draw, label) => { out.push(draw(x0 + 64, y)); out.push(T(x0 + 112, y + 9, label, { class: 'os', 'font-size': 24, fill: C.body })); y += 46; };
  const arr = w_ => (x, yy) => drawArrow(w_, [[x - 30, yy], [x + 30, yy]]);
  row(arr(3), 'Attack routes — <tspan font-weight="700">Hundreds</tspan>');
  row(arr(2), '<tspan font-weight="700">Dozens</tspan>');
  row(arr(1), '<tspan font-weight="700">A few</tspan>');
  row((x, yy) => `<circle cx="${x}" cy="${yy}" r="8.5" fill="${C.ink}"/>`, 'Community attacked');
  row((x, yy) => `<circle cx="${x}" cy="${yy}" r="5" fill="#fff" stroke="${C.grey}" stroke-width="2.2"/>`, 'Other community');
  row((x, yy) => blast(x, yy, 0.9, false), 'Site attacked');
  row((x, yy) => baseMark(x, yy, 0.9, false), 'IDF base attacked');
  row((x, yy) => swords(x, yy, 1, false), 'Police battle with terrorists');
  row((x, yy) => `<rect x="${x - 22}" y="${yy - 9}" width="44" height="18" rx="3" fill="${C.urban}" stroke="#FFFFFF" stroke-width="2.5"/>`, 'Built-up area');
  row((x, yy) => `<path d="M${x - 26},${yy}L${x + 26},${yy}" stroke="${C.ink}" stroke-width="5.2" stroke-dasharray="8 5"/>`, 'Gaza border fence');
}
// label along the Egypt border, on the Egyptian side, reading upward
{ const [ax, ay] = P(34.2675, 31.2201), [bx, by] = P(34.2400, 31.2959);
  const ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI + 180, len = Math.hypot(bx - ax, by - ay);
  const nx_ = (by - ay) / len, ny_ = -(bx - ax) / len;          // unit normal pointing west (Egypt side)
  const mx = (ax + bx) / 2 + nx_ * 28, my = (ay + by) / 2 + ny_ * 28;
  out.push(`<text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" class="os" font-size="21" font-weight="600" fill="#8A8D83" text-anchor="middle" transform="rotate(${ang.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)})">Egyptian Border</text>`); }
// scale + north
{ const L = 5 * kmPx, x0 = W - 250 - 94 - 80 - L, y0 = H - 56 - 9 - 34;   // just left of the minimap (250 wide, 94 from the edge)   // margins match the title's 94; miles below the bar
  out.push(`<rect x="${x0}" y="${y0}" width="${L}" height="9" fill="${C.ink}"/><rect x="${x0 + L / 5}" y="${y0}" width="${L / 5}" height="9" fill="#fff"/><rect x="${x0 + 3 * L / 5}" y="${y0}" width="${L / 5}" height="9" fill="#fff"/><rect x="${x0}" y="${y0}" width="${L}" height="9" fill="none" stroke="${C.ink}" stroke-width="2"/>`);
  out.push(T(x0, y0 - 12, '0', { class: 'cn', 'font-size': 24, 'font-weight': 700, fill: C.ink }));
  out.push(T(x0 + L, y0 - 12, '5 km', { class: 'cn', 'font-size': 24, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' }));
  for (let m = 0; m <= 3; m++) { const mx = x0 + m * 1.609344 * kmPx; out.push(`<path d="M${mx.toFixed(1)},${y0 + 9}V${y0 + 19}" stroke="#FFFFFF" stroke-width="9"/><path d="M${mx.toFixed(1)},${y0 + 9}V${y0 + 18}" stroke="${C.ink}" stroke-width="2.4"/>`); }   // white backing so ticks show on the Egypt border
  out.push(T(x0 + 3 * 1.609344 * kmPx, y0 + 40, '3 mi', { class: 'cn', 'font-size': 24, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' }));
  const nx = W - 94 - 16, ny = 94 + 40;
  out.push(`<path d="M${nx},${ny - 40}L${nx + 16},${ny + 14}L${nx},${ny + 4}L${nx - 16},${ny + 14}Z" fill="${C.ink}"/>`);
  out.push(T(nx, ny + 52, 'N', { class: 'cn', 'font-size': 32, 'font-weight': 800, fill: C.ink, 'text-anchor': 'middle' })); }
// locator inset, bottom right: where this map sits in Israel
{ const topo = require('topojson-client'); const world = require('world-atlas/countries-10m.json');
  const geoms = world.objects.countries.geometries; const feats = topo.feature(world, world.objects.countries).features;
  const iw = 250, ih = 390, ix = W - iw - 94, iy = H - ih - 56;
  const ibox = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[33.95, 33.40], [36.05, 30.25]] } };
  const ip = d3.geoMercator().fitExtent([[ix, iy], [ix + iw, iy + ih]], ibox); const ipath = d3.geoPath(ip);
  let isr = topo.merge(world, geoms.filter(g => ['Israel', 'Palestine'].includes(g.properties.name)));
  if (d3.geoArea(isr) > 6) isr = { type: 'MultiPolygon', coordinates: isr.coordinates.map(pg => pg.map(r => r.slice().reverse())) };
  const others = feats.filter(f => ['Egypt', 'Jordan', 'Lebanon', 'Syria', 'Saudi Arabia', 'Cyprus'].includes(f.properties.name));
  const IP = (lo, la) => ip([lo, la]).map(v => +v.toFixed(1));
  const gzRing = [...fence, ...rafahBorder.slice(1), ...coast.slice(3, 12)].map(p => IP(...p));
  out.push(`<defs><clipPath id="inset"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}"/></clipPath></defs>`);
  out.push(`<rect x="${ix - 6}" y="${iy - 6}" width="${iw + 12}" height="${ih + 12}" rx="8" fill="#FFFFFF"/>`);
  out.push(`<g clip-path="url(#inset)"><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="#FFFFFF"/>` +
    others.map(f => `<path d="${ipath(f)}" fill="#E2E3DC" stroke="#FFFFFF" stroke-width="1.2"/>`).join('') +
    `<path d="${ipath(isr)}" fill="#FFFFFF" stroke="${C.ink}" stroke-width="1.4"/>` +
    `<path d="M${gzRing.join('L')}Z" fill="#ECEDE7" stroke="${C.ink}" stroke-width="1" stroke-dasharray="3 2"/>`);
  // the area of the main map
  const a = IP(34.228, 31.6665), b = IP(34.681, 31.163);
  out.push(`<rect x="${a[0]}" y="${a[1]}" width="${(b[0] - a[0]).toFixed(1)}" height="${(b[1] - a[1]).toFixed(1)}" fill="${C.red}" fill-opacity=".12" stroke="${C.red}" stroke-width="2.6"/>`);
  // Jerusalem (capital: square), Tel Aviv
  const [jx, jy] = IP(35.21, 31.78); out.push(`<rect x="${jx - 6}" y="${jy - 6}" width="12" height="12" fill="${C.ink}"/>` + T(jx + 11, jy + 6, 'Jerusalem', { class: 'cn', 'font-size': 19, 'font-weight': 800, fill: C.ink }));
  const [tx, ty] = IP(34.78, 32.08); out.push(`<circle cx="${tx}" cy="${ty}" r="4.5" fill="${C.ink}"/>` + T(tx - 9, ty + 6, 'Tel Aviv', { class: 'cn', 'font-size': 17, 'font-weight': 700, fill: C.body, 'text-anchor': 'end' }));
  const [ex, ey] = IP(35.0, 30.6); out.push(T(ex, ey, 'ISRAEL', { class: 'cn', 'font-size': 18, 'font-weight': 800, 'letter-spacing': 2, fill: C.ink, 'text-anchor': 'middle' }));
  const [gx, gy] = IP(33.99, 30.56); out.push(T(gx, gy, 'EGYPT', { class: 'cn', 'font-size': 16, 'font-weight': 800, 'letter-spacing': 1.5, fill: C.ink }));
  const [jox, joy] = IP(35.88, 31.0); out.push(T(jox, joy, 'JORDAN', { class: 'cn', 'font-size': 16, 'font-weight': 800, 'letter-spacing': 1.5, fill: C.ink, 'text-anchor': 'end' }));
  out.push(`</g><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="none" stroke="${C.ink}" stroke-width="1.6"/>`);
}
out.push(`<rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="none" stroke="${C.rule}" stroke-width="2"/>`);
out.push('</g></svg>');
fs.writeFileSync(process.argv[2] || 'map-oct7.svg', out.join('\n'));
console.log('ok', routes.length, 'routes');
