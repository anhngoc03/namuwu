# The stall (stall_sheet.png) and the seller in her witch hat (seller_sheet.png), read back as pixel art on a 6px grid (her: 4.5px, so her face keeps its detail).
# The sheets have a soft blurred background: it is flooded away from the edges (and from inside the stall),
# stopping at the drawn outlines.
from PIL import Image
from collections import deque
_D = os.path.dirname(os.path.abspath('art.py'))
def _clear(path, T, seeds=()):
    im = Image.open(os.path.join(_D, path)).convert('RGB'); W, H = im.size; px = im.load()
    seen = bytearray(W * H)
    q = deque([(x, 0) for x in range(W)] + [(x, H - 1) for x in range(W)] + [(0, y) for y in range(H)] + [(W - 1, y) for y in range(H)] + list(seeds))
    for x, y in q: seen[y * W + x] = 1
    while q:
        x, y = q.popleft(); c = px[x, y]
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < W and 0 <= ny < H and not seen[ny * W + nx]:
                n = px[nx, ny]
                if max(abs(n[0] - c[0]), abs(n[1] - c[1]), abs(n[2] - c[2])) <= T:
                    seen[ny * W + nx] = 1; q.append((nx, ny))
    return px, seen, W
def _grid(src, box, cell=6.0):
    px, seen, W = src; x0, y0, x1, y1 = box
    w = round((x1 - x0) / cell); h = round((y1 - y0) / cell); cw = (x1 - x0) / w; ch = (y1 - y0) / h
    out = []
    for j in range(h):
        row = []
        for i in range(w):
            pts = []
            for fx in (.3, .5, .7):
                for fy in (.3, .5, .7):
                    X, Y = int(x0 + (i + fx) * cw), int(y0 + (j + fy) * ch)
                    if not seen[Y * W + X]: pts.append(px[X, Y])
            if len(pts) < 5: row.append(None); continue
            row.append(tuple(sorted(p[k] for p in pts)[len(pts) // 2] for k in range(3)))
        out.append(row)
    return out
def _quant(frames, n):
    # one shared palette of n colours for a set of frames
    cols = [c for f in frames for r in f for c in r if c]
    sample = Image.new('RGB', (len(cols), 1)); sample.putdata(cols)
    pal = sample.quantize(n, method=Image.Quantize.MEDIANCUT).getpalette()[:3 * n]
    pal = [tuple(pal[i:i + 3]) for i in range(0, 3 * n, 3)]
    cache = {}
    def near(c):
        if c not in cache: cache[c] = min(pal, key=lambda p: (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2)
        return cache[c]
    res = []
    for f in frames:
        g = G(len(f[0]), len(f))
        for j, r in enumerate(f):
            for i, c in enumerate(r):
                if c: g.set(i, j, near(c))
        res.append(g)
    return res
_s1 = _clear('stall_sheet.png', 6, [(200, 180), (400, 200), (600, 200), (460, 250), (250, 140), (560, 140), (160, 250), (650, 240)])
_st = _grid(_s1, (40, 40, 770, 450))
_st = _st[:27] + [_st[27]] * 16 + _st[27:]   # taller posts, so she fits under the sign
OUT['stall'] = _quant([_st], 76)[0].out()
_s2 = _clear('seller_sheet.png', 3)
_POSES = {'seller': 744, 'sellerSmile': 914, 'sellerBasket': 1090, 'sellerTalk': 1267}
_fr = [_grid(_s2, (cx - 84, 470, cx + 84, 692), 4.5) for cx in _POSES.values()] + [_grid(_s2, (662, 5, 830, 227), 4.5)]
_g = _quant(_fr, 56)
for _k, _gg in zip(list(_POSES) + ['sellerBlush'], _g):
    if _k == 'sellerTalk':   # drop the little music note floating by her
        for _y in range(16):
            for _x in range(33, _gg.w): _gg.p[_y][_x] = None
    OUT[_k] = _gg.out()
