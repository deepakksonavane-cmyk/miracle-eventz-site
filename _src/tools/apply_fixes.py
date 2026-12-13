"""Apply owner-approved content fixes (content_fixes.json).
   apply_fixes.py --files      : apply to the static files in the repo (pages not yet on templates)
   fix_text(path, text)        : used by import_page.py so an imported page never brings old wording back
   Every 'old' string must be found exactly once, or the run stops."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FIXES = json.load(open(os.path.join(HERE, 'content_fixes.json'), encoding='utf-8'))
def fix_text(path, text, strict=True):
    for old, new in FIXES.get(path, []):
        n = text.count(old)
        if n == 1: text = text.replace(old, new)
        elif n == 0 and new in text: pass                      # already applied
        elif strict: raise SystemExit(f'{path}: expected 1 match, found {n}: {old[:70]!r}')
    return text
if __name__ == '__main__' and '--files' in sys.argv:
    for path in FIXES:
        if path.startswith('_'): continue
        f = os.path.join(ROOT, path); t = open(f, encoding='utf-8').read(); u = fix_text(path, t)
        if u != t: open(f, 'w', encoding='utf-8').write(u); print('fixed', path)
        else: print('unchanged', path)
