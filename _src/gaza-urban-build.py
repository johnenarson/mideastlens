# Gaza built-up areas for the October 7 map.
# North (Gaza City to Deir al-Balah): density of OpenStreetMap buildings (osm-gaza-density.json, Dec 2026).
# South (Khan Yunis, Rafah and the towns east of them): many buildings there have since been removed from
# OpenStreetMap's data, so their pre-war built-up extent is drawn by hand, approximately, and smoothed.
import json, numpy as np, contourpy, os
from scipy.ndimage import gaussian_filter, zoom
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
H = os.path.dirname(os.path.abspath(__file__))
GZ = Polygon([(34.4898,31.5958),(34.545,31.5576),(34.5559,31.5487),(34.5667,31.5415),(34.5654,31.5332),(34.5582,31.5251),(34.5501,31.5167),(34.5314,31.5071),(34.5127,31.5007),(34.4964,31.4892),(34.4786,31.4768),(34.4647,31.4611),(34.4532,31.4521),(34.4371,31.4403),(34.4305,31.4312),(34.4164,31.4197),(34.4042,31.4116),(34.3803,31.3896),(34.3740,31.3788),(34.3647,31.3617),(34.3733,31.3062),(34.3665,31.2905),(34.3422,31.2783),(34.3287,31.2603),(34.3067,31.2482),(34.2809,31.2306),(34.2675,31.2201),(34.2400,31.2959),(34.2192,31.3229),(34.2367,31.3424),(34.2814,31.3767),(34.3016,31.4077),(34.3484,31.4376),(34.3682,31.4682),(34.4434,31.5346),(34.4788,31.5783)])
def polys(G, zf, sig, thr):
    Gs = gaussian_filter(zoom(G, zf, order=1), sig)
    xs = 34.20 + (np.arange(Gs.shape[1]) + 0.5) / zf * 0.0012; ys = 31.21 + (np.arange(Gs.shape[0]) + 0.5) / zf * 0.001
    cg = contourpy.contour_generator(xs, ys, Gs, fill_type='OuterOffset'); res = []
    for pts, offs in zip(*cg.filled(thr, 99)):
        rings = [pts[offs[i]:offs[i + 1]] for i in range(len(offs) - 1)]
        res.append(Polygon(rings[0], rings[1:]).buffer(0))
    return unary_union(res)
grid = lambda f, s=1: np.array([[int(c) for c in r] for r in json.load(open(os.path.join(H, f)))['grid']], float) / s
north = polys(grid('osm-gaza-density.json'), 3, 1.4, 2.2).intersection(box(34.15, 31.40, 34.60, 31.70))
from shapely.geometry import Point
blob = lambda lo, la, km: Point(lo, la).buffer(km / 100.0)
south = unary_union([
  Polygon([(34.283,31.352),(34.292,31.362),(34.305,31.367),(34.318,31.361),(34.331,31.352),(34.339,31.343),(34.336,31.333),(34.322,31.329),(34.309,31.324),(34.296,31.327),(34.285,31.337)]),  # Khan Yunis, Bani Suheila
  Polygon([(34.231,31.304),(34.241,31.316),(34.258,31.313),(34.272,31.301),(34.277,31.286),(34.268,31.275),(34.254,31.270),(34.244,31.279),(34.236,31.292)]),  # Rafah, Tal as-Sultan
  blob(34.343, 31.322, 0.75), blob(34.359, 31.308, 0.55), blob(34.318, 31.376, 0.7), blob(34.296, 31.296, 0.5), blob(34.331, 31.304, 0.5),  # Abasan, Khuza'a, al-Qarara, Shokat, Bani Suheila east
]).buffer(0.0045, quad_segs=3).buffer(-0.0038, quad_segs=3)
U = unary_union([north, south]).intersection(GZ)
out = []
for g in getattr(U, 'geoms', [U]):
    if g.is_empty or g.geom_type != 'Polygon' or g.area < 2e-6: continue
    g = g.simplify(0.00018)
    out.append([[[round(x, 4), round(y, 4)] for x, y in g.exterior.coords]] + [[[round(x, 4), round(y, 4)] for x, y in r.coords] for r in g.interiors if Polygon(r).area > 8e-7])
json.dump(out, open(os.path.join(H, 'osm-gaza-urban.json'), 'w'), separators=(',', ':'))
print(len(out), 'urban areas')
