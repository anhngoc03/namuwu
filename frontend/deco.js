/**
 * deco.js — the fabric band at the top of every page (plaid / gingham, a pinked edge with stitches)
 * and the pixel-art stickers stuck on it. Everything is drawn on a small grid of "fabric pixels"
 * (3 CSS px each) and scaled up by a whole number of device pixels, so every pixel stays sharp.
 * Each page has its own fabric and sticker set (NamuDeco.page(key)).
 */
(function () {
  'use strict';

  /* ---------- pixel stickers: rows of letters, '.' = empty ---------- */
  var PAL = {
    o: '#5b3a2e', w: '#ffffff', h: '#ffffff',
    r: '#ec5866', R: '#b93a48', p: '#f8a5bb', P: '#e87897',
    y: '#f8cf4a', Y: '#dca12a', g: '#72c15e', G: '#3f8c3c',
    b: '#9a6644', B: '#6e452d', m: '#9aaec2', M: '#6d8299',
    s: '#f07aa3', l: '#b99cf0', L: '#8f6fd6', c: '#86bdf2', C: '#4f8fd6',
    n: '#f6a052', N: '#d77a2a', k: '#4a3028', e: '#fbe3c4'
  };
  var SPR = {
    heart: ['.oo...oo.', 'ohpo.oppo', 'ohppopppo', 'opppppppo', '.opppppo.', '..opppo..', '...opo...', '....o....'],
    heartR: ['.oo...oo.', 'ohro.orro', 'ohrrorrro', 'orrrrrrro', '.orrrrro.', '..orrro..', '...oro...', '....o....'],
    star: ['....o....', '...oyo...', 'oooohyooo', 'oyyhyyyyo', '.oyyyyyo.', '..oyyyo..', '.oyyoyyo.', '.oyo.oyo.', '.oo...oo.'],
    apple: ['.....bgg.', '.....bg..', '..ooobooo', '.orhrrrrro', '.orhrrrrro', '.orrrrrrro', '.orrrrrrro', '..orrrrro.', '...oo.oo..'],
    flower: ['.oo...oo.', 'oppo.oppo', 'opppopppo', '.ooyyyoo.', '..oyYyo..', '.ooyyyoo.', 'opppopppo', 'oppo.oppo', '.oo...oo.'],
    flowerL: ['.oo...oo.', 'ollo.ollo', 'olllolllo', '.ooyyyoo.', '..oyYyo..', '.ooyyyoo.', 'olllolllo', 'ollo.ollo', '.oo...oo.'],
    button: ['..ooooo..', '.occccco.', 'occhcccco', 'occoCocco', 'occccccco', 'occoCocco', 'occccccco', '.occccco.', '..ooooo..'],
    buttonP: ['..ooooo..', '.opppppo.', 'opphppppo', 'oppoPoppo', 'opppppppo', 'oppoPoppo', 'opppppppo', '.opppppo.', '..ooooo..'],
    swirl: ['sssssss', 's.....s', 's.sss.s', 's.s.s.s', 's.s...s', 's.sssss', 's......', 'sssssss'],
    clover: ['.oo...oo.', 'oggo.oggo', 'ogggogggo', '.ooGgGoo.', '..oGgGo..', '.ooGgGoo.', 'ogggogggo', 'oggo.oggo', '.oo..o.o.', '.....o...'],
    sparkle: ['...w...', '...w...', '..www..', 'wwwwwww', '..www..', '...w...', '...w...'],
    sparkleY: ['...y...', '..yhy..', 'yyhhhyy', '..yhy..', '...y...'],
    coin: ['..ooooo..', '.oyyyyyo.', 'oyhyyyyyo', 'oyhyYyyyo', 'oyyyYyyyo', 'oyyyYyyyo', 'oyyyyyyYo', '.oyyyyYo.', '..ooooo..'],
    clip: ['..mmmm.', '.m....m', '.m.mm.m', '.m.m..m', '.m.m..m', '.m.m..m', '.m.m..m', '.m.m.m.', '.m...m.', '..mmm..'],
    moon: ['..ooo...', '.oyyo...', 'oyyo....', 'oyho....', 'oyho....', 'oyyyo..o', '.oyyyyyo', '..ooooo.'],
    leaf: ['.....oooo', '...ooggGo', '..ogggGgo', '.ogggGggo', '.oggGgggo', '.ogGgggo.', '.oGgggo..', 'oGoooo...', 'o........'],
    pencil: ['.......oo.', '......oPpo', '.....oeooo', '....oyyyo.', '...oyyyo..', '..oyyyo...', '.oeyyo....', '.oeeo.....', 'oko.......'],
    flag: ['o.......', 'oooooo..', 'onnnnno.', 'onhnnnno', 'onnnnno.', 'oooooo..', 'o.......', 'o.......', 'o.......', 'B.......'],
    key: ['.ooo.......', 'oyyyo......', 'oy.yoooooo.', 'oyyyyyyyyyo', '.ooo.oo.oo.'],
    bow: ['oo.......oo', 'opoo...oopo', 'opppo.opppo', 'oppppPppppo', 'opppo.opppo', 'opoo...oopo', 'oo.......oo']
  };

  /* ---------- the fabric of each page ---------- */
  // gingham: base + one colour in both directions; plaid: a list of stripes [offset, width, colour, alpha]
  var FABRIC = {
    home:     { kind: 'plaid', base: '#f3c6cd', p: 16, stripes: [[0, 5, '#8b5a45', .62], [7, 1, '#fff4e4', .75], [10, 2, '#86bb82', .78], [13, 1, '#fff4e4', .75]], stick: ['heart', 'star', 'button', 'apple', 'flower', 'swirl', 'clover', 'sparkle', 'buttonP', 'sparkleY'] },
    love:     { kind: 'gingham', base: '#fff3ee', c: '#e65766', p: 8, stick: ['heartR', 'heart', 'apple', 'flower', 'sparkle', 'heartR'] },
    money:    { kind: 'gingham', base: '#f3fff9', c: '#63c59e', p: 8, stick: ['coin', 'coin', 'sparkleY', 'star', 'clover'] },
    work:     { kind: 'gingham', base: '#f8f4ff', c: '#a88ce0', p: 8, stick: ['clip', 'clip', 'star', 'buttonP', 'sparkle'] },
    calendar: { kind: 'gingham', base: '#f2f8ff', c: '#6fa5e4', p: 8, stick: ['moon', 'star', 'sparkleY', 'star', 'sparkle'] },
    health:   { kind: 'gingham', base: '#f5fff0', c: '#7cc666', p: 8, stick: ['apple', 'leaf', 'clover', 'leaf', 'sparkle'] },
    notes:    { kind: 'gingham', base: '#fffbea', c: '#efc743', p: 8, stick: ['pencil', 'heart', 'sparkle', 'pencil', 'flower'] },
    goals:    { kind: 'gingham', base: '#fff6ec', c: '#f39a48', p: 8, stick: ['flag', 'star', 'sparkleY', 'flag', 'sparkle'] },
    account:  { kind: 'gingham', base: '#fbf3ec', c: '#a77a60', p: 8, stick: ['key', 'button', 'sparkle', 'key', 'star'] },
    tools:    { kind: 'gingham', base: '#fff4f7', c: '#ef98b2', p: 8, stick: ['star', 'button', 'swirl', 'sparkle', 'flowerL'] },
    games:    { kind: 'gingham', base: '#f6f2ff', c: '#b49af0', p: 8, stick: ['star', 'heart', 'sparkleY', 'swirl', 'bow'] },
    store:    { kind: 'gingham', base: '#f4fffa', c: '#5fc39a', p: 8, stick: ['apple', 'coin', 'heartR', 'sparkle', 'star'] }
  };

  function hex(c) { var n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rnd(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function sprite(name) {
    var rows = SPR[name] || SPR.star, w = 0;
    rows.forEach(function (r) { if (r.length > w) w = r.length; });
    return { w: w, h: rows.length, at: function (x, y) { var ch = (rows[y] || '')[x]; return ch && ch !== '.' ? ch : null; } };
  }

  // paints one sticker into ImageData-like pixel setter: shadow, white outline, then the art
  function stamp(px, W, H, name, x0, y0, flip) {
    var s = sprite(name);
    var on = function (x, y) { if (x < 0 || y < 0 || x >= s.w || y >= s.h) return null; return s.at(flip ? s.w - 1 - x : x, y); };
    var edge = function (x, y) {
      if (on(x, y)) return true;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (on(x + dx, y + dy)) return true;
      return false;
    };
    var x, y;
    for (y = -1; y <= s.h + 1; y++) for (x = -1; x <= s.w; x++) if (edge(x, y - 1)) px(x0 + x, y0 + y, [70, 40, 30], .28);   // shadow, 1 down
    for (y = -1; y <= s.h; y++) for (x = -1; x <= s.w; x++) if (edge(x, y)) px(x0 + x, y0 + y, [255, 253, 246], 1);
    for (y = 0; y < s.h; y++) for (x = 0; x < s.w; x++) { var ch = on(x, y); if (ch) px(x0 + x, y0 + y, hex(PAL[ch] || '#000000'), 1); }
  }

  /* ---------- the band ---------- */
  var cur = 'home', band, cv, lastKey = '';
  function unitPx() { var d = window.devicePixelRatio || 1; return Math.max(2, Math.round(3 * d)); }

  function draw() {
    if (!cv) return;
    var dpr = window.devicePixelRatio || 1, u = unitPx();
    var cssW = band.clientWidth || window.innerWidth, cssH = band.clientHeight || 120;
    var W = Math.ceil(cssW * dpr / u), H = Math.ceil(cssH * dpr / u);
    var key = cur + ':' + W + 'x' + H + ':' + u;
    if (key === lastKey) return; lastKey = key;
    var f = FABRIC[cur] || FABRIC.home;
    cv.width = W * u; cv.height = H * u;
    cv.style.width = (W * u / dpr) + 'px'; cv.style.height = (H * u / dpr) + 'px';
    var small = document.createElement('canvas'); small.width = W; small.height = H;
    var sc = small.getContext('2d'), img = sc.createImageData(W, H), d = img.data;
    var px = function (x, y, c, a) {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      var i = (y * W + x) * 4, ia = d[i + 3] / 255, oa = a + ia * (1 - a);
      if (!oa) return;
      d[i] = (c[0] * a + d[i] * ia * (1 - a)) / oa; d[i + 1] = (c[1] * a + d[i + 1] * ia * (1 - a)) / oa; d[i + 2] = (c[2] * a + d[i + 2] * ia * (1 - a)) / oa; d[i + 3] = oa * 255;
    };
    // teeth of the pinked edge: the band is solid down to H-4, then zig-zags 3 rows
    var edgeY = function (x) { var k = x % 6; return H - 5 + (k < 3 ? k : 6 - k); };
    var base = hex(f.base), x, y;
    var cover = function (pos) {   // how much stripe colour lies on this row/column, and of which colour
      if (f.kind === 'gingham') return (pos % f.p) < f.p / 2 ? [hex(f.c), .5] : null;
      for (var i = 0; i < f.stripes.length; i++) { var st = f.stripes[i], q = pos % f.p; if (q >= st[0] && q < st[0] + st[1]) return [hex(st[2]), st[3]]; }
      return null;
    };
    for (y = 0; y < H; y++) {
      var cy = cover(y);
      for (x = 0; x < W; x++) {
        if (y > edgeY(x)) continue;
        var c = base.slice();
        var cx = cover(x);
        if (cx) c = mix(c, cx[0], cx[1] * (f.kind === 'plaid' ? .7 : 1));
        if (cy) c = mix(c, cy[0], cy[1] * (f.kind === 'plaid' ? .7 : 1));
        // a little weave: every other pixel where only one thread colour crosses is a touch lighter
        if ((cx ? 1 : 0) + (cy ? 1 : 0) === 1 && (x + y) % 2 === 0) c = mix(c, [255, 255, 255], .12);
        px(x, y, c, 1);
      }
    }
    // shadow under the teeth
    for (x = 0; x < W; x++) { px(x, edgeY(x) + 1, [90, 55, 40], .35); }
    // running stitch along the hem
    var sy = H - 8;
    for (x = 1; x < W; x++) if (x % 5 < 3) px(x, sy, [255, 250, 238], .95);
    // stickers, placed by a seed so the same page always looks the same (per width)
    var R = rnd(hash(cur + W)), list = f.stick, n = Math.max(4, Math.round(W / 17)), placed = [];
    var avoid = cur === 'home' ? { x0: W / 2 - Math.min(W * .32, 64), x1: W / 2 + Math.min(W * .32, 64), y0: 0, y1: H } : { x0: 0, x1: 24, y0: 0, y1: 20 };
    for (var t = 0, tries = 0; t < n && tries < n * 30; tries++) {
      var name = list[Math.floor(R() * list.length)], s = sprite(name);
      var sx = Math.floor(R() * (W - s.w - 2)) + 1, syy = Math.floor(R() * (H - s.h - 6)) + 2;
      if (sx < avoid.x1 && sx + s.w > avoid.x0 && syy < avoid.y1 && syy + s.h > avoid.y0) continue;
      var hit = placed.some(function (p) { return sx < p[0] + p[2] + 3 && sx + s.w + 3 > p[0] && syy < p[1] + p[3] + 2 && syy + s.h + 2 > p[1]; });
      if (hit) continue;
      placed.push([sx, syy, s.w, s.h]);
      stamp(px, W, H, name, sx, syy, R() < .3);
      t++;
    }
    sc.putImageData(img, 0, 0);
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(small, 0, 0, W * u, H * u);
  }

  // a sticker as a small picture (for cards, icons): data URL, crisp at this screen's pixel ratio
  var iconCache = {};
  function icon(name, unit) {
    var dpr = window.devicePixelRatio || 1, u = Math.max(1, Math.round((unit || 3) * dpr)), k = name + u;
    if (iconCache[k]) return iconCache[k];
    var s = sprite(name), W = s.w + 2, H = s.h + 3;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
    var px = function (x, y, col, a) {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      var i = (y * W + x) * 4, ia = d[i + 3] / 255, oa = a + ia * (1 - a);
      d[i] = (col[0] * a + d[i] * ia * (1 - a)) / oa; d[i + 1] = (col[1] * a + d[i + 1] * ia * (1 - a)) / oa; d[i + 2] = (col[2] * a + d[i + 2] * ia * (1 - a)) / oa; d[i + 3] = oa * 255;
    };
    stamp(px, W, H, name, 1, 1, false);
    g.putImageData(img, 0, 0);
    var big = document.createElement('canvas'); big.width = W * u; big.height = H * u;
    var bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, W * u, H * u);
    return (iconCache[k] = { url: big.toDataURL(), w: W * u / dpr, h: H * u / dpr });
  }
  function paintIcons(root) {
    (root || document).querySelectorAll('[data-sticker]').forEach(function (el) {
      var ic = icon(el.dataset.sticker, Number(el.dataset.unit) || 3);
      el.style.backgroundImage = 'url(' + ic.url + ')';
      el.style.width = ic.w + 'px'; el.style.height = ic.h + 'px';
    });
  }

  function page(key) {
    cur = FABRIC[key] ? key : 'home';
    document.body.dataset.page = cur;
    document.body.classList.toggle('nm-home', cur === 'home');
    draw();
  }

  var rt;
  function init() {
    band = document.getElementById('nm-band'); cv = document.getElementById('nm-band-cv');
    if (!band || !cv) return;
    draw(); paintIcons();
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { draw(); }, 120); });
    // the pixel ratio changes when the page is zoomed or moved to another screen
    var watchDpr = function () {
      if (!window.matchMedia) return;
      var mq = matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)');
      var f = function () { lastKey = ''; iconCache = {}; draw(); paintIcons(); mq.removeEventListener && mq.removeEventListener('change', f); watchDpr(); };
      mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener && mq.addListener(f);
    };
    watchDpr();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.NamuDeco = { page: page, icon: icon, paintIcons: paintIcons, redraw: function () { lastKey = ''; draw(); } };
})();
