import os, html
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.makedirs(OUT + "/brand", exist_ok=True)

IC = {
 "home": '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 "video": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
 "book": '<path d="M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h12"/>',
 "game": '<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01"/>',
 "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
 "search": '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 "bookmark": '<path d="M6 4h12v17l-6-4-6 4z"/>',
 "download": '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
 "chev": '<path d="M9 6l6 6-6 6"/>',
 "x": '<path d="M6 6l12 12M18 6L6 18"/>',
 "link": '<path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/>',
 "flame": '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
 "trophy": '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 3M16 6h4v2a3 3 0 0 1-4 3M12 13v4M8 20h8"/>',
 "tag": '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
 "history": '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 8v5l3 2"/>',
 "bell": '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
 "plus": '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
}
def ic(n, s=22):
    return f'<svg class="ic" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{IC[n]}</svg>'

EARS = ('<ellipse cx="11" cy="14" rx="4.2" ry="11" transform="rotate(-10 11 14)" fill="currentColor"/>'
        '<ellipse cx="21" cy="14" rx="4.2" ry="11" transform="rotate(10 21 14)" fill="currentColor"/>'
        '<ellipse cx="11" cy="15" rx="1.6" ry="7" transform="rotate(-10 11 15)" fill="#C2185B"/>'
        '<ellipse cx="21" cy="15" rx="1.6" ry="7" transform="rotate(10 21 15)" fill="#C2185B"/>')
def ears(s=30):
    return f'<svg class="ears" width="{s}" height="{s}" viewBox="0 0 32 32" role="img" aria-label="Lust"><title>Lust</title>{EARS}</svg>'
U_SVG = ('<svg class="wu" viewBox="0 0 20 28" width="0.62em" height="0.95em" aria-hidden="true">'
         '<path d="M3 1C2 8 2 14 3 18c1 5 4 7 7 7s6-2 7-7c1-4 1-10 0-17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>')
WM = f'<span class="wm" aria-label="Lust">L{U_SVG}ST</span>'

# brand files
open(OUT + "/brand/lust-ears.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" color="#F5EFE9">{EARS}</svg>')
open(OUT + "/brand/lust-ears-mono.svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="currentColor"><ellipse cx="11" cy="14" rx="4.2" ry="11" transform="rotate(-10 11 14)"/><ellipse cx="21" cy="14" rx="4.2" ry="11" transform="rotate(10 21 14)"/></g></svg>')
open(OUT + "/brand/lust-wordmark.svg", "w").write(
 '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 34" color="#F5EFE9"><g fill="currentColor" font-family="Cormorant Garamond,Georgia,serif" font-size="28" font-weight="600">'
 '<text x="0" y="26">L</text><text x="62" y="26">S</text><text x="86" y="26">T</text></g>'
 '<path d="M30 4C29 12 29 19 30 23c1 4 4 6 7 6s6-2 7-6c1-4 1-11 0-19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>')

GENRES = ["Visual novel", "Fantasy RPG", "Simulation", "Adventure"]
def dl(i):
    return round(8.4 - 0.3 * (i % 20), 1)
GAMES = [{"n": i + 1, "t": f"Adult game {i+1:02d}", "g": GENRES[i % 4], "d": dl(i), "h": [335, 345, 320, 285, 350, 15][i % 6]} for i in range(82)]
VIDEOS = [{"n": i + 1, "t": f"Adult video {i+1:02d}", "g": GENRES[i % 4], "views": f"{12 - (i % 9)}K views", "ago": f"{(i % 6) + 1} days ago", "dur": f"{8 + (i*7) % 40}:{(i*13) % 60:02d}", "new": i % 5 == 0, "h": [335, 345, 320, 285, 350, 15][i % 6]} for i in range(24)]
MANGA = [{"n": i + 1, "t": f"Adult manga {i+1:02d}", "a": f"Author {chr(65 + i % 8)}", "s": "Ongoing" if i % 2 == 0 else "Completed", "c": 12 + i * 3, "h": [330, 350, 300, 345, 320, 10][i % 6]} for i in range(12)]
HERO = [("After Dark Arcade", "Adventure", "Discover more worlds, stories, and games picked for you."),
        ("Hollow Tide", "Adventure", "Explore Hollow Tide, a featured adventure game."),
        ("Iron & Ember", "Strategy", "Explore Iron & Ember, a featured strategy game."),
        ("Dustline", "Action RPG", "Explore Dustline, a featured action RPG."),
        ("Midnight Save Point", "Role-playing", "Find your next late-night adventure in the game library.")]

def e(s): return html.escape(s)
def art(h, ratio="3/4", tag="SAMPLE"):
    return f'<div class="art" style="--h:{h};aspect-ratio:{ratio}"><span class="smp">{tag}</span></div>'

def game_card(g, pop=False):
    return (f'<a class="card" href="game.html?game={g["n"]}" data-i="{g["n"]}" data-cat="{g["g"]}" data-dl="{g["d"]}" data-t="{g["t"].lower()}">'
            f'{art(g["h"])}{"<span class=pop>POPULAR</span>" if pop else ""}'
            f'<div class="cb"><b class="ct">{g["t"]}</b><span class="cm">{g["g"]} · PC · Demo</span>'
            f'<span class="cd">{ic("download",14)} {g["d"]}K downloads</span></div></a>')
def video_card(v):
    return (f'<a class="card vid" href="game.html?game={v["n"]}">'
            f'<div class="art" style="--h:{v["h"]};aspect-ratio:16/9"><span class="smp">SAMPLE</span>'
            f'{"<span class=newb>NEW</span>" if v["new"] else ""}<span class="dur">{v["dur"]}</span></div>'
            f'<div class="cb"><b class="ct2">{v["t"]}</b><span class="cm">{v["views"]} · {v["ago"]}</span></div></a>')
def manga_card(m):
    return (f'<div class="card mg">{art(m["h"],"2/3")}<div class="cb"><b class="ct">{m["t"]}</b>'
            f'<span class="cm">{m["a"]} · {m["s"]} · {m["c"]} ch</span>'
            f'<a class="btn btn-gold sm" href="#" target="_blank" rel="noopener noreferrer">{ic("download",16)} Download</a></div></div>')

def shell(name, title, body, active, desc="Lust: koleksi after dark. Video, game, dan manga dewasa (18+)."):
    nav = [("index.html", "Home", "home"), ("videos.html", "Videos", "video"), ("manga.html", "Manga", "book"), ("games.html", "Games", "game"), ("profile.html", "Profile", "user")]
    bn = "".join(f'<a href="{h}"{" aria-current=page class=on" if k==active else ""}>{ic(i)}<span>{l}</span></a>' for h, l, i, k in
                 [(h, l, i, h.split(".")[0] if h != "index.html" else "home") for h, l, i in nav])
    dn = [("index.html", "Home"), ("videos.html", "Videos"), ("games.html", "Games"), ("manga.html", "Manga"), ("tags.html", "Tags")]
    topnav = "".join(f'<a href="{h}"{" aria-current=page" if (h.split(".")[0] if h!="index.html" else "home")==active else ""}>{l}</a>' for h, l in dn)
    menu = [("index.html#trending", "Trending", "flame"), ("index.html#rankings", "Top rankings", "trophy"), ("tags.html", "Genres & tags", "tag"),
            ("profile.html#saved", "Saved videos", "bookmark"), ("profile.html#history", "Viewed history", "history"),
            ("profile.html#downloads", "Download history", "download"), ("profile.html#notif", "Notifications", "bell"),
            ("request.html", "Request", "plus"), ("profile.html", "Profile & settings", "user")]
    cur = name + ".html"
    groups = [("Browse", menu[0:3]), ("My Lust", menu[3:7]), ("More", menu[7:9])]
    dm, k = "", 0
    for gl, items in groups:
        dm += f'<p class="dg">{gl}</p>'
        for h, l, i in items:
            k += 1
            on = ' aria-current="page" class="on"' if h == cur else ""
            dm += f'<a href="{h}" style="--i:{k}"{on}><span class="di">{ic(i,18)}</span><span class="dl">{l}</span>{ic("chev",16)}</a>'
    wmk = f'<svg class="wmk" viewBox="0 0 32 32" aria-hidden="true">{EARS}</svg>'
    fm = "".join(f'<a href="{h}">{l}</a>' for h, l, i in menu)
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)} | Lust</title><meta name="description" content="{e(desc)}"><meta name="rating" content="adult">
<meta name="theme-color" content="#0D0B10"><link rel="icon" href="brand/lust-ears.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="lust.css"></head>
<body data-page="{name}">
<header class="hdr">
 <button class="ib burger" id="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span></button>
 <a class="logo" href="index.html" aria-label="Lust home">{ears(28)}{WM}<span class="b18">18+</span></a>
 <nav class="tnav" aria-label="Main">{topnav}</nav>
 <span class="sp"></span>
 <details class="srch"><summary class="ib" aria-label="Search">{ic("search",22)}</summary>
  <form action="games.html" method="get" role="search"><input type="search" name="q" placeholder="Search videos and games" aria-label="Search videos and games"></form></details>
 <a class="ib prof" href="profile.html" aria-label="Profile">{ic("user",22)}</a>
</header>
<main id="main">{body}</main>
<footer class="ftr"><nav class="fmenu" aria-label="Menu">{fm}</nav>
 <p class="fl"><a href="#">Terms</a><a href="#">Privacy</a><a href="#">2257 / Compliance</a><a href="#">Contact</a></p>
 <p class="cp">© 2026 Lust. Adults only (18+).</p></footer>
<nav class="bnav" aria-label="Primary">{bn}</nav>
<div class="overlay" id="overlay" hidden></div>
<aside class="drawer" id="drawer" aria-label="Menu" hidden><div class="db">{wmk}<span class="dbw">{WM}</span><p>Koleksi after dark.</p></div><nav>{dm}</nav><div class="df"><span class="b18">18+</span><p>Adults only. Browse responsibly.</p></div></aside>
<div class="gate" id="agegate" role="dialog" aria-modal="true" aria-labelledby="gt" hidden><div class="gbox">
 <span class="b18 big">18+</span><p class="eyebrow">LUST · ADULT ANIME &amp; GAMES</p><h2 id="gt">Are you 18 or older?</h2>
 <p class="gp">This site is for adults. Confirm your age to view the catalog. You can browse without creating an account.</p>
 <div class="gbtn"><button class="btn btn-primary" id="age-yes" type="button">I am 18 or older</button><button class="btn btn-ghost" id="age-no" type="button">I am under 18</button></div></div></div>
<script src="lust.js"></script></body></html>'''

def head(eyebrow, h1, sub=""):
    return f'<header class="ph"><p class="eyebrow">{eyebrow}</p><h1>{h1}</h1>{f"<p class=sub id=res>{sub}</p>" if sub else ""}</header>'
def sec(eyebrow, title, href, inner, sid=""):
    return (f'<section class="sec"{f" id={sid}" if sid else ""}><div class="sh"><div><p class="eyebrow">{eyebrow}</p><h2>{title}</h2></div>'
            f'<a class="more" href="{href}">See all {ic("chev",16)}</a></div>{inner}</section>')

# HOME
slides = "".join(
 f'<article class="slide" style="--h:{[335,350,320,15,290][i]}"><span class="smp">SAMPLE</span><div class="sc"><p class="chips"><span class="chip">{g}</span><span class="chip">2026</span></p>'
 f'<h2>{t}</h2><p class="sd">{d}</p><a class="btn btn-gold" href="games.html">Explore ↗</a></div></article>' for i, (t, g, d) in enumerate(HERO))
hero = f'<section class="hero" aria-label="Featured"><div class="hs" id="hero" tabindex="0">{slides}</div><div class="dots" id="dots" aria-hidden="true"></div></section>'
rank = "".join(f'<a class="rk" href="game.html?game={g["n"]}"><b class="rn">{i+1}</b><span class="rt"><b>{g["t"]}</b><small>{g["g"]} · {g["d"]}K downloads</small></span>{ic("chev",18)}</a>' for i, g in enumerate(GAMES[:10]))
home = (hero + sec("NOW", "Trending", "videos.html", '<div class="rail">' + "".join(video_card(v) for v in VIDEOS[:6]) + '</div>', "trending")
        + sec("CHARTS", "Top rankings", "games.html", f'<div class="ranks">{rank}</div>', "rankings")
        + sec("LIBRARY", "Games", "games.html", '<div class="grid g4">' + "".join(game_card(g, g["n"] <= 3) for g in GAMES[:8]) + '</div>')
        + sec("READ OFFLINE", "Manga", "manga.html", '<div class="rail tall">' + "".join(manga_card(m) for m in MANGA[:6]) + '</div>'))
open(OUT + "/index.html", "w").write(shell("home", "Home", home, "home"))

# VIDEOS
filt_v = ('<form class="fb" method="get" action="videos.html"><label>Genre<select name="category"><option value="">All genres</option>' + "".join(f"<option>{g}</option>" for g in GENRES) + '</select></label>'
          '<label>Sort<select name="sort"><option value="popular">Most viewed</option><option value="latest">Latest</option></select></label>'
          '<label>Duration<select name="dur"><option>Any</option><option>&lt; 10 min</option><option>10-30 min</option><option>&gt; 30 min</option></select></label><button class="btn btn-primary" type="submit">Apply</button></form>')
videos = head("ADULT VIDEO LIBRARY · 18+", "Videos", "24 results · 24 videos total") + filt_v + '<div class="grid gv">' + "".join(video_card(v) for v in VIDEOS) + '</div>'
open(OUT + "/videos.html", "w").write(shell("videos", "Videos", videos, "videos"))

# GAMES
filt_g = ('<form class="fb" method="get" action="games.html"><input type="hidden" name="q" value=""><label>Genre<select name="category" id="f-cat"><option value="">All genres</option>' + "".join(f"<option>{g}</option>" for g in GENRES) + '</select></label>'
          '<label>Sort<select name="sort" id="f-sort"><option value="popular">Most downloaded</option><option value="latest">Latest</option></select></label><button class="btn btn-primary" type="submit">Apply</button></form>')
pag = ('<nav class="pg" id="pg" aria-label="Pagination"><a href="games.html?page=1">Previous</a><a href="games.html?page=1" aria-current="page">1</a>'
       '<a href="games.html?page=2">2</a><a href="games.html?page=3">3</a><a href="games.html?page=2">Next</a><span class="pp">36 per page</span></nav>')
games = (head("ADULT GAME LIBRARY · 18+", "Games", "82 results · 82 games total") + filt_g +
         '<div class="grid g4" id="gg">' + "".join(game_card(g, g["n"] <= 3) for g in GAMES) + '</div>'
         '<p class="empty" id="empty" hidden>Hop~ belum ada hasil. <a class="btn btn-ghost sm" href="games.html">Reset filters</a></p>' + pag)
open(OUT + "/games.html", "w").write(shell("games", "Games", games, "games"))

# GAME DETAIL
info = [("Developer", "Sample Studio"), ("Release", "2026"), ("Genre", "Visual novel"), ("Platform", "PC"), ("Version", "0.9 Demo"), ("Size", "1.2 GB"), ("Language", "English"), ("Downloads", "8.4K")]
infohtml = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in info)
shots = "".join(f'<div class="shot" style="--h:{h}"><span class="smp">SAMPLE</span></div>' for h in (335, 345, 320, 15))
detail = (f'''<section class="dh0"><div class="art wide" style="--h:335"><span class="smp">SAMPLE</span></div>
<div class="dt"><p class="chips"><span class="chip" id="d-g">Visual novel</span><span class="chip">PC</span><span class="chip">v0.9</span></p><h1 id="d-t">Adult game 01</h1></div></section>
<div class="acts"><a class="btn btn-gold" href="#downloads">{ic("download",18)} Download</a><button class="btn btn-ghost sv" type="button" aria-pressed="false">{ic("bookmark",18)} Save</button><button class="btn btn-ghost" id="share" type="button">{ic("link",18)} Share</button></div>
<nav class="tabs" aria-label="Sections"><a href="#overview" class="on">Overview</a><a href="#shots">Screenshots</a><a href="#downloads">Downloads</a><a href="#comments">Comments</a></nav>
<section id="overview" class="blk"><h2>Overview</h2><dl class="info">{infohtml}</dl>
<details class="more2" open><summary>Description</summary><p>Placeholder description for the sample listing. Replace with real catalog copy once the database is connected. This text is shown without JavaScript and can be collapsed.</p></details></section>
<section id="shots" class="blk"><h2>Screenshots</h2><div class="rail shots">{shots}</div></section>
<section id="downloads" class="blk"><h2>Downloads</h2><p class="cm">Download links are filled in by an admin. This is a sample entry.</p><a class="btn btn-gold" href="#" target="_blank" rel="noopener noreferrer">{ic("download",18)} Download (sample)</a></section>
<section id="comments" class="blk"><h2>Comments</h2><p class="cm">No comments yet.</p></section>
<section class="blk"><h2>Related games</h2><div class="grid g4">''' + "".join(game_card(g) for g in GAMES[3:7]) + '</div></section>')
open(OUT + "/game.html", "w").write(shell("game", "Adult game 01", detail, "games"))

# MANGA
manga = head("ADULT MANGA LIBRARY · 18+", "Manga", "12 results · 12 titles total") + '<div class="grid g4 gm">' + "".join(manga_card(m) for m in MANGA) + '</div>'
open(OUT + "/manga.html", "w").write(shell("manga", "Manga", manga, "manga"))

# TAGS
TAGS = [("Action RPG", 14), ("Adventure", 21), ("Comedy", 9), ("Drama", 11), ("Fantasy RPG", 20), ("Mystery", 7), ("Role-playing", 12), ("Romance", 18), ("Sci-fi", 6), ("Simulation", 21), ("Slice of life", 8), ("Strategy", 10), ("Visual novel", 22)]
groups = {}
for t, c in TAGS: groups.setdefault(t[0], []).append((t, c))
tg = "".join(f'<section class="tg"><h3>{k}</h3><div class="chips">' + "".join(f'<a class="chip tag" href="games.html?category={t.replace(" ","%20")}">{t} <i>{c}</i></a>' for t, c in v) + '</div></section>' for k, v in sorted(groups.items()))
tags = head("BROWSE", "Genres &amp; tags") + '<form class="tf" onsubmit="return false"><input type="search" id="tsearch" placeholder="Filter tags" aria-label="Filter tags"></form>' + f'<div id="tags">{tg}</div>'
open(OUT + "/tags.html", "w").write(shell("tags", "Genres & tags", tags, "tags"))

# REQUEST
req = head("REQUEST", "Request a title") + f'''<form class="rf" id="rf" novalidate>
<label>Title<input name="title" id="r-title" required placeholder="Judul yang dicari"><span class="err" id="e-title" hidden>Isi judulnya dulu.</span></label>
<label>Type<select name="type"><option>Anime</option><option>Game</option><option>Manga</option></select></label>
<label>Link referensi (opsional)<input name="ref" type="url" placeholder="https://"></label>
<label>Catatan<textarea name="note" rows="4"></textarea></label>
<button class="btn btn-primary" type="submit">Send request</button><p class="ok" id="r-ok" hidden>Hop! Request terkirim.</p></form>'''
open(OUT + "/request.html", "w").write(shell("request", "Request a title", req, "request"))

# PROFILE
rows = [("saved", "Saved videos", "bookmark"), ("history", "Viewed history", "history"), ("downloads", "Download history", "download"), ("notif", "Notifications", "bell"), ("settings", "Settings", "user")]
rl = "".join(f'<a class="row" id="{i}" href="#{i}">{ic(ic_,20)}<span>{l}</span>{ic("chev",18)}</a>' for i, l, ic_ in rows)
prof = (head("ACCOUNT", "Profile") + f'<div class="guest"><span class="av">{ears(34)}</span><div><b>Guest</b><p class="cm">You can browse without creating an account.</p></div><a class="btn btn-primary sm" href="#">Sign in</a></div><div class="rows">{rl}</div>')
open(OUT + "/profile.html", "w").write(shell("profile", "Profile", prof, "profile"))
print("ok")
