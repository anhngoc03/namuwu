/**
 * deco.js — the fabric band at the top of every page (plaid / gingham, a pinked edge with stitches)
 * and a few stickers stuck on it (flat SVG drawings with a brown line and a white die-cut edge). Everything is drawn on a small grid of "fabric pixels"
 * (3 CSS px each) and scaled up by a whole number of device pixels, so the weave stays sharp.
 * Each page has its own fabric and sticker set (NamuDeco.page(key)).
 */
(function () {
  'use strict';

  /* ---------- stickers: small drawings (SVG, 64×64), cut out with a white edge and a soft shadow ---------- */
  var G = {   // flat pastel fills (one colour each; kept as gradient ids so the drawings stay the same)
    pk: '#f9b3c8', rd: '#f4727f', yl: '#ffd76e', gr: '#93d47e', bl: '#a3cdf4', lv: '#c9b6f4', gd: '#ffd462', or: '#ffb27a',
    mt: '#dbe3ec', br: '#a7765a', wh: '#ffffff'
  };
  var HEART = 'M32 55C14 43 6 33 6 22.5 6 13.5 13 7 21 7c5 0 9 2.6 11 7 2-4.4 6-7 11-7 8 0 15 6.5 15 15.5C58 33 50 43 32 55z';
  var STAR = 'M32 5l7.6 16.4 17.9 2.1-13.2 12.3 3.5 17.7L32 44.7 16.2 53.5l3.5-17.7L6.5 23.5l17.9-2.1z';
  var SPARK = 'M32 4c2.5 15 6 22 24 28-18 6-21.5 13-24 28-2.5-15-6-22-24-28 18-6 21.5-13 24-28z';
  function shine() { return ''; }
  function petals(g, n, r, pr) {
    var out = ''; for (var i = 0; i < n; i++) { var t = i / n * Math.PI * 2 - Math.PI / 2; out += '<circle cx="' + (32 + Math.cos(t) * r).toFixed(1) + '" cy="' + (32 + Math.sin(t) * r).toFixed(1) + '" r="' + pr + '" fill="url(#' + g + ')" stroke="#00000014"/>'; }
    return out;
  }
  // a tiny kawaii face: two dot eyes, a smile, pink cheeks
  function face(x, y, k) {
    k = k || 1; var e = 3.2 * k, c = '#4a2f25';
    return '<circle cx="' + (x - 7 * k) + '" cy="' + y + '" r="' + 2.2 * k + '" fill="' + c + '"/><circle cx="' + (x + 7 * k) + '" cy="' + y + '" r="' + 2.2 * k + '" fill="' + c + '"/>' +
      '<path d="M' + (x - e) + ' ' + (y + 3 * k) + 'q' + e + ' ' + 3 * k + ' ' + 2 * e + ' 0" stroke="' + c + '" stroke-width="' + 1.8 * k + '" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="' + (x - 11 * k) + '" cy="' + (y + 4 * k) + '" rx="' + 3 * k + '" ry="' + 1.8 * k + '" fill="#ff7f9f" opacity=".55"/><ellipse cx="' + (x + 11 * k) + '" cy="' + (y + 4 * k) + '" rx="' + 3 * k + '" ry="' + 1.8 * k + '" fill="#ff7f9f" opacity=".55"/>';
  }
  var ART = {
    heart: '<path d="' + HEART + '" fill="url(#pk)"/>' + face(32, 27),
    heartR: '<path d="' + HEART + '" fill="url(#rd)"/>' + face(32, 27),
    star: '<path d="' + STAR + '" fill="url(#yl)" stroke="none"/>' + face(32, 31, .8),
    apple: '<path d="M32 18c-4-4-16-5-20 5-4 11 3 30 13 30 3 0 4-1.5 7-1.5s4 1.5 7 1.5c10 0 17-19 13-30-4-10-16-9-20-5z" fill="url(#rd)"/>' +
      '<path d="M32 19c0-5 1-9 3-12" stroke="#7a4a2e" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<path d="M35 12c4-6 11-6 14-4-3 5-9 7-14 4z" fill="url(#gr)"/>' + face(32, 34),
    flower: petals('pk', 5, 14, 11) + '<circle cx="32" cy="32" r="8" fill="url(#yl)"/>' + shine(29, 29, 2.5, 1.5),
    flowerL: petals('lv', 5, 14, 11) + '<circle cx="32" cy="32" r="8" fill="url(#yl)"/>' + shine(29, 29, 2.5, 1.5),
    button: '<circle cx="32" cy="32" r="25" fill="url(#bl)"/><circle cx="32" cy="32" r="18" fill="none" stroke="#ffffff66" stroke-width="2"/>' +
      '<circle cx="26" cy="26" r="3.2" fill="#2d5f9e"/><circle cx="38" cy="26" r="3.2" fill="#2d5f9e"/><circle cx="26" cy="38" r="3.2" fill="#2d5f9e"/><circle cx="38" cy="38" r="3.2" fill="#2d5f9e"/>' + shine(20, 17, 6, 3),
    buttonP: '<circle cx="32" cy="32" r="25" fill="url(#pk)"/><circle cx="32" cy="32" r="18" fill="none" stroke="#ffffff77" stroke-width="2"/>' +
      '<circle cx="27" cy="32" r="3.4" fill="#b8456a"/><circle cx="37" cy="32" r="3.4" fill="#b8456a"/>' + shine(20, 17, 6, 3),
    swirl: '<rect x="30" y="38" width="4" height="22" rx="2" fill="#f4e6d4" stroke="#d8c2a8"/><circle cx="32" cy="24" r="19" fill="#fff"/>' +
      '<path d="M32 24m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0a11 11 0 1 1-22 0a14 14 0 1 1 28 0" fill="none" stroke="#f07aa3" stroke-width="4.5" stroke-linecap="round"/>' + shine(22, 14, 5, 2.5),
    clover: '<path d="M32 34c2 9 2 15 6 22" stroke="#3f8c3c" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      ['0', '90', '180', '270'].map(function (r) { return '<path transform="rotate(' + r + ' 32 30)" d="M32 30C25 25 20 17 24 12c3-3 7-2 8 2 1-4 5-5 8-2 4 5-1 13-8 18z" fill="url(#gr)"/>'; }).join('') + shine(26, 16, 3, 1.6),
    sparkle: '<path d="' + SPARK + '" fill="url(#wh)" stroke="#bcd6f5" stroke-width="1.2"/>',
    sparkleY: '<path d="' + SPARK + '" fill="url(#yl)" stroke="#e8a314" stroke-width="1.2"/>',
    coin: '<circle cx="32" cy="32" r="25" fill="url(#gd)" stroke="#c98a10" stroke-width="2"/><circle cx="32" cy="32" r="18" fill="none" stroke="#c98a10" stroke-width="1.6" opacity=".7"/>' +
      '<text x="32" y="41" text-anchor="middle" font-family="Arial Rounded MT Bold,Nunito,Arial,sans-serif" font-weight="900" font-size="24" fill="#b07408">đ</text>' + shine(21, 18, 6, 3),
    clip: '<path d="M24 46V16a8 8 0 0 1 16 0v32a12 12 0 0 1-24 0V22" fill="none" stroke="url(#mt)" stroke-width="5" stroke-linecap="round" transform="rotate(18 32 32)"/>' +
      '<path d="M24 46V16a8 8 0 0 1 16 0v32a12 12 0 0 1-24 0V22" fill="none" stroke="#6d8299" stroke-width="1" stroke-linecap="round" transform="rotate(18 32 32)" opacity=".5"/>',
    moon: '<path d="M40 6A26 26 0 1 0 58 42 21 21 0 1 1 40 6z" fill="url(#yl)" stroke="#e39a12" stroke-width="1.2"/>' + shine(18, 26, 3, 7, 10) +
      '<circle cx="24" cy="40" r="2.5" fill="#e8b33a" opacity=".6"/><circle cx="17" cy="30" r="1.8" fill="#e8b33a" opacity=".6"/>',
    leaf: '<path d="M10 54C8 30 24 10 56 8c0 30-18 48-46 46z" fill="url(#gr)"/><path d="M12 52C24 40 36 26 50 14" stroke="#2f7a2c" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M24 40l-2-10M32 32l-1-10M40 24l0-8M28 36l10 1M36 28l9 1" stroke="#2f7a2c" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>',
    pencil: '<g transform="rotate(45 32 32)"><rect x="25" y="4" width="14" height="10" rx="3" fill="url(#pk)"/><rect x="25" y="13" width="14" height="4" fill="url(#mt)"/>' +
      '<rect x="25" y="17" width="14" height="28" fill="url(#yl)"/><path d="M25 45h14l-7 15z" fill="#f6d6ae"/><path d="M29.5 55h5l-2.5 5z" fill="#4a3028"/><rect x="29" y="17" width="2" height="28" fill="#fff" opacity=".5"/></g>',
    flag: '<rect x="12" y="6" width="4.5" height="54" rx="2" fill="url(#br)"/><circle cx="14.2" cy="6" r="4" fill="url(#gd)"/>' +
      '<path d="M16 10c10-5 18 5 30-1v24c-12 6-20-4-30 1z" fill="url(#or)"/>' + shine(26, 15, 5, 2, -10),
    key: '<g transform="rotate(-30 32 32)"><circle cx="18" cy="32" r="12" fill="url(#gd)" stroke="#c98a10" stroke-width="1.5"/><circle cx="18" cy="32" r="4.5" fill="#fff"/>' +
      '<rect x="28" y="29" width="30" height="6" rx="2" fill="url(#gd)" stroke="#c98a10" stroke-width="1.2"/><rect x="46" y="34" width="4" height="8" fill="url(#gd)" stroke="#c98a10" stroke-width="1"/><rect x="53" y="34" width="4" height="6" fill="url(#gd)" stroke="#c98a10" stroke-width="1"/></g>',
    bow: '<path d="M32 32C22 18 6 16 6 26c0 12 14 14 26 6zM32 32c10-14 26-16 26-6 0 12-14 14-26 6z" fill="url(#pk)"/>' +
      '<path d="M30 34l-8 20 6-2 3 5 3-21zM34 34l8 20-6-2-3 5-3-21z" fill="url(#pk)"/><circle cx="32" cy="32" r="6" fill="#ee6f97"/>' + shine(14, 24, 4, 2)
  };
  function svgOf(name) {
    var defs = Object.keys(G).map(function (k) { return '<linearGradient id="' + k + '"><stop offset="0" stop-color="' + G[k] + '"/></linearGradient>'; }).join('');
    // the cut: grow the drawing's outline 3.5 units in white, then a soft shadow under it
    // the cut: a brown line hugging the drawing, then a white edge around that — flat, no shadow
    var cut = '<filter id="cut" x="-20%" y="-20%" width="140%" height="140%">' +
      '<feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="o"/><feMorphology in="SourceAlpha" operator="dilate" radius="4.6" result="d"/>' +
      '<feFlood flood-color="#fffdf7"/><feComposite in2="d" operator="in" result="w"/>' +
      '<feFlood flood-color="#4a2f25"/><feComposite in2="o" operator="in" result="ol"/>' +
      '<feMerge><feMergeNode in="w"/><feMergeNode in="ol"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 76 78"><defs>' + defs + cut + '</defs><g filter="url(#cut)">' + (ART[name] || ART.star) + '</g></svg>';
  }
  var urlCache = {};
  function stickerUrl(name) { return urlCache[name] || (urlCache[name] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgOf(name))); }

  /* ---------- pixel icons (the cards: Work, Money…): rows of letters, '.' = empty ---------- */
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

  // Home's plaid follows the colour theme (⚙︎ → Colours)
  var PLAID = {
    chocomint: { base: '#cdeedf', stripes: [[0, 5, '#765044', .62], [7, 1, '#fff7ec', .8], [10, 2, '#f0a9bd', .8], [13, 1, '#fff7ec', .8]] },
    strawberry: { base: '#fbd3de', stripes: [[0, 5, '#8c4a5a', .62], [7, 1, '#fff7ec', .8], [10, 2, '#e9768f', .8], [13, 1, '#fff7ec', .8]] },
    blueberry: { base: '#d3e5fa', stripes: [[0, 5, '#3e5a86', .62], [7, 1, '#fff7ec', .8], [10, 2, '#ffc890', .8], [13, 1, '#fff7ec', .8]] },
    matcha: { base: '#dbe9c6', stripes: [[0, 5, '#5b6b3a', .62], [7, 1, '#fff7ec', .8], [10, 2, '#f0c08f', .8], [13, 1, '#fff7ec', .8]] },
    taro: { base: '#e3d8fa', stripes: [[0, 5, '#5e4b8b', .62], [7, 1, '#fff7ec', .8], [10, 2, '#f6d977', .8], [13, 1, '#fff7ec', .8]] },
    peach: { base: '#ffd9c0', stripes: [[0, 5, '#9a5a3c', .62], [7, 1, '#fff7ec', .8], [10, 2, '#8fd3c4', .8], [13, 1, '#fff7ec', .8]] }
  };
  function palette() { return document.documentElement.getAttribute('data-palette') || 'chocomint'; }

  function hex(c) { var n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rnd(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function sprite(name) {
    var rows = SPR[name] || SPR.star, w = 0;
    rows.forEach(function (r) { if (r.length > w) w = r.length; });
    return { w: w, h: rows.length, at: function (x, y) { var ch = (rows[y] || '')[x]; return ch && ch !== '.' ? ch : null; } };
  }

  // Pixel art in the "coin" style: each sprite is drawn at 2× with a thin outline tinted from the colour it
  // wraps (warm dark, never black), a light rim on the top-left and a darker rim on the bottom-right.
  function dark(c, t) { return mix(c, [74, 30, 34], t); }
  function light(c, t) { return mix(c, [255, 255, 246], t); }
  var shadeCache = {};
  function shade(name) {
    if (shadeCache[name]) return shadeCache[name];
    var s = sprite(name), W = s.w * 2, H = s.h * 2, out = [];
    var cell = function (x, y) { return (x < 0 || y < 0 || x >= s.w || y >= s.h) ? null : s.at(x, y); };
    var isFill = function (ch) { return ch && ch !== 'o' && ch !== 'k'; };
    var fillNear = function (cx, cy) {   // the colour an outline cell wraps: most common fill around it
      var cnt = {}, best = null, bn = 0;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var ch = cell(cx + dx, cy + dy); if (!isFill(ch) || ch === 'h' || ch === 'w') continue;
        cnt[ch] = (cnt[ch] || 0) + 1; if (cnt[ch] > bn) { bn = cnt[ch]; best = ch; }
      }
      return best ? hex(PAL[best]) : null;
    };
    var x, y, ch, cx, cy;
    // 1) colour every sub-pixel; outline cells that face the outside keep only their outer half as line
    var kind = [];   // 0 empty, 1 line, 2 fill
    for (y = 0; y < H; y++) { out[y] = []; kind[y] = []; for (x = 0; x < W; x++) {
      cx = x >> 1; cy = y >> 1; ch = cell(cx, cy);
      if (!ch) { out[y][x] = null; kind[y][x] = 0; continue; }
      if (ch === 'o' || ch === 'k') {
        var f = fillNear(cx, cy);
        var sx = x - cx * 2 ? 1 : -1, sy = y - cy * 2 ? 1 : -1;   // which way this half points
        var outside = !cell(cx + sx, cy) || !cell(cx, cy + sy) || !cell(cx + sx, cy + sy);
        if (f && !outside && ch === 'o') { out[y][x] = f; kind[y][x] = 2; }
        else { out[y][x] = f ? dark(f, .62) : hex('#6b3a34'); kind[y][x] = 1; }
        continue;
      }
      var base = hex(PAL[ch] || '#000000');
      if (ch === 'h') { var fh = fillNear(cx, cy); base = fh ? light(fh, .75) : [255, 255, 246]; }
      out[y][x] = base; kind[y][x] = 2;
    } }
    // 2) rims: light where the outline is up/left, shade where it is down/right
    var edgeAt = function (x, y) { return x < 0 || y < 0 || x >= W || y >= H || kind[y][x] !== 2; };
    var res = out.map(function (r) { return r.slice(); });
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      if (kind[y][x] !== 2) continue;
      if (edgeAt(x - 1, y) || edgeAt(x, y - 1)) res[y][x] = light(out[y][x], .42);
      else if (edgeAt(x + 1, y) || edgeAt(x, y + 1)) res[y][x] = dark(out[y][x], .22);
      else if (edgeAt(x + 2, y + 1) || edgeAt(x + 1, y + 2)) res[y][x] = dark(out[y][x], .1);
    }
    return (shadeCache[name] = { w: W, h: H, at: function (x, y) { return res[y] ? res[y][x] : null; } });
  }

  // paints one sprite into a pixel setter; edge = a 1-pixel white die-cut edge around it (band stickers)
  function stamp(px, W, H, name, x0, y0, edge) {
    var s = shade(name), x, y;
    if (edge) for (y = -1; y <= s.h; y++) for (x = -1; x <= s.w; x++) {
      var near = false;
      for (var dy = -1; dy <= 1 && !near; dy++) for (var dx = -1; dx <= 1; dx++) if (s.at(x + dx, y + dy)) { near = true; break; }
      if (near) px(x0 + x, y0 + y, [255, 253, 246], 1);
    }
    for (y = 0; y < s.h; y++) for (x = 0; x < s.w; x++) { var c = s.at(x, y); if (c) px(x0 + x, y0 + y, c, 1); }
  }

  /* ---------- the band ---------- */
  var cur = 'home', band, cv, lastKey = '';
  function unitPx() { var d = window.devicePixelRatio || 1; return Math.max(2, Math.round(3 * d)); }

  // the fabric itself, woven pixel by pixel into a canvas of this CSS size
  function weave(cv, f, cssW, cssH) {
    var dpr = window.devicePixelRatio || 1, u = unitPx();
    var W = Math.ceil(cssW * dpr / u), H = Math.ceil(cssH * dpr / u);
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
    sc.putImageData(img, 0, 0);
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(small, 0, 0, W * u, H * u);
  }
  function fabric() {
    var f = FABRIC[cur] || FABRIC.home;
    if (cur === 'home') { var pl = PLAID[palette()] || PLAID.chocomint; f = { kind: 'plaid', base: pl.base, p: 16, stripes: pl.stripes, stick: FABRIC.home.stick }; }
    return f;
  }
  function draw() {
    if (!cv) return;
    var dpr = window.devicePixelRatio || 1, u = unitPx();
    var cssW = band.clientWidth || window.innerWidth, cssH = band.clientHeight || 120;
    var W = Math.ceil(cssW * dpr / u), H = Math.ceil(cssH * dpr / u);
    var key = cur + ':' + palette() + ':' + W + 'x' + H + ':' + u;
    if (key === lastKey) return; lastKey = key;
    var f = fabric();
    weave(cv, f, cssW, cssH);
    var mc = document.getElementById('nm-mini-cv');
    if (mc) weave(mc, f, cssW, 54);   // the slim bar that stays at the top once you scroll
    miniTitle();
    placeStickers(f, cssW, cssH);
  }

  // a few stickers on the band, spread out, each a little tilted; same page + width → same layout
  function placeStickers(f, cssW, cssH) {
    var layer = document.getElementById('nm-stickers'); if (!layer) return;
    var home = cur === 'home', R = rnd(hash(cur + Math.round(cssW / 40)));
    var size = 46, n = Math.max(2, Math.min(6, Math.round(cssW / 210)));
    var avoid = home ? [cssW / 2 - Math.min(cssW * .3, 170), cssW / 2 + Math.min(cssW * .3, 170)] : [0, 70];
    // one sticker per slot across the free width, nudged a bit inside its slot
    var free = home ? [[0, avoid[0]], [avoid[1], cssW]] : [[avoid[1], cssW]];
    var spots = [];
    free.forEach(function (seg) {
      var w = seg[1] - seg[0], k = Math.max(1, Math.round(n * w / (cssW - (avoid[1] - avoid[0]) || 1)));
      for (var i = 0; i < k; i++) { var slot = w / k; spots.push(seg[0] + slot * i + slot * (.2 + R() * .6) - size / 2); }
    });
    var list = f.stick, last = '';
    layer.innerHTML = spots.map(function (x) {
      var name; do { name = list[Math.floor(R() * list.length)]; } while (name === last && list.length > 1); last = name;
      var ic = icon(name, R() < .5 ? 2 : 2.4, true), sz = ic.w;
      var y = Math.round(4 + R() * Math.max(2, cssH - ic.h - 22)), rot = Math.round(R() * 12 - 6);
      x = Math.max(2, Math.min(cssW - sz - 2, x));
      return '<img src="' + ic.url + '" alt="" style="left:' + Math.round(x) + 'px;top:' + y + 'px;width:' + ic.w + 'px;height:' + ic.h + 'px;transform:rotate(' + rot + 'deg)">';
    }).join('');
  }
  // a sticker as a small picture (for cards, icons): data URL, crisp at this screen's pixel ratio
  var iconCache = {};
  function icon(name, unit, edge) {
    var dpr = window.devicePixelRatio || 1, u = Math.max(1, Math.round((unit || 2) * dpr)), k = name + u + (edge ? 'e' : '');
    if (iconCache[k]) return iconCache[k];
    var s = shade(name), m = edge ? 1 : 0, W = s.w + m * 2, H = s.h + m * 2;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
    var px = function (x, y, col, a) {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      var i = (y * W + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = a * 255;
    };
    stamp(px, W, H, name, m, m, edge);
    g.putImageData(img, 0, 0);
    var big = document.createElement('canvas'); big.width = W * u; big.height = H * u;
    var bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, W * u, H * u);
    return (iconCache[k] = { url: big.toDataURL(), w: W * u / dpr, h: H * u / dpr });
  }
  // pixel icons on cards: <i data-sticker="heart">, crisp at this screen's pixel ratio
  function paintIcons(root) {
    (root || document).querySelectorAll('[data-sticker]').forEach(function (el) {
      var ic = icon(el.dataset.sticker, Number(el.dataset.unit) || 2.2);
      el.style.backgroundImage = 'url(' + ic.url + ')';
      el.style.width = ic.w + 'px'; el.style.height = ic.h + 'px';
    });
  }

  function page(key) {
    cur = FABRIC[key] ? key : 'home';
    document.body.dataset.page = cur;
    document.body.classList.toggle('nm-home', cur === 'home');
    draw(); miniTitle(); setTimeout(miniTitle, 60); onScroll();
  }
  // once the big band has scrolled away, a slim strip of the same fabric stays pinned at the top
  function miniTitle() {
    var t = document.getElementById('nm-mini-title'); if (!t) return;
    var name = 'Namuwu';
    if (cur !== 'home') {
      var v = Array.prototype.filter.call(document.querySelectorAll('.app-view'), function (el) { return el.style.display !== 'none' && el.offsetParent !== null; })[0];
      var h = v && v.querySelector('.page-title');
      name = h ? h.textContent.trim() : '';
    }
    t.textContent = name;
  }
  function onScroll() {
    if (!band) return;
    var on = (window.scrollY || document.documentElement.scrollTop) > band.offsetHeight - 40;
    document.body.classList.toggle('nm-mini-on', on);
  }

  var rt;
  function init() {
    band = document.getElementById('nm-band'); cv = document.getElementById('nm-band-cv');
    if (!band || !cv) return;
    draw(); paintIcons();
    window.addEventListener('scroll', onScroll, { passive: true });
    var mb = document.getElementById('nm-mini-back'); if (mb) mb.onclick = function () { var b = document.getElementById('nm-back'); if (b) b.click(); };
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

  // switch the colour theme on this device (the server copy is saved by home.js)
  function setPalette(k) {
    if (!PLAID[k]) return;
    document.documentElement.setAttribute('data-palette', k);
    try { localStorage.setItem('namuwu_palette', k); } catch (e) {}
    draw();
  }
  window.NamuDeco = { page: page, setPalette: setPalette, palettes: Object.keys(PLAID), sticker: stickerUrl, paintIcons: paintIcons, redraw: function () { lastKey = ''; draw(); } };
})();
