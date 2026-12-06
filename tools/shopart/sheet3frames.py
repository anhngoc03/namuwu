# The third sheet (sheet3.png): the menu's dishes with a bold dark outline, on a blurred dark background (~5px grid).
# It is the reference for every dish it shows, so these take the place of the same keys cut or drawn before.
# Boxes stop just above each name tag.
_s4 = _clear('sheet3.png', 5)
_FOODS3 = {
    'pho': (16, 52, 176, 167), 'pho-ga': (188, 55, 337, 167), 'bun-bo': (359, 52, 516, 167), 'bun-cha': (534, 50, 685, 167),
    'mi-quang': (703, 33, 856, 167), 'ramen': (875, 40, 1036, 167), 'mi-xao': (1050, 63, 1197, 166), 'com-tam': (1213, 63, 1364, 167),
    'com-ga': (1377, 57, 1520, 167),
    'banh-mi': (17, 229, 169, 336), 'goi-cuon': (198, 233, 343, 336), 'nem-ran': (377, 237, 518, 336), 'banh-xeo': (538, 221, 708, 336),
    'banh-cuon': (722, 232, 873, 336), 'xoi': (900, 236, 1045, 336), 'com-rang': (1070, 239, 1216, 333), 'chao': (1238, 230, 1374, 336),
    'sup-miso': (1396, 232, 1512, 336),
    'takoyaki': (28, 401, 178, 502), 'banh-bao': (212, 405, 353, 502), 'ha-cao': (383, 404, 527, 501), 'xiu-mai': (551, 403, 692, 502),
    'banh-goi': (710, 401, 865, 502), 'banh-bot-loc': (885, 399, 1041, 502), 'banh-beo': (1060, 408, 1206, 500), 'banh-it': (1226, 404, 1369, 502),
    'ga-vien': (1390, 395, 1512, 502),
    'tra-sua': (29, 559, 114, 697), 'matcha': (182, 570, 261, 696), 'tra-dao': (331, 565, 414, 697), 'tra-vai': (471, 565, 549, 697),
    'nuoc-dua': (605, 567, 710, 697), 'nuoc-mia': (778, 585, 856, 697), 'nuoc-cam': (921, 579, 1028, 697), 'sinh-to-xoai': (1086, 568, 1171, 697),
    'che': (1231, 570, 1349, 697), 'flan': (1390, 591, 1523, 691),
    'cupcake': (37, 773, 139, 883), 'donut': (182, 779, 308, 881), 'cookie': (341, 782, 446, 875), 'kem': (516, 757, 588, 885),
    'banh-kem': (626, 769, 760, 882), 'macaron': (791, 787, 899, 880), 'mochi': (932, 784, 1051, 879), 'dau-tay': (1100, 774, 1206, 878),
    'kem-ly': (1255, 756, 1354, 885), 'banh-chuoi': (1391, 756, 1517, 880),
}
def _despike(g, rounds=2):
    # the blurred glow leaves single pixels sticking out of the outline: drop any pixel with at most one neighbour
    for _ in range(rounds):
        src = [r[:] for r in g.p]
        for y in range(g.h):
            for x in range(g.w):
                if src[y][x] is None: continue
                n = sum(1 for X, Y in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if 0 <= X < g.w and 0 <= Y < g.h and src[Y][X] is not None)
                if n <= 1: g.p[y][x] = None
    return g
for _k, _b in _FOODS3.items():
    FOOD[_k] = _trim(_despike(_drop_bits(_quant([_grid(_s4, (_b[0] - 2, _b[1] - 2, _b[2] + 3, _b[3] + 1), 5.0)], 40)[0], 8))).out()
