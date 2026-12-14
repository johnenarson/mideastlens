#!/usr/bin/env python3
"""Mideast Lens — unlisted design lab at /lab/ (sample pages + banners)."""
import pathlib, shutil
ROOT = pathlib.Path('/home/claude/mideastlens')
LAB = ROOT / 'lab'

MENU = [('Sound', 'Bites', None), ('The', 'Players', 'lab/the-players/'), ('Wives', 'Tales', None),
        ('Mass', 'Consciousness', None), ('Sewer', 'System', None),
        ('Tragically', 'Flawed', None), ('Keep', 'Digging', 'fact-sheet.html#digging-deeper')]

TAGLINE = 'Facts, context, and sources from a Jerusalem perspective.'

def tree_items(rel, lab=True):
    """Menu tree: (label, href or None, [children]) — children are (label, href or None)."""
    L = (lambda p: f'{rel}lab/{p}') if lab else (lambda p: None)
    items = [('Home', f'{rel}lab/' if lab else (rel or './'), [])]
    if lab:
        items.append(('Start Here', None, [('The Middle East', L('middle-east/')), ('The Charter of Hamas', L('hamas-charter/')), ('Short-term Memory Loss', L('short-term-memory-loss/'))]))
    items += [('Sound Bites', None, []),
              ('The Players', L('the-players/'), [('The Charter of Hamas', L('hamas-charter/')), ('The PLO &amp; the PA', None), ('Iran’s Proxies', None)]),
              ('Wives Tales', None, []), ('Mass Consciousness', None, []), ('Sewer System', None, []), ('Tragically Flawed', None, []),
              ('Keep Digging', f'{rel}fact-sheet.html#digging-deeper', [('The Israel Fact Sheet', f'{rel}fact-sheet.html'), ('Resources', f'{rel}fact-sheet.html#resources'), ('Definitions', f'{rel}fact-sheet.html#definitions'), ('Download the PDF', f'{rel}Israel-Fact-Sheet-Mideast-Lens.pdf')])]
    return items

def tree(rel, lab=True, on=None):
    def node(label, href, cls=''):
        if href:
            return f'<a href="{href}"{cls}>{label}</a>'
        return f'<span class="soon" title="Coming soon">{label}</span>'
    lis = []
    for label, href, kids in tree_items(rel, lab):
        on_cls = ' class="on"' if on and on.lower() in label.lower() else ''
        if kids and (href or any(h for _, h in kids)):
            sub = ''.join(f'<li>{node(k, h)}</li>' for k, h in kids)
            target = href or kids[0][1]
            lis.append(f'<li class="has">{node(label, href or "#", on_cls) if href else f"<span class=\"grp\" tabindex=\"0\">{label}</span>"}<ul class="sub">{sub}</ul></li>')
        else:
            lis.append(f'<li>{node(label, href, on_cls)}</li>')
    return f'<div class="tree" role="navigation" aria-label="Main"><span class="elbow" aria-hidden="true"></span><ul>{"".join(lis)}</ul></div>'

def menu_button(rel='../../', lab=True, on=None, with_tree=True):
    btn = '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-menu"><span>Menu</span><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span></button>'
    return f'<div class="mnav">{btn}</div>'

def drawer(rel, on=None, lab=True):
    lis = []
    for label, href, kids in tree_items(rel, lab):
        a, _, b = label.partition(' ')
        name = f'{a} <b>{b}</b>' if b else f'<b>{a}</b>'
        on_cls = ' on' if on and on.lower() in label.lower() else ''
        live_kids = [(k, h) for k, h in kids]
        if href:
            top = f'<a class="it{on_cls}" href="{href}"><span>{name}</span></a>'
        elif live_kids and any(h for _, h in live_kids):
            top = f'<span class="it"><span>{name}</span></span>'
        else:
            top = f'<span class="it soon"><span>{name}</span><em>Soon</em></span>'
        sub = ''
        if live_kids and any(h for _, h in live_kids):
            sub = '<ul class="sub">' + ''.join(f'<li><a href="{h}">{k}</a></li>' if h else f'<li><span>{k}</span></li>' for k, h in live_kids) + '</ul>'
        lis.append(f'<li>{top}{sub}</li>')
    return f'''<div class="drawer-bg"></div>
<nav class="drawer" id="site-menu" aria-label="Main" aria-hidden="true">
  <button class="close" type="button">Close <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 3l14 14M17 3 3 17"/></svg></button>
  <ul>
    {"".join(lis)}
  </ul>
  <p class="tagline">facts, context, and sources from a Jerusalem perspective</p>
</nav>
<script src="{rel}js/menu.js" defer></script>
'''

def brand(rel):
    return f'<a class="brand" href="{rel}lab/"><img src="{rel}img/mel-logo-light.png" alt="Mideast Lens" width="318" height="80"></a>'

def head(title, rel):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{title} — Mideast Lens (design lab)</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wdth,wght@75..100,400..900&family=Open+Sans:wght@400;600;700&family=Merriweather:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{rel}css/site.css">
</head>
<body>
'''

def foot(rel, on=None):
    return drawer(rel, on) + f'''<footer><div class="wrap">
  <a class="brandf" href="{rel}lab/"><img src="{rel}img/mel-logo-light.png" alt="Mideast Lens"></a>
  <span>{TAGLINE}</span>
  <span class="credit">Compiled and edited by <b>John Enarson</b> · <a href="https://johnenarson.com">johnenarson.com</a></span>
  <span class="preview">Design lab · unlisted</span>
</div></footer>
</body>
</html>
'''

def mast(cls, inner, extra, rel, on=None, slogan=None):
    if slogan is None: slogan = 'mast--rational' not in cls
    sl = '<p class="slogan">Facts, context, and sources from a Jerusalem perspective</p>' if slogan else ''
    return f'''<section class="mast {cls}"><div class="mast-in">
  <div class="mast-top">{brand(rel)}{sl}{menu_button(rel, True, on)}</div>
  {inner}
</div>
<div class="mast-art">{extra}</div>
</section>
'''

SCALE = '''<svg viewBox="0 0 200 160" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M100 18v126M60 144h80M30 40h140"/><circle cx="100" cy="16" r="6" fill="rgba(255,255,255,.75)"/><path d="M30 40 12 92h36zM170 40l-18 52h36z"/><path d="M8 92q22 22 44 0M148 92q22 22 44 0"/></svg>'''

def banners(rel):
    return [
     ('Dedicated to the Rational', 'mast--rational', '''<div class="welcome">
    <p class="pre"><span>Dedicated</span> to the</p>
    <h1>Rational</h1>
    <p class="tag">Some refuse to be swayed by facts and sound reasoning. That is by definition irrational and unreasonable. This site is dedicated to those who can <b>think for themselves.</b></p>
  </div>''', f'<img class="art-img ein" src="{rel}img/hero-einstein.webp" alt="Albert Einstein" width="1601" height="1191">', 'Home · photo'),
     ('The Middle East', 'mast--map', '''<div class="me-grid">
    <div>
      <p class="hand">the hottest spot on the planet</p>
      <p class="tag">It takes up more media attention, more time on the news, more UN motions, more of the world’s attention, and more peace efforts than any other place. <b>Why? What gives?</b></p>
    </div>
    <h1 class="stack"><span class="s1">The</span><span class="s2">Middle</span><span class="s3">East</span></h1>
  </div>''', '', 'Map · orange accent'),
     ('The Charter of Hamas', 'mast--hamas', '''<div class="welcome">
    <p class="pre dark">The Charter of</p>
    <h1 class="olive">Hamas</h1>
    <p class="tag">In their own words what they fundamentally stand for, which even many western supporters have not read. Some call it genocidal. <b>You decide.</b></p>
  </div>''', f'<img class="art-img hamas" src="{rel}img/banner-hamas.webp" alt="" width="2065" height="822">', 'Photo · olive title'),
     ('Short-term Memory Loss', 'mast--type', '''<div class="welcome">
    <p class="pre">Short-term</p>
    <h1>Memory Loss</h1>
    <p class="hand">does context make any difference?</p>
    <p class="tag">The news cycle starts every story on the day of the latest headline. <b>Context starts earlier.</b></p>
  </div>''', '<div class="ghost" aria-hidden="true"><small>Gaza</small>2005</div>', 'Type only · ghost year'),
     ('Thus Sayeth the Law', 'mast--type', '''<div class="welcome">
    <p class="pre dark">Thus sayeth</p>
    <h1>The Law</h1>
    <p class="hand">what in the world is international law?</p>
    <p class="tag">Mandates, treaties and resolutions are quoted every day. <b>Few read what they say.</b></p>
  </div>''', '<div class="ghost sym" aria-hidden="true">§</div>', 'Type only · symbol'),
     ('Everything’s Relative', 'mast--type', '''<div class="welcome">
    <p class="pre orange">Everything’s</p>
    <h1>Relative</h1>
    <p class="hand">one man’s terrorist is another man’s freedom fighter?</p>
    <p class="tag">Words shape how a story is told. <b>Who gets to define them?</b></p>
  </div>''', '<div class="ghost em" aria-hidden="true">E=mc²</div>', 'Type only · orange kicker'),
     ('Just Weights & Measures', 'mast--type', '''<div class="welcome">
    <p class="pre"><span>Just</span></p>
    <h1 class="long">Weights &amp; Measures</h1>
    <p class="hand">everything’s fair in love and war?</p>
    <p class="tag">One standard for Israel, another for everyone else. <b>Is that fair?</b></p>
  </div>''', f'<div class="ghost" aria-hidden="true" style="bottom:20px">{SCALE}</div>', 'Type only · drawn icon'),
    ]

CARDS = {
 'middle-east': ([('a', 'The'), ('b', 'Middle'), ('c', 'East')], 'the hottest spot on the planet', 'orange'),
 'hamas-charter': ([('a', 'The Charter of'), ('c', 'Hamas')], 'in their own words — you decide', ''),
 'short-term-memory-loss': ([('a', 'Short-term'), ('b', 'Memory'), ('c', 'Loss')], 'does context make any difference?', ''),
}
SOON = [
 ([('a', 'Just'), ('b', 'Weights &amp;'), ('b', 'Measures')], 'everything’s fair in love and war'),
 ([('a', 'Thus Sayeth'), ('c', 'The Law')], 'what in the world is international law?'),
 ([('a', 'Everything’s'), ('c', 'Relative')], 'one man’s terrorist is another man’s freedom fighter'),
]
def stack(lines): return '<div class="stack">' + ''.join(f'<span class="{c}">{t}</span>' for c, t in lines) + '</div>'
def card(slug, rel):
    lines, hand, col = CARDS[slug]
    return f'<a class="tcard {col}" href="{rel}lab/{slug}/">{stack(lines)}<div class="hand">{hand}</div></a>'
def soon_card(lines, hand):
    return f'<div class="tcard">{stack(lines)}<div class="hand">{hand}</div><div class="soon">Coming soon</div></div>'
def keep_reading(current, rel):
    cards = ''.join(card(s, rel) for s in CARDS if s != current)
    return f'<section class="keep"><div class="wrap"><h2>Keep reading</h2><div class="tcards">{cards}{soon_card(*SOON[0])}</div></div></section>\n'

ARTICLES = {
 'middle-east': dict(banner=1, kicker='The Middle East', on=None, body='''<p>Israel is one small country in a very large region. Its land area is 27,951 square kilometres (10,796 sq mi) — roughly the size of Maryland or Belgium. Around it, the 21 member states of the Arab League cover more than 13 million square kilometres and are home to more than 400 million people.</p>
<aside class="pq orange"><b>One</b> Jewish state. <b>21</b> Arab states. <b>57</b> Islamic states.<cite>Israel Fact Sheet, p. 5</cite></aside>
<p>Widen the lens and the picture is starker still. Israel is one Jewish state beside the 57 member states of the Organisation of Islamic Cooperation, stretching from Morocco to Indonesia.</p>
<p>At its narrowest, the country is only a few minutes’ drive from the Mediterranean to the hills of Samaria. Yet this sliver of land draws more headlines, more resolutions and more peace plans than the rest of the region put together.</p>
<h2>Why does it matter?</h2>
<p>Size and numbers are not the whole story, but they are the starting point. Without them, every news report about Israel floats free of its setting. With them, the reader can begin to ask the right questions: who is surrounded by whom, and what does security mean for a country this small?</p>
<p>This page is a sample layout. The full article will follow the same pattern: a clear claim, the numbers behind it, and every figure footnoted to its source.</p>''',
  sources='<b>Sources</b> Mideast Lens <a href="../../fact-sheet.html#geography">Israel Fact Sheet</a>, pp. 4–5 (land area, Arab League, OIC).'),
 'hamas-charter': dict(banner=2, kicker='The Players', on='Players', body='''<p>Hamas published its founding charter, the <i>Covenant of the Islamic Resistance Movement</i>, on 18 August 1988, during the first intifada. It is a short document of 36 articles, and it says plainly what the movement is for.</p>
<aside class="pq olive">“<b>Allah</b> is its goal, the <b>Prophet</b> its [leader], the <b>Koran</b> its constitution, <b>Jihad</b> its way, and <b>death</b> for the sake of Allah its loftiest desire.”<cite>Hamas Charter, Article 8</cite></aside>
<p>Article 8 gives the movement’s slogan. Article 7 goes further, quoting a tradition that the Day of Judgement will not come until Muslims fight and kill the Jews, and the stones and trees call out that a Jew is hiding behind them.</p>
<p>Article 13 rejects negotiation outright. Peace initiatives, proposals and international conferences, it says, are a waste of time; the only solution is jihad.</p>
<h2>Has anything changed?</h2>
<p>In 2017 Hamas issued a new “Document of General Principles and Policies”, softer in tone and written with Western readers in mind. It did not repeal the 1988 charter, and it still rejects any alternative to taking all the land “from the river to the sea”.</p>
<p>On 7 October 2023 the charter was put into practice: some 1,200 people were massacred in Israel and more than 250 were taken hostage into Gaza.</p>
<p>This page is a sample layout. The full article will quote the key articles in full, with the original Arabic and the source of each translation.</p>''',
  sources='<b>Sources</b> Hamas Covenant (1988), English translation: <a href="https://avalon.law.yale.edu/20th_century/hamas.asp">Avalon Project, Yale Law School</a> · 7 October figures: Mideast Lens <a href="../../fact-sheet.html#timeline">Israel Fact Sheet</a>, timeline.'),
 'short-term-memory-loss': dict(banner=3, kicker='Gaza, 2005 to today', on=None, body='''<p>In August 2005 Israel left Gaza completely. The IDF forcibly removed all 21 Jewish communities — some 9,000 people — and withdrew every soldier. It was called “disengagement”, and it was meant to bring quiet.</p>
<aside class="pq"><b>2005</b> Israel leaves Gaza. <b>2007</b> Hamas takes over. <b>2023</b> October 7th.<cite>Israel Fact Sheet, timeline</cite></aside>
<p>In 2006 Hamas won a landslide in elections. In 2007 it took Gaza by force, killing and expelling its rivals in the PLO. Rocket fire on Israeli towns became a fact of life.</p>
<p>On 7 October 2023 Hamas invaded southern Israel: 1,200 Israelis were massacred, more than 250 were kidnapped and more than 5,600 wounded, while thousands of rockets were fired at Israeli towns and cities.</p>
<h2>Why remember?</h2>
<p>A story that begins with Israel’s response reads very differently from one that begins with Israel’s withdrawal. Context does not settle every argument, but without it there is no argument worth having.</p>
<p>This page is a sample layout for a typographic banner with no photograph.</p>''',
  sources='<b>Sources</b> Mideast Lens <a href="../../fact-sheet.html#timeline">Israel Fact Sheet</a>, timeline (2005 expulsion, 2007 takeover, 7 October 2023).'),
}

def write(path, html):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(html)

def compact(title_pre, title, hand, tag, rel, on=None):
    inner = f'''<div class="welcome">
    <p class="pre">{title_pre}</p>
    <h1>{title}</h1>
    {f'<p class="hand" style="font-size:24px;margin:16px 0 0 4px">{hand}</p>' if hand else ''}
    {f'<p class="tag">{tag}</p>' if tag else ''}
  </div>'''
    return mast('mast--type mast--compact', inner, '', rel, on)

def build():
    if LAB.exists():
        for p in LAB.iterdir():
            if p.is_dir() and p.name != 'thumbs': shutil.rmtree(p)
    rel2 = '../../'
    B = banners(rel2)

    for slug, a in ARTICLES.items():
        name, cls, inner, extra, _ = B[a['banner']]
        html = head(name, rel2) + mast(cls, inner, extra, rel2, a['on']) + f'''
<main class="article"><div class="inner">
<div class="meta">{a['kicker']}<span class="draft">Draft · sample layout</span></div>
<div class="body">
{a['body']}
</div>
<div class="sources">{a['sources']}</div>
</div></main>

''' + keep_reading(slug, rel2) + foot(rel2, a['on'])
        write(LAB / slug / 'index.html', html)

    name, cls, inner, extra, _ = B[0]
    cards = ''.join(card(s, rel2) for s in CARDS) + ''.join(soon_card(*c) for c in SOON)
    html = head('Home (sample)', rel2) + mast(cls, inner, extra, rel2) + f'''
<section class="keep" style="background:#fff;border-top:none"><div class="wrap"><h2>Start here</h2><div class="tcards">{cards}</div></div></section>
<section class="keep"><div class="wrap" style="display:flex;justify-content:space-between;align-items:center;gap:30px;flex-wrap:wrap">
  <div><h2 style="margin-bottom:6px">The Israel Fact Sheet</h2><p style="margin:0;color:#6E7066">Seventeen pages of numbers, maps and sources — free A4 PDF.</p></div>
  <div class="btns"><a class="btnx olive" href="{rel2}fact-sheet.html">Read online</a><a class="btnx" href="{rel2}Israel-Fact-Sheet-Mideast-Lens.pdf">Download PDF</a></div>
</div></section>
''' + foot(rel2)
    write(LAB / 'home' / 'index.html', html)

    rows = ''
    slug = 'hamas-charter'
    rows += f'<a class="item" href="{rel2}lab/{slug}/"><div class="tcard">{stack(CARDS[slug][0])}<div class="hand">{CARDS[slug][1]}</div></div><div><div class="k">The Players · Sample</div><h3>The Charter of Hamas</h3><p>In their own words: the 1988 covenant, and what changed — and didn’t — in 2017.</p><span class="more">Read →</span></div></a>'
    for lines, hand, t, d in [
        ([('a', 'The'), ('c', 'PLO')], 'from Arafat to Abbas', 'The PLO and the PA', 'Who runs Ramallah, how it is funded, and the “pay-for-slay” program.'),
        ([('a', 'Iran’s'), ('c', 'Proxies')], 'the ring of fire', 'Hezbollah, the Houthis and Iran’s other proxies', 'How one regime arms militias on several fronts around Israel.')]:
        rows += f'<div class="item"><div class="tcard">{stack(lines)}<div class="hand">{hand}</div><div class="soon">Coming soon</div></div><div><div class="k">The Players · Placeholder</div><h3>{t}</h3><p>{d}</p></div></div>'
    html = head('The Players (sample section)', rel2) + compact('The', 'Players', 'who’s who in the Middle East', '', rel2, on='Players') + f'''
<section class="list"><div class="wrap">{rows}</div></section>
''' + foot(rel2, 'Players')
    write(LAB / 'the-players' / 'index.html', html)

    gal = ''
    for name, cls, inner, extra, note in B:
        gal += f'<div style="background:#1C1E19;color:#C9CBC3;font:700 12px/1 Roboto,sans-serif;font-stretch:75%;letter-spacing:.16em;text-transform:uppercase;padding:12px 28px">{name} · {note}</div>\n' + mast(cls, inner, extra, rel2)
    write(LAB / 'banners' / 'index.html', head('All banners', rel2) + gal + foot(rel2))

    sw = [('Olive', '#787F21', 'Logo LENS, titles'), ('Lime', '#A3AB12', 'Kickers, pull quotes'), ('Orange', '#DC5D00', 'Accent, when green is too much'),
          ('Ink', '#222222', 'Headlines'), ('Text', '#494848', 'Body copy'), ('Menu', '#6E7066', 'Menu, labels'),
          ('Banner grey', '#B5B5B1', 'Banner edges'), ('Banner light', '#F2F2F0', 'Banner centre'), ('Paper', '#F7F7F3', 'Alternate sections')]
    sws = ''.join(f'<div><i style="background:{c}"></i><span><b>{n}</b>{c} · {u}</span></div>' for n, c, u in sw)
    html = head('Style guide', rel2) + compact('Mideast Lens', 'Style Guide', '', 'Colours, type and parts for every page of the site.', rel2) + f'''
<section class="guide"><div class="wrap">
<h2>Colours</h2><div class="sw">{sws}</div>
<h2>Type</h2>
<div class="spec">
  <div class="l">Banner title</div><div style="font-family:Roboto;font-stretch:75%;font-weight:800;font-size:72px;line-height:.9;text-transform:uppercase;color:#A3AB12">Rational</div>
  <div class="l">Kicker</div><div class="pre" style="font-size:28px"><span>Dedicated</span> to the</div>
  <div class="l">Handwritten</div><div class="hand" style="font-size:26px">does context make any difference?</div>
  <div class="l">Banner tagline</div><div class="tag" style="margin:0">Some refuse to be swayed by facts and sound reasoning. <b>Think for yourself.</b></div>
  <div class="l">Article body</div><div style="font-family:var(--serif);font-size:17px;line-height:1.85;color:#494848">Merriweather, 17 px on a 1.85 line height. Long reading text is set in a serif for comfort; everything else is condensed sans.</div>
  <div class="l">Menu button</div><div>{menu_button(with_tree=False)}</div>
  <div class="l">Fonts</div><div style="font-size:15px;color:#494848">Roboto Condensed (titles, menu) · Merriweather (articles) · Caveat (handwritten) · Helvetica Neue / Arial (taglines) · Open Sans (interface)</div>
</div>
<h2>Pull quotes &amp; drop cap</h2>
<div class="demo">
  <div class="pq">“<b>Allah</b> is its goal, the <b>Prophet</b> its [leader]…”<cite>Source line in accent orange</cite></div>
  <div class="body"><p>Every article opens with a three-line drop cap in the accent orange. Pull quotes are all the same size, set in #111111, with a thin rule underneath and the source in orange.</p></div>
</div>
<h2>Buttons</h2>
<div class="btns"><a class="btnx olive" href="#">Read the Fact Sheet</a><a class="btnx orange" href="#">Orange accent</a><a class="btnx" href="#">Download PDF</a></div>
<h2>Title cards</h2>
<div class="tcards">{card('middle-east', rel2)}{card('hamas-charter', rel2)}{soon_card(*SOON[1])}</div>
</div></section>
''' + foot(rel2)
    write(LAB / 'style' / 'index.html', html)

    rel1 = '../'
    pages = [('home', 'Home page', 'Rational banner, Start-here cards, fact sheet promo'),
             ('the-players', 'Section page: The Players', 'Compact banner and a list of articles'),
             ('middle-east', 'Article: The Middle East', 'Map banner, orange pull quote'),
             ('hamas-charter', 'Article: The Charter of Hamas', 'Photo banner, olive pull quote'),
             ('short-term-memory-loss', 'Article: Short-term Memory Loss', 'Type-only banner, dark pull quote'),
             ('banners', 'All banners', 'Seven banner designs on one page'),
             ('style', 'Style guide', 'Colours, fonts, buttons, pull quotes, cards')]
    grid = ''.join(f'<a class="labcard" href="{s}/"><img src="thumbs/{s}.jpg" alt="" loading="lazy"><div><b>{t}</b><span>{d}</span></div></a>' for s, t, d in pages)
    html = head('Design lab', rel1) + mast('mast--type mast--compact', '''<div class="welcome">
    <p class="pre">Mideast Lens</p>
    <h1>Design Lab</h1>
    <p class="tag">Unlisted sample pages for testing the look of the whole site. <b>Not linked from the public pages.</b></p>
  </div>''', '', rel1) + f'''
<section class="guide"><div class="wrap">
<p class="labnote">Each page is a working sample: real banners, menus and layouts with draft text. Nothing here is linked from the homepage, and every page tells search engines not to index it.</p>
<div class="labgrid">{grid}</div>
</div></section>
''' + foot(rel1)
    write(LAB / 'index.html', html)
    return [p[0] for p in pages]

if __name__ == '__main__':
    build()
