/**
 * store.js — the Shop: a market stall with a seller (pixel art from shopart.js), the menu of dishes on the right,
 * prices in coins. Coins come from the games (NamuCoins.earn): Memory +100, Minesweeper +100/150/200, Mochi Fly +10 a pillar.
 * What you buy goes into your bag; drag it to the cat and she eats it.
 *
 * Where coins live: a guest's coins, basket and bag stay in this tab only (sessionStorage) — close the tab and you
 * start again from 100. When you're logged in they're saved on the server (getShopState / saveShopState).
 */
(function () {
  'use strict';

  /* ---------------- goods: every dish from foodart.js, priced like the market (1 coin ≈ 1.000đ) ---------------- */
  var BASE = { noodle: 40, rice: 40, street: 20, jk: 35, west: 45, sweet: 18, drink: 22 };
  var SPECIAL = { lau: 150, steak: 120, pizza: 110, 'banh-kem': 100, sushi: 80, bibimbap: 70, ramen: 65, 'com-bo': 60, burger: 55, 'ga-ran': 50 };
  var GOODS = [], SHELVES = [];
  function stock() {
    if (GOODS.length || !window.FoodArt) return;
    SHELVES = FoodArt.cats.map(function (c) { return [c.id, c.name]; });
    GOODS = FoodArt.list.map(function (d, i) { return [d.key, d.name, SPECIAL[d.key] || (BASE[d.cat] || 25) + ((i * 7) % 4) * 5, d.cat]; });
  }
  function byKey(k) { stock(); for (var i = 0; i < GOODS.length; i++) if (GOODS[i][0] === k) return GOODS[i]; return null; }
  function pic(k) { return window.FoodArt ? FoodArt.url(k, 4) : ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(id) { return document.getElementById(id); }

  /* ---------------- coins + bag ---------------- */
  var START = 100, GKEY = 'namuwu_shop_guest', CKEY = 'namuwu_shop_cart';
  function ss(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || 'null'); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function fresh() { return { coins: START, bag: {} }; }
  var guest = ss(GKEY) || fresh();
  var me = null, meLoad = null, saveT = null;
  function loggedIn() { return typeof personalUnlocked !== 'undefined' && personalUnlocked; }
  function call(name, args) {
    return new Promise(function (ok, bad) { var r = google.script.run.withSuccessHandler(ok).withFailureHandler(bad); r[name].apply(r, args || []); });
  }
  // the state in use right now (resolves after the server copy is loaded when logged in)
  function ready() {
    if (!loggedIn()) { me = null; meLoad = null; return Promise.resolve(guest); }
    if (me) return Promise.resolve(me);
    if (!meLoad) meLoad = call('getShopState').then(function (s) { me = { coins: s.coins, bag: s.bag || {} }; return me; })
      .catch(function () { meLoad = null; return guest; });
    return meLoad;
  }
  function state() { return loggedIn() && me ? me : guest; }
  function persist() {
    if (loggedIn() && me) {
      clearTimeout(saveT);
      var s = me;
      saveT = setTimeout(function () { call('saveShopState', [s.coins, s.bag]).catch(function () {}); }, 400);
    } else ss(GKEY, guest);
  }

  function earn(n) {
    n = Math.round(n) || 0; if (n <= 0) return;
    ready().then(function (s) {
      s.coins += n; persist(); paintWallet(true);
      if (typeof toast === 'function') toast('+' + n + ' coins ✿');
    });
  }

  /* ---------------- basket (this tab only) ---------------- */
  var cart = ss(CKEY) || {};
  function saveCart() { ss(CKEY, cart); }
  function count(o) { var n = 0; Object.keys(o).forEach(function (k) { n += o[k]; }); return n; }
  function total() { var t = 0; Object.keys(cart).forEach(function (k) { var g = byKey(k); if (g) t += g[2] * cart[k]; }); return t; }

  /* ---------------- pixel art ---------------- */
  var U = 3;   // CSS px per art pixel in the stall
  function art(name, unit) { return window.ShopArt ? ShopArt.url(name, unit) : null; }
  function paintArt(root, unit) {
    (root || document).querySelectorAll('[data-art]').forEach(function (el) {
      var big = el.closest('.shop-stall');
      var a = art(el.dataset.art, big ? U : (el.classList.contains('sm') ? 1 : 1.6)); if (!a) return;
      if (el.tagName === 'IMG') { el.src = a.url; el.style.width = a.w + 'px'; el.style.height = a.h + 'px'; }
      else { el.style.backgroundImage = 'url(' + a.url + ')'; el.style.width = a.w + 'px'; el.style.height = a.h + 'px'; }
    });
  }
  function coinHtml() { var a = art('coin', 0.9); return a ? '<i class="shop-ic" style="width:' + a.w + 'px;height:' + a.h + 'px;background-image:url(' + a.url + ')"></i>' : ''; }
  function fitStall() {
    var st = $('shop-stall'); if (!st) return;
    var avail = Math.min(st.parentNode.clientWidth || 336, 520), dpr = window.devicePixelRatio || 1;
    U = Math.max(1.5, Math.floor(avail * dpr / 112) / dpr);
    st.style.setProperty('--u', U + 'px');
    paintArt(st);
    seller(sellerFace);
    catDraw();
  }

  /* ---------------- the seller and her bubble ---------------- */
  var sellerFace = 'seller', talkT = null, blinkT = null, bubbleT = null, typeT = null;
  function seller(face) { sellerFace = face; var a = art(face, U), el = $('shop-seller'); if (a && el) { el.src = a.url; el.style.width = a.w + 'px'; el.style.height = a.h + 'px'; } }
  function blinkLoop() {
    clearTimeout(blinkT);
    blinkT = setTimeout(function () {
      if (!visible()) return;
      if (sellerFace === 'seller') { seller('sellerBlink'); setTimeout(function () { if (sellerFace === 'sellerBlink') seller('seller'); }, 160); }
      blinkLoop();
    }, 2600 + Math.random() * 2600);
  }
  function say(text) {
    var b = $('store-say'); if (!b) return;
    clearInterval(typeT); clearTimeout(bubbleT); clearInterval(talkT);
    b.hidden = false; b.textContent = ''; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    var i = 0, mouth = false;
    talkT = setInterval(function () { mouth = !mouth; seller(mouth ? 'sellerTalk' : 'seller'); }, 130);
    typeT = setInterval(function () {
      i++; b.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typeT); clearInterval(talkT); seller('seller');
        bubbleT = setTimeout(function () { b.hidden = true; }, 3000);
      }
    }, 38);
  }
  var HELLO = ['Welcome! Hungry?', 'Hey hey~ what are we eating today?', 'Fresh food, just for you!', 'Take your time, I’m not going anywhere.'];
  var BROKE = ['Money? 👀', 'Sorry, you’re a little short on coins!', 'Bro… that’s not enough 💀', 'Come back when you’re rich, okay?', 'Nice try. Go win some games first!'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------------- the cat (frames from the old cat.gif, plus a few new poses) ---------------- */
  // modes: sleep · walk · sit · jump (now and then) · chase (follows the food you drag) · eat · happy
  // cat.x = where her head is on the floor (art pixels); every frame is a 40×26 stage, ANCHOR = the head's column in it
  var ANCHOR = { cat_sleep: 27, cat_front: 31, cat_happy: 31, cat_chewO: 31, cat_chewC: 31, cat_jump10: 33 };
  var JUMP = ['cat_crouchA', 'cat_crouchA', 'cat_crouchA', 'cat_jump3', 'cat_jump4', 'cat_jump5', 'cat_jump6', 'cat_jump7', 'cat_jump8', 'cat_jump9', 'cat_jump10', 'cat_jump10'];
  var CS = 1.5;           // the cat is drawn 1.5× the stall's pixel size
  var X0 = 22, X1 = 92;   // floor limits for her head
  var cat = { mode: 'sleep', x: 70, dir: -1, target: 70, until: 0, step: 0, frame: 'cat_sleep' }, catT = null;
  function anchor() { var a = ANCHOR[cat.frame] || 18; return cat.dir < 0 ? 40 - a : a; }
  function catDraw() {
    var box = $('shop-cat'), img = $('shop-cat-img'); if (!box || !img) return;
    var a = art(cat.frame, U * CS); if (!a) return;
    if (img.dataset.f !== cat.frame + U) { img.src = a.url; img.style.width = a.w + 'px'; img.style.height = a.h + 'px'; img.dataset.f = cat.frame + U; }
    var head = cat.mode === 'jump' ? cat.jx : cat.x;
    box.style.left = Math.round(head * U - anchor() * U * CS) + 'px';
    box.style.setProperty('--hx', anchor() * U * CS + 'px');
    box.style.setProperty('--cu', U * CS + 'px');   // where the Zz and the heart float
    box.classList.toggle('flip', cat.dir < 0);
    box.classList.toggle('sleep', cat.mode === 'sleep');
  }
  function catMode(m, ms) {
    cat.mode = m; cat.step = 0; cat.until = Date.now() + (ms || 0);
    if (m === 'walk') cat.target = X0 + Math.random() * (X1 - X0);
  }
  function catTick() {
    if (!visible()) { clearInterval(catT); catT = null; return; }
    var now = Date.now(); cat.step++;
    if (cat.mode === 'sleep') {
      cat.frame = 'cat_sleep';
      cat.dir = cat.x > (X0 + X1) / 2 ? 1 : -1;   // curl up with her body towards the middle, so she stays on the floor
      if (now > cat.until) catMode('walk', 6000 + Math.random() * 5000);
    } else if (cat.mode === 'sit') {
      cat.frame = 'cat_front';
      if (now > cat.until) catMode('walk', 4000 + Math.random() * 4000);
    } else if (cat.mode === 'walk' || cat.mode === 'chase') {
      var speed = cat.mode === 'chase' ? 1.4 : .55, d = cat.target - cat.x;
      if (Math.abs(d) > speed) { cat.dir = d > 0 ? 1 : -1; cat.x += cat.dir * speed; cat.frame = (Math.floor(cat.step / 3) % 2) ? 'cat_crouchB' : 'cat_crouchA'; }
      else { cat.frame = cat.mode === 'chase' ? 'cat_front' : 'cat_sit'; if (cat.mode === 'walk' && Math.random() < .08) cat.target = X0 + Math.random() * (X1 - X0); }
      if (cat.mode === 'walk') {
        var room = cat.dir > 0 ? X1 - cat.x : cat.x - X0;
        if (now > cat.until) catMode(Math.random() < .5 ? 'sleep' : 'sit', 5000 + Math.random() * 6000);
        else if (room > 24 && Math.random() < 1 / 70) { cat.mode = 'jump'; cat.step = 0; cat.jx = cat.x; }   // a hop every ~8s
      }
    } else if (cat.mode === 'jump') {
      // the jump from the gif: crouch, leap, land 15 pixels further on
      cat.frame = JUMP[Math.min(cat.step - 1, JUMP.length - 1)];
      if (cat.step >= JUMP.length) { cat.x = cat.jx + 15 * CS * cat.dir; cat.target = cat.x; cat.frame = 'cat_crouchA'; cat.mode = 'walk'; cat.step = 0; }
    } else if (cat.mode === 'eat') {
      cat.frame = (Math.floor(cat.step / 2) % 2) ? 'cat_chewC' : 'cat_chewO';   // 4 chews
      if (cat.step >= 16) { catMode('happy', 1700); $('shop-cat').classList.remove('happy'); void $('shop-cat').offsetWidth; $('shop-cat').classList.add('happy'); }
    } else if (cat.mode === 'happy') {
      cat.frame = 'cat_happy';
      if (now > cat.until) { $('shop-cat').classList.remove('happy'); catMode('walk', 5000 + Math.random() * 4000); }
    }
    catDraw();
  }
  function catStart() { if (!catT) catT = setInterval(catTick, 110); }

  /* ---------------- right side: menu or bag ---------------- */
  var shelf = 'noodle', side = 'menu';
  function renderSide() {
    stock();
    var tabs = $('store-tabs'), list = $('store-goods');
    $('shop-side-title').textContent = side === 'bag' ? 'Your bag · drag food to the cat' : 'Menu';
    $('shop-book').classList.toggle('bag', side === 'bag');
    $('shop-side-back').hidden = side !== 'bag';
    tabs.hidden = side === 'bag';
    list.classList.toggle('bag', side === 'bag');
    if (side === 'bag') {
      var bag = state().bag, keys = Object.keys(bag).filter(function (k) { return bag[k] > 0 && byKey(k); });
      list.innerHTML = keys.length ? keys.map(function (k) {
        return '<button type="button" class="shop-food" data-food="' + k + '"><img src="' + pic(k) + '" alt=""><span>' + esc(byKey(k)[1]) + '</span><small>×' + bag[k] + '</small></button>';
      }).join('') : '<p class="shop-empty">Your bag is empty — buy something yummy first.</p>';
      return;
    }
    var SHORT = { noodle: 'Noodles', rice: 'Rice', street: 'Street', jk: 'JP & KR', west: 'West', sweet: 'Sweets', drink: 'Drinks' };
    tabs.innerHTML = FoodArt.cats.map(function (c) {
      return '<button type="button" data-shelf="' + c.id + '" style="--tab:' + c.color + '"' + (c.id === shelf ? ' class="on"' : '') + '>' + esc(SHORT[c.id] || c.name) + '</button>';
    }).join('');
    var cat = FoodArt.cats.filter(function (c) { return c.id === shelf; })[0] || FoodArt.cats[0];
    var coin = coinHtml(), pno = FoodArt.cats.indexOf(cat) + 1;
    list.innerHTML = '<div class="shop-page-head" style="--tab:' + cat.color + '">' + esc(cat.name) + '</div><div class="shop-dishes">' +
      GOODS.filter(function (g) { return g[3] === shelf; }).map(function (g) {
        var n = cart[g[0]] || 0;
        return '<button type="button" class="shop-dish' + (n ? ' on' : '') + '" data-add="' + g[0] + '" aria-label="Add ' + esc(g[1]) + '"><img src="' + pic(g[0]) + '" alt="">' +
          '<span>' + esc(g[1]) + '</span><em class="shop-price">' + coin + g[2] + '</em>' + (n ? '<i>' + n + '</i>' : '') + '</button>';
      }).join('') + '</div><small class="shop-pno">' + pno + '</small>';
  }
  function paintWallet(bump) {
    var s = state(), w = $('shop-coins'); if (!w) return;
    w.textContent = s.coins;
    var n = count(cart), c = $('store-count'); c.textContent = n; c.hidden = !n;
    var b = count(s.bag), bb = $('shop-bag-btn'); bb.hidden = !b; $('shop-bag-count').textContent = b;
    if (bump) { var el = $('shop-wallet'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  }
  function bumpBtn(id) { var el = $(id); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  function renderCart() {
    var keys = Object.keys(cart).filter(function (k) { return cart[k] > 0 && byKey(k); }), coin = coinHtml();
    $('store-lines').innerHTML = keys.length ? keys.map(function (k) {
      var g = byKey(k);
      return '<div class="store-line"><img src="' + pic(k) + '" alt=""><div><b>' + esc(g[1]) + '</b></div>' +
        '<div class="store-qty"><button type="button" data-dec="' + k + '">−</button><span>' + cart[k] + '</span><button type="button" data-inc="' + k + '">+</button></div>' +
        '<b class="store-sum">' + coin + g[2] * cart[k] + '</b></div>';
    }).join('') : '<p class="store-empty">The basket is empty — pick something from the menu.</p>';
    $('store-total').textContent = total();
    $('store-pay').disabled = !keys.length;
  }
  function add(k, d) {
    if (!byKey(k)) return;
    cart[k] = Math.max(0, (cart[k] || 0) + d); if (!cart[k]) delete cart[k];
    saveCart(); paintWallet();
    if (d > 0) bumpBtn('store-cart-btn');
  }
  function pay() {
    var t = total(); if (!t) return;
    $('store-cart-modal').classList.remove('active');
    ready().then(function (s) {
      if (s.coins < t) { say(pick(BROKE)); return; }
      var keys = Object.keys(cart).filter(function (k) { return cart[k] > 0 && byKey(k); });
      s.coins -= t;
      keys.forEach(function (k) { s.bag[k] = (s.bag[k] || 0) + cart[k]; });
      cart = {}; saveCart(); persist(); paintWallet(true); bumpBtn('shop-bag-btn');
      renderSide();
      say('Thank you!');
      // shopping from the Love page: dinner goes onto your table there too
      if (window.villageShopForLove && window.villageShopForLove() && window.loveSetTable) {
        window.loveSetTable(keys.slice(0, 4).map(function (k) { return { name: byKey(k)[1], key: k }; })).catch(function () {});
      }
    });
  }

  /* ---------------- drag food to the cat ---------------- */
  var drag = null;
  function floorX(clientX) {   // pointer → where the cat should stand (art pixels)
    var r = $('shop-floor').getBoundingClientRect();
    return Math.max(X0, Math.min(X1, (clientX - r.left) / U));
  }
  function onDown(e) {
    var b = e.target.closest('[data-food]'); if (!b || e.button > 0) return;
    e.preventDefault();
    var g = document.createElement('img'); g.className = 'shop-ghost'; g.src = pic(b.dataset.food); g.alt = '';
    g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px';
    document.body.appendChild(g);
    b.classList.add('dragging');
    drag = { key: b.dataset.food, el: b, ghost: g, x0: e.clientX, y0: e.clientY };
    if (cat.mode === 'jump') cat.x = cat.jx;
    if (cat.mode === 'sleep' || cat.mode === 'walk' || cat.mode === 'sit' || cat.mode === 'jump') catMode('chase');
    cat.target = floorX(e.clientX);
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
  }
  function onMove(e) {
    if (!drag) return;
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    if (cat.mode === 'chase') { cat.target = floorX(e.clientX); }
  }
  function onUp(e) {
    window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp);
    if (!drag) return;
    var d = drag; drag = null; d.el.classList.remove('dragging');
    var fr = $('shop-floor').getBoundingClientRect(), hx = fr.left + cat.x * U, reach = 16 * U;   // around her head
    var hit = e.type === 'pointerup' && Math.abs(e.clientX - hx) < reach && e.clientY > fr.top - 10 * U && e.clientY < fr.bottom + 10;
    if (hit && cat.mode !== 'eat' && cat.mode !== 'happy' && cat.mode !== 'jump') {
      d.ghost.remove();
      var s = state();
      if (s.bag[d.key] > 0) { s.bag[d.key]--; if (!s.bag[d.key]) delete s.bag[d.key]; persist(); }
      paintWallet(); renderSide();
      catMode('eat');
      return;
    }
    d.ghost.classList.add('back');
    var rr = d.el.getBoundingClientRect();
    d.ghost.style.left = (rr.left + rr.width / 2) + 'px'; d.ghost.style.top = (rr.top + rr.height / 2) + 'px';
    setTimeout(function () { d.ghost.remove(); }, 260);
    if (cat.mode === 'chase') catMode('walk', 4000);
  }

  /* ---------------- open ---------------- */
  function visible() { var v = $('store-view'); return v && v.style.display !== 'none' && !v.hidden; }
  window.openStore = function () {
    if (typeof showView === 'function') showView('store-view');
    side = 'menu';
    ready().then(function () { paintWallet(); renderSide(); });
    paintWallet(); renderSide();
    requestAnimationFrame(function () {
      fitStall(); paintArt(document.querySelector('.shop-top')); paintArt($('store-cart-modal'));
      catMode('sleep', 3000 + Math.random() * 4000); catStart(); blinkLoop();
      var first = !ss('namuwu_shop_hi'); ss('namuwu_shop_hi', 1);
      setTimeout(function () { say(first ? 'Hi, how are you today?' : pick(HELLO)); }, 250);
    });
  };
  window.NamuCoins = { earn: earn, get: function () { return state().coins; } };

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('store-view')) return;
    $('store-cart-btn').onclick = function () { renderCart(); $('store-cart-modal').classList.add('active'); };
    $('store-cart-close').onclick = function () { $('store-cart-modal').classList.remove('active'); };
    $('shop-bag-btn').onclick = function () { side = side === 'bag' ? 'menu' : 'bag'; renderSide(); };
    $('shop-side-back').onclick = function () { side = 'menu'; renderSide(); };
    $('store-tabs').onclick = function (e) { var b = e.target.closest('[data-shelf]'); if (b) { shelf = b.dataset.shelf; renderSide(); } };
    $('store-goods').onclick = function (e) { var b = e.target.closest('[data-add]'); if (b) { add(b.dataset.add, 1); renderSide(); } };
    $('store-goods').addEventListener('pointerdown', onDown);
    $('store-lines').onclick = function (e) {
      var b = e.target.closest('[data-inc],[data-dec]'); if (!b) return;
      add(b.dataset.inc || b.dataset.dec, b.dataset.inc ? 1 : -1); renderCart(); renderSide();
    };
    $('store-clear').onclick = function () { cart = {}; saveCart(); paintWallet(); renderCart(); renderSide(); };
    $('store-pay').onclick = pay;
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (visible()) fitStall(); }, 150); });
    // logging in or out swaps whose coins are shown
    window.addEventListener('personal-unauthorized', function () { me = null; meLoad = null; });
  });
})();
