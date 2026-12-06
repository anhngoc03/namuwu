# Dishes, drinks and sweets cut from stall_sheet.png (same 6px grid) -> foodpix.json, pasted into frontend/foodart.js as PIX.
# Also the hanging cloth banner (its paw wiped off) for the menu tabs -> OUT['banner'].
_FOODS = {
    'ramen': (66, 474, 229, 598), 'omurice': (278, 479, 435, 593), 'burger': (492, 485, 620, 593), 'pizza': (681, 479, 843, 587),
    'sandwich': (891, 473, 1027, 606), 'onigiri': (1039, 510, 1130, 598), 'fries': (1154, 454, 1267, 597), 'ga-ran': (1312, 492, 1498, 602),
    'tra-sua': (70, 633, 158, 790), 'matcha': (232, 627, 318, 790), 'sinh-to': (391, 627, 476, 795), 'nuoc-cam': (543, 628, 628, 795),
    'latte': (686, 648, 812, 789), 'sua-tuoi': (847, 649, 933, 788), 'milkshake': (998, 629, 1081, 792), 'soda-dua': (1138, 634, 1220, 792),
    'tra-sua-den': (1277, 638, 1365, 792), 'soda-galaxy': (1411, 633, 1495, 791),
    'banh-kem': (59, 843, 191, 953), 'donut': (232, 853, 361, 948), 'cookie': (405, 861, 507, 948), 'cupcake': (553, 826, 654, 953),
    'flan': (691, 837, 826, 958), 'thach': (857, 854, 989, 952), 'muffin': (1031, 844, 1138, 957), 'macaron': (1186, 870, 1277, 947),
    'taiyaki': (1330, 846, 1498, 952),
}
def _pad(b, p=3): return (b[0] - p, b[1] - p, b[2] + p + 1, b[3] + p + 1)
FOOD = {}
for _k, _b in _FOODS.items():
    _g = _quant([_grid(_s1, _pad(_b))], 40)[0]
    # trim empty edges
    _ys = [y for y in range(_g.h) if any(_g.p[y])]; _xs = [x for x in range(_g.w) if any(_g.p[y][x] for y in range(_g.h))]
    _t = G(_xs[-1] - _xs[0] + 1, _ys[-1] - _ys[0] + 1)
    for _y in _ys:
        for _x in _xs: _t.p[_y - _ys[0]][_x - _xs[0]] = _g.p[_y][_x]
    FOOD[_k] = _t.out()
exec(open(os.path.join(_D, 'drawfoods.py')).read())
exec(open(os.path.join(_D, 'sheet2frames.py')).read())
json.dump(FOOD, open('foodpix.json', 'w'))
# the banner: cloth on a little rod; the paw in the middle is painted over with the cloth colour
_bn = _quant([_grid(_s1, _pad((823, 277, 949, 399)))], 24)[0]
from collections import Counter as _C
_cloth = _C(c for r in _bn.p[_bn.h // 3:] for c in r if c and sum(c) > 600).most_common(1)[0][0]
for _y in range(_bn.h // 3, _bn.h - 3):
    _xs = [x for x in range(_bn.w) if _bn.p[_y][x]]
    if not _xs: continue
    for _x in range(_xs[0] + 2, _xs[-1] - 1):
        c = _bn.p[_y][_x]
        if c and sum(c) < 600: _bn.p[_y][_x] = _cloth
OUT['banner'] = _bn.out()
