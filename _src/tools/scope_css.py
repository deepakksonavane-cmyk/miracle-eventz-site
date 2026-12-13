"""Scope a page's own stylesheet to its content area so it cannot restyle the shared header, footer or bar.
Drops rules for the page's old header, nav, footer, breadcrumb, skip link and bar (the shared templates replace them),
drops @font-face (fonts are shared), maps :root and body to #main, and prefixes every other selector with #main."""
import re
DROP = re.compile(r'^\s*(header\.site|nav\.top|footer|\.brand|\.crumbs|\.mbar|\.skip|html)\b')
def scope_selector(sel):
    out = []
    for s in sel.split(','):
        s = s.strip()
        if not s or DROP.match(s): continue
        if s in (':root', 'body', 'main', 'main#main'): out.append('#main'); continue
        s = re.sub(r'^(body|main)\s+', '', s)
        if s.startswith('.js '): out.append('.js #main ' + s[4:]); continue
        out.append('#main ' + s)
    return ','.join(out)
def scope(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        head = css[i:j].strip()
        depth, k = 1, j + 1
        while depth and k < n:
            depth += {'{': 1, '}': -1}.get(css[k], 0); k += 1
        body = css[j + 1:k - 1]
        if head.startswith('@font-face'): pass
        elif head.startswith('@keyframes'): out.append(f'{head}{{{body}}}')
        elif head.startswith('@media') or head.startswith('@supports'):
            inner = scope(body)
            if inner.strip(): out.append(f'{head}{{{inner}}}')
        else:
            sel = scope_selector(head)
            if sel: out.append(f'{sel}{{{body}}}')
        i = k
    return '\n'.join(out)
