# The shop cat: a black-and-white (tuxedo) cat cut from tuxcat.png (the sheet you sent),
# read back as pixel art on a ~6.4px grid, plus a few edited poses: happy, chewing, a walking bob.
from PIL import Image
from collections import Counter, deque
import os
_im = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tuxcat.png')).convert('RGB')
_W, _H = _im.size; _px = _im.load()
# the sheet's chequered background is drawn in: flood it away from the edges (the cat has a dark outline)
_bg = bytearray(_W * _H); _q = deque([(x, y) for x in range(_W) for y in (0, _H - 1)] + [(x, y) for y in range(_H) for x in (0, _W - 1)])
while _q:
    x, y = _q.popleft()
    if not (0 <= x < _W and 0 <= y < _H) or _bg[y * _W + x]: continue
    c = _px[x, y]
    if not (min(c) > 205 and max(c) - min(c) < 18): continue
    _bg[y * _W + x] = 1
    _q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
_CPAL = [(14, 12, 17), (52, 51, 56), (72, 71, 78), (243, 240, 236), (196, 186, 188), (232, 160, 170)]
_KEY = 'kbBwgp'
_HEX = {k: '#%02x%02x%02x' % c for k, c in zip(_KEY, _CPAL)}
_HEX['r'] = '#d9505e'
def _near(c): return _KEY[min(range(6), key=lambda i: sum((a - b) ** 2 for a, b in zip(_CPAL[i], c)))]
def _cut(x0, y0, x1, y1, cell=6.4):
    w = round((x1 - x0 + 1) / cell); h = round((y1 - y0 + 1) / cell)
    cw = (x1 - x0 + 1) / w; ch = (y1 - y0 + 1) / h; rows = []
    for j in range(h):
        r = ''
        for i in range(w):
            cnt = Counter()
            for yy in range(int(y0 + j * ch + ch * .2), int(y0 + (j + 1) * ch - ch * .2) + 1):
                for xx in range(int(x0 + i * cw + cw * .2), int(x0 + (i + 1) * cw - cw * .2) + 1):
                    cnt['.' if _bg[yy * _W + xx] else _near(_px[xx, yy])] += 1
            r += cnt.most_common(1)[0][0]
        rows.append(r)
    return rows
def _ed(rows, changes):
    g = [list(r) for r in rows]
    for x, y, c in changes: g[y][x] = c
    return [''.join(r) for r in g]
_sit = _cut(79, 51, 276, 274)          # sitting, facing you
_sit34 = _cut(360, 51, 578, 274)       # sitting, turned to the left
_stand = _cut(369, 322, 585, 562)      # standing, turned to the left (walks on this)
_sleep = _cut(72, 618, 282, 769)       # curled up asleep, facing you
# happy: ^ ^ eyes and pink cheeks
_EYES = [(x, y, 'b') for x in (6, 7, 17, 18, 19) for y in (15, 16, 17)]
_HAPPY = _EYES + [(5, 17, 'k'), (6, 16, 'k'), (7, 16, 'k'), (8, 17, 'k'), (16, 17, 'k'), (17, 16, 'k'), (18, 16, 'k'), (19, 17, 'k'), (5, 18, 'p'), (19, 18, 'p')]
_happy = _ed(_sit, _HAPPY)
_chewO = _ed(_sit, _HAPPY + [(11, 21, 'k'), (12, 21, 'r'), (13, 21, 'k'), (12, 22, 'k')])
_chewC = _ed(_sit, _HAPPY + [(11, 21, 'k'), (13, 21, 'k')])
# walking: the standing body with new legs that really step (4 frames, diagonal pairs swing together)
_BODY = [r for r in _stand[:30]] + ['.' * len(_stand[0])] * 8
def _leg(g, x, top, length, fur, paw, dx):
    # a leg that slants: the hip stays put, the paw swings dx pixels forward/back
    for r in range(length):
        sx = x + round(dx * r / max(1, length - 1))
        g[top + r][sx] = 'k'; g[top + r][sx + 3] = 'k'
        g[top + r][sx + 1] = g[top + r][sx + 2] = (paw if r >= length - 2 else fur)
    for i in range(4): g[top + length][x + dx + i] = 'k'
def _walk(p1, p2, lift1, lift2, bob):
    # p1 = near front + far back leg, p2 = far front + near back leg (diagonal pairs move together)
    rows = (_BODY[1:30] + [_BODY[29]] if bob else _BODY[:30])
    g = [list(r) for r in rows] + [list('.' * len(rows[0])) for _ in range(8)]
    for x in range(len(g[0])):
        if g[29][x] not in '.k': g[30][x] = 'k'
    _leg(g, 12, 30, 6 - lift2, 'g', 'g', p2)     # far front leg (a shade darker)
    _leg(g, 21, 30, 6 - lift1, 'B', 'g', p1)     # far back leg
    _leg(g, 8, 30, 6 - lift1, 'w', 'w', p1)      # near front leg (white)
    _leg(g, 24, 30, 6 - lift2, 'b', 'w', p2)     # near back leg, white sock
    return [''.join(r) for r in g]
# she faces left, so forward = -x: reach, pass, push, pass
_WALK = [_walk(-2, 2, 0, 0, False), _walk(0, 0, 0, 1, True), _walk(2, -2, 0, 0, False), _walk(0, 0, 1, 0, True)]
# breathing while asleep: the top of her rises a pixel and settles again
def _breathe(rows, upto):
    g = [list(r) for r in rows]
    for x in range(len(g[0])):
        col = [g[y][x] for y in range(len(g))]
        for y in range(upto):
            g[y][x] = col[y + 1]
    return [''.join(r) for r in g]
_sleepB = _breathe(_sleep, 14)
def _frame(rows):
    used = sorted(set(''.join(rows)) - {'.'})
    return {'w': len(rows[0]), 'h': len(rows), 'pal': {c: _HEX[c] for c in used}, 'rows': rows,
            }
for _k, _r in {'sit': _sit, 'sit34': _sit34, 'walk0': _WALK[0], 'walk1': _WALK[1], 'walk2': _WALK[2], 'walk3': _WALK[3], 'sleep': _sleep, 'sleepB': _sleepB,
               'happy': _happy, 'chewO': _chewO, 'chewC': _chewC}.items():
    OUT['cat_' + _k] = _frame(_r)
