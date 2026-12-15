#!/usr/bin/env python3
"""Public Mideast Lens pages: /cheat-sheet/, /cheat-sheet/knesset/, homepage menu + cheat sheet section."""
import re, pathlib, importlib.util
spec = importlib.util.spec_from_file_location('mlsite', '/home/claude/tools/site.py')
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
ROOT = pathlib.Path('/home/claude/mideastlens')
PDF = 'Israel-Cheat-Sheet-Mideast-Lens.pdf'
BANDPITCH = 'Want to sound like you know what you’re talking about with facts at your fingertips? Download the <i>Israel Cheat Sheet</i>.'
PITCH = 'Want the facts at your fingertips and sound like you know what you’re talking about? Download the <i>Israel Cheat Sheet</i>.'

def head(title, rel, desc):
    h = S.head(title, rel).replace(' — Mideast Lens (design lab)</title>', ' — Mideast Lens</title>')
    return h.replace('</title>', f'</title>\n<meta name="description" content="{desc}">', 1)

def csband(rel):
    return f'''<section class="csband"><div class="wrap">
  <a class="cover" href="{rel}cheat-sheet/"><img src="{rel}img/cover-01.png" alt="Cover of the Israel Cheat Sheet"></a>
  <div><div class="lockup"><span class="g">Mideast</span><span class="c">Lens</span></div><h3>Israel Cheat Sheet.</h3><p>{BANDPITCH}</p></div>
  <div class="btns"><a class="btnx orange" href="{rel}{PDF}" download>Download PDF</a></div>
</div></section>
'''

def hemicycle():
    s = (ROOT / 'fact-sheet.html').read_text()
    sec = re.search(r'<section class="page" id="government".*?</section>', s, re.S).group(0)
    svg = re.search(r'<svg viewBox="0 0 400 200".*?</svg>', sec, re.S).group(0)
    svg = svg.replace('#8A9A1F', '#787F21').replace('<svg ', '<svg role="img" aria-label="Seats in the Knesset by bloc" ', 1)
    return svg

PARTIES = [('Likud', 'Benjamin Netanyahu', 'Nationalist-Democratic Right', 27),
           ('Yashar!', 'Gadi Eisenkot', 'Progressive Institutional Left', 21),
           ('Together (B’Yachad)', 'Naftali Bennett · Yair Lapid', 'Opportunistic Institutional Left', 12),
           ('Joint List', 'Yousef Jabareen', 'Arab Anti-Zionist Bloc', 11),
           ('The Democrats', 'Yair Golan', 'Progressive Far Left', 8),
           ('Ra’am', 'Mansour Abbas', 'Sunni Islamist Transactional Bloc', 8),
           ('Yisrael Beiteinu', 'Avigdor Lieberman', 'Secularist Anti-Netanyahu', 7),
           ('Otzma Yehudit', 'Itamar Ben-Gvir', 'Populist Religious-Nationalist Right', 7),
           ('United Torah Judaism', 'Yaakov Asher', 'Ashkenazi Haredi Sectoral Bloc', 7),
           ('Shas', 'Aryeh Deri', 'Sephardic Haredi Traditionalist Right', 6),
           ('Religious Zionism–Zehut', 'Bezalel Smotrich', 'Ideological Religious-Nationalist Right', 6)]

def knesset():
    rel = '../../'
    rows = ''.join(f'<tr><td class="p">{p}</td><td>{l}</td><td class="d">{d}</td><td class="s"><div class="bar"><b>{n}</b><i style="width:{n/27*100:.1f}%"></i></div></td></tr>' for p, l, d, n in PARTIES)
    banner = S.mast('mast--type mast--knesset', '''<div class="welcome">
    <p class="pre">Israel’s Government &amp;</p>
    <h1>The Knesset</h1>
    <p class="tag"><b class="lab">Government type:</b> Israel is a functioning parliamentary democracy with an independent judiciary and a free press. Its parliament is called the Knesset.</p>
  </div>''', f'<img class="kbg" src="{rel}img/banner-knesset.jpg" alt="" width="2000" height="1333">', rel, lab=False)
    html = head('Israel’s Government & the Knesset', rel, 'Who governs Israel: the Prime Minister, the opposition and the 120 seats of the 26th Knesset.') + banner + f'''
<main class="data kpage"><div class="wrap">
  <div class="lead">
    <p class="hand khead">Who leads the country?</p>
    <div class="body"><p>Israel’s parliament, the <b>Knesset</b>, has 120 seats. Israelis vote for party lists, not individual candidates, and the seats are shared out in proportion to the vote. A government lives or dies by the confidence of the Knesset: it takes office only after winning a confidence vote, and it falls if 61 members vote in an alternative government.<sup class="fn">1</sup></p></div>
  </div>

  <div class="leaders">
    <div class="leader pm"><img class="face" src="{rel}img/sketch-eisenkot.jpg" alt="Sketch of Gadi Eisenkot" width="800" height="800"><div class="kick">Prime Minister</div><div class="who">Gadi Eisenkot</div><div class="role">Yashar! · 15th Prime Minister, sworn in on 10 December 2026 · minority coalition</div></div>
    <div class="leader"><img class="face" src="{rel}img/sketch-netanyahu.jpg" alt="Sketch of Benjamin Netanyahu" width="800" height="800"><div class="kick">Leader of the Opposition</div><div class="who">Benjamin Netanyahu</div><div class="role">Likud · Prime Minister 1996–99, 2009–21 and 2022–26</div></div>
  </div>

  <h2 class="sec">The Knesset today</h2>
  <p class="secnote">120 seats by bloc, after the government was sworn in.</p>
  <div class="hemi">
    <div>{hemicycle()}</div>
    <div class="leg">
      <div class="row"><i style="background:#787F21"></i><div class="nm">Eisenkot coalition<small>Yashar! (incl. 6 ex-Together MKs), Yesh Atid, Democrats, Yisrael Beiteinu, UTJ</small></div><div class="nu">54</div></div>
      <div class="row"><i style="background:#2F3A1E"></i><div class="nm">Netanyahu opposition<small>Likud, Otzma Yehudit, Shas, Religious Zionism–Zehut</small></div><div class="nu">46</div></div>
      <div class="row"><i style="background:#C9D08A"></i><div class="nm">Arab parties<small>Joint List, Ra’am — tacit coalition support from outside</small></div><div class="nu">19</div></div>
      <div class="row"><i style="background:#E3E4DC;border:1.5px solid #787F21;box-sizing:border-box"></i><div class="nm">Naftali Bennett<small>Independent</small></div><div class="nu">1</div></div>
    </div>
  </div>
  <p class="vote"><b>Confidence vote, 10 Dec 2026: 58–50.</b> Ra’am (8) voted in favour from outside the coalition; the Joint List abstained. Four coalition MKs (two UTJ, one Yisrael Beiteinu, one Yashar!) and Bennett voted against.<sup class="fn">2</sup></p>

  <h2 class="sec">Seats won on 27 October 2026</h2>
  <p class="secnote">The 26th Knesset, as elected.</p>
  <table class="ktable"><thead><tr><th>Party</th><th>Leader</th><th class="d">Profile</th><th>Seats</th></tr></thead><tbody>{rows}</tbody></table>
  <p class="seatnote">Since the election, six Together MKs have joined Yashar! (now 27 seats) and United Torah Judaism has joined the Eisenkot coalition.<sup class="fn">2</sup></p>

  <h2 class="sec">How it works</h2>
  <p class="secnote">The rules behind the numbers.<sup class="fn">1</sup></p>
  <div class="facts">
    <div><b>120</b><span>members of the Knesset, elected nationwide by proportional representation</span></div>
    <div><b>61</b><span>seats for a majority — the number every coalition is counting toward</span></div>
    <div><b>3.25<small>%</small></b><span>of the vote is needed for a party to enter the Knesset</span></div>
    <div><b>4</b><span>years in a full term, though most Knessets end early</span></div>
  </div>
</div></main>
<section class="pnotes"><div class="wrap"><div class="fns">
  <p><sup>1</sup>The Knesset, official website, <a href="https://main.knesset.gov.il/en">main.knesset.gov.il/en</a>. <sup>2</sup>Mideast Lens, <a href="{rel}fact-sheet.html#government"><i>Israel Cheat Sheet</i></a>, pp. 5–6 (December 2026).</p>
</div></div></section>
''' + csband(rel) + S.foot(rel, None, lab=False)
    (ROOT / 'cheat-sheet' / 'knesset').mkdir(parents=True, exist_ok=True)
    (ROOT / 'cheat-sheet' / 'knesset' / 'index.html').write_text(html)

INSIDE = [('Who lives in Israel', None), ('Faith identities', None), ('A small land in a large region', None),
          ('Israel and the region', None), ('Government &amp; the Knesset', 'knesset/'), ('From the Ottomans to today', None), ('October 7, 2023: the invasion', None),
          ('Security buffer zones', None), ('Gaza', None), ('“Settler violence” in numbers', None),
          ('Beginning resources', None), ('Digging deeper', None), ('Definitions', None)]

def cheatsheet():
    rel = '../'
    lis = ''.join(f'<li><span>{t}</span>' + (f'<a href="{h}">Read online →</a>' if h else '') + '</li>' for t, h in INSIDE)
    banner = S.mast('mast--type mast--compact', f'''<div class="welcome">
    <p class="pre">Israel</p>
    <h1>Cheat Sheet</h1>
    <p class="hand">the facts at your fingertips</p>
  </div>''', '', rel, lab=False)
    html = head('Israel Cheat Sheet', rel, 'Download the Israel Cheat Sheet: the numbers, the history and the sources you need, in one A4 PDF.') + banner + f'''
<main class="cs"><div class="wrap">
  <a href="{rel}{PDF}" download><img class="cover" src="{rel}img/cover-01.png" alt="Cover of the Israel Cheat Sheet"></a>
  <div>
    <div class="lockup"><span class="g">Mideast</span><span class="c">Lens</span><em>Israel Cheat Sheet</em></div>
    <h2>Sound like you know what you’re talking about.</h2>
    <p class="pitch">{PITCH}</p>
    <div class="btns"><a class="btnx orange" href="{rel}{PDF}" download>Download the PDF</a><a class="btnx" href="{rel}fact-sheet.html">Read it online</a></div>
    <div class="kick" style="margin-bottom:10px">What’s inside</div>
    <ul class="inside">{lis}</ul>
    <p class="small">Free · A4 PDF · 22 pages · every figure footnoted to its source. Updated December 2026.</p>
  </div>
</div></main>
''' + S.foot(rel, None, lab=False)
    (ROOT / 'cheat-sheet').mkdir(exist_ok=True)
    (ROOT / 'cheat-sheet' / 'index.html').write_text(html)

def home():
    f = ROOT / 'index.html'; s = f.read_text()
    # menu + drawer from the shared builder
    s = re.sub(r'<div class="mnav">.*?</div></div>(?=</div>)', lambda m: S.menu_button('', False), s, count=1, flags=re.S)
    s = re.sub(r'<!-- DRAWER -->.*?<!-- /DRAWER -->', lambda m: '<!-- DRAWER -->' + S.drawer('', None, lab=False) + '<!-- /DRAWER -->', s, count=1, flags=re.S)
    if 'class="slogan"' not in s:
        s = s.replace('<img src="img/mel-logo-light.png" alt="Mideast Lens" width="318" height="80"></a>', '<img src="img/mel-logo-light.png" alt="Mideast Lens" width="318" height="80"></a><p class="slogan">Facts, context, and sources from a Jerusalem perspective</p>', 1)
    # remove the big fact-sheet card section
    s = re.sub(r'<section class="block" id="sections">.*?</section>\n\n', '', s, count=1, flags=re.S)
    # cheat sheet section near the footer (replaces the old download block)
    new = f'''<!-- CHEATSHEET -->{csband('')}<!-- /CHEATSHEET -->\n\n'''
    if '<!-- CHEATSHEET -->' in s:
        s = re.sub(r'<!-- CHEATSHEET -->.*?<!-- /CHEATSHEET -->\n\n', lambda m: new, s, count=1, flags=re.S)
    else:
        s = re.sub(r'<section class="block" style="padding-top:0"><div class="wrap dl">.*?</section>\n\n', lambda m: new, s, count=1, flags=re.S)
    s = s.replace('From the Mideast Lens Israel Fact Sheet, December 2026.', 'From the Mideast Lens Israel Cheat Sheet, December 2026.')
    s = s.replace('Every figure in the Fact Sheet is footnoted', 'Every figure in the Cheat Sheet is footnoted')
    f.write_text(s)

def version_downloads():
    """Every link to the cheat sheet PDF downloads it with the version in the file name,
    e.g. Israel-Cheat-Sheet-Mideast-Lens-v1.30.pdf. The version comes from fact-sheet.html."""
    v = re.search(r'Version (\d+\.\d+)', (ROOT / 'fact-sheet.html').read_text()).group(1)
    name = PDF.replace('.pdf', f'-v{v}.pdf')
    pat = re.compile(r'(href="[^"]*' + re.escape(PDF) + r'")(?: download(?:="[^"]*")?)?')
    for f in ROOT.rglob('*.html'):
        if '_src' in f.parts or f.name == 'fact-sheet.html': continue
        t = f.read_text(); n = pat.sub(lambda m: f'{m.group(1)} download="{name}"', t)
        if n != t: f.write_text(n)

if __name__ == '__main__':
    S.build()
    knesset(); cheatsheet(); home()
    version_downloads()
