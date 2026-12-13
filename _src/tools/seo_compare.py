"""Compare a rebuilt page with production (origin/main): search metadata, structured data, H1,
visible content text, images and content links. Usage: seo_compare.py page.html [page.html ...]"""
import re, sys, json, html, subprocess, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from apply_fixes import fix_text
def parts(s):
    head = s[:s.index('</head>')]
    main = re.search(r'<main[^>]*>(.*?)</main>', s, re.S).group(1)
    txt = lambda x: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<script.*?</script>', '', x, flags=re.S)))).strip()
    return {
      'title': re.findall(r'<title>(.*?)</title>', head, re.S),
      'meta': sorted(m for m in re.findall(r'<meta (?:name|property)="([^"]+)" content="([^"]*)"', head)),
      'links': sorted(l for l in re.findall(r'<link rel="([^"]+)" href="([^"]+)"', head) if l[0] in ('canonical', 'icon', 'apple-touch-icon', 'alternate')),
      'jsonld': [json.loads(x) for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)],
      'gtag_config': re.findall(r"gtag\('config'[^)]*\)", s),
      'h1': [txt(h) for h in re.findall(r'<h1[^>]*>(.*?)</h1>', s, re.S)],
      'main_text': txt(main),
      'images': sorted(re.findall(r'<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"', main)),
      'main_links': sorted(set(re.findall(r'href="([^"]+)"', main))),
    }
ok = True
for p in sys.argv[1:]:
    live = fix_text(p, subprocess.check_output(['git', '-C', ROOT, 'show', 'origin/main:' + p]).decode('utf-8'))
    new = open(os.path.join(ROOT, p), encoding='utf-8').read()
    L, N = parts(live), parts(new)
    diffs = [k for k in L if L[k] != N[k]]
    print(('SAME ' if not diffs else 'DIFF ') + p + ('' if not diffs else '  -> ' + ', '.join(diffs)))
    for k in diffs:
        if k == 'main_text':
            a, b = L[k], N[k]; i = next((n for n in range(min(len(a), len(b))) if a[n] != b[n]), min(len(a), len(b)))
            print('    live:', a[max(0, i-60):i+80]); print('    new :', b[max(0, i-60):i+80])
        elif k != 'jsonld': print('    live:', str(L[k])[:300]); print('    new :', str(N[k])[:300])
        else: print('    structured data differs')
    ok = ok and not diffs
sys.exit(0 if ok else 1)
