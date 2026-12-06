# The dishes that are not on stall_sheet.png, drawn in its style: every part is its own layer with a soft
# top-left light, a darker bottom-right edge and a warm outline in a darker tone of its own colour.
# Adds to FOOD (see foodframes.py).
def _L(w, h): return G(w, h)
def _e(g, cx, cy, rx, ry, c, keep=None):
    for y in range(g.h):
        for x in range(g.w):
            if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1 and (keep is None or keep(x, y)): g.set(x, y, c)
def _fin(g, lt=.32, dk=.18, t=.68):
    g.shade(lt, dk); g.outline(t=t); return g
def _comp(*ls):
    w, h = ls[0].w, ls[0].h; g = G(w, h)
    for l in ls:
        for y in range(h):
            for x in range(w):
                if l.p[y][x] is not None: g.p[y][x] = l.p[y][x]
    ys = [y for y in range(h) if any(g.p[y])]; xs = [x for x in range(w) if any(g.p[y][x] for y in range(h))]
    t = G(xs[-1] - xs[0] + 1, ys[-1] - ys[0] + 1)
    for y in ys:
        for x in xs: t.p[y - ys[0]][x - xs[0]] = g.p[y][x]
    return t.out()
def _dots(g, pts, c):
    for x, y in pts: g.set(x, y, c)
_W, _H = 30, 24
# ---- bowls ----
def _bowl(body='#f4ede6', band=None, inner='#d9cfc6', soup='#f0c890', cy=10, rx=13.5, depth=10):
    b = _L(_W, _H); cx = _W / 2
    _e(b, cx, cy - 1, rx, depth + 1, body, lambda x, y: y >= cy)
    _e(b, cx, cy, rx, 5, body)
    if band:
        for y in range(int(cy) + 5, int(cy) + 7):
            for x in range(_W):
                if b.p[y][x]: b.p[y][x] = H(band)
    b.rect(int(cx) - 5, int(cy + depth) - 1, 10, 2, mix(H(body), DARK, .15))
    _fin(b)
    _e(b, cx, cy, rx - 1.2, 4.3, inner)
    s = _L(_W, _H); _e(s, cx, cy + .8, rx - 1.9, 3.7, soup); s.shade(.25, 0)
    return b, s, cx, cy
def _noodles(l, cx, cy, c, n=5, w=9):
    for i in range(n):
        y = int(cy) - 1 + (i % 3)
        for x in range(int(cx - w / 2) + i % 2, int(cx + w / 2), 2): l.set(x, y, c); l.set(x + 1, y + (x // 2 % 2) - 0, c)
def _slice(l, x, y, w, c):
    for i in range(w): l.set(x + i, y, c); l.set(x + i, y + 1, c)
    return l
def _herb(l, pts, c='#7cb85a'):
    for x, y in pts: l.set(x, y, c); l.set(x + 1, y - 1, mix(H(c), LIGHT, .3))

def _shrimp(l, x, y):
    l.rows(x, y, ['.ooo', 'oOOo', 'oo..'], {'o': '#f2895a', 'O': '#ffd9c2'})
def _egg(l, x, y):
    _e(l, x, y, 2.4, 1.9, '#fffaf2'); _e(l, x + .3, y + .2, 1.2, 1, '#f6b93b')
def _top(*ls):
    for l in ls: _fin(l, .32, .15, .5)
    return ls

def pho():
    b, s, cx, cy = _bowl('#f6f1ea', '#8fb6d8', soup='#e8bf86')
    n = _L(_W, _H); _e(n, cx - 3, cy + .5, 6, 2.6, '#fbf3e4')
    for x in range(8, 18, 2): n.set(x, int(cy), '#efe0c8')
    _fin(n, .3, .12)
    m = _L(_W, _H); m.rows(14, int(cy) - 2, ['.mmmm.', 'mMmmmm', 'mmmmM.'], {'m': '#b4685a', 'M': '#d89a88'})
    m2 = _L(_W, _H); m2.rows(18, int(cy) - 1, ['.mmmm', 'mmMmm', 'mmmm.'], {'m': '#a65a4c', 'M': '#d08a7a'})
    li = _L(_W, _H); _e(li, 22.5, cy - 2, 2.6, 2, '#a9d46a'); li.set(22, int(cy) - 2, '#e6f6c0')
    h = _L(_W, _H); _herb(h, [(8, int(cy) - 2), (11, int(cy) + 2), (17, int(cy) + 2), (12, int(cy) - 2)])
    _top(m, m2, li)
    return _comp(b, s, n, m, m2, li, h)
def bun_bo():
    b, s, cx, cy = _bowl('#f6f1ea', '#e7a1a1', soup='#e0743e')
    n = _L(_W, _H); _e(n, cx + 3, cy + .5, 6, 2.4, '#fbf1e2')
    for x in range(13, 23, 2): n.set(x, int(cy) + 1, '#efdcc6')
    _fin(n, .3, .1)
    m = _L(_W, _H); m.rows(7, int(cy) - 2, ['.mmmm', 'mMmmm', 'mmmm.'], {'m': '#94503e', 'M': '#c07a64'})
    g = _L(_W, _H); _e(g, 12, cy + 1, 2, 1.5, '#f3d9c4'); g.set(11, int(cy) + 1, '#c99a80')
    c = _L(_W, _H); _dots(c, [(19, int(cy) - 1), (21, int(cy) - 2), (22, int(cy))], '#d33a2c')
    h = _L(_W, _H); _herb(h, [(16, int(cy) - 2), (8, int(cy) + 2), (23, int(cy) + 2)])
    _top(m, g)
    return _comp(b, s, n, m, g, c, h)
def hu_tieu():
    b, s, cx, cy = _bowl('#f6f1ea', '#c9a6d8', soup='#efd2a2')
    n = _L(_W, _H); _e(n, cx, cy + .6, 8, 2.6, '#fdf6ea')
    for x in range(9, 22, 2): n.set(x, int(cy) + 1, '#efe2cc')
    _fin(n, .3, .12)
    sh = _L(_W, _H); _shrimp(sh, 7, int(cy) - 2); _shrimp(sh, 19, int(cy) - 2)
    m = _L(_W, _H); m.rows(12, int(cy) - 2, ['.pppp', 'pPppp', 'pppp.'], {'p': '#e2b49a', 'P': '#f4d6c4'})
    e = _L(_W, _H); _egg(e, 15, cy + 2)
    h = _L(_W, _H); _herb(h, [(11, int(cy) + 2), (20, int(cy) + 2), (9, int(cy) + 1)])
    _top(sh, m, e)
    return _comp(b, s, n, sh, m, e, h)
def banh_canh():
    b, s, cx, cy = _bowl('#ece6df', '#d6b48a', soup='#f2dcb2')
    n = _L(_W, _H)
    for i, y in enumerate((int(cy) - 1, int(cy) + 1, int(cy) + 3)):
        for x in range(7 + i, 23 - i, 3): n.rect(x, y, 2, 1, '#fffaf0'); n.set(x + 1, y - 1, '#fffaf0')
    e = _L(_W, _H); _egg(e, 19.5, cy - 1.5)
    cr = _L(_W, _H); cr.rows(8, int(cy) - 3, ['.cc.', 'cCcc', 'cccc', '.cc.'], {'c': '#ee7d50', 'C': '#ffc29a'})
    h = _L(_W, _H); _herb(h, [(14, int(cy) - 2), (23, int(cy) + 1), (13, int(cy) + 2)])
    _top(e, cr)
    return _comp(b, s, n, e, cr, h)
def bun_rieu():
    b, s, cx, cy = _bowl('#f6f1ea', '#e7a1a1', soup='#e8603a')
    r = _L(_W, _H); _e(r, 11, cy - .5, 4.5, 2.4, '#c98250'); _dots(r, [(9, int(cy) - 1), (12, int(cy)), (10, int(cy) + 1)], '#e6a86e')
    t = _L(_W, _H); _e(t, 19, cy - 1, 2.6, 2, '#ef4a3a'); _e(t, 21, cy + 2, 2, 1.5, '#ef4a3a'); _dots(t, [(18, int(cy) - 2), (20, int(cy) + 1)], '#ff9f8c')
    tf = _L(_W, _H); tf.rect(14, int(cy) + 1, 3, 2, '#f5c95e'); tf.rect(7, int(cy) + 2, 2, 2, '#f5c95e')
    h = _L(_W, _H); _herb(h, [(15, int(cy) - 2), (23, int(cy) - 1), (11, int(cy) + 3)])
    _top(r, t, tf)
    return _comp(b, s, r, t, tf, h)
def mi_quang():
    b, s, cx, cy = _bowl('#f6f1ea', '#8fc49a', soup='#e9a64a')
    n = _L(_W, _H); _e(n, cx - 1, cy + .6, 7, 2.6, '#f7d77a')
    for x in range(9, 21, 2): n.set(x, int(cy) + 1, '#e2b048')
    _fin(n, .3, .15)
    cr = _L(_W, _H); _e(cr, 21, cy - 2, 5, 4.5, '#efd59c', lambda x, y: y <= cy - 1)
    _dots(cr, [(18, int(cy) - 3), (20, int(cy) - 2), (21, int(cy) - 4), (22, int(cy) - 2), (23, int(cy) - 3), (19, int(cy) - 5), (24, int(cy) - 2), (17, int(cy) - 2)], '#a88a6a'); _fin(cr, .32, .15, .5)
    sh = _L(_W, _H); _shrimp(sh, 8, int(cy) - 2)
    e = _L(_W, _H); _egg(e, 14, cy - 1)
    p = _L(_W, _H); _dots(p, [(11, int(cy) + 2), (16, int(cy) + 2), (13, int(cy) + 3), (18, int(cy) + 1)], '#b8783e')
    h = _L(_W, _H); _herb(h, [(9, int(cy) + 2), (17, int(cy) + 3)])
    _top(sh, e)
    return _comp(b, s, n, cr, sh, e, p, h)
def bun_cha():
    b, s, cx, cy = _bowl('#f6f1ea', '#8fb6d8', soup='#efb878')
    m = _L(_W, _H)
    for x, y in ((10, cy - .5), (15, cy - 1.5), (20, cy - .5), (13, cy + 2)): _e(m, x, y, 2.6, 2, '#8a4a30')
    for x, y in ((9, cy - 1), (14, cy - 2), (19, cy - 1), (12, cy + 1.5)): m.set(int(x), int(y), '#c07a52')
    ca = _L(_W, _H); _e(ca, 18.5, cy + 2.2, 1.7, 1.3, '#f39a3a'); _e(ca, 7.5, cy + 1.5, 1.5, 1.2, '#f39a3a')
    h = _L(_W, _H); _herb(h, [(22, int(cy) + 1), (16, int(cy) + 3), (9, int(cy) - 2)])
    _top(m, ca)
    return _comp(b, s, m, ca, h)
def lau():
    p = _L(_W, _H); cx, cy = _W / 2, 11
    _e(p, cx, cy, 12.5, 9, '#6d6a73', lambda x, y: y >= cy)
    p.rect(1, int(cy) + 1, 3, 2, '#6d6a73'); p.rect(_W - 4, int(cy) + 1, 3, 2, '#6d6a73')
    _e(p, cx, cy, 12.5, 5, '#8c8994'); _fin(p, .3, .25)
    _e(p, cx, cy, 11.5, 4.2, '#4e4b54')
    s = _L(_W, _H); _e(s, cx, cy + .6, 10.5, 3.4, '#e0502e'); s.shade(.3, 0)
    v = _L(_W, _H); _e(v, 9.5, cy - .5, 3, 2, '#7cc25a'); _e(v, 20, cy, 2.6, 1.8, '#f4e2b8'); v.set(9, int(cy) - 1, '#c4ec9e')
    m = _L(_W, _H); m.rows(13, int(cy) - 1, ['.mmmm', 'mMmmm', 'mmmm.'], {'m': '#e88a7a', 'M': '#ffc3b6'})
    mu = _L(_W, _H); _e(mu, 16, cy + 2.4, 2, 1.3, '#a6744e')
    _top(v, m, mu)
    st = _L(_W, _H); _dots(st, [(9, 4), (10, 3), (9, 2), (10, 1), (15, 5), (16, 4), (15, 3), (16, 2), (21, 4), (22, 3), (21, 2)], '#fffdfb')
    return _comp(p, s, v, m, mu, st)

# ---- plates ----
def _plate(c='#fbf6f0', rim='#e9dfd6', cy=14, rx=14, ry=5.5):
    p = _L(_W, _H); cx = _W / 2
    _e(p, cx, cy + 1, rx, ry, mix(H(c), DARK, .12)); _e(p, cx, cy, rx, ry, c); _fin(p, .25, .1)
    _e(p, cx, cy, rx - 3, ry - 2, rim); _e(p, cx, cy - .4, rx - 3.5, ry - 2.3, c)
    return p, cx, cy
def com_tam():
    p, cx, cy = _plate()
    r = _L(_W, _H); _e(r, 10, cy - 2, 6, 4, '#fffaf0'); _dots(r, [(8, int(cy) - 4), (11, int(cy) - 3), (9, int(cy) - 1), (13, int(cy) - 2)], '#efe4d0')
    m = _L(_W, _H); _e(m, 19, cy - 1, 5.5, 3, '#a8562e'); _dots(m, [(16, int(cy) - 2), (18, int(cy) - 1), (20, int(cy) - 2), (22, int(cy) - 1)], '#7a3a20'); _dots(m, [(17, int(cy) - 3), (19, int(cy) - 3)], '#d48a52')
    e = _L(_W, _H); _e(e, 13, cy + 2, 3.5, 2, '#fffcf6'); _e(e, 13.5, cy + 1.8, 1.4, 1.1, '#f6b02e')
    cu = _L(_W, _H); _e(cu, 22, cy + 2.5, 1.8, 1.2, '#9ccd6a'); _e(cu, 6.5, cy + 1, 1.6, 1.1, '#9ccd6a'); cu.set(22, int(cy) + 2, '#e4f4c8'); cu.set(6, int(cy) + 1, '#e4f4c8')
    _top(r, m, e, cu)
    return _comp(p, r, m, e, cu)
def com_ga():
    p, cx, cy = _plate()
    r = _L(_W, _H); _e(r, 10, cy - 2, 6, 4, '#f7d16a'); _dots(r, [(8, int(cy) - 4), (11, int(cy) - 3), (9, int(cy) - 1), (13, int(cy) - 2)], '#fbe39a')
    m = _L(_W, _H); _e(m, 19, cy - 1, 4.5, 3.2, '#e08a3a'); m.rect(22, int(cy) - 5, 2, 3, '#f6ead8'); m.set(24, int(cy) - 6, '#f6ead8'); m.set(22, int(cy) - 6, '#f6ead8')
    _dots(m, [(17, int(cy) - 2), (18, int(cy) - 3)], '#f6b46a')
    h = _L(_W, _H); _herb(h, [(13, int(cy) + 2), (16, int(cy) + 3), (8, int(cy) + 2)])
    cu = _L(_W, _H); _e(cu, 21.5, cy + 2.5, 1.8, 1.2, '#9ccd6a')
    _top(r, m, cu)
    return _comp(p, r, m, cu, h)
def com_rang():
    p, cx, cy = _plate()
    r = _L(_W, _H); _e(r, cx, cy - 2, 9, 4.5, '#f2cf7a')
    import random; R = random.Random(3)
    for _ in range(26):
        x, y = R.randint(7, 22), R.randint(int(cy) - 5, int(cy) + 1)
        if r.get(x, y): r.set(x, y, R.choice(['#fbe5a8', '#e8b45a', '#6fbf4a', '#f08a3a', '#e85a5a']))
    _top(r)
    return _comp(p, r)
def com_bo():
    p, cx, cy = _plate()
    r = _L(_W, _H); _e(r, 10, cy - 2, 6, 4, '#fffaf0'); _dots(r, [(8, int(cy) - 4), (11, int(cy) - 3), (9, int(cy) - 1)], '#efe4d0')
    m = _L(_W, _H); m.rows(14, int(cy) - 4, ['..bbbb..', '.bBbbbbb', 'bbbbbBbb', 'bbBbbbb.', '.bbbbb..'], {'b': '#7e3e2a', 'B': '#b8664a'})
    o = _L(_W, _H); _dots(o, [(16, int(cy) - 4), (21, int(cy) - 2), (18, int(cy))], '#f4e6f0')
    h = _L(_W, _H); _herb(h, [(15, int(cy) + 2), (20, int(cy) + 2), (12, int(cy) + 2), (23, int(cy) - 1)])
    _top(r, m)
    return _comp(p, r, m, o, h)
def ca_ri():
    b, s, cx, cy = _bowl('#f4ede6', '#e8c46a', soup='#e9932e')
    c = _L(_W, _H)
    for x, y, col in ((10, cy, '#f6d77a'), (16, cy - 1, '#f6d77a'), (20, cy + 1, '#f08a3a'), (13, cy + 2, '#a8562e')):
        _e(c, x, y, 2.2, 1.6, col)
    h = _L(_W, _H); _herb(h, [(18, int(cy) - 2), (8, int(cy) + 2)])
    br = _L(_W, _H); br.rows(19, int(cy) - 7, ['....bb', '...bBb', '..bBb.', '.bBb..', 'bbb...'], {'b': '#d9954a', 'B': '#f4cf8a'})
    _top(c, br)
    return _comp(b, s, br, c, h)
def xoi():
    p = _L(_W, _H); cx, cy = _W / 2, 14
    _e(p, cx, cy, 13.5, 6, '#5fae4a'); _fin(p, .3, .2)
    for x in range(4, 26, 3): p.set(x, int(cy) + (x % 2), '#4a9038')
    r = _L(_W, _H); _e(r, cx, cy - 2, 8.5, 5, '#fff6e2')
    for x, y in ((11, cy - 5), (15, cy - 6), (18, cy - 4), (13, cy - 3), (17, cy - 2)): _e(r, x, y, 2, 1.4, '#f4c43a')
    _dots(r, [(9, int(cy) - 1), (12, int(cy) + 1), (16, int(cy)), (19, int(cy) - 1), (14, int(cy) - 1)], '#b8683a')
    _top(r)
    return _comp(p, r)
def bibimbap():
    b = _L(_W, _H); cx, cy = _W / 2, 10
    _e(b, cx, cy - 1, 13.5, 11, '#4a4450', lambda x, y: y >= cy); _e(b, cx, cy, 13.5, 5, '#5e5866'); _fin(b, .3, .25)
    _e(b, cx, cy, 12.3, 4.3, '#3a3540')
    s = _L(_W, _H); _e(s, cx, cy + .6, 11.5, 3.7, '#fff6e6')
    for i, (col, x0, x1, y0, y1) in enumerate((('#f29a5a', 4, 10, -3, 0), ('#8ccc6a', 9, 15, -4, -1), ('#b0704e', 18, 25, -3, 0), ('#f4e08a', 4, 10, 1, 4), ('#ec7a7a', 19, 26, 1, 4), ('#a888c8', 14, 19, 2, 5))):
        for y in range(int(cy) + y0, int(cy) + y1):
            for x in range(x0, x1):
                if s.get(x, y): s.set(x, y, col)
    e = _L(_W, _H); _e(e, 15, cy, 3.6, 2.3, '#fffcf6'); _e(e, 15.5, cy - .2, 1.6, 1.2, '#f6a51e')
    _top(e)
    return _comp(b, s, e)

# ---- street food ----
def banh_mi():
    b = _L(_W, _H)
    for i in range(17): _e(b, 6 + i, 16 - i * .5, 3.4, 3.2, '#e9a04e')
    _fin(b, .35, .2)
    f = _L(_W, _H)
    for i in range(15):
        x, y = 7 + i, 13.5 - i * .5
        f.set(int(x), int(y), '#7cc25a' if i % 4 < 2 else '#f06a5a'); f.set(int(x), int(y) + 1, '#c8744e' if i % 3 else '#f6e6b8')
    _top(f)
    for i in range(3): b.set(10 + i * 5, int(16 - (4 + i * 5) * .5) + 2, '#f6cc8a'); b.set(11 + i * 5, int(16 - (5 + i * 5) * .5) + 2, '#f6cc8a')
    return _comp(b, f)
def banh_xeo():
    p, cx, cy = _plate()
    c = _L(_W, _H); _e(c, cx, cy, 11, 6, '#f2c240', lambda x, y: y <= cy + 1); _e(c, cx, cy + 1, 11, 2, '#f2c240')
    for x in range(6, 25, 3): c.set(x, int(cy) - 2 + x % 2, '#d89a28')
    _fin(c, .4, .2, .5)
    f = _L(_W, _H); _shrimp(f, 10, int(cy) - 1); _shrimp(f, 17, int(cy) - 2); _dots(f, [(15, int(cy) + 1), (21, int(cy)), (8, int(cy) + 1)], '#f6e6b8')
    h = _L(_W, _H); _e(h, 23, cy - 4, 3, 2, '#8cd06a'); h.set(23, int(cy) - 5, '#c8f0a8'); _top(h)
    return _comp(p, c, f, h)
def nem_ran():
    p, cx, cy = _plate()
    ls = [p]
    for x, y in ((6, cy - 3), (9, cy - .5), (12, cy + 2)):
        r = _L(_W, _H)
        for k in range(11): _e(r, x + k, y - k * .3, 1.8, 1.8, '#d98a3a')
        _fin(r, .35, .22, .62)
        for k in range(1, 11, 3): r.set(int(x + k), int(y - k * .3) - 1, '#f6c88a')
        ls.append(r)
    h = _L(_W, _H); _e(h, 23.5, cy + 1.5, 2.5, 1.8, '#8cd06a'); h.set(23, int(cy) + 1, '#c8f0a8'); _top(h); ls.append(h)
    return _comp(*ls)
def goi_cuon():
    p, cx, cy = _plate()
    r = _L(_W, _H)
    for x0 in (9, 17):
        _e(r, x0, cy - 2, 3.4, 5, '#f4efe8')
    _fin(r, .3, .1, .45)
    for x0 in (9, 17):
        _dots(r, [(x0 - 1, int(cy) - 3), (x0, int(cy) - 4), (x0 + 1, int(cy) - 3)], '#f39a7a')
        _dots(r, [(x0 - 1, int(cy) - 1), (x0 + 1, int(cy)), (x0, int(cy) - 5), (x0 - 2, int(cy) - 2)], '#8cd06a')
        r.set(x0, int(cy) - 1, '#fbfaf8'); r.set(x0 - 2, int(cy) - 5, '#fffefc')
    s = _L(_W, _H); _e(s, 23, cy + 2, 2.6, 1.6, '#f6eee0'); _e(s, 23, cy + 1.8, 1.8, 1, '#a8622e'); _top(s)
    return _comp(p, r, s)
def banh_bao():
    b = _L(_W, _H); cx = 15
    _e(b, cx, 15, 10, 9, '#fff9f0', lambda x, y: y <= 17); _e(b, cx, 17, 10, 2.6, '#fff9f0'); _fin(b, .3, .14, .55)
    for x, y in ((12, 8), (13, 7), (15, 7), (17, 7), (18, 8), (14, 9), (16, 9)): b.set(x, y, '#ecdfcc')
    b.set(15, 8, '#f07a7a')
    pa = _L(_W, _H); pa.rect(4, 19, 22, 2, '#f2e4bf'); _fin(pa, .3, .2, .5)
    return _comp(pa, b)
def xien():
    st = _L(_W, _H)
    for k, x0 in enumerate((8, 15, 22)):
        for y in range(3, 22): st.set(x0 - (y - 3) // 7, y, '#d9b07a')
    st.outline(t=.6)
    f = _L(_W, _H)
    cols = (('#e06a4a', '#e06a4a', '#e06a4a'), ('#f2c26a', '#f2c26a', '#f2c26a'), ('#b8582e', '#f6eee0', '#b8582e'))
    for k, x0 in enumerate((8, 15, 22)):
        for j, y in enumerate((5, 9, 13)):
            _e(f, x0 - (y - 3) / 7 + .5, y + .5, 2.4 if k != 1 else 2.0, 1.9, cols[k][j])
    _fin(f, .35, .2, .6)
    _dots(f, [(7, 4), (6, 8), (14, 4), (13, 8), (21, 4), (20, 8)], '#fff2e6')
    return _comp(st, f)
def ngo_nuong():
    c = _L(_W, _H)
    for i in range(15): _e(c, 9 + i, 16 - i * .6, 3.4, 3.4, '#f3c63e')
    _fin(c, .3, .2, .6)
    for y in range(c.h):
        for x in range(c.w):
            if c.p[y][x] == H('#f3c63e'):
                if (x + 2 * y) % 4 == 0: c.p[y][x] = H('#d9a22c')
                elif (x * 3 + y) % 7 == 0: c.p[y][x] = H('#a8641e')
    h = _L(_W, _H)
    for i in range(7): _e(h, 9 - i * .9, 17 + i * .4, 3 - i * .2, 2.4, '#9cc85a')
    _fin(h, .3, .2, .55)
    for i in range(5): h.set(8 - i, 17 + i // 2, '#cde89a')
    return _comp(c, h)
def khoai_lang():
    k = _L(_W, _H)
    for i in range(23): _e(k, 4 + i, 14 + (i - 11) ** 2 * .012, .8 + 4.6 * math.sin(math.pi * (i + 1) / 24), .8 + 4.6 * math.sin(math.pi * (i + 1) / 24), '#8a4a6a')
    _fin(k, .3, .25, .6)
    o = _L(_W, _H)
    for i in range(15): _e(o, 8 + i, 12.5, 2.6 * math.sin(math.pi * (i + 1) / 16) + .6, 2.4 * math.sin(math.pi * (i + 1) / 16) + .5, '#f6c23e')
    _fin(o, .25, .1, .45)
    _dots(o, [(10, 12), (13, 11), (17, 12), (20, 12), (15, 13)], '#fbe48a'); _dots(o, [(12, 13), (18, 11)], '#e8a22e')
    st = _L(_W, _H); _dots(st, [(11, 6), (12, 5), (11, 4), (12, 3), (16, 5), (17, 4), (16, 3), (20, 6), (21, 5), (20, 4)], '#fffdfb')
    return _comp(k, o, st)
def _board():
    b = _L(_W, _H); b.rect(2, 13, 26, 5, '#c98a52'); b.rect(4, 18, 3, 2, '#a86a3a'); b.rect(23, 18, 3, 2, '#a86a3a'); _fin(b, .3, .2, .6)
    for x in range(4, 27, 5): b.set(x, 15, '#b8783e')
    return b
def sushi():
    b = _board(); ls = [b]
    for x0, fish, band in ((5, '#f6895a', None), (15, '#e8505a', '#2f3a34')):
        r = _L(_W, _H); _e(r, x0 + 4.5, 12, 5, 2.6, '#fffaf0'); _fin(r, .25, .12, .5)
        f = _L(_W, _H); _e(f, x0 + 4.5, 10, 5.4, 2.3, fish)
        for k in range(3): f.set(x0 + 2 + k * 2, 10 + (k % 2) - 1, mix(H(fish), LIGHT, .5))
        _fin(f, .35, .15, .55)
        ls += [r, f]
        if band:
            bb = _L(_W, _H); bb.rect(x0 + 3, 8, 3, 6, band); _fin(bb, .2, .1, .5); ls.append(bb)
    w = _L(_W, _H); _e(w, 26, 12, 1.6, 1.3, '#9ccd5a'); _top(w); ls.append(w)
    return _comp(*ls)
def takoyaki():
    t = _L(_W, _H); t.rows(2, 12, ['bbbbbbbbbbbbbbbbbbbbbbbbbb', '.bbbbbbbbbbbbbbbbbbbbbbbb.', '..bbbbbbbbbbbbbbbbbbbbbb..', '...bbbbbbbbbbbbbbbbbbbb...', '....bbbbbbbbbbbbbbbbbb....', '.....bbbbbbbbbbbbbbbb.....'], {'b': '#e8c28a'}); _fin(t, .3, .2, .6)
    ls = [t]
    for x, y in ((8, 11), (15, 10), (22, 11), (11.5, 13), (18.5, 13)):
        b = _L(_W, _H); _e(b, x, y, 3.3, 3, '#c97a3a'); _fin(b, .3, .2, .6)
        b.set(int(x) - 1, int(y) - 2, '#f2b878'); ls.append(b)
    s = _L(_W, _H)
    for x, y in ((8, 9), (15, 8), (22, 9), (11, 11), (18, 11)):
        s.rect(x - 2, y, 4, 1, '#6a3a24'); s.set(x - 1 + (x % 2), y + 1, '#fffaf0'); s.set(x + 1, y, '#fffaf0')
    _dots(s, [(9, 9), (16, 8), (21, 10), (12, 12), (19, 11)], '#7cc25a')
    ls.append(s)
    return _comp(*ls)
def tteok():
    p, cx, cy = _plate(); ls = [p]
    sa = _L(_W, _H); _e(sa, cx, cy - .5, 10.5, 4.2, '#d8452a'); sa.shade(.25, 0); ls.append(sa)
    for x, y in ((8, cy - 2.5), (13, cy - 3.5), (18.5, cy - 2.5), (10.5, cy + .5), (16, cy), (21, cy + .5)):
        r = _L(_W, _H); _e(r, x, y, 2.8, 1.3, '#f2927a'); _fin(r, .45, .2, .55); ls.append(r)
    h = _L(_W, _H); _dots(h, [(12, int(cy) + 2), (19, int(cy) - 1), (8, int(cy)), (15, int(cy) - 2), (23, int(cy) - 1)], '#f3ead0'); _herb(h, [(14, int(cy) + 2), (20, int(cy) + 2)]); ls.append(h)
    return _comp(*ls)
def kimbap():
    p, cx, cy = _plate(); ls = [p]
    for x, y in ((8, cy - 2), (15, cy - 3), (22, cy - 2), (11.5, cy + 1), (18.5, cy + 1)):
        r = _L(_W, _H); _e(r, x, y, 3.4, 2.6, '#2f3a34'); _e(r, x, y, 2.6, 1.9, '#fffaf0'); _fin(r, .2, .1, .55)
        r.set(int(x) - 1, int(y), '#f6c23e'); r.set(int(x), int(y) - 1, '#7cc25a'); r.set(int(x) + 1, int(y), '#f08a3a'); r.set(int(x), int(y), '#e86a7a')
        ls.append(r)
    return _comp(*ls)
def gyoza():
    p, cx, cy = _plate(); ls = [p]
    for x in (9, 15, 21):
        g = _L(_W, _H); _e(g, x, cy - 1, 3.6, 4, '#fbf1dc', lambda X, Y: Y <= cy + 1); _e(g, x, cy + 1, 3.6, 1.6, '#e0a058')
        _fin(g, .3, .15, .55)
        for k in range(-2, 3, 2): g.set(x + k, int(cy) - 4 + abs(k) // 2, '#e6d8bc')
        ls.append(g)
    s = _L(_W, _H); _e(s, 24.5, cy + 2.5, 2, 1.3, '#6a3a24'); _top(s); ls.append(s)
    return _comp(*ls)
def spaghetti():
    p, cx, cy = _plate(); ls = [p]
    n = _L(_W, _H); _e(n, cx, cy - 1, 9.5, 4.5, '#f5d27a')
    for y in range(int(cy) - 5, int(cy) + 4):
        for x in range(5, 26):
            if n.get(x, y) and (x + y * 2) % 5 == 0: n.set(x, y, '#e0b050')
    _fin(n, .3, .15, .55); ls.append(n)
    s = _L(_W, _H); _e(s, cx, cy - 2.5, 5.5, 2.4, '#d8452a'); _fin(s, .3, .15, .5); ls.append(s)
    for x, y in ((12.5, cy - 2.5), (17.5, cy - 2)):
        m = _L(_W, _H); _e(m, x, y, 2, 1.8, '#8a4a30'); _fin(m, .35, .2, .55); ls.append(m)
    h = _L(_W, _H); _herb(h, [(15, int(cy) - 5), (10, int(cy) - 1)], '#5aa848'); ls.append(h)
    return _comp(*ls)
def steak():
    p, cx, cy = _plate(); ls = [p]
    m = _L(_W, _H); _e(m, 12, cy - 1, 7.5, 4, '#8a4028'); _fin(m, .3, .2, .6)
    for k in range(3):
        for i in range(5): m.set(8 + k * 3 + i, int(cy) - 3 + i // 2 - (0), '#5a2818') if m.get(8 + k * 3 + i, int(cy) - 3 + i // 2) else None
    ls.append(m)
    br = _L(_W, _H); _e(br, 21, cy - 2, 2.6, 2.2, '#4fa040'); _e(br, 23, cy - .5, 2.2, 2, '#5ab048'); br.rect(21, int(cy), 2, 2, '#8cc86a'); _fin(br, .35, .2, .55); ls.append(br)
    c = _L(_W, _H); _e(c, 20.5, cy + 2.5, 2.2, 1.4, '#f08a3a'); _e(c, 9, cy + 3.3, 2, 1.2, '#f6d77a'); _top(c); ls.append(c)
    return _comp(*ls)
def salad():
    b, s, cx, cy = _bowl('#f4f6f0', '#9cd07a', soup='#7cc25a')
    ls = [b, s]
    for x, y, c in ((9, cy - 1, '#8cd06a'), (14, cy - 2, '#a8dc7a'), (19, cy - 1, '#6fbf4a'), (11, cy + 1.5, '#9ad46a'), (18, cy + 1.5, '#8cd06a')):
        l = _L(_W, _H); _e(l, x, y, 3, 2, c); l.set(int(x), int(y), mix(H(c), LIGHT, .4)); _fin(l, .3, .15, .5); ls.append(l)
    for x, y in ((12, cy - 3), (20, cy + .5)):
        t = _L(_W, _H); _e(t, x, y, 1.9, 1.8, '#ef4a3a'); t.set(int(x) - 1, int(y) - 1, '#ffb0a0'); _fin(t, .3, .15, .5); ls.append(t)
    co = _L(_W, _H); _dots(co, [(16, int(cy)), (8, int(cy) + 1), (22, int(cy) - 2)], '#f6e07a'); _dots(co, [(15, int(cy) + 3), (10, int(cy) - 2)], '#f3f0e8'); ls.append(co)
    return _comp(*ls)
def hotdog():
    bk = _L(_W, _H); _e(bk, 15, 12, 11.5, 3.6, '#e09a52'); _fin(bk, .35, .2, .6)
    s = _L(_W, _H); _e(s, 15, 12.5, 13.2, 2.3, '#c84a3a'); _fin(s, .35, .2, .6); s.set(5, 12, '#f0907a'); s.set(6, 11, '#f0907a')
    for x in range(5, 25): s.set(x, 11 + (1 if (x // 2) % 2 else 0), '#f6d02e')
    fr = _L(_W, _H); _e(fr, 15, 14, 12, 3.6, '#eaa45a', lambda x, y: y >= 14); _fin(fr, .2, .2, .6)
    for x in range(6, 24): fr.set(x, 14, '#f6c98a') if fr.get(x, 14) else None
    return _comp(bk, s, fr)
def _glass(w=12, h=17, x0=9, y0=6, c='#eef6fa'):
    g = _L(_W, _H)
    for y in range(h):
        k = y * 1.5 / h
        for x in range(int(x0 + k), int(x0 + w - k)): g.set(x, y0 + y, c)
    return g
def che():
    g = _glass(12, 19, 9, 4); _fin(g, .4, .15, .6)
    lay = (('#fbf4e8', 0, 3), ('#f2d27a', 3, 7), ('#8ad06a', 7, 11), ('#a8503e', 11, 15), ('#fbe8d8', 15, 18))
    f = _L(_W, _H)
    for col, a, b in lay:
        for y in range(4 + a, 4 + b):
            for x in range(10, 20):
                if g.get(x, y) and g.get(x - 1, y) and g.get(x + 1, y): f.set(x, y, col)
    for x, y in ((11, 13), (14, 12), (17, 13), (12, 16), (16, 17)): f.set(x, y, '#c87060')
    for x, y in ((12, 5), (16, 6), (14, 4)): f.set(x, y, '#ffffff')
    sp = _L(_W, _H)
    for i in range(9): sp.set(19 + i // 3, 7 - i, '#c8c8d0')
    sp.rect(21, -1, 2, 2, '#c8c8d0'); _fin(sp, .3, .1, .5)
    return _comp(g, f, sp)
def kem():
    c = _L(_W, _H)
    for y in range(12, 24):
        hw = (24 - y) * .42
        for x in range(int(15 - hw), int(15 + hw) + 1): c.set(x, y, '#e2a55a')
    _fin(c, .3, .2, .6)
    for y in range(c.h):
        for x in range(c.w):
            if c.p[y][x] == H('#e2a55a') and ((x + y) % 4 == 0 or (x - y) % 4 == 0): c.p[y][x] = H('#c8843a')
    s1 = _L(_W, _H); _e(s1, 15, 11, 5.6, 4, '#fbe8d0'); _fin(s1, .35, .15, .55)
    s2 = _L(_W, _H); _e(s2, 15, 6.5, 4.6, 3.8, '#f4a4bc'); _fin(s2, .35, .15, .55)
    ch = _L(_W, _H); _e(ch, 15, 2.6, 1.6, 1.6, '#e8304a'); ch.set(15, 0, '#6a8a3a'); ch.set(14, 2, '#ff9aa8'); _fin(ch, .3, .2, .55)
    sp = _L(_W, _H); _dots(sp, [(12, 6), (17, 5), (14, 8), (13, 11), (17, 12), (16, 9)], '#ffffff'); _dots(sp, [(11, 12), (18, 10)], '#8a5a3a')
    return _comp(c, s1, s2, ch, sp)
def mochi():
    p, cx, cy = _plate('#f6eee8'); ls = [p]
    for x, y, c in ((9, cy - 2, '#f8c8d8'), (21, cy - 2, '#c8e8b0'), (15, cy, '#fbf6ee')):
        m = _L(_W, _H); _e(m, x, y, 4.4, 3.6, c); _fin(m, .4, .15, .5); m.set(int(x) - 2, int(y) - 2, '#ffffff'); ls.append(m)
    f = _L(_W, _H); _dots(f, [(14, int(cy)), (16, int(cy))], '#5a3a34'); _dots(f, [(13, int(cy) + 1), (17, int(cy) + 1)], '#f4a0a8'); ls.append(f)
    return _comp(*ls)
def fruit():
    p, cx, cy = _plate(); ls = [p]
    w = _L(_W, _H)
    for y in range(int(cy) - 9, int(cy) + 1):
        hw = (y - (cy - 9)) * .75
        for x in range(int(11 - hw), int(11 + hw) + 1): w.set(x, y, '#ef4a5a')
    for x in range(3, 20): w.set(x, int(cy) + 1, '#f4f2d8'); w.set(x, int(cy) + 2, '#5aa848')
    _fin(w, .3, .2, .6)
    _dots(w, [(10, int(cy) - 4), (12, int(cy) - 2), (8, int(cy) - 1), (11, int(cy) - 6), (14, int(cy) - 1)], '#3a2a2a')
    ls.append(w)
    gr = _L(_W, _H)
    for x, y in ((19, cy - 3), (22, cy - 3), (20.5, cy - .5), (23.5, cy - .5), (22, cy + 2)): _e(gr, x, y, 1.6, 1.6, '#9a6ad0')
    _fin(gr, .35, .2, .55); gr.set(21, int(cy) - 6, '#6a8a3a'); gr.set(21, int(cy) - 5, '#6a8a3a'); ls.append(gr)
    return _comp(*ls)
def ca_phe():
    g = _glass(12, 16, 9, 7); _fin(g, .4, .15, .6)
    f = _L(_W, _H)
    for y in range(9, 22):
        for x in range(10, 20):
            if g.get(x, y) and g.get(x - 1, y) and g.get(x + 1, y): f.set(x, y, '#6a3a22' if y < 17 else '#c8915a')
    for x, y in ((11, 10), (14, 11), (17, 10), (12, 13), (16, 14)): f.set(x, y, '#d8e8ee'); f.set(x + 1, y, '#a8c0c8')
    ph = _L(_W, _H); ph.rect(10, 3, 10, 4, '#c8c8d0'); ph.rect(9, 6, 12, 1, '#b0b0b8'); ph.rect(13, 1, 4, 2, '#d8d8e0'); _fin(ph, .4, .2, .6)
    return _comp(g, f, ph)
def tra_dao():
    g = _glass(12, 17, 9, 6); _fin(g, .4, .15, .6)
    f = _L(_W, _H)
    for y in range(9, 22):
        for x in range(10, 20):
            if g.get(x, y) and g.get(x - 1, y) and g.get(x + 1, y): f.set(x, y, '#f4a45a' if y > 12 else '#f8c07a')
    for x, y in ((12, 15), (16, 18)):
        _e(f, x + .5, y + .5, 2, 1.4, '#fbd8a8'); f.set(x, y, '#f8b090')
    for x, y in ((11, 10), (17, 11)): f.set(x, y, '#ffffff')
    d = _L(_W, _H); _e(d, 19.5, 5.5, 3, 2.4, '#f8a888', lambda x, y: y <= 6); d.rect(17, 5, 5, 2, '#fcc89a'); _fin(d, .35, .2, .55)
    st = _L(_W, _H)
    for i in range(9): st.set(13 - i // 3, 8 - i, '#7cc25a'); st.set(14 - i // 3, 8 - i, '#7cc25a')
    st.outline(t=.55)
    mi = _L(_W, _H); _e(mi, 11, 6.5, 2, 1.2, '#7cc25a'); _top(mi)
    return _comp(st, g, f, d, mi)
def nuoc_dua():
    c = _L(_W, _H); _e(c, 15, 14, 10, 8.5, '#7cbf4a'); _fin(c, .35, .2, .6)
    for y in range(c.h):
        for x in range(c.w):
            if c.p[y][x] == H('#7cbf4a') and (x * 2 + y) % 9 == 0: c.p[y][x] = H('#6aac3a')
    t = _L(_W, _H); _e(t, 15, 8, 6, 2.4, '#fbf6e6'); _e(t, 15, 8.3, 4.6, 1.6, '#e8f2d8'); _fin(t, .2, .1, .55)
    st = _L(_W, _H)
    for i in range(11): st.set(17 + i // 3, 8 - i, '#f48aa8'); st.set(18 + i // 3, 8 - i, '#f48aa8')
    for i in range(0, 11, 3): st.set(17 + i // 3, 8 - i, '#ffffff')
    st.outline(t=.55)
    fl = _L(_W, _H); fl.rows(7, 4, ['.p.', 'pyp', '.p.'], {'p': '#f8a8c8', 'y': '#f8d84a'}); _fin(fl, .3, .1, .5)
    return _comp(c, t, st, fl)
def tra_nong():
    sa = _L(_W, _H); _e(sa, 13, 20.5, 11.5, 2.4, '#f4eae0'); _fin(sa, .3, .15, .55)
    h = _L(_W, _H); _e(h, 21.5, 13.5, 3.4, 3.4, '#fbf6f0'); _fin(h, .3, .15, .6); _e(h, 21.5, 13.5, 1.6, 1.6, None) if False else None
    for y in range(12, 16):
        for x in range(21, 23): h.p[y][x] = None
    cu = _L(_W, _H); _e(cu, 13, 11, 7.5, 9, '#fbf6f0', lambda x, y: y >= 10); _e(cu, 13, 10, 7.5, 2.5, '#fbf6f0'); _fin(cu, .3, .15, .6)
    for x in range(5, 22): cu.set(x, 15, '#9cc8a8') if cu.get(x, 15) and cu.get(x - 1, 15) and cu.get(x + 1, 15) else None
    tea = _L(_W, _H); _e(tea, 13, 10.2, 6.4, 1.7, '#c8902e'); tea.set(10, 10, '#e8b860')
    lf = _L(_W, _H); lf.rows(11, 16, ['.gg', 'gGg', 'gg.'], {'g': '#7cb85a', 'G': '#b8e098'})
    st = _L(_W, _H); _dots(st, [(10, 6), (11, 5), (10, 4), (11, 3), (15, 7), (16, 6), (15, 5), (16, 4), (15, 3)], '#fffdfb')
    return _comp(sa, h, cu, tea, lf, st)
_DRAWN = [pho, bun_bo, hu_tieu, banh_canh, bun_rieu, mi_quang, bun_cha, lau, com_tam, com_ga, com_rang, com_bo, ca_ri, xoi, bibimbap,
          banh_mi, banh_xeo, nem_ran, goi_cuon, banh_bao, xien, ngo_nuong, khoai_lang, sushi, takoyaki, tteok, kimbap, gyoza,
          spaghetti, steak, salad, hotdog, che, kem, mochi, fruit, ca_phe, tra_dao, nuoc_dua, tra_nong]
for _f in _DRAWN:
    FOOD[_f.__name__.replace('_', '-')] = _f()
    del globals()[_f.__name__]
