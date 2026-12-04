# The shop cat: frames of cat.gif (the old jumping cat) read back at their real pixel size (40×26),
# plus new poses made by editing them: sleeping, chewing and happy.
from PIL import Image
import os
_im = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cat.gif'))
_KEYS = {'b': (137, 140, 147), 'k': (19, 21, 27), 's': (69, 70, 77), 'w': (200, 200, 205), 'p': (230, 150, 160)}
_PAL = {'b': '#898c93', 'k': '#13151b', 's': '#45464d', 'w': '#c8c8cd', 'r': '#d9505e', 'p': '#f2a0b4', 'R': '#7a1f2a'}
def _native(f, NW=40, NH=26):
    rows = []
    for j in range(NH):
        r = ''
        for i in range(NW):
            c = f.getpixel((int((i + .5) * f.width / NW), int((j + .5) * f.height / NH)))
            r += '.' if c[3] < 128 else min(_KEYS, key=lambda k: sum((a - b) ** 2 for a, b in zip(_KEYS[k], c[:3])))
        rows.append(r)
    return rows
_N = []
for _i in range(_im.n_frames):
    _im.seek(_i); _N.append(_native(_im.convert('RGBA')))
def _ed(rows, changes):
    g = [list(r) for r in rows]
    for x, y, c in changes: g[y][x] = c
    return [''.join(r) for r in g]
_F = {'crouchA': _N[2], 'crouchB': _N[1], 'sit': _N[0], 'front': _N[11]}
for _i in range(3, 11): _F['jump%d' % _i] = _N[_i]
_F['sleep'] = _ed(_N[1], [(15, 19, 'k'), (16, 19, 'k'), (17, 19, 'b')])
_hap = [(28, 16, 'k'), (28, 17, 'b'), (27, 17, 'k'), (29, 17, 'k'), (34, 16, 'k'), (34, 17, 'b'), (33, 17, 'k'), (35, 17, 'k')]
_F['happy'] = _ed(_N[11], _hap + [(27, 18, 'p'), (35, 18, 'p')])
_F['chewO'] = _ed(_N[11], _hap + [(30, 18, 'k'), (31, 18, 'R'), (32, 18, 'k'), (31, 19, 'r'), (30, 19, 'k'), (32, 19, 'k'), (31, 17, 'b')])
_F['chewC'] = _ed(_N[11], _hap + [(27, 18, 'p'), (35, 18, 'p')])
for _k, _rows in _F.items():
    _used = sorted(set(''.join(_rows)) - {'.'})
    OUT['cat_' + _k] = {'w': 40, 'h': 26, 'pal': {c: _PAL[c] for c in _used}, 'rows': _rows}
