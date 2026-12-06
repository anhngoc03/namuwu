# The second sheet (sheet2.png): the seller with the brown hat and green apron, on a dark background (~4px grid).
# The background is flooded away from the edges (threshold 3); her dark outline is close to it, so the bits of
# outline that went with the background are drawn back (_seal).
_s3 = _clear('sheet2.png', 3)
def _drop_bits(g, n=10):
    # remove the little sparkles drawn around a pose (pieces smaller than n pixels)
    seen = set()
    for y in range(g.h):
        for x in range(g.w):
            if g.p[y][x] is None or (x, y) in seen: continue
            st, part = [(x, y)], []; seen.add((x, y))
            while st:
                cx, cy = st.pop(); part.append((cx, cy))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        X, Y = cx + dx, cy + dy
                        if 0 <= X < g.w and 0 <= Y < g.h and g.p[Y][X] is not None and (X, Y) not in seen: seen.add((X, Y)); st.append((X, Y))
            if len(part) < n:
                for px_, py_ in part: g.p[py_][px_] = None
    return g
def _seal(g, dark=None):
    # an empty pixel touching a coloured (not outline-dark) pixel gets the outline colour: closes the gaps in the outline
    lum = lambda c: c[0] * .3 + c[1] * .59 + c[2] * .11
    cols = [c for r in g.p for c in r if c]
    dark = dark or min(cols, key=lum)
    src = [r[:] for r in g.p]
    for y in range(g.h):
        for x in range(g.w):
            if src[y][x] is not None: continue
            for X, Y in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= X < g.w and 0 <= Y < g.h and src[Y][X] is not None and lum(src[Y][X]) > 75:
                    g.p[y][x] = dark; break
    return g
def _trim(g):
    ys = [y for y in range(g.h) if any(g.p[y])]; xs = [x for x in range(g.w) if any(g.p[y][x] for y in range(g.h))]
    t = G(xs[-1] - xs[0] + 1, ys[-1] - ys[0] + 1)
    for y in ys:
        for x in xs: t.p[y - ys[0]][x - xs[0]] = g.p[y][x]
    return t
# ---- the seller: every pose on one canvas, feet on the same line, so swapping poses never makes her jump ----
_SELLER = {'seller': (573, 26, 704, 215), 'sellerTalk': (738, 26, 862, 215), 'sellerSmile': (1060, 222, 1192, 380), 'sellerBasket': (1232, 222, 1348, 380)}
# the two poses on the lower row are drawn smaller on the sheet: a finer grid brings them to her size
_sg = [_trim(_drop_bits(g, 40)) for g in _quant([_grid(_s3, b, 4.0 if b[1] < 100 else 3.3) for b in _SELLER.values()], 56)]
_sw, _sh = max(g.w for g in _sg) + 2, max(g.h for g in _sg) + 2
def _onto(g):
    c = G(_sw, _sh); ox = (_sw - g.w) // 2; oy = _sh - 1 - g.h
    for y in range(g.h):
        for x in range(g.w): c.p[y + oy][x + ox] = g.p[y][x]
    return c
for _k, _g in zip(_SELLER, _sg): OUT[_k] = _seal(_onto(_g)).out()
OUT['sellerBlush'] = OUT['seller']          # the ♥ beside her says the rest
