# Draft page: "Is settler violence rising?" (Israeli data only, 2019–2025), inserted into a copy of the fact sheet.
SRC = '/home/claude/mideastlens/fact-sheet.html'
OUT = '/home/claude/mideastlens/fact-sheet.html'
s = open(SRC).read()
INK, OLIVE, DARK, RULE, MUTED, J = '#1C1E19', '#8A9A1F', '#2F3A1E', '#D9D9D3', '#6E6E6A', '#77776F'

IDF = [(2019, 339), (2020, 353), (2021, 446), (2022, 947), (2023, 1045), (2024, 682), (2025, 867)]
# rock & firebomb attacks + shootings, stabbings, rammings and bombs carried out
ARAB = [(2019, 4644 + 34), (2020, 4753 + 40), (2021, 8633 + 91), (2022, 3779 + 342), (2023, 3256 + 847), (2024, 1230 + 254), (2025, 1015 + 57)]

def chart():
    W, H, L, R, T, B = 520, 300, 40, 20, 14, 26
    ymax = 9000
    X = lambda y: L + 14 + (y - 2019) * (W - L - R - 28) / 6
    Y = lambda v: T + (H - T - B) * (1 - v / ymax)
    pts = lambda d: ' '.join(f'{X(a):.1f},{Y(b):.1f}' for a, b in d)
    lab = lambda x, y, t, c, w=700, a='middle', sz=10: f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{a}" font-size="{sz}" font-weight="{w}" fill="{c}">{t}</text>'
    o = [f'<svg viewBox="0 0 {W} {H}" width="100%" xmlns="http://www.w3.org/2000/svg" style="font-family:Roboto,sans-serif">']
    for v in (0, 3000, 6000, 9000):
        o.append(f'<line x1="{L}" x2="{W-R}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="{RULE}" stroke-width="{1 if v else 1.4}"/>' + lab(L-6, Y(v)+4, f'{v:,}', MUTED, 400, 'end'))
    for y, _ in IDF: o.append(lab(X(y), H-8, str(y), INK, 700, 'middle', 10.5))
    o.append(f'<polygon points="{X(2019):.1f},{Y(0):.1f} {pts(ARAB)} {X(2025):.1f},{Y(0):.1f}" fill="#DCDCD6"/>')
    o.append(f'<polyline points="{pts(ARAB)}" fill="none" stroke="#B9B9B2" stroke-width="1.6"/>')
    for a, b in ARAB: o.append(lab(X(a), Y(b)-7, f'{b:,}', J, 700, 'middle', 9.5))
    o.append(lab(X(2022)+22, Y(6600), 'Non-Israeli Arab terror attacks on Israelis', J, 800, 'start', 11))
    o.append(f'<polyline points="{pts(IDF)}" fill="none" stroke="{OLIVE}" stroke-width="3"/>')
    for a, b in IDF:
        o.append(f'<circle cx="{X(a):.1f}" cy="{Y(b):.1f}" r="3.6" fill="{OLIVE}"/>')
        o.append(lab(X(a), Y(b)+15, f'{b:,}', DARK, 800, 'middle', 9.5))
    o.append(lab(X(2019)-4, Y(1650), 'Jewish nationalist crime', DARK, 800, 'start', 11))
    o.append(lab(X(2019)-4, Y(1650)+13, 'all incidents incl. vandalism (IDF &amp; Shin Bet)', DARK, 600, 'start', 9))
    o.append('</svg>')
    return ''.join(o)

page = f'''
<!-- ================= PAGE 12 — RECORD RISE IN SETTLER VIOLENCE? ================= -->
<section class="page" id="rise">
  <div class="runhead"><div class="logo sm"><span class="g">MIDEAST</span><span class="c">LENS</span></div><div class="t">Israel <b>Fact Sheet</b></div></div>
  <div class="kicker">09 · Judea &amp; Samaria</div>
  <h2 class="big">Record Rise in Settler Violence?</h2>
  <div class="context"><span class="lab">CONTEXT:</span>Headlines usually quote the UN’s fabricated numbers, which include traffic accidents, tourist visits, road construction and more (see page 10). The real numbers show that in 2023–24, when a surge of headlines in Israel and worldwide proclaimed a dramatic rise in settler incidents, the numbers were actually dropping.<sup>16</sup></div>
  <h3 class="sv">Jewish nationalist crime against the scale of Non-Israeli Arab attacks, 2019–2025</h3>
  <div class="rchart">{chart()}</div>
  <p class="svnote">Foiled Arab attacks on Israelis are not counted here. The grey area includes rock and firebomb attacks, shootings, stabbings, rammings and bombings carried out each year.<sup>17</sup></p>
  <div class="context" style="margin-top:5mm"><span class="lab">CONTEXT:</span>Keep in mind that Arab terrorism is generally premeditated, intended to cause serious or lethal harm, while settler incidents are mostly minor vandalism and rarely ever premeditated attempts to kill. During the October 7th War, the IDF increased its security over Non-Israeli Arab population centers, and Arab terror attacks fell.</div>
  <div class="fns"><p><sup>16</sup>IDF &amp; Shin Bet data, <i>Times of Israel</i> and <i>Jerusalem Post</i>, Dec 2024–Nov 2026 (2022 also given as 922 or ~1,050). <sup>17</sup>2021–25: IDF Central Command, <i>Jerusalem Post</i>, Jan 2026; 2019–20: IDF figures as reported in Dec 2022 (rocks + firebombs), the series behind Amit Segal’s 25,257 attacks in 2019–22 — the two series count differently; shootings, stabbings, rammings and bombs: IDF, <i>Times of Israel</i> and <i>Jerusalem Post</i>, Dec 2024 and Jan 2026; 2019–20: Shin Bet figures via ITIC.</p></div>
  <div class="foot"><span class="pg">PAGE 12</span><span>Context on Israel &amp; the Middle East from a Jerusalem Perspective</span><span class="url">MIDEAST<span>LENS</span>.ORG</span></div>
</section>
'''
css = '''
.rchart{margin-top:1mm}
#rise .context{margin-bottom:5mm}
#rise h2.big{font-size:22pt}
#rise .example b{font-family:Roboto;font-stretch:75%;font-weight:800;color:var(--ink)}
'''
i = s.find('<section class="page" id="disparity">'); j = s.find('</section>', i) + len('</section>')
s = s[:j] + page + s[j:]
idx = s.rfind('</style>', 0, s.find('<body')); s = s[:idx] + css + s[idx:]
open(OUT, 'w').write(s)
print('ok', sum(b for _, b in ARAB), sum(b for _, b in IDF))
