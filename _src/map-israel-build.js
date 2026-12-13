// "A narrow land" map for the Mideast Lens Israel Fact Sheet (page 2).
// Natural Earth 1:10m borders via world-atlas; lakes, rivers and the Suez Canal hand-traced.
const fs = require('fs');
const topo = require('topojson-client');
const d3 = Object.assign({}, require('d3-geo'), require('d3-geo-projection'));
const world = require('world-atlas/countries-10m.json');
const geoms = world.objects.countries.geometries;
const countries = topo.feature(world, world.objects.countries).features;
const land = topo.feature(world, world.objects.land);
const borders = topo.mesh(world, world.objects.countries, (a, b) => a !== b);
const isrUnion0 = topo.merge(world, geoms.filter(g => ['Israel', 'Palestine'].includes(g.properties.name)));
const isrUnion = d3.geoArea(isrUnion0) > 6 ? {type:"Polygon",coordinates:isrUnion0.coordinates.map(r=>r.slice().reverse())} : isrUnion0;
const pal = countries.find(c => c.properties.name === 'Palestine');

const water = require('./water.json');
const litaniF = require('./litani.json');
const jordanF = { type: 'FeatureCollection', features: water.rivers.filter(f => f.properties.name === 'Jordan' && f.properties.cla === 'River') };
const suezF = { type: 'FeatureCollection', features: water.rivers.filter(f => f.properties.name === 'Suez Canal') };
const lakesF = { type: 'FeatureCollection', features: [...water.lakes, require('./qaraoun.json')] };
const gazaWest = require('./gaza_west.json');
const gazaStrip = { type: 'Feature', geometry: { type: 'Polygon', coordinates: pal.geometry.coordinates.find(p => p[0][0][0] < 34.6) } };
const W = 1780, H = 1660;
const C = { sea: '#C9DDE4', land: '#EFEFEB', isr: '#FFFFFF', line: '#FFFFFF', ink: '#1C1E19', grey: '#9A9D94',
  water: '#5E7F8A', river: '#7FA8B6', dot: '#9C9C96' };

// centre on Israel, fill the full width; Suez Canal on the left
const proj = d3.geoAzimuthalEqualArea().rotate([-35.0, -31.3]);
const box = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[31.95, 31.3], [38.05, 31.3], [35.0, 28.72], [35.0, 33.98]] } };
proj.fitSize([W, H], box).clipAngle(40);
const path = d3.geoPath(proj);
const P = (lon, lat) => proj([lon, lat]).map(v => +v.toFixed(1));
const line = pts => 'M' + pts.map(p => P(...p).join(',')).join('L');
const poly = pts => line(pts) + 'Z';
const smooth = pts => { // Catmull-Rom → cubic bezier, for rivers
  const q = pts.map(p => P(...p)); let d = `M${q[0]}`;
  for (let i = 0; i < q.length - 1; i++) {
    const p0 = q[i - 1] || q[i], p1 = q[i], p2 = q[i + 1], p3 = q[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1.map(v => v.toFixed(1))} ${c2.map(v => v.toFixed(1))} ${p2}`;
  }
  return d;
};

const galilee = [[35.53,32.885],[35.56,32.895],[35.595,32.875],[35.635,32.84],[35.645,32.79],[35.63,32.735],[35.595,32.71],[35.565,32.725],[35.525,32.775],[35.51,32.83]];
const deadN = [[35.47,31.775],[35.53,31.765],[35.565,31.70],[35.585,31.58],[35.58,31.46],[35.55,31.37],[35.50,31.355],[35.455,31.42],[35.425,31.55],[35.415,31.68],[35.44,31.75]];
const deadS = [[35.37,31.24],[35.43,31.24],[35.465,31.17],[35.455,31.07],[35.40,31.04],[35.36,31.10],[35.35,31.18]];
const jordanR = [[35.575,32.712],[35.565,32.64],[35.585,32.56],[35.555,32.46],[35.565,32.36],[35.535,32.22],[35.55,32.08],[35.52,31.96],[35.55,31.86],[35.545,31.772]];
const upperJordan = [[35.652,33.25],[35.625,33.16],[35.615,33.07],[35.62,32.98],[35.595,32.895]];
const litani = [[36.11,33.98],[36.03,33.86],[35.93,33.73],[35.81,33.59],[35.70,33.47],[35.60,33.37],[35.53,33.335],[35.44,33.345],[35.34,33.335],[35.245,33.338]];
const suez = [[32.31,31.27],[32.32,31.05],[32.33,30.80],[32.30,30.62],[32.29,30.575],[32.33,30.47],[32.37,30.40],[32.43,30.30],[32.50,30.20],[32.55,30.08],[32.565,29.95]];
const golanLine = [[35.623,33.245],[35.627,33.16],[35.632,33.05],[35.64,32.93],[35.648,32.865],[35.655,32.80],[35.642,32.745],[35.66,32.69]];

const caps = [['Beirut', 35.50, 33.89, 'l'], ['Damascus', 36.29, 33.51, 'r'], ['Amman', 35.93, 31.95, 'r']];
const cities = [['Haifa', 34.99, 32.79, 'l'], ['Tiberias', 35.53, 32.79, 'l'], ['Jenin', 35.30, 32.46, 'r'], ['Ariel', 35.17, 32.10, 'l'],
  ['Shiloh', 35.29, 32.05, 'r'], ['Tel Aviv', 34.78, 32.08, 'l'], ['Modi’in', 35.01, 31.90, 'l'], ['Ramallah', 35.20, 31.90, 'r'],
  ['Hebron', 35.10, 31.53, 'r'], ['Gaza City', 34.45, 31.52, 'l'], ['Be’er Sheva', 34.79, 31.25, 'l'], ['Dimona', 35.03, 31.07, 'r'],
  ['Eilat', 34.95, 29.56, 'l'], ['Port Said', 32.30, 31.26, 'r'], ['Suez', 32.55, 29.97, 'r']];
const countryLbl = [['LEBANON', 35.98, 33.66, 28], ['SYRIA', 36.75, 33.08, 34], ['JORDAN', 36.75, 30.9, 36], ['EGYPT', 32.95, 30.55, 36],
  ['SAUDI ARABIA', 37.25, 29.0, 26], ['SINAI', 33.85, 29.55, 22, '#B4B7AE']];
const region = [['SAMARIA', 35.23, 32.28, 19, 5], ['JUDEA', 35.27, 31.645, 19, 5], ['NEGEV DESERT', 34.87, 30.62, 16, 3]];

const F = { lbl: `font-family:'Open Sans',sans-serif;font-weight:600`, cond: `font-family:Roboto,sans-serif;font-stretch:75%;font-weight:800`,
  sea: `font-family:Lora,serif;font-style:italic` };
const halo = (c = '#fff') => `paint-order:stroke;stroke:${c};stroke-width:5px;stroke-linejoin:round`;
const t = (x, y, s, st, anchor = 'start', extra = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" style="${st}" ${extra}>${s}</text>`;

let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><clipPath id="clip"><rect width="${W}" height="${H}"/></clipPath><clipPath id="gaza"><path d="${path(gazaStrip)}"/></clipPath><pattern id="hamas" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(45)"><rect width="4" height="4" fill="#FFFFFF"/><rect width="1.8" height="4" fill="#8E8E88"/></pattern></defs>
<g clip-path="url(#clip)">
<rect width="${W}" height="${H}" fill="${C.sea}"/>
${countries.filter(c => d3.geoArea(c) < 6).map(c => `<path d="${path(c)}" fill="${C.land}"/>`).join("")}
<path d="${path(borders)}" fill="none" stroke="${C.line}" stroke-width="3.6"/>
<path d="${path(isrUnion)}" fill="${C.isr}"/>
<path d="${path(suezF)}" fill="none" stroke="${C.sea}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${path(litaniF)}" fill="none" stroke="${C.river}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>

<path d="${path(jordanF)}" fill="none" stroke="${C.river}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${path(gazaWest)}" fill="url(#hamas)" clip-path="url(#gaza)"/>
<path d="${path(pal)}" fill="none" stroke="${C.dot}" stroke-width="2.2" stroke-dasharray="0.1 5" stroke-linecap="round"/>
<path d="${path(isrUnion)}" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="${path(lakesF)}" fill="${C.sea}" stroke="#A9C3CC" stroke-width="1"/>
</g>
`;
// sea and water labels
const [mx, my] = P(33.25, 32.62); o += t(mx, my, 'Mediterranean Sea', `${F.sea};font-size:38px;fill:${C.water}`, 'middle');
let [x, y] = P(35.66, 32.73); o += t(x + 6, y + 14, 'Sea of Galilee', `${F.sea};font-size:19px;fill:${C.water}`);
[x, y] = P(35.60, 31.50); o += t(x + 10, y, 'Dead Sea', `${F.sea};font-size:20px;fill:${C.water}`);
const along = (a, b) => { const p = P(...a), q = P(...b); let ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180; return ang.toFixed(1); };
[x, y] = P(34.778, 29.02); o += t(x, y + 6, 'Gulf of Aqaba', `${F.sea};font-size:17px;fill:${C.water}`, 'middle', `transform="rotate(${along([34.725, 28.8], [34.89, 29.4])} ${x} ${y})"`);
[x, y] = P(32.80, 29.15); o += t(x, y + 6, 'Gulf of Suez', `${F.sea};font-size:18px;fill:${C.water}`, 'middle', `transform="rotate(${along([32.9, 29.0], [32.735, 29.3])} ${x} ${y})"`);
[x, y] = P(32.44, 30.68); o += t(x, y, 'Suez Canal', `${F.sea};font-size:19px;fill:${C.water};${halo(C.land)}`, 'middle', `transform="rotate(-84 ${x} ${y})"`);
[x, y] = P(35.62, 32.30); o += t(x, y, 'Jordan River', `${F.sea};font-size:17px;fill:${C.water};${halo(C.land)}`, 'middle', `transform="rotate(-82 ${x} ${y})"`);
[x, y] = P(35.40, 33.345); o += t(x, y - 12, 'Litani River', `${F.sea};font-size:17px;fill:${C.water};${halo(C.land)}`, 'middle');
// countries and regions
for (const [s, lo, la, sz, col] of countryLbl) { const [a, b] = P(lo, la); o += t(a, b, s, `${F.cond};font-size:${sz}px;letter-spacing:.08em;fill:${col || C.grey}`, 'middle'); }
for (const [s, lo, la, sz, ls] of region) { const [a, b] = P(lo, la); o += t(a, b, s, `font-family:Roboto,sans-serif;font-weight:700;font-size:${sz}px;letter-spacing:${ls}px;fill:#A3A19B`, 'middle'); }
[x, y] = P(34.84, 30.86); o += t(x, y, 'ISRAEL', `font-family:Roboto,sans-serif;font-weight:800;font-size:38px;letter-spacing:5px;fill:${C.ink}`, 'middle');
// Golan tag
[x, y] = P(35.74, 33.0); const [gx, gy] = P(35.98, 33.12);
o += `<line x1="${x}" y1="${y}" x2="${gx - 6}" y2="${gy + 4}" stroke="#8E8E88" stroke-width="1.2"/>` + t(gx, gy + 8, 'GOLAN', `font-family:Roboto,sans-serif;font-weight:700;font-size:19px;letter-spacing:1px;fill:#6E7A80;${halo(C.land)}`);
// cities
const lab = (s, a, b, side, st) => side === 'l' ? t(a - 13, b + 7, s, st, 'end') : t(a + 13, b + 7, s, st);
for (const [s, lo, la, side] of caps) { const [a, b] = P(lo, la); o += `<rect x="${a - 6}" y="${b - 6}" width="12" height="12" fill="#2B2B29"/>` + lab(s, a, b, side, `${F.lbl};font-size:22px;fill:#2B2B29;${halo(C.land)}`); }
for (const [s, lo, la, side] of cities) { const [a, b] = P(lo, la); o += `<circle cx="${a}" cy="${b}" r="6.5" fill="#fff" stroke="#2B2B29" stroke-width="2.6"/>` + lab(s, a, b, side, `${F.lbl};font-size:21px;fill:#2B2B29;${halo()}`); }
[x, y] = P(35.21, 31.78); o += `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" fill="${C.ink}"/>` + t(x + 16, y + 10, 'Jerusalem', `${F.lbl};font-weight:800;font-size:28px;fill:${C.ink};${halo()}`);
// airports
const plane = (a, b) => `<path transform="translate(${a},${b}) scale(1.05)" d="M0,-11 L2,-3 L11,2 L11,4 L2,1.5 L1.5,7 L4,9 L4,10.5 L0,9.5 L-4,10.5 L-4,9 L-1.5,7 L-2,1.5 L-11,4 L-11,2 L-2,-3 Z" fill="#2B2B29"/>`;
[x, y] = P(34.89, 32.0); const [bx, by] = P(34.32, 31.88);
o += plane(x, y) + `<line x1="${x - 10}" y1="${y + 4}" x2="${bx + 4}" y2="${by - 4}" stroke="#2B2B29" stroke-width="1"/>` + t(bx, by + 4, 'Ben Gurion Airport', `${F.lbl};font-style:italic;font-size:19px;fill:#2B2B29`, 'end');
[x, y] = P(34.962, 29.727); o += plane(x, y) + t(x - 16, y + 7, 'Ramon Airport', `${F.lbl};font-style:italic;font-size:19px;fill:#2B2B29;${halo()}`, 'end');
// scale bar (50 km)
const [s0] = P(32.2, 33.8); const k = proj([35, 31.3])[0] - proj([35 - 50 / (111.32 * Math.cos(31.3 * Math.PI / 180)), 31.3])[0];
o += `<g transform="translate(${s0},${70})"><rect width="${k.toFixed(1)}" height="5" fill="#2B2B29"/>` + t(0, -10, '0', `font-family:Roboto,sans-serif;font-weight:700;font-size:15px;fill:#2B2B29`) + t(k.toFixed(1), -10, '50 km', `font-family:Roboto,sans-serif;font-weight:700;font-size:15px;fill:#2B2B29`, 'middle') + `</g>`;
o += `\n<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="#D9D9D3"/></svg>`;
fs.writeFileSync('/home/claude/mideastlens/map-israel.svg', o);
console.log('ok');
