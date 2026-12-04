# The shop cat: frames of cat.gif (the old jumping cat) read back at their real pixel size (40×26),
# plus new poses made by editing them: sleeping, chewing and happy.
from PIL import Image
import os, math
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
# a rounder, even face: both eyes, a little ω mouth, pink nose and cheeks (13×9), pasted over the gif's heads
_HEAD = ['..k.......k..',
         '.kpk.....kpk.',
         '.kbbkkkkkbbk.',
         'kblbbbbbbbbbk',
         'kbbkbbbbbkbbk',
         'kbbkbbbbbkbbk',
         'kbpbbbpbbbpbk',
         'kbbbbkbkbbbbk',
         '.kkbbbbbbbkk.']
def _head(rows, x0, y0, head=_HEAD):
    g = [list(r) for r in rows]
    for j, hr in enumerate(head):
        for i, c in enumerate(hr):
            x, y = x0 + i, y0 + j
            if 0 <= x < 40 and 0 <= y < 26:
                if c != '.': g[y][x] = c
                elif j < 3: g[y][x] = '.'   # clear the old ears above the new ones
    return [''.join(r) for r in g]
def _face(eyes='open', mouth='w', cheeks=True):
    h = [list(r) for r in _HEAD]
    if eyes == 'happy':
        for ex in (3, 9):
            h[4][ex] = 'k'; h[5][ex] = 'b'; h[5][ex - 1] = 'k'; h[5][ex + 1] = 'k'
    if mouth == 'open':
        h[7][5] = 'k'; h[7][6] = 'R'; h[7][7] = 'k'; h[8][6] = 'r'
    return [''.join(r) for r in h]
_F = {'crouchA': _head(_N[2], 12, 15), 'crouchB': _head(_N[1], 12, 16), 'sit': _head(_N[0], 12, 12), 'front': _head(_N[11], 25, 12)}
for _i in range(3, 11): _F['jump%d' % _i] = _N[_i]
_F['happy'] = _head(_N[11], 25, 12, _face('happy'))
_F['chewO'] = _head(_N[11], 25, 12, _face('happy', 'open'))
_F['chewC'] = _head(_N[11], 25, 12, _face('happy'))
# sleeping: curled up like a loaf, head tucked on the right (traced from the curled-cat reference, in her greys)
_SLEEP = ['...........ssbbbbssbb.................',
          '........bbbbsbbbbsbbbbbb..............',
          '......sbbbbbsbbbbsbbbbbbbb............',
          '.....bbsbbbbsbbbbsbbbbbbbbbb..........',
          '....bbbbsbbbbsbbsbbbbbblblllb.........',
          '...sbbbbbsbbbbbbbbbbbblwlwwlllb.......',
          '..bbssbbbbbbbbbbbbbbblwwwwllbbbs......',
          '..bbbbsbbbbbbbbblbbblwwwwwlbppbbs.....',
          '.bsbbbbbbbbbbblwwlblwwwwwlbbpppbb.....',
          '.bbssbbbbbbbllwwwllwwwwwwlbbwwlbbbb...',
          'sbbbbbbbbbbbwwwwwwwwwwwwwbbbbbbbbsbbb.',
          'sbbbbbbbbbbbbwwwwwwwwwwwwlbbbbbbbbsppb',
          'sbbbbbbbbbbbbwwwwwwwwwmmwwlbbbblbbwm..',
          'bbbbbbbbbbbblwwwwwwwwwwwmmwkbbklbbb...',
          'sbbbbbbbbbllwwwwwmwwwwwwwmwwkklpbbs...',
          '.bbbbbllllwwwwm......mmmmmpwlwmmbs....',
          '..bbbbbbbmmmmb.bbbbb........ppmms.....',
          '...sbbbbbbbbbbbbbllb..................',
          '......ssssssbsssbb....................']
_SP = {"b": "#898c93", "s": "#767980", "d": "#5d6067", "w": "#e4e4e8", "l": "#c8c8cd", "m": "#a9acb3", "p": "#f2a0b4", "k": "#13151b"}
_g = G(40, 26)
for _j, _r in enumerate(_SLEEP):
    for _i, _c in enumerate(_r):
        if _c != '.': _g.set(1 + _i, 25 - len(_SLEEP) + _j, _SP[_c])
_g.outline('#13151b')
_sleep = _g.out()
_PAL['l'] = '#a9acb3'
for _k, _rows in _F.items():
    _used = sorted(set(''.join(_rows)) - {'.'})
    OUT['cat_' + _k] = {'w': 40, 'h': 26, 'pal': {c: _PAL[c] for c in _used}, 'rows': _rows}
OUT['cat_sleep'] = _sleep
