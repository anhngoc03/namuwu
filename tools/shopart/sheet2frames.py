# The second sheet (sheet2.png): the seller with the brown hat and green apron, and more dishes, on a dark background.
# Same ~4px pixel grid; the background is flooded away from the edges (threshold 3, so dark bowls keep their sides).
# Runs after foodframes.py/drawfoods.py: its dishes take the place of the code-drawn ones with the same key.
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
_sw, _sh = max(g.w for g in _sg), max(g.h for g in _sg)
def _onto(g):
    c = G(_sw, _sh); ox = (_sw - g.w) // 2; oy = _sh - g.h
    for y in range(g.h):
        for x in range(g.w): c.p[y + oy][x + ox] = g.p[y][x]
    return c
for _k, _g in zip(_SELLER, _sg): OUT[_k] = _onto(_g).out()
OUT['sellerBlush'] = OUT['seller']          # the ♥ beside her says the rest
# ---- dishes ----
_FOODS2 = {
    'pho': (56, 424, 174, 513), 'pho-ga': (214, 423, 331, 512), 'bun-bo': (369, 429, 485, 512), 'bun-cha': (523, 422, 641, 513),
    'mi-quang': (678, 422, 795, 513), 'mi-xao': (984, 427, 1101, 512), 'com-tam': (1143, 452, 1289, 518), 'com-ga': (1346, 453, 1483, 518),
    'banh-mi': (43, 563, 178, 644), 'goi-cuon': (220, 565, 345, 646), 'nem-ran': (396, 570, 517, 639), 'banh-xeo': (564, 567, 695, 646),
    'banh-cuon': (739, 569, 864, 645), 'xoi': (910, 566, 1023, 646), 'com-rang': (1073, 570, 1198, 647), 'chao': (1243, 565, 1355, 647),
    'sup-miso': (1394, 571, 1478, 647),
    'takoyaki': (43, 698, 171, 778), 'banh-bao': (227, 698, 338, 776), 'ha-cao': (394, 704, 509, 776), 'xiu-mai': (574, 704, 671, 778),
    'banh-goi': (729, 702, 852, 776), 'banh-bot-loc': (900, 703, 1021, 776), 'banh-beo': (1071, 703, 1187, 777), 'banh-it': (1235, 705, 1351, 775),
    'ga-vien': (1397, 699, 1488, 775),
    'tra-dao': (378, 828, 447, 942), 'tra-vai': (525, 831, 591, 943), 'nuoc-dua': (665, 836, 752, 944), 'nuoc-mia': (846, 836, 910, 943),
    'sinh-to-xoai': (1126, 832, 1197, 943), 'che': (1251, 867, 1356, 942),
}
for _k, _b in _FOODS2.items():
    FOOD[_k] = _trim(_drop_bits(_quant([_grid(_s3, _pad(_b, 2), 4.0)], 40)[0], 6)).out()
