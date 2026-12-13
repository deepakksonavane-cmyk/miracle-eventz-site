"""Fail if any held or removed public claim appears in a published page (run after every build)."""
import os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BANNED = [r'7\.5\s*lakh', r'₹\s*4\s*lakh', r'₹\s*7\.5', r'672\+', r'28\s+years', r'A competitor had quoted']
# Known, scheduled: page -> pattern, with the phase that fixes it
KNOWN = {('stories/index.html', r'28\s+years'): 'Phase 4: Stories hub H1 (D16), new wording for owner approval'}
bad = []; known = []
for d, dirs, files in os.walk(ROOT):
    dirs[:] = [x for x in dirs if x not in ('.git', 'node_modules') and not x.startswith('_')]
    for fn in files:
        if not fn.endswith(('.html', '.xml', '.json', '.js', '.txt')): continue
        p = os.path.join(d, fn); t = open(p, encoding='utf-8', errors='ignore').read()
        for b in BANNED:
            for m in re.finditer(b, t, re.I):
                rel = os.path.relpath(p, ROOT); row = (rel, b, t[max(0, m.start()-40):m.end()+20].replace('\n', ' '))
                (known if (rel, b) in KNOWN else bad).append(row)
for k in known: print('KNOWN (scheduled):', *k, '->', KNOWN[(k[0], k[1])])
for b in bad: print('HELD CLAIM:', *b)
print(f'{len(bad)} held claims found'); sys.exit(1 if bad else 0)
