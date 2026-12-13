"""Copy one live page into an Eleventy template without changing its search metadata or its words.

Usage: python3 _src/tools/import_page.py <page.html> "<breadcrumb label>" [stars]
Keeps from <head>: title, meta description, canonical, Open Graph and Twitter tags,
icons, analytics and structured data, exactly as written. Drops only page styles,
font preloads and the old theme link, which the shared layout replaces.
Keeps <main> verbatim; adds class names for the design system and a breadcrumb.
"""
import re, sys, os
src = sys.argv[1]; crumb = sys.argv[2] if len(sys.argv) > 2 else ''; stars = sys.argv[3] if len(sys.argv) > 3 else '14'
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import subprocess
# Always import from production (origin/main), never from a page this build has already written
html = subprocess.check_output(['git', '-C', root, 'show', 'origin/main:' + src]).decode('utf-8')
# Owner-approved content changes (content_fixes.json) are applied on every import, so old wording cannot come back
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from apply_fixes import fix_text
html = fix_text(src, html)
head = re.search(r'<head>(.*?)</head>', html, re.S).group(1)
head = re.sub(r'<style[^>]*>.*?</style>\s*', '', head, flags=re.S)
head = re.sub(r'<meta charset[^>]*>\s*|<meta name="viewport"[^>]*>\s*', '', head)
head = re.sub(r'<link rel="preload"[^>]*as="font"[^>]*>\s*', '', head)
head = re.sub(r'<link rel="stylesheet" href="/assets/candy-theme\.css">\s*', '', head)
head = re.sub(r'<!--.*?-->\s*', '', head, flags=re.S)  # developer notes are not published
# Decision D19: the GA4 library loads after the first interaction (see base.njk); the gtag() queue stays inline
head = re.sub(r'<script async src="https://www\.googletagmanager\.com/gtag/js\?id=G-ZNKNB3BL2D"></script>\s*', '', head).strip()
if len(sys.argv) > 2 and sys.argv[2] == '--head-only':
    out = os.path.join(root, '_src', 'pages', '_includes', 'heads', os.path.basename(src))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if os.path.basename(src) == 'index.html':
        # Decision D20: the static homepage lets GA4 send its own page_view (the old single-page app sent '#route' views by hand)
        head, n = re.subn(r"\s*// send_page_view:false because.*?gtag\('config', 'G-ZNKNB3BL2D', \{ send_page_view: false \}\);", "\n  gtag('config', 'G-ZNKNB3BL2D');", head, flags=re.S)
        assert n == 1, 'homepage GA config not found'
    open(out, 'w', encoding='utf-8').write(head + '\n')
    print('wrote head', os.path.relpath(out, root), len(head), 'chars'); raise SystemExit
main = re.search(r'<main[^>]*>(.*?)</main>', html, re.S).group(1).strip('\n')
main = main.replace('<div class="hero">', f'<div class="hero on-band" data-stars="{stars}">', 1)
main = main.replace('<section class="cta">', '<section class="cta on-band">', 1)
# Tag contact links with their position so GA4 reports where clicks come from (no visible change)
def tag_where(block, where):
    return re.sub(r'<a (?![^>]*data-where)([^>]*href="(?:https://wa\.me/|tel:|mailto:)[^"]*")', r'<a data-where="%s" \1' % where, block)
h0 = main.find('<div class="hero'); s0 = main.find('<section', h0 if h0 >= 0 else 0)
if h0 >= 0 and s0 > h0: main = main[:h0] + tag_where(main[h0:s0], 'hero') + main[s0:]
c0 = main.find('<section class="cta')
if c0 >= 0: main = main[:c0] + tag_where(main[c0:], 'final-cta')
for part in (head, main):
    if '{{' in part or '{%' in part or '{#' in part: raise SystemExit('template syntax found in page; review before import')
name = src[:-5] if src.endswith('.html') else src
out = os.path.join(root, '_src', 'pages', name + '.njk')
os.makedirs(os.path.dirname(out), exist_ok=True)
crumbs = f'<div class="wrap crumbs"><a href="/">Home</a> › {crumb}</div>'
open(out, 'w', encoding='utf-8').write(
    f"---\npermalink: {src}\n---\n{{% extends \"base.njk\" %}}\n"
    f"{{% block head %}}{{% raw %}}\n{head}\n{{% endraw %}}{{% endblock %}}\n"
    f"{{% block crumbs %}}{crumbs}{{% endblock %}}\n"
    f"{{% block main %}}{{% raw %}}\n{main}\n{{% endraw %}}{{% endblock %}}\n")
print('wrote', os.path.relpath(out, root), len(head), 'chars head,', len(main), 'chars main')
