# ガイド記事の下書き（.md）から guide/*.html を作る。使い方: python3 notes/guide_drafts_2026-12-08/build_guides.py
import re, html, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DATE = "2026-12-08"
BASE = "https://mycirqlapp.github.io"
ARTS = [
    ("ja-1_houji-meibo.md", "houji-shinseki-meibo.html", "ja"),
    ("ja-2_kekkonshiki-shinseki.md", "kekkonshiki-shinseki-list.html", "ja"),
    ("ja-3_privacy-erabikata.md", "shinseki-app-privacy.html", "ja"),
    ("en-1_extended-family.md", "organize-extended-family.html", "en"),
    ("en-2_guest-list.md", "family-guest-list.html", "en"),
]
T = {
    "ja": dict(top="/", topname="MyCIRQL のトップページ", small="マイサークル", appstore="https://apps.apple.com/jp/app/id6777648250",
               btn="App Store で MyCIRQL を見る", related="ほかのガイド", guides="使い方ガイド", privacy="/privacy.html",
               pp="プライバシーポリシー", contact="お問い合わせ", cookie="Cookie の設定", back="← トップページへ",
               op="運営：KULQL"),
    "en": dict(top="/index-en.html", topname="MyCIRQL home", small="", appstore="https://apps.apple.com/app/id6777648250",
               btn="View MyCIRQL on the App Store", related="More guides", guides="Guides", privacy="/privacy-en.html",
               pp="Privacy Policy", contact="Contact", cookie="Cookie settings", back="← Back to home",
               op="Developed by KULQL"),
}

def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: f'<a href="{rel(m.group(2))}">{m.group(1)}</a>', s)
    return s

def rel(u):
    # サイト内の絶対 URL はルートからのパスにする（guide/ 配下でも正しく飛ぶ）
    return u.replace(BASE, "") or "/"

def parse(md):
    lines = md.splitlines()
    title = desc = None; body = []; i = 0; lst = None
    def close():
        nonlocal lst
        if lst: body.append(f"</{lst}>"); lst = None
    while i < len(lines):
        l = lines[i].rstrip()
        if l.startswith("<!--") or l == "---" or not l.strip():
            close(); i += 1; continue
        if l.startswith("# "):
            title = l[2:].strip(); i += 1; continue
        m = re.match(r"\*\*(説明文|Meta description)[^*]*\*\*: (.+)", l)
        if m:
            desc = m.group(2).strip(); i += 1; continue
        if l.startswith("## "):
            close(); h = l[3:].strip()
            body.append(f"<h2>{inline(h)}</h2>"); i += 1; continue
        if l.startswith("|"):
            close(); rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r"-+", c) for c in cells): rows.append(cells)
                i += 1
            t = ["<div class=\"tbl\"><table>", "<thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in rows[0]) + "</tr></thead><tbody>"]
            t += ["<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in rows[1:]]
            body.append("\n".join(t) + "</tbody></table></div>"); continue
        m = re.match(r"(- |\d+\. )(.+)", l)
        if m:
            kind = "ol" if m.group(1)[0].isdigit() else "ul"
            if lst != kind: close(); body.append(f"<{kind}>"); lst = kind
            body.append(f"<li>{inline(m.group(2))}</li>"); i += 1; continue
        close()
        if re.fullmatch(r"\[[^\]]+\]\(https://apps\.apple\.com[^)]+\)", l):
            body.append("@@APPSTORE@@"); i += 1; continue
        if l.startswith("**Q.") or (l.startswith("**") and l.endswith("?**")):
            q = l.strip("*"); a = lines[i + 1].strip() if i + 1 < len(lines) else ""
            body.append(f'<div class="qa"><p class="q">{inline(q)}</p><p>{inline(a)}</p></div>'); i += 2; continue
        body.append(f"<p>{inline(l)}</p>"); i += 1
    close()
    return title, desc, body

CSS = open(os.path.join(HERE, "guide.css")).read()

def page(md_name, out, lang, all_meta):
    t = T[lang]
    title, desc, body = parse(open(os.path.join(HERE, md_name)).read())
    slug = out[:-5]
    btn = (f'<p class="cta"><a class="btn" href="{t["appstore"]}" '
           f"onclick=\"gtag('event','app_store_click',{{'button_location':'guide_{slug}'}})\">{t['btn']}</a></p>")
    body = [btn if b == "@@APPSTORE@@" else b for b in body]
    # 「MyCIRQL の場合」の欄を目立たせる
    out_body = []; boxed = False
    for b in body:
        if b.startswith("<h2>") and "MyCIRQL" in b and not boxed:
            out_body.append('<section class="app">'); boxed = True
        elif b.startswith("<h2>") and boxed:
            out_body.append("</section>"); boxed = False
        out_body.append(b)
    if boxed: out_body.append("</section>")
    related = [m for m in all_meta if m["lang"] == lang and m["file"] != out]
    rel_html = "".join(f'<li><a href="/guide/{m["file"]}">{html.escape(m["title"])}</a></li>' for m in related)
    url = f"{BASE}/guide/{out}"
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": title, "description": desc,
          "inLanguage": lang, "datePublished": DATE, "dateModified": DATE,
          "author": {"@type": "Organization", "name": "KULQL"}, "publisher": {"@type": "Organization", "name": "KULQL"},
          "mainEntityOfPage": url, "image": f"{BASE}/img/icon.png",
          "about": {"@type": "SoftwareApplication", "name": "MyCIRQL", "operatingSystem": "iOS, iPadOS, macOS",
                    "applicationCategory": "UtilitiesApplication"}}
    small = f'<small>{t["small"]}</small>' if t["small"] else ""
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<script src="/cookie-consent.js"></script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{html.escape(title)} | MyCIRQL</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="theme-color" content="#f7f3ec">
<link rel="icon" href="/img/icon.png">
<link rel="canonical" href="{url}">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1)}
</script>
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{BASE}/img/icon.png">
<meta property="og:type" content="article">
<style>
{CSS}</style>
</head>
<body>
<nav>
  <div class="wrap">
    <a class="brand" href="{t['top']}">
      <img src="/img/icon.png" alt="">
      <span><b>MyCIRQL</b>{small}</span>
    </a>
    <span class="spacer"></span>
    <a class="btn" href="{t['appstore']}" onclick="gtag('event','app_store_click',{{'button_location':'guide_nav'}})">App Store</a>
  </div>
</nav>
<main class="wrap article">
  <p class="crumb"><a href="{t['top']}">{t['back']}</a> · {t['guides']}</p>
  <h1>{html.escape(title)}</h1>
  <p class="date">{DATE}</p>
{chr(10).join(out_body)}
  <section class="related">
    <h2>{t['related']}</h2>
    <ul>{rel_html}</ul>
  </section>
</main>
<footer>
  <div class="wrap">
    <div class="links">
      <a href="{t['top']}">{t['topname']}</a>
      <a href="{t['privacy']}">{t['pp']}</a>
      <a href="mailto:mycirql@gmail.com">{t['contact']}</a>
      <a href="#" data-cookie-settings>{t['cookie']}</a>
    </div>
    <p class="operator">{t['op']}</p>
    <p>© 2026 MyCIRQL</p>
  </div>
</footer>
</body>
</html>
"""

meta = []
for md, out, lang in ARTS:
    title, desc, _ = parse(open(os.path.join(HERE, md)).read())
    meta.append(dict(file=out, lang=lang, title=title, desc=desc))
os.makedirs(os.path.join(ROOT, "guide"), exist_ok=True)
for md, out, lang in ARTS:
    open(os.path.join(ROOT, "guide", out), "w").write(page(md, out, lang, meta))
    print("wrote guide/" + out)
json.dump(meta, open(os.path.join(HERE, "guides_meta.json"), "w"), ensure_ascii=False, indent=1)
