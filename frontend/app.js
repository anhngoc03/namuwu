/* ---------------------------------------------------------------- */
/* FLOWER BACKGROUND                                                  */
/* ---------------------------------------------------------------- */
function scatterFlowers() {
  const field = document.getElementById('flower-field');
  const colors = ['#ffc8dd', '#bfe3ff', '#d8ccff', '#bfead7', '#ffd4b8'];
  const count = window.innerWidth < 760 ? 18 : 34;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'bg-flower';
    el.textContent = '✿';
    el.style.top = Math.random() * 100 + '%';
    el.style.left = Math.random() * 100 + '%';
    el.style.color = colors[Math.floor(Math.random() * colors.length)];
    el.style.fontSize = (16 + Math.random() * 26) + 'px';
    el.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
    el.style.opacity = (0.18 + Math.random() * 0.3).toFixed(2);
    // Trôi nhẹ nhàng, ngẫu nhiên, mỗi bông một nhịp riêng để không đều tăm tắp.
    el.style.animationDuration = (9 + Math.random() * 10).toFixed(1) + 's';
    el.style.animationDelay = (-Math.random() * 12).toFixed(1) + 's';
    field.appendChild(el);
  }
}


/* ---------------------------------------------------------------- */
/* LOADING OVERLAY                                                    */
/* ---------------------------------------------------------------- */
// Light loading: blocks taps right away (no double saves) but only shows the
// little flower pill if the wait passes 300ms, so quick calls don't flash.
var loadingTimer_ = null;
function showLoading() {
  var el = document.getElementById('loading-overlay');
  el.classList.add('pending');
  clearTimeout(loadingTimer_);
  loadingTimer_ = setTimeout(function () { el.classList.add('active'); }, 300);
}
function hideLoading() {
  clearTimeout(loadingTimer_);
  var el = document.getElementById('loading-overlay');
  el.classList.remove('pending', 'active');
}

/* ---------------------------------------------------------------- */
/* CUTE TOUCHES — star bursts, phone buzz                            */
/* ---------------------------------------------------------------- */
function buzz(pattern) {
  try { if (navigator.vibrate && matchMedia('(pointer: coarse)').matches) navigator.vibrate(pattern || 8); } catch (e) {}
}
// Star burst for ticking a to-do (from the ticked box) and for celebrations — to-dos
// all done, savings goal, game wins (from mid-screen). The stars fly out over the
// whole screen, twinkle and sink, and everything is gone in ~3s.
function confetti(x, y, count) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var W = window.innerWidth, H = window.innerHeight;
  x = x == null ? W / 2 : x;
  y = y == null ? H * 0.4 : y;
  count = count || 40;
  var layer = document.createElement('div');
  layer.className = 'fx-star-layer';
  for (var i = 0; i < count; i++) {
    var st = document.createElement('span');
    st.className = 'fx-star long';
    st.textContent = FX_STAR_GLYPHS_[(i + Math.floor(Math.random() * 4)) % FX_STAR_GLYPHS_.length];
    // aim at a random point anywhere on screen so the burst fills it
    var tx = Math.random() * W, ty = Math.random() * H;
    st.style.left = x + 'px';
    st.style.top = y + 'px';
    st.style.setProperty('--dx', (tx - x) + 'px');
    st.style.setProperty('--dy', (ty - y) + 'px');
    st.style.setProperty('--fall', (30 + Math.random() * 60) + 'px');
    st.style.setProperty('--rot', (Math.random() * 260 - 130) + 'deg');
    var tiny = st.textContent === '.' || st.textContent === '˚';
    st.style.fontSize = (tiny ? 22 : 12 + Math.random() * 16) + 'px';
    st.style.animationDelay = Math.round(Math.random() * 350) + 'ms';
    st.style.animationDuration = (2200 + Math.random() * 400) + 'ms';
    layer.appendChild(st);
  }
  document.body.appendChild(layer);
  buzz([10, 40, 14]);
  setTimeout(function () { layer.remove(); }, 3100);
}

/* ---------------------------------------------------------------- */
/* TOAST                                                              */
/* ---------------------------------------------------------------- */
function toast(msg) {
  var t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1600);
}

function copyText(text) {
  navigator.clipboard.writeText(String(text)).then(function () {
    toast('Copied!');
  }).catch(function () {
    toast("Couldn't copy");
  });
}

// Formats a number with "." as the thousands separator, e.g. 3000 -> "3.000"
function formatThousands(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/* ---------------------------------------------------------------- */
/* LIGHT / DARK — ☼/☾ switch; follows the system until one is picked  */
/* ---------------------------------------------------------------- */
var themeMedia_ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function themeIsDark() {
  var t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  return !!(themeMedia_ && themeMedia_.matches);
}
function syncThemeSwitches_() {
  var dark = themeIsDark();
  document.querySelectorAll('.theme-switch').forEach(function (b) {
    b.classList.toggle('is-dark', dark);
    b.setAttribute('aria-pressed', dark ? 'true' : 'false');
  });
}
function toggleTheme() {
  var next = themeIsDark() ? 'light' : 'dark';
  var root = document.documentElement;
  root.classList.add('theme-anim');
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('henlo_theme', next); } catch (e) {}
  syncThemeSwitches_();
  clearTimeout(window.__themeAnimT);
  window.__themeAnimT = setTimeout(function () { root.classList.remove('theme-anim'); }, 500);
}
if (themeMedia_ && themeMedia_.addEventListener) themeMedia_.addEventListener('change', syncThemeSwitches_);

/* ---------------------------------------------------------------- */
/* HIDE AMOUNTS (eye button) — blurs money figures, remembered        */
/* ---------------------------------------------------------------- */
function moneyHidden() { try { return localStorage.getItem('henlo_hide_money') === '1'; } catch (e) { return false; } }
function applyMoneyHidden_(hidden) {
  document.body.classList.toggle('money-hidden', hidden);
  document.querySelectorAll('.money-eye-btn').forEach(function (b) { b.setAttribute('aria-pressed', hidden ? 'true' : 'false'); });
}
function toggleMoneyHidden() {
  var hidden = !document.body.classList.contains('money-hidden');
  try { localStorage.setItem('henlo_hide_money', hidden ? '1' : '0'); } catch (e) {}
  applyMoneyHidden_(hidden);
}

// Replays an entrance animation on `el` (class `cls`, default .anim-in) — for content
// that swaps in place: tabs, a new month, a saved avatar.
function animIn(el, cls) {
  if (!el) return;
  cls = cls || 'anim-in';
  el.classList.remove('anim-in', 'anim-from-left', 'anim-from-right', 'anim-pop');
  void el.offsetWidth;
  el.classList.add(cls);
}
// Rows of a freshly rendered list come in one after another.
function staggerIn(rows) {
  Array.prototype.forEach.call(rows, function (r, i) { r.style.setProperty('--i', Math.min(i, 12)); });
}

// Empty screens: every <span class="empty-icon"> that shows up (they're rendered
// all over app.js) gets the two sleepy cats (images/cats.webp). Inside a house they nap on the rug.
function jellyfy_(root) {
  (root.querySelectorAll ? root.querySelectorAll('.empty-icon:not([data-jelly])') : []).forEach(function (el) {
    el.setAttribute('data-jelly', '1');
    el.innerHTML = '<img src="/images/cats.webp" alt="" class="empty-cat" draggable="false">';
  });
}
new MutationObserver(function (muts) {
  muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.classList.contains('empty-icon')) jellyfy_(n.parentNode); else jellyfy_(n); } }); });
}).observe(document.documentElement, { childList: true, subtree: true });

/* ---------------------------------------------------------------- */
/* BUTTON FX — shine, mouse spotlight, ripple (styles in style.css)  */
/* ---------------------------------------------------------------- */
var FX_MAIN_ = '.pill-btn:not(.secondary), .expense-add-btn, .expense-mobile-tab-add';
var FX_ALL_ = '.pill-btn, .expense-add-btn, .expense-mobile-tab-add';
function fxShine_(btn) {
  if (!btn || btn.classList.contains('fx-shine')) return;
  btn.classList.add('fx-shine');
  btn.addEventListener('animationend', function done(e) {
    if (e.animationName !== 'fxShine') return;
    btn.classList.remove('fx-shine');
    btn.removeEventListener('animationend', done);
  });
}
// Little stars ✮ ★ ⊹ ⟡ ₊ . burst out around a main button when it's pressed,
// drift outward, twinkle and fade.
var FX_STAR_GLYPHS_ = ['✮', '★', '⊹', '⟡', '₊', '.', '˚', '⊹', '✮', '.'];
function fxStars_(btn) {
  var r = btn.getBoundingClientRect();
  var layer = document.createElement('div');
  layer.className = 'fx-star-layer';
  var n = 10 + Math.round(Math.random() * 4);
  for (var i = 0; i < n; i++) {
    var st = document.createElement('span');
    st.className = 'fx-star';
    st.textContent = FX_STAR_GLYPHS_[i % FX_STAR_GLYPHS_.length];
    // start somewhere on the button's edge, fly outward from its centre
    var ang = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    var sx = r.left + r.width / 2 + Math.cos(ang) * r.width * 0.45;
    var sy = r.top + r.height / 2 + Math.sin(ang) * r.height * 0.45;
    var dist = 18 + Math.random() * 34;
    st.style.left = sx + 'px';
    st.style.top = sy + 'px';
    st.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
    st.style.setProperty('--dy', Math.sin(ang) * dist - 6 + 'px');
    st.style.setProperty('--rot', (Math.random() * 160 - 80) + 'deg');
    st.style.fontSize = (st.textContent === '.' || st.textContent === '˚' ? 16 : 10 + Math.random() * 9) + 'px';
    st.style.animationDelay = Math.round(Math.random() * 90) + 'ms';
    st.style.animationDuration = (650 + Math.random() * 350) + 'ms';
    layer.appendChild(st);
  }
  document.body.appendChild(layer);
  setTimeout(function () { layer.remove(); }, 1200);
}
function wireButtonFx_() {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // desktop: shine on hover + spotlight follows the mouse
  document.addEventListener('pointerover', function (e) {
    var b = e.target.closest && e.target.closest(FX_MAIN_);
    if (b && finePointer && !reduce && !b.contains(e.relatedTarget)) fxShine_(b);
  });
  document.addEventListener('pointermove', function (e) {
    var b = e.target.closest && e.target.closest(FX_MAIN_);
    if (!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    b.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  // everywhere: ripple from the press point; phones also get the shine on tap
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest(FX_ALL_);
    if (!b || b.disabled || reduce) return;
    var r = b.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 2.2;
    var dot = document.createElement('span');
    dot.className = 'fx-ripple';
    dot.style.width = dot.style.height = size + 'px';
    dot.style.left = (e.clientX - r.left) + 'px';
    dot.style.top = (e.clientY - r.top) + 'px';
    b.appendChild(dot);
    setTimeout(function () { dot.remove(); }, 650);
    if (!finePointer && b.matches(FX_MAIN_)) fxShine_(b);
    if (b.matches(FX_MAIN_)) fxStars_(b);
  }, { passive: true });
  // "+ Add Expense" (and the round + on phones) glint every ~4.5s while on screen
  if (!reduce) setInterval(function () {
    if (document.hidden) return;
    document.querySelectorAll('#expense-overview-add-btn, #expense-mobile-add-btn').forEach(function (b) {
      if (b.offsetParent) fxShine_(b);
    });
  }, 4500);
}

/* ---------------------------------------------------------------- */
/* SCREEN NAVIGATION                                                  */
/* ---------------------------------------------------------------- */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active'); });
  document.getElementById(id).classList.add('active');
}

// Maps each app-view to the navbar section it belongs to, purely for highlighting the active nav link.
var NAV_SECTION_MAP_ = {
  'menu-view': 'home',
  'accounts-view': 'personal', 'expense-view': 'personal', 'work-view': 'personal', 'calendar-view': 'personal', 'love-view': 'personal', 'notes-view': 'personal', 'goals-view': 'personal', 'health-view': 'personal',
  'symbols-view': 'tools', 'datediff-view': 'tools', 'eating-view': 'tools',
  'qr-view': 'tools', 'converter-view': 'tools',
  'memory-view': 'games', 'mochi-view': 'games', 'minesweeper-view': 'games'
};

// Which function actually "opens" each view (loads its data, etc.) — used to restore
// the right page after a reload. The Personal views (accounts-view, expense-view)
// go through requirePersonal() so a reload can never bypass the password gate.
var VIEW_OPENERS_ = {
  'accounts-view': function () { requirePersonal(loadAccounts); },
  'converter-view': function () { openConverter(); },
  'symbols-view': loadSymbols,
  'datediff-view': openDateDiff,
  'eating-view': openEating,
  'qr-view': openQrCollection,
  'expense-view': function () { requirePersonal(openExpense); },
  'work-view': function () { requirePersonal(openWork); },
  'calendar-view': function () { requirePersonal(openCalendar); },
  'love-view': function () { requirePersonal(openLove); },
  'notes-view': function () { requirePersonal(openNotes); },
  'goals-view': function () { requirePersonal(openGoals); },
  'health-view': function () { requirePersonal(openHealth); },
  'store-view': function () { openStore(); },
  'memory-view': openMemory,
  'mochi-view': openMochi,
  'minesweeper-view': openMinesweeper
};

/* ---- URLs: every section / tool / game has its own path (no "#") ----
   "/" is Home. Opening a view pushes its path, so links can be shared/bookmarked,
   reloading stays on the same page and the browser Back button works.
   Cloudflare Pages serves index.html for any unknown path (no 404.html), which is
   what lets "/tools/yakult" etc. load this same page. */
var SECTION_PATHS_ = { home: '/' };      // one front page: Home (old /personal, /tools, /games all land there)
var VIEW_PATHS_ = {
  'datediff-view': '/tools/day-counter',
  'converter-view': '/tools/pdf-converter',
  'qr-view': '/tools/qr',
  'symbols-view': '/tools/symbols',
  'eating-view': '/tools/yakult',
  'memory-view': '/games/memory-match',
  'minesweeper-view': '/games/minesweeper',
  'mochi-view': '/games/mochi-fly',
  'accounts-view': '/personal/account',
  'expense-view': '/personal/expenses',
  'work-view': '/personal/work',
  'calendar-view': '/personal/calendar',
  'love-view': '/personal/love',
  'notes-view': '/personal/notes',
  'goals-view': '/personal/goals',
  'health-view': '/personal/food-gym',
  'store-view': '/tools/store'
};
var routing_ = false; // true while applying a URL (load / Back) — don't push it again

function setPath_(path) {
  if (routing_ || !path) return;
  if (location.pathname.replace(/\/+$/, '') === path.replace(/\/+$/, '') ) return;
  try { history.pushState(null, '', path); } catch (e) { /* file:// preview etc. */ }
}

// Opens whatever the current URL points at. Unknown paths fall back to Home.
function routeFromLocation_() {
  var path = location.pathname.replace(/\/+$/, '') || '/';
  routing_ = true;
  try {
    var viewId = Object.keys(VIEW_PATHS_).find(function (k) { return VIEW_PATHS_[k] === path; });
    if (viewId) {
      stopRunningViews_();
      if (/^\/personal\//.test(VIEW_PATHS_[viewId])) {
        // Personal: show Home underneath, then ask for the password first.
        if (!personalUnlocked) { showView('menu-view'); }
      }
      VIEW_OPENERS_[viewId]();
      return;
    }
    goHome('home');   // any other address opens Home; its ✮ logs in
    if (path !== '/') history.replaceState(null, '', '/');
  } finally {
    routing_ = false;
  }
}
window.addEventListener('popstate', function () {
  document.querySelectorAll('.modal-overlay.active').forEach(function (m) { m.classList.remove('active'); });
  closeMobileNavDrawer();
  routeFromLocation_();
});

// Keeps BOTH nav surfaces in sync — the mobile drawer's links and the desktop
// dock's links share the ".app-nav-link" class, so one pass covers both.
function setNavActive(section) {
  document.querySelectorAll('.app-nav-link').forEach(function (el) {
    el.classList.toggle('active', el.dataset.navSection === section);
  });
}

/* ---- Mobile nav drawer (tomato icon top-left → slides along as the drawer
   opens, parking itself top-right once fully open; tapping it there closes
   the drawer again, tomato slides back to top-left) ---- */
function openMobileNavDrawer() {
  if (!document.getElementById('mobile-nav-drawer')) return;
  document.body.classList.add('mobile-nav-open');
  document.getElementById('mobile-nav-drawer').classList.add('open');
  document.getElementById('mobile-nav-scrim').classList.add('active');
}
function closeMobileNavDrawer() {
  if (!document.getElementById('mobile-nav-drawer')) return;
  document.body.classList.remove('mobile-nav-open');
  document.getElementById('mobile-nav-drawer').classList.remove('open');
  document.getElementById('mobile-nav-scrim').classList.remove('active');
  closeMobileNavSubmenus();
}
/* Swipe on phones: left → right opens the menu, right → left closes it (tapping
   outside still closes it too). The swipe must start away from the screen's left
   edge (that edge is Safari's own "go back" swipe), and it's off inside games,
   popups and anything that scrolls sideways. */
var NO_SWIPE_VIEWS_ = ['memory-view', 'mochi-view', 'minesweeper-view'];
function swipeBlocked_(target) {
  if (document.querySelector('.modal-overlay.active')) return true;
  if (NO_SWIPE_VIEWS_.some(function (id) { return document.getElementById(id).style.display === 'block'; })) return true;
  for (var el = target; el && el !== document.body; el = el.parentElement) {
    if (/^(INPUT|TEXTAREA|SELECT|CANVAS)$/.test(el.tagName)) return true;
    if (el.scrollWidth > el.clientWidth + 2) {
      var ox = getComputedStyle(el).overflowX;
      if (ox === 'auto' || ox === 'scroll') return true;
    }
  }
  return false;
}
(function () {
  var sx = 0, sy = 0, t0 = 0, tracking = false;
  document.addEventListener('touchstart', function (e) {
    tracking = false;
    if (e.touches.length !== 1 || window.innerWidth > 760 || !document.getElementById('mobile-nav-drawer')) return;
    var t = e.touches[0];
    var drawerOpen = document.getElementById('mobile-nav-drawer').classList.contains('open');
    if (!drawerOpen && (t.clientX < 30 || swipeBlocked_(e.target))) return;
    sx = t.clientX; sy = t.clientY; t0 = Date.now(); tracking = true;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!tracking || !document.getElementById('mobile-nav-drawer')) return;
    tracking = false;
    var t = e.changedTouches[0];
    var dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6 || Date.now() - t0 > 700) return;
    var drawerOpen = document.getElementById('mobile-nav-drawer').classList.contains('open');
    if (dx > 0 && !drawerOpen) openMobileNavDrawer();
    else if (dx < 0 && drawerOpen) closeMobileNavDrawer();
  }, { passive: true });
})();

function toggleMobileNavDrawer() {
  var isOpen = document.getElementById('mobile-nav-drawer').classList.contains('open');
  if (isOpen) closeMobileNavDrawer(); else openMobileNavDrawer();
}

/* ---- Tools/Games accordion inside the drawer — tap the big item to reveal
   its small items right there, tap a small item to jump straight into that
   tool/game (no need to land on the Tools/Games grid page first). ---- */
function closeMobileNavSubmenus() {
  document.querySelectorAll('.app-nav-submenu').forEach(function (el) {
    el.classList.remove('open');
    el.style.maxHeight = '0px';
  });
  document.querySelectorAll('.app-nav-group-toggle').forEach(function (btn) {
    btn.classList.remove('expanded');
  });
}
function toggleMobileNavSubmenu(section) {
  var submenu = document.querySelector('.app-nav-submenu[data-submenu="' + section + '"]');
  var toggleBtn = document.querySelector('.app-nav-group-toggle[data-nav-section="' + section + '"]');
  if (!submenu || !toggleBtn) return;
  var wasOpen = submenu.classList.contains('open');
  closeMobileNavSubmenus(); // accordion: only one group open at a time
  if (!wasOpen) {
    submenu.classList.add('open');
    submenu.style.maxHeight = submenu.scrollHeight + 'px';
    toggleBtn.classList.add('expanded');
  }
}

// Which opener function each small drawer item ("data-open") jumps to —
// same functions the old Tools/Games cards and desktop dock already use.
var MOBILE_NAV_OPENERS_ = {
  accounts: function () { requirePersonal(loadAccounts); },
  converter: function () { openConverter(); },
  symbols: loadSymbols,
  datediff: openDateDiff,
  eating: openEating,
  qr: openQrCollection,
  expense: function () { requirePersonal(openExpense); },
  work: function () { requirePersonal(openWork); },
  calendar: function () { requirePersonal(openCalendar); },
  memory: openMemory,
  mochi: openMochi,
  minesweeper: openMinesweeper
};

// Controls which part of the Home tab is visible: 'home' = To Do List section only,
// 'tools' = only the Tools cards, 'games' = only the Games cards. Each is exclusive now.
var currentHomeSection_ = 'home';
// Home is one page now: the old Home blocks, Personal cards (after login), Tools, Shop and Games.
function showHomeSection(section) {
  currentHomeSection_ = 'home';
  renderHomeGreeting();
  if (typeof homeShown === 'function') homeShown();   // home.js → homeRefresh → loadHomeData
  setNavActive('home');
  setPath_(SECTION_PATHS_.home);
}

// which fabric / stickers the band at the top wears on each page (deco.js)
var VIEW_DECO_ = {
  'menu-view': 'home', 'love-view': 'love', 'expense-view': 'money', 'work-view': 'work', 'calendar-view': 'calendar',
  'health-view': 'health', 'notes-view': 'notes', 'goals-view': 'goals', 'accounts-view': 'account', 'store-view': 'store',
  'symbols-view': 'tools', 'datediff-view': 'tools', 'eating-view': 'tools', 'qr-view': 'tools', 'converter-view': 'tools',
  'memory-view': 'games', 'mochi-view': 'games', 'minesweeper-view': 'games'
};

function showView(id) {
  var was = document.getElementById(id).style.display === 'block';
  document.querySelectorAll('.app-view').forEach(function (v) { v.style.display = 'none'; });
  document.getElementById(id).style.display = 'block';
  if (!was) window.scrollTo(0, 0);   // a new page starts at its top
  // every page but Home has a ‹ back to Home on the band
  document.body.classList.toggle('personal-view', id !== 'menu-view');
  if (window.NamuDeco) NamuDeco.page(VIEW_DECO_[id] || 'home');
  if (id === 'menu-view') {
    showHomeSection(currentHomeSection_);
  } else {
    setNavActive(NAV_SECTION_MAP_[id] || 'home');
    setPath_(VIEW_PATHS_[id]);
  }

  // The Expense tool's own mobile tab bar lives at the body level now (see
  // index.html comment) so it can actually sit flush with the real screen
  // bottom — show it only while expense-view is the active view.
  var expenseTabbar = document.getElementById('expense-mobile-tabbar');
  if (expenseTabbar) expenseTabbar.classList.toggle('visible', id === 'expense-view');

  syncFixedHeaderOffsets();
}

// There's no fixed top navbar anymore — mobile has a small fixed tomato icon
// top-left instead, desktop has a floating bottom dock. Only the mobile icon
// needs page content to leave it room (so it never sits on top of a section
// title); --navbar-h keeps using whatever existing padding-top: var(--navbar-h)
// rule style.css has for this, it just now means "icon height", not "navbar
// height". Desktop needs no top offset (the dock is fixed at the bottom).
function syncFixedHeaderOffsets() {
  var navH = window.innerWidth <= 760 ? 56 : 0;
  document.documentElement.style.setProperty('--navbar-h', navH + 'px');
}

// Goes to the Home tab showing a specific section ('home' | 'tools' | 'games').
// Since there's no per-view back button anymore, this is the ONLY way to leave any
// tool/game view — so it also doubles as a general "cleanup whatever might still be
// running" step (stopping timers/music/polling), regardless of which view you're
// actually leaving. Harmless no-op for anything that wasn't running.
function goHome(section) {
  stopRunningViews_();
  showView('menu-view');
  showHomeSection(section);
}
function stopRunningViews_() {
  stopSymbolsPolling();
  memoryStopTimer();
  if (typeof mochiStopMusic === 'function') mochiStopMusic();
  if (typeof mochiRAF !== 'undefined' && mochiRAF) cancelAnimationFrame(mochiRAF);
  if (typeof mochiState !== 'undefined') mochiState = 'idle';
  if (typeof msStopTimer === 'function') msStopTimer();
}

/* ---------------------------------------------------------------- */
/* ACCOUNTS                                                           */
/* ---------------------------------------------------------------- */
var accountsData = {};
var currentType = null;
var rowUid_ = 0; // shared counter for unique dynamic-field names (used by Symbols' Add rows)

/* ---- Personal login ----
   Email + password (Supabase Auth on the server). The server hands back a signed token
   that gas-bridge attaches to every request. The token is kept on this device
   (localStorage) and renewed on each visit, so you stay logged in until you log out. */
var PERSONAL_SESSION_KEY_ = 'namuwu_session';
var personalUnlocked = false;
var personalAfterUnlock_ = null;
var personalEmail = '';

(function restorePersonalSession_() {
  var s = null;
  try { s = JSON.parse(localStorage.getItem(PERSONAL_SESSION_KEY_) || 'null'); } catch (e) {}
  if (!s || !s.token) return;
  window.__personalToken = s.token;
  personalEmail = s.email || '';
  personalUnlocked = true;
  // swap for a fresh token in the background; a rejected one fires 'personal-unauthorized'
  setTimeout(function () {
    google.script.run
      .withSuccessHandler(function (r) { if (r && r.token && personalUnlocked) personalSaveSession_(r.token, r.email); })
      .withFailureHandler(function () {})
      .personalRenew();
  }, 0);
})();

function personalSaveSession_(token, email) {
  window.__personalToken = token;
  personalEmail = email || personalEmail;
  try { localStorage.setItem(PERSONAL_SESSION_KEY_, JSON.stringify({ token: token, email: personalEmail })); } catch (e) {}
}
function personalForgetSession_() {
  personalUnlocked = false;
  window.__personalToken = null;
  try { localStorage.removeItem(PERSONAL_SESSION_KEY_); } catch (e) {}
}

function requirePersonal(fn) {
  if (personalUnlocked) { fn(); return; }
  openPersonalGate(fn);
}

function personalGateStatus_(msg, bad) {
  var el = document.getElementById('acc-gate-status');
  el.textContent = msg || '';
  el.classList.toggle('error', !!bad);
  el.classList.toggle('success', !!msg && !bad);
}

function openPersonalGate(afterFn) {
  stopSymbolsPolling();
  personalAfterUnlock_ = afterFn || null;
  document.getElementById('accounts-modal').classList.add('active');
  var form = document.getElementById('acc-gate-form');
  var em = document.getElementById('acc-gate-email'), pw = document.getElementById('acc-gate-pass');
  pw.value = '';
  personalGateStatus_('');
  setTimeout(function () { (em.value ? pw : em).focus(); }, 60);
  form.onsubmit = function (ev) {
    ev.preventDefault();
    var btn = document.getElementById('acc-gate-go');
    if (btn.disabled) return;
    btn.disabled = true;
    personalGateStatus_('Logging in…');
    google.script.run
      .withSuccessHandler(function (r) {
        btn.disabled = false;
        if (r && r.ok) {
          personalUnlocked = true;
          personalSaveSession_(r.token, r.email);
          pw.value = '';
          profileUploadIfNeeded_();
          personalGateStatus_('Welcome back (๑ᵔ⌔ᵔ๑)');
          setTimeout(function () {
            document.getElementById('accounts-modal').classList.remove('active');
            if (typeof homeRefresh === 'function') homeRefresh();
            var fn = personalAfterUnlock_; personalAfterUnlock_ = null;
            if (fn) fn();
          }, 500);
        } else if (r && r.lockedSeconds) {
          var mins = Math.max(1, Math.ceil(r.lockedSeconds / 60));
          personalGateStatus_('Too many tries. Locked for ' + mins + ' more minute' + (mins === 1 ? '' : 's') + ' ʕ´-ก̀ʔᐝ', true);
        } else if (r && r.error) {
          personalGateStatus_(r.error, true);
        } else {
          var left = r && typeof r.attemptsLeft === 'number' ? ' (' + r.attemptsLeft + ' left)' : '';
          personalGateStatus_('Wrong email or password' + left + ' ʕ´-ก̀ʔᐝ', true);
          pw.select();
        }
      })
      .withFailureHandler(function (err) { btn.disabled = false; personalGateStatus_((err && err.message) || 'Something went wrong ʕ´-ก̀ʔᐝ', true); })
      .emailLogin(em.value, pw.value);
  };
}

// Token rejected by the server → lock again and go home.
window.addEventListener('personal-unauthorized', function () {
  if (!personalUnlocked) return;
  personalForgetSession_();
  hideLoading();
  if (typeof homeRefresh === 'function') homeRefresh();
  if (/^\/personal/.test(location.pathname)) goHome('home');
  toast('Please log in again');
});

function lockPersonal(reason) {
  if (!personalUnlocked) return;
  personalForgetSession_();
  document.querySelectorAll('.modal-overlay.active').forEach(function (m) { m.classList.remove('active'); });
  hideLoading();
  if (/^\/personal/.test(location.pathname)) goHome('home');   // back to Home, locked
  if (typeof homeRefresh === 'function') homeRefresh();
  if (reason) toast(reason);
}

function openAccountsGate() { requirePersonal(loadAccounts); }

function loadAccounts() {
  showView('accounts-view');
  showLoading();
  google.script.run
    .withSuccessHandler(function (data) {
      hideLoading();
      accountsData = data;
      var types = Object.keys(data);
      currentType = types[0] || null;
      renderTypeSelect(types);
      renderAccountsList();
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .getAccountsData();
}

function renderTypeSelect(types) {
  var sel = document.getElementById('type-select');
  sel.innerHTML = '';
  types = types.slice().sort(function (a, b) { return String(a).localeCompare(String(b), 'vi', { sensitivity: 'base' }); });
  types.forEach(function (t) {
    var opt = document.createElement('option');
    opt.value = t; opt.textContent = t;
    sel.appendChild(opt);
  });
  sel.value = currentType;
  sel.onchange = function () {
    currentType = sel.value;
    renderAccountsList();
  };
}

function renderAccountsList() {
  var list = document.getElementById('accounts-list');
  list.innerHTML = '';
  var rows = accountsData[currentType] || [];
  if (rows.length === 0) {
    list.innerHTML = '<div class="empty-state"><span class="empty-icon">✿</span>No data for this type yet</div>';
  }
  rows.forEach(function (r) {
    var card = document.createElement('div');
    card.className = 'acc-card';

    var top = document.createElement('div');
    top.className = 'acc-card-top';

    var of = document.createElement('div');
    of.className = 'acc-of';
    of.textContent = r.of || '(không tên)';
    top.appendChild(of);

    var editBtn = document.createElement('button');
    editBtn.className = 'acc-edit-icon-btn';
    editBtn.title = 'Edit';
    editBtn.textContent = '✎';
    editBtn.onclick = function () { openAccountEntryModal(r); };
    top.appendChild(editBtn);

    card.appendChild(top);

    var row = document.createElement('div');
    row.className = 'acc-row';

    var accBtn = document.createElement('button');
    accBtn.className = 'copy-chip';
    accBtn.textContent = 'Account: ' + (r.account || '—');
    accBtn.onclick = function () { copyText(r.account); };
    row.appendChild(accBtn);

    var pwBtn = document.createElement('button');
    pwBtn.className = 'copy-chip pw-chip';
    pwBtn.textContent = 'Password: ••••';
    pwBtn.onclick = function () { copyText(r.password); };
    row.appendChild(pwBtn);

    card.appendChild(row);

    if (r.note) {
      var note = document.createElement('div');
      note.className = 'acc-note';
      var isLink = /^https?:\/\//i.test(String(r.note).trim());
      if (isLink) {
        var a = document.createElement('a');
        a.href = r.note; a.textContent = r.note; a.target = '_blank'; a.rel = 'noopener noreferrer';
        note.appendChild(a);
      } else {
        note.textContent = r.note;
      }
      card.appendChild(note);
    }

    list.appendChild(card);
  });
}

/* ---- Add/Edit a single account entry (row-level) ---- */
var accountEditingRow = null;

function openAccountEntryModal(entry) {
  accountEditingRow = entry ? entry.row : null;
  document.getElementById('account-modal-title').textContent = entry ? 'Edit Account' : 'Add Account';
  document.getElementById('account-field-type').value = currentType || '';
  document.getElementById('account-field-of').value = entry ? entry.of : '';
  document.getElementById('account-field-account').value = entry ? entry.account : '';
  document.getElementById('account-field-password').value = entry ? entry.password : '';
  document.getElementById('account-field-note').value = entry ? entry.note : '';
  document.getElementById('edit-modal').classList.add('active');
}

function saveAccountEntry() {
  var type = document.getElementById('account-field-type').value.trim();
  var of = document.getElementById('account-field-of').value.trim();
  var account = document.getElementById('account-field-account').value.trim();
  var password = document.getElementById('account-field-password').value.trim();
  var note = document.getElementById('account-field-note').value.trim();
  if (!type || !of) { toast('Enter both Type and Of'); return; }

  showLoading();
  var onDone = function (data) {
    hideLoading();
    accountsData = data;
    currentType = type;
    renderTypeSelect(Object.keys(data));
    renderAccountsList();
    document.getElementById('edit-modal').classList.remove('active');
    toast('Saved!');
  };
  var onFail = function (err) { hideLoading(); toast('Error: ' + err.message); };

  if (accountEditingRow) {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(onFail).updateAccountRow(accountEditingRow, type, of, account, password, note);
  } else {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(onFail).addAccountRow(type, of, account, password, note);
  }
}

/* ---------------------------------------------------------------- */
/* SYMBOLS                                                            */
/* ---------------------------------------------------------------- */
var symbolsPollTimer = null;

function renderSymbols(list) {
  var smallGrid = document.getElementById('symbols-small-grid');
  var animalGrid = document.getElementById('symbols-animal-grid');
  var mediumGrid = document.getElementById('symbols-medium-grid');
  smallGrid.innerHTML = '';
  animalGrid.innerHTML = '';
  mediumGrid.innerHTML = '';

  list.forEach(function (item) {
    var cell = document.createElement('div');
    cell.className = 'symbol-cell';
    cell.textContent = item.value;
    cell.title = 'Click to copy';
    cell.onclick = function () { copyText(item.value); };

    if (item.type === 'small') {
      smallGrid.appendChild(cell);
    } else if (item.type === 'animal') {
      animalGrid.appendChild(cell);
    } else {
      mediumGrid.appendChild(cell);
    }
  });
}

function fetchSymbols(silent, onDone) {
  google.script.run
    .withSuccessHandler(function (list) { renderSymbols(list); if (onDone) onDone(); })
    .withFailureHandler(function (err) { if (!silent) toast('Error: ' + err.message); if (onDone) onDone(); })
    .getSymbolsData();
}

function startSymbolsPolling() {
  stopSymbolsPolling();
  // Keep the grid in sync with edits made directly on the Google Sheet.
  symbolsPollTimer = setInterval(function () { fetchSymbols(true); }, 4000);
}

function stopSymbolsPolling() {
  if (symbolsPollTimer) {
    clearInterval(symbolsPollTimer);
    symbolsPollTimer = null;
  }
}

function loadSymbols() {
  showView('symbols-view');
  showLoading();
  fetchSymbols(false, hideLoading);
  startSymbolsPolling();
}

function openAddSymbol() {
  var wrap = document.getElementById('symbol-add-rows');
  wrap.innerHTML = '';
  addSymbolRow();
  document.getElementById('symbol-add-modal').classList.add('active');
}
function addSymbolRow() {
  var uid = 'sr' + (rowUid_++);
  var wrap = document.getElementById('symbol-add-rows');
  var row = document.createElement('div');
  row.className = 'symbol-add-row';
  row.innerHTML =
    '<select class="s-type">' +
      '<option value="animal">animal</option>' +
      '<option value="medium">medium</option>' +
      '<option value="small">small</option>' +
    '</select>' +
    '<input type="text" class="s-value" name="' + uid + '-value" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Detail">';
  wrap.appendChild(row);
}
function saveSymbols() {
  var items = [];
  document.querySelectorAll('#symbol-add-rows .symbol-add-row').forEach(function (row) {
    var type = row.querySelector('.s-type').value;
    var value = row.querySelector('.s-value').value.trim();
    if (value) items.push({ type: type, value: value });
  });
  if (items.length === 0) { toast('Nothing entered yet'); return; }
  showLoading();
  google.script.run
    .withSuccessHandler(function () {
      document.getElementById('symbol-add-modal').classList.remove('active');
      toast('Saved!');
      fetchSymbols(false, hideLoading);
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .addSymbolsBatch(items);
}

/* ---------------------------------------------------------------- */
/* DAY COUNT                                                          */
/* ---------------------------------------------------------------- */
var LOVE_DAY_START = '2026-05-09';

function openDateDiff() {
  showView('datediff-view');
  datediffCalc();
}
// Love day lives on the cover of the album in the Love house now (love.js)
function loveDayCount() {
  var start = new Date(LOVE_DAY_START + 'T00:00:00Z');
  var now = new Date();
  var todayUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  return Math.floor((todayUTC - start) / 86400000) + 1;   // the start date itself is Day 1
}

function renderLoveDay() {
  var start = new Date(LOVE_DAY_START + 'T00:00:00Z');
  var now = new Date();
  var todayUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  // +1 so the start date itself counts as Day 1.
  var count = Math.floor((todayUTC - start) / 86400000) + 1;
  document.getElementById('loveday-line').textContent = 'Love day: ' + formatThousands(count);
}

function datediffCalc() {
  var startVal = document.getElementById('datediff-start').value;
  var endVal = document.getElementById('datediff-end').value;
  var out = document.getElementById('datediff-days');
  var ymdOut = document.getElementById('datediff-ymd');
  if (!startVal || !endVal) {
    out.textContent = '0';
    if (ymdOut) ymdOut.textContent = '';
    return;
  }

  // Parse as UTC midnight so partial-day/timezone drift never skews the count.
  var start = new Date(startVal + 'T00:00:00Z');
  var end = new Date(endVal + 'T00:00:00Z');
  var diff = Math.round(Math.abs(end - start) / 86400000);
  out.textContent = formatThousands(diff);

  if (ymdOut) ymdOut.textContent = datediffYMD(start, end);
}

// Calendar-aware breakdown into years / months / days (handles either date order).
function datediffYMD(dateA, dateB) {
  var early = dateA <= dateB ? dateA : dateB;
  var late = dateA <= dateB ? dateB : dateA;

  var years = late.getUTCFullYear() - early.getUTCFullYear();
  var months = late.getUTCMonth() - early.getUTCMonth();
  var days = late.getUTCDate() - early.getUTCDate();

  if (days < 0) {
    var prevMonthLastDay = new Date(Date.UTC(late.getUTCFullYear(), late.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  var parts = [];
  parts.push(years + (years === 1 ? ' year' : ' years'));
  parts.push(months + (months === 1 ? ' month' : ' months'));
  parts.push(days + (days === 1 ? ' day' : ' days'));
  return parts.join(', ');
}

function datediffSwap() {
  var startEl = document.getElementById('datediff-start');
  var endEl = document.getElementById('datediff-end');
  var tmp = startEl.value;
  startEl.value = endEl.value;
  endEl.value = tmp;
  datediffCalc();
}

/* ---------------------------------------------------------------- */
/* MEMORY MATCH                                                       */
/* ---------------------------------------------------------------- */
var MEMORY_EMOJIS = ['🌷', '🐰', '🍰', '💗', '🎀', '🌙', '🍓', '🦋', '🧁', '⭐'];
var memoryDeck = [];
var memoryCardEls = [];
var memoryFlipped = [];
var memoryMatched = [];
var memoryMoves = 0;
var memoryLocked = false;
var memoryTimerInterval = null;
var memoryStartTime = null;
var memoryElapsedSeconds = 0;
var memoryScoreSaved = false;
var memoryCombo = 0;
var memoryBestTime = null;

/* -- Web Audio SFX engine (shares the browser's audio context lazily created on first sound) -- */
var memoryAudioCtx = null;
function memoryEnsureAudio() {
  if (!memoryAudioCtx) {
    try { memoryAudioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no-op */ }
  }
  if (memoryAudioCtx && memoryAudioCtx.state === 'suspended') memoryAudioCtx.resume();
}
function memoryTone_(ctx, now, freq, dur, waveType, peak, delay) {
  var t = now + (delay || 0);
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = waveType; o.frequency.value = freq;
  o.connect(g); g.connect(ctx.destination);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.start(t); o.stop(t + dur + 0.02);
}
function memoryPlaySfx(type) {
  memoryEnsureAudio();
  if (!memoryAudioCtx) return;
  var ctx = memoryAudioCtx, now = ctx.currentTime;

  if (type === 'flip') {
    memoryTone_(ctx, now, 540, 0.06, 'triangle', 0.10);
  } else if (type === 'match') {
    memoryTone_(ctx, now, 880, 0.1, 'sine', 0.14);
    memoryTone_(ctx, now, 1320, 0.12, 'sine', 0.10, 0.06);
  } else if (type === 'wrong') {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(320, now);
    o.frequency.exponentialRampToValueAtTime(220, now + 0.14);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    o.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + 0.18);
  } else if (type === 'close') {
    var wo = ctx.createOscillator(), wg = ctx.createGain();
    wo.type = 'sawtooth';
    wo.frequency.setValueAtTime(280, now);
    wo.frequency.exponentialRampToValueAtTime(150, now + 0.14);
    wg.gain.setValueAtTime(0.0001, now);
    wg.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
    wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    wo.connect(wg); wg.connect(ctx.destination);
    wo.start(now); wo.stop(now + 0.18);
  } else if (type === 'combo') {
    memoryTone_(ctx, now, 1300, 0.14, 'sine', 0.16);
  } else if (type === 'complete') {
    [523, 659, 784, 1047].forEach(function (f, i) { memoryTone_(ctx, now, f, 0.14, 'triangle', 0.13, i * 0.1); });
  } else if (type === 'newRecord') {
    [660, 880, 1108, 1320, 1568].forEach(function (f, i) { memoryTone_(ctx, now, f, 0.16, 'sine', 0.15, i * 0.08); });
  } else if (type === 'click') {
    memoryTone_(ctx, now, 600, 0.035, 'square', 0.06);
  } else if (type === 'start') {
    var so = ctx.createOscillator(), sg = ctx.createGain();
    so.type = 'sawtooth';
    so.frequency.setValueAtTime(220, now);
    so.frequency.exponentialRampToValueAtTime(560, now + 0.2);
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.exponentialRampToValueAtTime(0.12, now + 0.04);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    so.connect(sg); sg.connect(ctx.destination);
    so.start(now); so.stop(now + 0.26);
    memoryTone_(ctx, now, 700, 0.08, 'triangle', 0.12, 0.22);
  }
}

function openMemory() {
  showView('memory-view');
  memoryShowStartScreen();
}

function memoryShowStartScreen() {
  memoryStopTimer();
  document.getElementById('memory-start-screen').style.display = 'flex';
  document.getElementById('memory-stats').style.display = 'none';
  document.getElementById('memory-grid').style.display = 'none';
}

function memoryFormatTime(totalSeconds) {
  var m = Math.floor(totalSeconds / 60);
  var s = totalSeconds % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

function memoryStartTimer() {
  memoryStartTime = Date.now();
  memoryElapsedSeconds = 0;
  document.getElementById('memory-timer').textContent = '00:00';
  clearInterval(memoryTimerInterval);
  memoryTimerInterval = setInterval(function () {
    memoryElapsedSeconds = Math.floor((Date.now() - memoryStartTime) / 1000);
    document.getElementById('memory-timer').textContent = memoryFormatTime(memoryElapsedSeconds);
  }, 1000);
}

function memoryStopTimer() {
  clearInterval(memoryTimerInterval);
  memoryTimerInterval = null;
}

// Called by the Start button (first entry) and by "New Game" (mid-play restart) —
// both actually begin a fresh, timed round.
function memoryNewGame() {
  document.getElementById('memory-result-modal').classList.remove('active');
  document.getElementById('memory-start-screen').style.display = 'none';
  document.getElementById('memory-stats').style.display = 'flex';
  document.getElementById('memory-grid').style.display = 'grid';

  memoryDeck = shuffleArray(MEMORY_EMOJIS.concat(MEMORY_EMOJIS));
  memoryFlipped = [];
  memoryMatched = [];
  memoryMoves = 0;
  memoryLocked = false;
  memoryScoreSaved = false;
  memoryCombo = 0;
  document.getElementById('memory-moves').textContent = '0';
  document.getElementById('memory-matches').textContent = '0';
  document.getElementById('memory-player-name').value = '';
  renderMemoryGrid();
  memoryStartTimer();
  memoryPlaySfx('start');

  // fetch the current best time (for a live "new record" check when this round finishes)
  google.script.run
    .withSuccessHandler(function (list) { memoryBestTime = list.length ? list[0].time : null; })
    .withFailureHandler(function () { memoryBestTime = null; })
    .getLeaderboard();
}

function shuffleArray(arr) {
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}

function renderMemoryGrid() {
  var grid = document.getElementById('memory-grid');
  grid.innerHTML = '';
  memoryCardEls = [];
  memoryDeck.forEach(function (emoji, idx) {
    var card = document.createElement('div');
    card.className = 'memory-card';
    card.innerHTML =
      '<div class="memory-card-inner">' +
        '<div class="memory-card-face memory-card-back">✿</div>' +
        '<div class="memory-card-face memory-card-front">' + emoji + '</div>' +
      '</div>';
    card.onclick = function () { memoryFlip(idx); };
    grid.appendChild(card);
    memoryCardEls.push(card);
  });
}

function memoryFlip(idx) {
  if (memoryLocked) return;
  if (memoryFlipped.indexOf(idx) !== -1) return;
  if (memoryMatched.indexOf(idx) !== -1) return;
  if (memoryFlipped.length >= 2) return;

  memoryCardEls[idx].classList.add('flipped');
  memoryFlipped.push(idx);
  memoryPlaySfx('flip');

  if (memoryFlipped.length === 2) {
    memoryMoves++;
    document.getElementById('memory-moves').textContent = memoryMoves;
    memoryLocked = true;

    var i1 = memoryFlipped[0], i2 = memoryFlipped[1];
    var isMatch = memoryDeck[i1] === memoryDeck[i2];

    if (isMatch) {
      memoryCombo++;
      memoryPlaySfx(memoryCombo >= 2 ? 'combo' : 'match');
      setTimeout(function () {
        memoryMatched.push(i1, i2);
        memoryCardEls[i1].classList.add('matched');
        memoryCardEls[i2].classList.add('matched');
        document.getElementById('memory-matches').textContent = memoryMatched.length / 2;
        memoryFlipped = [];
        memoryLocked = false;
        if (memoryMatched.length === memoryDeck.length) {
          memoryOnWin();
        }
      }, 450);
    } else {
      memoryCombo = 0;
      memoryPlaySfx('wrong');
      setTimeout(function () {
        memoryCardEls[i1].classList.remove('flipped');
        memoryCardEls[i2].classList.remove('flipped');
        memoryFlipped = [];
        memoryLocked = false;
        memoryPlaySfx('close');
      }, 800);
    }
  }
}

function memoryOnWin() {
  memoryStopTimer();
  memoryPlaySfx('complete');
  if (window.NamuCoins) NamuCoins.earn(100);
  var isRecord = memoryBestTime === null || memoryElapsedSeconds < memoryBestTime;
  if (isRecord) setTimeout(function () { memoryPlaySfx('newRecord'); }, 260);
  document.getElementById('memory-result-time').textContent = memoryFormatTime(memoryElapsedSeconds);
  document.getElementById('memory-result-modal').classList.add('active');
  confetti(null, null, 50);
  memoryLoadLeaderboard();
}

function memoryRenderLeaderboard(list) {
  var body = document.getElementById('memory-leaderboard-body');
  body.innerHTML = '';
  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="4" style="text-align:center;opacity:.6;">No scores yet ✿</td></tr>';
    return;
  }
  list.forEach(function (item, i) {
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + (i + 1) + '</td>' +
      '<td>' + item.name + '</td>' +
      '<td>' + memoryFormatTime(item.time) + '</td>' +
      '<td>' + item.moves + '</td>';
    body.appendChild(tr);
  });
}

function memoryLoadLeaderboard() {
  google.script.run
    .withSuccessHandler(memoryRenderLeaderboard)
    .withFailureHandler(function (err) { toast('Error: ' + err.message); })
    .getLeaderboard();
}

function memorySaveScore() {
  if (memoryScoreSaved) { toast('Already saved this round'); return; }
  var name = document.getElementById('memory-player-name').value.trim();
  if (!name) { toast('Enter your name first'); return; }
  memoryPlaySfx('click');
  showLoading();
  google.script.run
    .withSuccessHandler(function (list) {
      hideLoading();
      memoryScoreSaved = true;
      memoryRenderLeaderboard(list);
      toast('Saved!');
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .submitScore(name, memoryElapsedSeconds, memoryMoves);
}

/* ---------------------------------------------------------------- */
/* MOCHI FLY                                                           */
/* ---------------------------------------------------------------- */
// Palette from the reference boards: Watermelon/Canary/Limeade/Emerald/Royal Blue
// + Cherry Blossom Pink/Fawn/Maize/Sky Blue/Olivine
var mochiColors = { pink: '#E36D9B', yellow: '#FFF183', teal: '#10B183' };
var mochiColor = 'pink';
var mochiThemes = ['strawberry', 'icecream', 'cloud'];
var mochiThemeColor = { strawberry: '#FAA4B5', icecream: '#F8B77C', cloud: '#82BA88' };
// Background gradients per phase (top, bottom), blended smoothly between them at draw time.
var mochiBgPhases = [
  { top: '#70C1E1', bottom: '#E7DD6A' }, // day
  { top: '#F8B77C', bottom: '#FAA4B5' }, // sunset
  { top: '#2B4789', bottom: '#16213F' }  // night
];
var mochiBgPos = 0; // continuously eased position, wraps every 3 units (one full day/sunset/night cycle)

var mochiCanvas, mochiCtx;
var mochiState = 'idle'; // idle | playing | paused | gameover
var mochiBird = { x: 0, y: 0, vy: 0, r: 16, sx: 1, sy: 1 };
var mochiParallaxOffset = 0;
var mochiGravity = 0.5, mochiFlapPower = -8.5;
var mochiPipeWidth = 60, mochiPipeGap = 165, mochiPipeSpeed = 2.6, mochiSpawnDistance = 220;
var mochiPipes = [];
var mochiDistanceSinceSpawn = 0;
var mochiScore = 0;
var mochiCoins_ = 0;   // coins earned this round (+10 per pillar)
var mochiBest = 0;
var mochiScoreSaved = false;
var mochiRAF = null;
var mochiLastFrameTime = 0;

var mochiMusicOn = true;
var mochiAudioCtx = null;
var mochiMusicTimer = null;
var mochiMusicNotes = [261.6, 293.7, 329.6, 392.0, 440.0];

function openMochi() {
  showView('mochi-view');
  mochiShowStartScreen();
}

function mochiShowStartScreen() {
  mochiState = 'idle';
  document.getElementById('mochi-start-screen').style.display = 'flex';
  document.getElementById('mochi-game-wrap').style.display = 'none';
  mochiLoadLeaderboardInto('mochi-leaderboard-body');
}

function mochiLoadLeaderboardInto(bodyId) {
  google.script.run
    .withSuccessHandler(function (list) {
      mochiRenderLeaderboard(list, bodyId);
      mochiBest = list.length ? list[0].score : 0;
      var bestEl = document.getElementById('mochi-best');
      if (bestEl) bestEl.textContent = mochiBest;
    })
    .withFailureHandler(function (err) { toast('Error: ' + err.message); })
    .getMochiLeaderboard();
}

function mochiRenderLeaderboard(list, bodyId) {
  var body = document.getElementById(bodyId);
  body.innerHTML = '';
  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="3" style="text-align:center;opacity:.6;">No scores yet ✿</td></tr>';
    return;
  }
  list.forEach(function (item, i) {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + (i + 1) + '</td><td>' + item.name + '</td><td>' + item.score + '</td>';
    body.appendChild(tr);
  });
}

function mochiInitCanvas() {
  mochiCanvas = document.getElementById('mochi-canvas');
  mochiCtx = mochiCanvas.getContext('2d');
  mochiResizeCanvas();
  if (!mochiCanvas.dataset.wired) {
    mochiCanvas.dataset.wired = '1';
    mochiCanvas.addEventListener('pointerdown', function (e) { e.preventDefault(); mochiFlap(); });
    window.addEventListener('resize', mochiResizeCanvas);
  }
}

function mochiResizeCanvas() {
  if (!mochiCanvas) return;
  var rect = mochiCanvas.getBoundingClientRect();
  mochiCanvas.width = rect.width;
  mochiCanvas.height = rect.height;
}

function mochiStartGame() {
  document.getElementById('mochi-start-screen').style.display = 'none';
  document.getElementById('mochi-game-wrap').style.display = 'block';
  mochiInitCanvas();
  mochiResetState();
  mochiState = 'playing';
  mochiLastFrameTime = 0;
  mochiPlaySfx('whoosh');
  mochiStartMusic();
  mochiRAF = requestAnimationFrame(mochiLoop);
}

function mochiResetState() {
  var w = mochiCanvas.width, h = mochiCanvas.height;
  mochiBird.r = Math.max(14, h * 0.035);
  mochiBird.x = w * 0.28;
  mochiBird.y = h / 2;
  mochiBird.vy = 0;
  mochiBird.sx = 1;
  mochiBird.sy = 1;
  mochiParallaxOffset = 0;
  mochiBgPos = 0;

  mochiPipeWidth = Math.max(50, w * 0.16);
  mochiPipeGap = Math.max(140, h * 0.3);
  mochiPipeSpeed = Math.max(2, w * 0.006);
  mochiGravity = h * 0.0011;
  mochiFlapPower = -h * 0.0155;
  mochiSpawnDistance = w * 0.55;

  mochiPipes = [];
  mochiDistanceSinceSpawn = 0;
  mochiScore = 0;
  mochiCoins_ = 0;
  document.getElementById('mochi-score').textContent = '0';
  document.getElementById('mochi-best').textContent = mochiBest;
}

function mochiFlap() {
  if (mochiState !== 'playing') return;
  mochiBird.vy = mochiFlapPower;
  mochiBird.sy = 1.16;
  mochiBird.sx = 0.87;
  mochiPlaySfx('pop');
}

// requestAnimationFrame passes a high-res timestamp; we use it to scale every
// per-frame change by real elapsed time, so the game runs at the same speed
// regardless of a device's actual refresh rate (60Hz vs 90/120Hz phones, etc).
function mochiLoop(timestamp) {
  if (mochiState !== 'playing') return;
  if (!mochiLastFrameTime) mochiLastFrameTime = timestamp;
  var dtSeconds = (timestamp - mochiLastFrameTime) / 1000;
  mochiLastFrameTime = timestamp;
  dtSeconds = Math.min(dtSeconds, 0.05); // clamp huge gaps (tab switch, lag spike)
  var dt = dtSeconds * 60; // 1.0 == exactly one 60fps frame's worth of time

  mochiUpdate(dt);
  mochiDraw();
  mochiRAF = requestAnimationFrame(mochiLoop);
}

function mochiUpdate(dt) {
  mochiBird.vy += mochiGravity * dt;
  mochiBird.y += mochiBird.vy * dt;
  mochiBird.sy += (1 - mochiBird.sy) * Math.min(1, 0.25 * dt);
  mochiBird.sx += (1 - mochiBird.sx) * Math.min(1, 0.25 * dt);
  mochiParallaxOffset += mochiPipeSpeed * 0.3 * dt;
  mochiBgPos += (mochiScore / 10 - mochiBgPos) * Math.min(1, 0.03 * dt);

  mochiDistanceSinceSpawn += mochiPipeSpeed * dt;
  if (mochiDistanceSinceSpawn >= mochiSpawnDistance) {
    mochiDistanceSinceSpawn = 0;
    mochiSpawnPipe();
  }

  for (var i = mochiPipes.length - 1; i >= 0; i--) {
    var p = mochiPipes[i];
    p.x -= mochiPipeSpeed * dt;

    if (!p.passed && p.x + mochiPipeWidth < mochiBird.x - mochiBird.r) {
      p.passed = true;
      mochiScore++;
      mochiCoins_ += 10;
      document.getElementById('mochi-score').textContent = mochiScore;
      mochiPlaySfx('ding');
    }

    mochiCheckStrawberry(p);
    if (mochiCollides(p)) { mochiGameOver(); return; }
    if (p.x + mochiPipeWidth < -10) mochiPipes.splice(i, 1);
  }

  if (mochiBird.y + mochiBird.r > mochiCanvas.height || mochiBird.y - mochiBird.r < 0) {
    mochiGameOver();
  }
}

function mochiSpawnPipe() {
  var margin = mochiCanvas.height * 0.08;
  var h = mochiCanvas.height;
  var theme = mochiThemes[Math.floor(Math.random() * mochiThemes.length)];

  // Rare double-gap pipe with a bonus strawberry hiding in one of the two gaps.
  var doubleGap = mochiPipeGap * 0.82;
  var middleMin = Math.max(28, h * 0.05);
  var usable = h - margin * 2 - doubleGap * 2 - middleMin;

  if (Math.random() < 0.12 && usable > 0) {
    var gapY1 = margin + Math.random() * usable;
    var middleThickness = middleMin + Math.random() * (usable - (gapY1 - margin));
    var gapY2 = gapY1 + doubleGap + middleThickness;
    if (gapY2 + doubleGap > h - margin) gapY2 = h - margin - doubleGap;

    var segments = [
      { y0: 0, y1: gapY1 },
      { y0: gapY1 + doubleGap, y1: gapY2 },
      { y0: gapY2 + doubleGap, y1: h }
    ];
    var strawberryInFirstGap = Math.random() < 0.5;
    var strawberryY = strawberryInFirstGap ? gapY1 + doubleGap / 2 : gapY2 + doubleGap / 2;

    mochiPipes.push({
      x: mochiCanvas.width, passed: false, theme: theme,
      segments: segments,
      strawberry: { y: strawberryY, collected: false }
    });
  } else {
    var gapY = margin + Math.random() * (h - margin * 2 - mochiPipeGap);
    mochiPipes.push({
      x: mochiCanvas.width, passed: false, theme: theme,
      segments: [{ y0: 0, y1: gapY }, { y0: gapY + mochiPipeGap, y1: h }],
      strawberry: null
    });
  }
}

function mochiCollides(p) {
  var bx = mochiBird.x, by = mochiBird.y, br = mochiBird.r;
  if (bx + br < p.x || bx - br > p.x + mochiPipeWidth) return false;
  for (var i = 0; i < p.segments.length; i++) {
    var s = p.segments[i];
    if (by - br < s.y1 && by + br > s.y0) return true;
  }
  return false;
}

function mochiCheckStrawberry(p) {
  if (!p.strawberry || p.strawberry.collected) return;
  var dx = mochiBird.x - (p.x + mochiPipeWidth / 2);
  var dy = mochiBird.y - p.strawberry.y;
  var pickupR = mochiPipeWidth * 0.35 + mochiBird.r * 0.6;
  if (dx * dx + dy * dy < pickupR * pickupR) {
    p.strawberry.collected = true;
    mochiScore += 2;
    document.getElementById('mochi-score').textContent = mochiScore;
    mochiPlaySfx('ding');
  }
}

function mochiRoundRect(ctx, x, y, w, h, r) {
  if (h <= 0) return;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function mochiHexToRgb_(hex) {
  var n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function mochiLerpColor_(hexA, hexB, t) {
  var a = mochiHexToRgb_(hexA), b = mochiHexToRgb_(hexB);
  var r = Math.round(a.r + (b.r - a.r) * t);
  var g = Math.round(a.g + (b.g - a.g) * t);
  var bl = Math.round(a.b + (b.b - a.b) * t);
  return 'rgb(' + r + ',' + g + ',' + bl + ')';
}

function mochiDrawBackground(ctx, w, h) {
  var wrapped = mochiBgPos % 3;
  if (wrapped < 0) wrapped += 3;
  var phaseIndex = Math.floor(wrapped);
  var nextIndex = (phaseIndex + 1) % 3;
  var t = wrapped - phaseIndex;

  var from = mochiBgPhases[phaseIndex], to = mochiBgPhases[nextIndex];
  var topColor = mochiLerpColor_(from.top, to.top, t);
  var bottomColor = mochiLerpColor_(from.bottom, to.bottom, t);

  var grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // stars fade in/out smoothly as the night phase approaches/recedes
  var nightAmount = phaseIndex === 2 ? (1 - t) : (nextIndex === 2 ? t : 0);
  if (nightAmount > 0.02) {
    ctx.fillStyle = 'rgba(255,255,255,' + (0.8 * nightAmount) + ')';
    for (var i = 0; i < 20; i++) {
      var sx = (i * 53) % w;
      var sy = (i * 97) % (h * 0.6);
      ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  mochiDrawParallax(ctx, w, h, nightAmount);
}

// Soft drifting blobs behind the pipes, scrolling slower than the foreground for a parallax feel.
function mochiDrawParallax(ctx, w, h, nightAmount) {
  var count = 5;
  var span = w * 1.4;
  var alpha = 0.45 - nightAmount * 0.33; // dimmer during the night phase
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,' + alpha + ')';
  for (var i = 0; i < count; i++) {
    var raw = (i * (span / count)) - (mochiParallaxOffset % span);
    var x = ((raw % span) + span) % span - span * 0.1;
    var y = h * (0.12 + (i % 3) * 0.1);
    var r = 16 + (i % 3) * 9;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function mochiDrawPipe(ctx, p, h) {
  ctx.fillStyle = mochiThemeColor[p.theme];
  p.segments.forEach(function (s) {
    mochiRoundRect(ctx, p.x, s.y0, mochiPipeWidth, s.y1 - s.y0, 12);
    ctx.fill();
  });

  if (p.strawberry && !p.strawberry.collected) {
    var bob = Math.sin(Date.now() / 300 + p.x * 0.02) * 3;
    ctx.font = Math.max(16, mochiPipeWidth * 0.5) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🍓', p.x + mochiPipeWidth / 2, p.strawberry.y + bob);
    ctx.textBaseline = 'alphabetic';
  }
}

function mochiDrawBird(ctx) {
  var b = mochiBird;
  ctx.save();
  ctx.translate(b.x, b.y);
  var angle = Math.max(-0.4, Math.min(0.9, b.vy * 0.05));
  ctx.rotate(angle);
  ctx.scale(b.sx, b.sy);
  ctx.fillStyle = mochiColors[mochiColor];
  ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
  // rim outline (white + dark) so the mochi always reads clearly against any background phase
  ctx.lineWidth = Math.max(2, b.r * 0.14);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.stroke();
  ctx.lineWidth = Math.max(1, b.r * 0.05);
  ctx.strokeStyle = 'rgba(90,74,74,0.55)';
  ctx.stroke();
  ctx.restore();
}

function mochiDraw() {
  var ctx = mochiCtx, w = mochiCanvas.width, h = mochiCanvas.height;
  mochiDrawBackground(ctx, w, h);
  mochiPipes.forEach(function (p) { mochiDrawPipe(ctx, p, h); });
  mochiDrawBird(ctx);
}

function mochiGameOver() {
  mochiState = 'gameover';
  if (mochiCoins_ && window.NamuCoins) NamuCoins.earn(mochiCoins_);   // +10 a pillar, paid when the round ends
  mochiCoins_ = 0;
  cancelAnimationFrame(mochiRAF);
  mochiStopMusic();
  mochiPlaySfx('bonk');

  var isRecord = mochiScore > mochiBest;
  document.getElementById('mochi-result-score').textContent = mochiScore;
  document.getElementById('mochi-newrecord').style.display = isRecord ? 'block' : 'none';
  if (isRecord) {
    mochiPlaySfx('sparkle');
    mochiBest = mochiScore;
    document.getElementById('mochi-best').textContent = mochiBest;
  }
  document.getElementById('mochi-player-name').value = '';
  mochiScoreSaved = false;
  document.getElementById('mochi-result-modal').classList.add('active');
  if (isRecord) confetti(null, null, 50);
  mochiLoadLeaderboardInto('mochi-result-leaderboard-body');
}

function mochiSaveScore() {
  if (mochiScoreSaved) { toast('Already saved this round'); return; }
  var name = document.getElementById('mochi-player-name').value.trim();
  if (!name) { toast('Enter your name first'); return; }
  showLoading();
  google.script.run
    .withSuccessHandler(function (list) {
      hideLoading();
      mochiScoreSaved = true;
      mochiRenderLeaderboard(list, 'mochi-result-leaderboard-body');
      toast('Saved!');
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .submitMochiScore(name, mochiScore);
}

function mochiPause() {
  if (mochiState !== 'playing') return;
  mochiState = 'paused';
  cancelAnimationFrame(mochiRAF);
  mochiStopMusic();
  document.getElementById('mochi-pause-overlay').style.display = 'flex';
}

function mochiResume() {
  if (mochiState !== 'paused') return;
  mochiState = 'playing';
  mochiLastFrameTime = 0;
  document.getElementById('mochi-pause-overlay').style.display = 'none';
  mochiStartMusic();
  mochiRAF = requestAnimationFrame(mochiLoop);
}

function mochiToggleMusic() {
  mochiMusicOn = !mochiMusicOn;
  document.getElementById('mochi-music-btn').textContent = mochiMusicOn ? '♫' : '♪̶';
  if (mochiMusicOn && mochiState === 'playing') mochiStartMusic();
  else mochiStopMusic();
}

/* -- Web Audio SFX + gentle generative lo-fi loop (no external audio files needed) -- */
function mochiEnsureAudio() {
  if (!mochiAudioCtx) {
    try { mochiAudioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no-op */ }
  }
  if (mochiAudioCtx && mochiAudioCtx.state === 'suspended') mochiAudioCtx.resume();
}

function mochiPlaySfx(type) {
  mochiEnsureAudio();
  if (!mochiAudioCtx) return;
  var ctx = mochiAudioCtx, now = ctx.currentTime;

  if (type === 'whoosh') {
    var wo = ctx.createOscillator(), wg = ctx.createGain();
    wo.type = 'sawtooth';
    wo.frequency.setValueAtTime(200, now);
    wo.frequency.exponentialRampToValueAtTime(600, now + 0.25);
    wg.gain.setValueAtTime(0.001, now);
    wg.gain.exponentialRampToValueAtTime(0.15, now + 0.05);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    wo.connect(wg); wg.connect(ctx.destination);
    wo.start(now); wo.stop(now + 0.32);
    return;
  }
  if (type === 'sparkle') {
    [660, 880, 1108, 1320].forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      o.connect(g); g.connect(ctx.destination);
      var t = now + i * 0.08;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.start(t); o.stop(t + 0.22);
    });
    return;
  }

  var freq = 440, dur = 0.12, waveType = 'sine', peak = 0.18;
  if (type === 'pop') { freq = 520; dur = 0.08; waveType = 'triangle'; }
  else if (type === 'ding') { freq = 880; dur = 0.18; waveType = 'sine'; }
  else if (type === 'bonk') { freq = 110; dur = 0.25; waveType = 'square'; peak = 0.22; }

  var osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = waveType; osc.frequency.value = freq;
  osc.connect(gain); gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.start(now); osc.stop(now + dur + 0.02);
}

function mochiPlayMusicNote() {
  if (!mochiAudioCtx || !mochiMusicOn) return;
  var ctx = mochiAudioCtx, now = ctx.currentTime;
  var freq = mochiMusicNotes[Math.floor(Math.random() * mochiMusicNotes.length)] / 2;
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  o.connect(g); g.connect(ctx.destination);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.05, now + 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
  o.start(now); o.stop(now + 1.5);
}

function mochiStartMusic() {
  if (!mochiMusicOn) return;
  mochiEnsureAudio();
  if (!mochiAudioCtx) return;
  mochiStopMusic();
  mochiPlayMusicNote();
  mochiMusicTimer = setInterval(mochiPlayMusicNote, 1600);
}

function mochiStopMusic() {
  clearInterval(mochiMusicTimer);
  mochiMusicTimer = null;
}

/* ---------------------------------------------------------------- */
/* SHARED: HTML-escape helper (used by Expense, QR, Home to-do, etc.) */
/* ---------------------------------------------------------------- */
function icdEscape(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ---------------------------------------------------------------- */
/* EATING TRACKER                                                      */
/* ---------------------------------------------------------------- */
var eatingData = [];
var eatingBusy_ = false;

function openEating() {
  showView('eating-view');
  loadEatingData();
}

function loadEatingData() {
  showLoading();
  google.script.run
    .withSuccessHandler(function (list) {
      hideLoading();
      eatingData = list;
      renderEatingStats();
      renderEatingCalendar();
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .getEatingData();
}

function renderEatingStats() {
  var yes = 0, tracked = 0;
  eatingData.forEach(function (d) {
    if (d.yakultMarked) tracked++;
    if (d.yakultMarked && d.yakultYes) yes++;
  });
  document.getElementById('eating-stat-yakult').textContent = yes + (yes === 1 ? ' time' : ' times');
  document.getElementById('eating-stat-days').textContent = tracked + ' / 31';
}

function eatingStateOf_(d) {
  if (!d.yakultMarked) return null;
  return d.yakultYes ? 'yes' : 'no';
}

function renderEatingCalendar() {
  var grid = document.getElementById('eating-calendar');
  grid.innerHTML = '';
  eatingData.forEach(function (d) {
    var st = eatingStateOf_(d);
    var cell = document.createElement('div');
    cell.className = 'eating-day-cell' + (st ? ' has-data state-' + st : '');
    cell.innerHTML =
      '<div class="eating-day-num">' + d.day + '</div>' +
      (st === 'yes' ? '<div class="eating-day-icons">🥛</div>' : '') +
      (st === 'no' ? '<div class="eating-day-icons eating-day-no">✕</div>' : '');
    cell.onclick = function () { eatingCycleDay(d.day); };
    grid.appendChild(cell);
  });
}

// Tap a day: unmarked → yes → no → unmarked. Updates instantly, then syncs;
// rolls back with a toast if the server call fails.
function eatingCycleDay(day) {
  if (eatingBusy_) return;
  var entry = eatingData[day - 1];
  if (!entry) return;
  var prev = { yakultMarked: entry.yakultMarked, yakultYes: entry.yakultYes };
  var cur = eatingStateOf_(entry);
  var next = cur === null ? 'yes' : (cur === 'yes' ? 'no' : null);
  entry.yakultMarked = next !== null;
  entry.yakultYes = next === 'yes';
  renderEatingStats();
  renderEatingCalendar();
  eatingBusy_ = true;
  google.script.run
    .withSuccessHandler(function (list) {
      eatingBusy_ = false;
      eatingData = list;
      renderEatingStats();
      renderEatingCalendar();
    })
    .withFailureHandler(function (err) {
      eatingBusy_ = false;
      entry.yakultMarked = prev.yakultMarked;
      entry.yakultYes = prev.yakultYes;
      renderEatingStats();
      renderEatingCalendar();
      toast('Error: ' + err.message);
    })
    .saveEatingDay(day, next);
}

function openEatingReset() {
  document.getElementById('eating-reset-modal').classList.add('active');
}

function confirmEatingReset() {
  showLoading();
  google.script.run
    .withSuccessHandler(function (list) {
      hideLoading();
      eatingData = list;
      renderEatingStats();
      renderEatingCalendar();
      document.getElementById('eating-reset-modal').classList.remove('active');
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .resetEatingData();
}

/* ---------------------------------------------------------------- */
/* EXPENSE TRACKER                                                     */
/* ---------------------------------------------------------------- */
var EXPENSE_MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
// pastel, but each one its own hue so categories stand apart (pink, coral, peach, caramel, butter, lemon, lime, sage,
// mint, teal, aqua, sky, periwinkle, lilac, lavender, orchid, blush, mocha)
var EXPENSE_COLORS = ['#ff9eb5','#ff8f8f','#ffb38a','#e0b48a','#ffd166','#f7e27a','#c5e384','#b5d99c',
  '#8fd6a8','#7fd3d0','#a3e4f0','#8cc8ff','#9fa8ff','#d4c4ff','#c3a6ff','#f0a6e8','#ffc9e0','#c9b8a8'];
// a new category or source starts on a colour nothing else uses yet
function expenseFreeColor(list) {
  var used = (list || []).map(function (x) { return String(x.color).toLowerCase(); });
  return EXPENSE_COLORS.find(function (c) { return used.indexOf(c) === -1; }) || EXPENSE_COLORS[(list || []).length % EXPENSE_COLORS.length];
}

var expenseData = null;            // last payload from getExpenseData
var expensePeriod = null;          // 'YYYY-MM' currently viewed
var expenseActiveTab = 'overview'; // overview | calendar | stats | budget | history | categories
var expenseEditingEntryId = null;  // null = adding new
var expenseSelectedDay = null;     // 'YYYY-MM-DD' picked in Calendar tab
var expensePendingDate = null;     // date the Add-Expense modal will save to
var expenseEditingCategoryId = null;
var expenseEditingCategoryBudgetId = null; // category id being budgeted (new or existing)
var expenseConfirmAction = null;   // fn to run when the generic confirm modal says "Yah"
var expenseStatsRange = 'month';   // 'month' (each day of the month on screen) | 'year' (each month of a year)
var expenseTrendYear = null, expenseTrendYearData = null;   // the year shown in Year mode, and its 12 monthly totals
var expenseHistoryFilters = { search: '', categoryId: '', walletId: '', amount: '' };
var expenseEditingIncomeId = null;     // null = adding new income
var expenseSavingsTxKind = 'deposit';  // 'deposit' | 'spend'
var expenseEditingSavingsId = null;    // null = adding a new savings entry
var expenseEditingWalletId = null;     // null = adding a new source
var expenseEditingTransferId = null;   // null = adding a new transfer
var expenseLastWallet = null;          // remembered across sessions (per browser) — default source in pickers
try { expenseLastWallet = Number(localStorage.getItem('henlo_last_wallet')) || null; } catch (e) {}
var expenseCategoryReturnToEntry = false; // true when "+ New category" was pressed inside the Add Expense popup

// Dropdowns / chips: categories always alphabetical (Vietnamese-aware).
function expenseSortCategories(cats) {
  return (cats || []).slice().sort(function (a, b) {
    return String(a.name).localeCompare(String(b.name), 'vi', { sensitivity: 'base' });
  });
}
// allCategories keeps the deleted ones too, so the spending made before they were deleted keeps their name;
// categories = the ones still in use (what every picker offers).
function expenseSetCategories(data, cats) {
  data.allCategories = expenseSortCategories(cats);
  data.categories = data.allCategories.filter(function (c) { return !c.deleted; });
}
function expenseNormalize(data) {
  expenseSetCategories(data, data.categories);
  data.wallets = (data.wallets || []).slice().sort(function (a, b) {
    return String(a.name).localeCompare(String(b.name), 'vi', { sensitivity: 'base' });
  });
  data.transfers = data.transfers || [];
  data.unassigned = data.unassigned || { balance: 0, count: 0 };
  return data;
}

/* ---- Sources (wallets) helpers ---- */
function expenseWalletById(id) {
  if (id === null || id === undefined) return null;
  return (expenseData.wallets || []).find(function (w) { return String(w.id) === String(id); }) || null;
}
function expenseWalletName(id) { var w = expenseWalletById(id); return w ? w.name : 'No source'; }
// " · Bank" tag for list rows (only when the person actually uses sources)
function expenseWalletTag(id) {
  if (!expenseData || !(expenseData.wallets || []).length) return '';
  var w = expenseWalletById(id);
  return ' · <span class="expense-wallet-chip">' + (w ? icdEscape(w.name) : 'No source') + '</span>';
}
function expenseRememberWallet(id) {
  if (!id) return;
  expenseLastWallet = Number(id);
  try { localStorage.setItem('henlo_last_wallet', String(id)); } catch (e) {}
}
// Fills a <select> with sources (alphabetical). selectedId: preselect (null = the "none" option).
// noneLabel: when given, a first "none" option is added (value '').
function expenseFillWalletSelect(sel, selectedId, noneLabel) {
  var wallets = expenseData.wallets || [];
  sel.innerHTML = '';
  if (noneLabel || !wallets.length) {
    var o = document.createElement('option'); o.value = ''; o.textContent = noneLabel || 'No sources yet'; sel.appendChild(o);
  }
  wallets.forEach(function (w) {
    var opt = document.createElement('option'); opt.value = w.id; opt.textContent = w.name; sel.appendChild(opt);
  });
  var want = '';
  if (selectedId !== undefined && selectedId !== null) want = String(selectedId);
  else if (selectedId === undefined) {   // new entry: default to last used, else first
    var last = expenseLastWallet && expenseWalletById(expenseLastWallet) ? String(expenseLastWallet) : (wallets[0] ? String(wallets[0].id) : '');
    want = last;
  }
  sel.value = want;
  if (sel.value !== want) sel.value = sel.options.length ? sel.options[0].value : '';
}
function expenseSelValue(sel) { return sel.value ? Number(sel.value) : null; }
function expenseVNDate(dateStr) { return dateStr.slice(8, 10) + '/' + dateStr.slice(5, 7); }
function expenseMonthDefaultDate() {
  // Default date for new income/savings entries: today if viewing the current month, otherwise the 1st of the viewed month.
  return expensePeriod === expenseCurrentPeriod() ? expenseTodayStr() : expensePeriod + '-01';
}
// Remaining = money carried over from earlier months + this month's income
//             + savings withdrawals returned to a source (not counted as income)
//             − this month's expenses − savings deposits that were deducted.
function expenseAvailable() {
  return (expenseData.carryIn || 0) + expenseData.income + (expenseData.savings ? expenseData.savings.monthWithdrawals || 0 : 0);
}
function expenseRemaining() {
  return expenseAvailable() - expenseEntriesTotal(expenseData.entries) - (expenseData.savings ? expenseData.savings.monthDeposits : 0);
}

/* ---- amount inputs: live "." thousands-separator formatting ----
   These fields are type="text" + inputmode="numeric" (not type="number",
   which can't display formatted text like "20.000"). expenseWireEvents()
   wires expenseFormatAmountInputLive to their oninput; everywhere else that
   reads or sets one of these fields goes through the two helpers below so
   the dots never leak into a parsed amount or get lost when pre-filling. */
function expenseFormatAmountInputLive(el) {
  var digits = el.value.replace(/\D/g, '');
  el.value = digits ? formatThousands(Number(digits)) : '';
}
function expenseAmountInputValue(el) {
  var digits = String(el.value || '').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}
function expenseSetAmountInputValue(el, amount) {
  el.value = amount ? formatThousands(Math.round(amount)) : '';
}

function expenseTodayStr() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function expenseCurrentPeriod() { return expenseTodayStr().slice(0, 7); }
function expensePeriodLabel(period) {
  var y = period.slice(0, 4), m = Number(period.slice(5, 7));
  return EXPENSE_MONTH_NAMES[m - 1] + ' ' + y;
}
function expenseLastDay(period) {
  var y = Number(period.slice(0, 4)), m = Number(period.slice(5, 7));
  return new Date(y, m, 0).getDate();
}
function expenseFmt(n) { return formatThousands(Math.round(n)) + 'đ'; }
function expenseShort(n) {
  n = Math.round(n);
  var sign = n < 0 ? '-' : '', a = Math.abs(n);
  if (a >= 1000000) return sign + (a / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (a >= 1000) return sign + Math.round(a / 1000) + 'K';
  return sign + a;
}
function expenseColorFor(categoryId) {
  var c = (expenseData && (expenseData.allCategories || expenseData.categories) || []).find(function (x) { return x.id === categoryId; });
  return c ? c.color : '#ccc';
}
function expenseNameFor(categoryId) {
  var c = (expenseData && (expenseData.allCategories || expenseData.categories) || []).find(function (x) { return x.id === categoryId; });
  return c ? c.name : '(no category)';
}
function expenseEntriesTotal(entries) { return entries.reduce(function (s, e) { return s + e.amount; }, 0); }
function expenseShiftPeriod(period, delta) {
  var y = Number(period.slice(0, 4)), m = Number(period.slice(5, 7));
  m += delta;
  while (m > 12) { m -= 12; y++; }
  while (m < 1) { m += 12; y--; }
  return y + '-' + String(m).padStart(2, '0');
}

/* ---- open / load ---- */
function openExpense() {
  showView('expense-view');
  expenseActiveTab = 'overview';   // Overview starts with the funds (funds.js)
  expenseRenderShell();            // show Overview's layout straight away, not the last tab
  if (!expenseData && typeof fundsSkeleton === 'function') fundsSkeleton();
  // Always open on the real current month: a new month = fresh numbers
  // (income/expenses at 0), while savings carry over. Past months stay
  // reachable with the ‹ › arrows.
  loadExpenseData(expenseCurrentPeriod());
}

function loadExpenseData(period) {
  showLoading();
  google.script.run
    .withSuccessHandler(function (data) {
      hideLoading();
      expenseData = expenseNormalize(data);
      expensePeriod = data.period;
      expenseRenderShell();
      expenseRenderActiveTab();
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .getExpenseData(period);
}

function expenseReload() { loadExpenseData(expensePeriod); }

/* ---- tabs / shell ---- */
function expenseRenderShell() {
  document.querySelectorAll('.expense-tab-btn').forEach(function (b) {
    b.classList.toggle('active', b.dataset.tab === expenseActiveTab);
  });
  document.querySelectorAll('.expense-mobile-tab-btn').forEach(function (b) {
    b.classList.toggle('active', b.dataset.tab === expenseActiveTab);
  });
  document.querySelectorAll('.expense-panel').forEach(function (p) {
    p.style.display = (p.dataset.panel === expenseActiveTab) ? '' : 'none';
  });
}

function expenseSwitchTab(tab) {
  expenseActiveTab = tab;
  expenseSelectedDay = null;
  expenseRenderShell();
  expenseRenderActiveTab();
}

function expenseRenderActiveTab() {
  if (expenseActiveTab === 'overview') expenseRenderOverview();
  else if (expenseActiveTab === 'calendar') expenseRenderCalendar();
  else if (expenseActiveTab === 'stats') expenseRenderStats();
  else if (expenseActiveTab === 'budget') expenseRenderBudget();
  else if (expenseActiveTab === 'history') expenseRenderHistory();
  else if (expenseActiveTab === 'categories') expenseRenderCategories();
}

function expensePrevMonth() { loadExpenseData(expenseShiftPeriod(expensePeriod, -1)); }
function expenseNextMonth() { loadExpenseData(expenseShiftPeriod(expensePeriod, 1)); }

/* ---- Overview tab ---- */
function expenseRenderOverview() {
  var totalSpent = expenseEntriesTotal(expenseData.entries);
  var sv = expenseData.savings || { name: '', target: 0, balance: 0, monthDeposits: 0, log: [] };
  var remaining = expenseRemaining();
  var used = totalSpent + sv.monthDeposits;
  var available = expenseAvailable();
  var pct = available > 0 ? Math.min(100, (used / available) * 100) : 0;
  var isCurrentMonth = expensePeriod === expenseCurrentPeriod();
  var daysLeft = isCurrentMonth ? (expenseLastDay(expensePeriod) - new Date().getDate()) : 0;
  var todaySpent = isCurrentMonth ? expenseEntriesTotal(expenseData.entries.filter(function (e) { return e.date === expenseTodayStr(); })) : 0;

  document.getElementById('expense-month-label').textContent = expensePeriodLabel(expensePeriod);
  document.getElementById('expense-overview-subline').textContent =
    isCurrentMonth ? ('Today · spent ' + expenseFmt(todaySpent) + ' so far') : (expenseData.entries.length + ' transactions this month');
  document.getElementById('expense-remaining-value').innerHTML = formatThousands(Math.round(remaining)) + '<small>đ</small>';
  document.getElementById('expense-progress-fill').style.width = pct + '%';
  document.getElementById('expense-progress-meta-left').textContent = 'Spent + saved ' + Math.round(pct) + '% of what you have';
  document.getElementById('expense-progress-meta-right').textContent = isCurrentMonth ? (daysLeft + ' days left') : '';
  document.getElementById('expense-income-value').textContent = expenseFmt(expenseData.income);
  document.getElementById('expense-spent-value').textContent = expenseFmt(totalSpent);
  document.getElementById('expense-spent-count').textContent = expenseData.entries.length + (expenseData.entries.length === 1 ? ' entry' : ' entries');
  document.getElementById('expense-saved-value').textContent = expenseFmt(sv.monthDeposits);

  if (typeof fundsRender === 'function') fundsRender();
  expenseRenderInsights();
  expenseRenderWallets();
  expenseRenderSavings();
}

// Spending that counts toward the monthly budget: only categories that have a budget.
function expenseBudgetedSpent(entries) {
  var ids = {};
  (expenseData.categoryBudgets || []).forEach(function (b) { ids[b.categoryId] = true; });
  return (entries || []).reduce(function (sum, e) { return ids[e.categoryId] ? sum + e.amount : sum; }, 0);
}
// Money as written in Budget: may be negative (overspend carried from last month).
function expenseFmtSigned(n) { return (n < 0 ? '−' : '') + expenseFmt(Math.abs(n)); }

/* ---- Insights: vs last month (same point in the month), month-end forecast,
   and a heads-up for any budget that is 80%+ used ---- */
function expenseRenderInsights() {
  var card = document.getElementById('expense-insights-card');
  var box = document.getElementById('expense-insights');
  var lines = [];
  var money = function (n) { return '<b class="money">' + expenseFmt(n) + '</b>'; };
  var isCurrentMonth = expensePeriod === expenseCurrentPeriod();
  var lastDay = expenseLastDay(expensePeriod);
  var dayNow = isCurrentMonth ? new Date().getDate() : lastDay;
  var spent = expenseEntriesTotal(expenseData.entries);

  // 1) Compared with last month, up to the same day of the month.
  var prev = expenseData.prevEntries || [];
  if (prev.length) {
    var prevSame = prev.reduce(function (sum, e) { return Number(e.date.slice(8, 10)) <= dayNow ? sum + e.amount : sum; }, 0);
    var label = isCurrentMonth ? 'by this day last month' : 'last month';
    if (prevSame > 0) {
      var diff = Math.round((spent - prevSame) / prevSame * 100);
      var kind = diff > 0 ? 'up' : (diff < 0 ? 'down' : 'same');
      lines.push({ icon: kind === 'up' ? '↑' : (kind === 'down' ? '↓' : '＝'), kind: kind === 'up' ? 'bad' : 'good',
        html: (diff === 0 ? 'About the same as ' : '<b>' + Math.abs(diff) + '% ' + (diff > 0 ? 'more' : 'less') + '</b> than ') + label +
              ' (' + money(spent) + ' vs ' + money(prevSame) + ')' });
    } else {
      lines.push({ icon: '＝', kind: 'neutral', html: 'Nothing spent ' + label + ' to compare with' });
    }
  }

  // 2) Forecast for the month (current month only, after the first day).
  var bSpent = expenseBudgetedSpent(expenseData.entries);
  if (isCurrentMonth && dayNow >= 2 && spent > 0) {
    var forecast = spent / dayNow * lastDay;
    var bForecast = bSpent / dayNow * lastDay;
    var budget = expenseData.categoryBudgets.length ? expenseData.budgetOverall : 0;
    var tail = '';
    if (expenseData.categoryBudgets.length) tail = bForecast > budget ? ' — <b>over budget</b> by ' + money(bForecast - budget) : ' — within budget';
    lines.push({ icon: '≈', kind: expenseData.categoryBudgets.length && bForecast > budget ? 'bad' : 'neutral',
      html: 'At this pace you\'ll spend about ' + money(forecast) + ' by ' + lastDay + '/' + expensePeriod.slice(5, 7) + tail });
  }

  // 3) Budgets that are 80% or more used.
  if (expenseData.categoryBudgets.length) {
    var p = expenseData.budgetOverall > 0 ? Math.round(bSpent / expenseData.budgetOverall * 100) : (bSpent > 0 ? 100 : 0);
    if (p >= 80) lines.push({ icon: '!', kind: 'warn', html: 'You\'ve used <b>' + p + '%</b> of your monthly budget' });
  }
  var byCat = {};
  expenseData.entries.forEach(function (e) { byCat[e.categoryId] = (byCat[e.categoryId] || 0) + e.amount; });
  (expenseData.categoryBudgets || []).forEach(function (b) {
    var used = byCat[b.categoryId] || 0;
    if (!(b.effective > 0) && !used) return;
    var cp = b.effective > 0 ? Math.round(used / b.effective * 100) : 100;
    if (cp >= 80) lines.push({ icon: '!', kind: 'warn', html: icdEscape(expenseNameFor(b.categoryId)) + ': <b>' + cp + '%</b> of its budget used' });
  });

  card.style.display = lines.length ? '' : 'none';
  box.innerHTML = lines.map(function (l) {
    return '<div class="expense-insight ' + l.kind + '"><span class="expense-insight-icon">' + l.icon + '</span><span>' + l.html + '</span></div>';
  }).join('');
}

/* ---- Sources card + transfers ---- */
function expenseRenderWallets() {
  var wallets = expenseData.wallets || [];
  var un = expenseData.unassigned || { balance: 0, count: 0 };
  var totalEl = document.getElementById('expense-wallets-total');
  var total = expenseData.walletTotal || 0;
  totalEl.textContent = (total < 0 ? '−' : '') + expenseFmt(Math.abs(total));
  totalEl.classList.toggle('neg', total < 0);
  document.getElementById('expense-transfer-btn').style.display = wallets.length >= 2 ? '' : 'none';

  var list = document.getElementById('expense-wallets-list');
  list.innerHTML = '';
  if (!wallets.length) {
    list.innerHTML = '<div class="expense-wallet-empty">Add your sources (bank, cash, e-wallet…) to see where your money is.</div>';
  }
  wallets.forEach(function (w) {
    var row = document.createElement('div');
    row.className = 'expense-wallet-row';
    row.innerHTML =
      '<span class="expense-wallet-dot" style="background:' + w.color + '"></span>' +
      '<div class="expense-wallet-name">' + icdEscape(w.name) + '</div>' +
      '<div class="expense-wallet-bal' + (w.balance < 0 ? ' neg' : '') + '">' + (w.balance < 0 ? '−' : '') + expenseFmt(Math.abs(w.balance)) + '</div>' +
      '<button class="acc-edit-icon-btn" title="Edit">✎</button>';
    row.querySelector('button').onclick = function () { expenseOpenWalletModal(w); };
    list.appendChild(row);
  });
  if (wallets.length && un.count > 0) {
    var ur = document.createElement('div');
    ur.className = 'expense-wallet-row unassigned';
    ur.innerHTML =
      '<span class="expense-wallet-dot" style="background:#e2dada"></span>' +
      '<div class="expense-wallet-name">Unassigned<small>' + un.count + ' older entr' + (un.count === 1 ? 'y' : 'ies') + ' without a source — edit them to assign</small></div>' +
      '<div class="expense-wallet-bal' + (un.balance < 0 ? ' neg' : '') + '">' + (un.balance < 0 ? '−' : '') + expenseFmt(Math.abs(un.balance)) + '</div>';
    list.appendChild(ur);
  }

  var tl = document.getElementById('expense-transfers-list');
  if (!tl) return;   // transfers are in History's one list now
  tl.innerHTML = '';
  var trs = expenseData.transfers || [];
  tl.style.display = trs.length ? '' : 'none';   // its own card in History
  if (trs.length) {
    var head = document.createElement('div'); head.className = 'expense-collapse-head expense-transfers-head';
    var t = document.createElement('div'); t.className = 'expense-transfers-title'; t.textContent = 'Transfers this month';
    head.appendChild(t); tl.appendChild(head);
    trs.forEach(function (tr) {
      var row = document.createElement('div');
      row.className = 'expense-history-row';
      row.innerHTML =
        '<div class="expense-history-row-main">' +
          '<div class="expense-history-row-name">' + icdEscape(expenseWalletName(tr.from)) + ' → ' + icdEscape(expenseWalletName(tr.to)) + '</div>' +
          '<div class="expense-history-row-cat">' + expenseVNDate(tr.date) + (tr.note ? ' · ' + icdEscape(tr.note) : '') + '</div>' +
        '</div>' +
        '<div class="expense-history-row-amt">' + expenseFmt(tr.amount) + '</div>' +
        '<button class="acc-edit-icon-btn" title="Edit">✎</button>';
      row.querySelector('button').onclick = function () { expenseOpenTransferModal(tr); };
      tl.appendChild(row);
    });
    expenseMakeCollapsible(tl, 'transfers', head);
  }
}

// History lists (transfers / income / savings) start folded; a ▼ slides the rows
// open and turns in place. With a header row (list title) the ▼ sits at its right
// end; without one it sits centred above the list. Open/closed is remembered per
// list until the page reloads.
var expenseCollapseOpen = {};
function expenseMakeCollapsible(list, key, header) {
  if (header) header.querySelectorAll('.expense-collapse-toggle').forEach(function (x) { x.remove(); });
  var rows = list.querySelectorAll(':scope > .expense-history-row');
  if (!rows.length) return;
  var open = !!expenseCollapseOpen[key];
  var wrap = document.createElement('div');
  wrap.className = 'expense-collapse' + (open ? ' open' : '');
  var inner = document.createElement('div');
  inner.className = 'expense-collapse-inner';
  rows.forEach(function (r) { inner.appendChild(r); });
  wrap.appendChild(inner);
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'expense-collapse-toggle' + (open ? ' open' : '');
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  btn.setAttribute('aria-label', 'Show / hide history');
  btn.onclick = function () {
    open = !open;
    expenseCollapseOpen[key] = open;
    wrap.classList.toggle('open', open);
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  if (header) header.appendChild(btn);
  else list.appendChild(btn);
  list.appendChild(wrap);
}

function expenseOpenWalletModal(w) {
  expenseEditingWalletId = w ? w.id : null;
  document.getElementById('expense-wallet-modal-title').textContent = w ? 'Edit Source' : 'Add Source';
  document.getElementById('expense-wallet-name-input').value = w ? w.name : '';
  expenseSetAmountInputValue(document.getElementById('expense-wallet-opening-input'), w ? w.opening : 0);
  var chosen = w ? w.color : expenseFreeColor(expenseData.wallets);
  var sw = document.getElementById('expense-wallet-color-swatches');
  sw.innerHTML = '';
  EXPENSE_COLORS.forEach(function (color) {
    var dot = document.createElement('div');
    dot.className = 'expense-swatch' + (color === chosen ? ' selected' : '');
    dot.style.background = color;
    dot.onclick = function () {
      sw.querySelectorAll('.expense-swatch').forEach(function (x) { x.classList.remove('selected'); });
      dot.classList.add('selected');
      sw.dataset.chosen = color;
    };
    sw.appendChild(dot);
  });
  sw.dataset.chosen = chosen;
  document.getElementById('expense-wallet-delete-btn').style.display = w ? 'block' : 'none';
  document.getElementById('expense-wallet-modal').classList.add('active');
}
function expenseSaveWallet() {
  var name = document.getElementById('expense-wallet-name-input').value.trim();
  if (!name) { toast('Enter a name'); return; }
  var color = document.getElementById('expense-wallet-color-swatches').dataset.chosen || EXPENSE_COLORS[0];
  var opening = expenseAmountInputValue(document.getElementById('expense-wallet-opening-input'));
  showLoading();
  var onDone = function (data) { hideLoading(); document.getElementById('expense-wallet-modal').classList.remove('active'); expenseApplyData(data); toast('Saved!'); };
  var run = google.script.run.withSuccessHandler(onDone).withFailureHandler(expenseFail);
  if (expenseEditingWalletId) run.updateExpenseWallet(expenseEditingWalletId, name, color, opening, expensePeriod);
  else run.addExpenseWallet(name, color, opening, expensePeriod);
}
function expenseDeleteWallet() {
  if (!expenseEditingWalletId) return;
  var id = expenseEditingWalletId;
  document.getElementById('expense-wallet-modal').classList.remove('active');
  expenseConfirm('Delete this source?', function () {
    showLoading();
    google.script.run
      .withSuccessHandler(function (data) { hideLoading(); expenseApplyData(data); })
      .withFailureHandler(expenseFail)
      .deleteExpenseWallet(id, expensePeriod);
  });
}

function expenseOpenTransferModal(tr) {
  expenseEditingTransferId = tr ? tr.id : null;
  document.getElementById('expense-transfer-modal-title').textContent = tr ? 'Edit Transfer' : 'Transfer';
  var fromSel = document.getElementById('expense-transfer-from'), toSel = document.getElementById('expense-transfer-to');
  var first = expenseData.wallets[0], second = expenseData.wallets[1];
  var fromDefault = expenseLastWallet && expenseWalletById(expenseLastWallet) ? expenseLastWallet : (first ? first.id : null);
  expenseFillWalletSelect(fromSel, tr ? tr.from : fromDefault);
  var toDefault = (expenseData.wallets.find(function (w) { return String(w.id) !== String(fromDefault); }) || second || {}).id;
  expenseFillWalletSelect(toSel, tr ? tr.to : toDefault);
  expenseSetAmountInputValue(document.getElementById('expense-transfer-amount'), tr ? tr.amount : 0);
  document.getElementById('expense-transfer-date').value = tr ? tr.date : expenseMonthDefaultDate();
  document.getElementById('expense-transfer-note').value = tr ? tr.note : '';
  document.getElementById('expense-transfer-delete-btn').style.display = tr ? 'block' : 'none';
  document.getElementById('expense-transfer-modal').classList.add('active');
}
function expenseSaveTransfer() {
  var from = expenseSelValue(document.getElementById('expense-transfer-from')), to = expenseSelValue(document.getElementById('expense-transfer-to'));
  if (!from || !to) { toast('Pick two sources'); return; }
  if (from === to) { toast('Pick two different sources'); return; }
  var amount = expenseAmountInputValue(document.getElementById('expense-transfer-amount'));
  if (!amount || amount <= 0) { toast('Enter an amount'); return; }
  var date = document.getElementById('expense-transfer-date').value || expenseMonthDefaultDate();
  var note = document.getElementById('expense-transfer-note').value.trim();
  showLoading();
  var onDone = function (data) { hideLoading(); document.getElementById('expense-transfer-modal').classList.remove('active'); expenseApplyData(data); toast('Saved!'); };
  var run = google.script.run.withSuccessHandler(onDone).withFailureHandler(expenseFail);
  if (expenseEditingTransferId) run.updateExpenseTransfer(expenseEditingTransferId, from, to, amount, note, date, expensePeriod);
  else run.addExpenseTransfer(from, to, amount, note, date, expensePeriod);
}
function expenseDeleteTransfer() {
  if (!expenseEditingTransferId) return;
  var id = expenseEditingTransferId;
  document.getElementById('expense-transfer-modal').classList.remove('active');
  expenseConfirm('Delete this transfer?', function () {
    showLoading();
    google.script.run
      .withSuccessHandler(function (data) { hideLoading(); expenseApplyData(data); })
      .withFailureHandler(expenseFail)
      .deleteExpenseTransfer(id, expensePeriod);
  });
}

/* ---- Income list (irregular income: one row per payment) ---- */
function expenseRenderIncomeList() {
  var list = document.getElementById('expense-income-list');
  if (!list) return;   // income is in History's one list now
  var head = document.getElementById('expense-income-head');
  list.innerHTML = '';
  var items = expenseData.incomeEntries || [];
  expenseMakeCollapsible(list, 'income', head);   // clears the old ▼ (list is empty here)
  if (!items.length) {
    list.innerHTML = '<div class="empty-state" style="padding:10px 0;">No income recorded this month</div>';
    return;
  }
  items.forEach(function (it) {
    var row = document.createElement('div');
    row.className = 'expense-history-row';
    row.innerHTML =
      '<div class="expense-history-row-main">' +
        '<div class="expense-history-row-name">' + icdEscape(it.source || 'Income') + '</div>' +
        '<div class="expense-history-row-cat">' + expenseVNDate(it.date) + expenseWalletTag(it.walletId) + '</div>' +
      '</div>' +
      '<div class="expense-history-row-amt expense-income-amt">+' + expenseFmt(it.amount) + '</div>' +
      '<button class="acc-edit-icon-btn expense-inc-edit" title="Edit">✎</button>' +
      '<button class="acc-edit-icon-btn expense-inc-del" title="Delete">🗑</button>';
    row.querySelector('.expense-inc-edit').onclick = function () { expenseOpenIncomeModal(it); };
    row.querySelector('.expense-inc-del').onclick = function () {
      expenseConfirm('Delete this income?', function () {
        google.script.run.withSuccessHandler(expenseApplyData).withFailureHandler(expenseFail).deleteExpenseIncomeEntry(it.id, expensePeriod);
      });
    };
    list.appendChild(row);
  });
  expenseMakeCollapsible(list, 'income', head);
}

/* ---- Savings card ---- */
function expenseRenderSavings() {
  var sv = expenseData.savings;
  if (!sv || !document.getElementById('expense-savings-name')) return;   // Savings is a card in Overview, its log in History
  document.getElementById('expense-savings-name').textContent = sv.name;
  var pct = sv.target > 0 ? Math.max(0, Math.min(100, (sv.balance / sv.target) * 100)) : 0;
  document.getElementById('expense-savings-fill').style.width = pct + '%';
  document.getElementById('expense-savings-meta-left').textContent = sv.target > 0 ? (Math.round(pct) + '% of ' + expenseFmt(sv.target)) : 'Set a target with Edit';
  document.getElementById('expense-savings-meta-right').textContent = sv.target > 0
    ? (sv.balance >= sv.target ? 'Goal reached ✿' : expenseFmt(sv.target - sv.balance) + ' to go') : '';

  var list = document.getElementById('expense-savings-log');
  list.innerHTML = '';
  (sv.log || []).slice(0, 5).forEach(function (l) {
    var row = document.createElement('div');
    row.className = 'expense-history-row';
    var isDep = l.kind === 'deposit';
    row.innerHTML =
      '<div class="expense-history-row-main">' +
        '<div class="expense-history-row-name">' + (isDep ? 'Deposit' : 'Spent from savings') + (l.note ? ' · ' + icdEscape(l.note) : '') + '</div>' +
        '<div class="expense-history-row-cat">' + expenseVNDate(l.date) + (isDep && !l.deduct ? ' · not deducted' : (l.walletId ? expenseWalletTag(l.walletId) : '')) + '</div>' +
      '</div>' +
      '<div class="expense-history-row-amt ' + (isDep ? 'expense-income-amt' : '') + '">' + (isDep ? '+' : '−') + expenseFmt(l.amount) + '</div>' +
      '<button class="acc-edit-icon-btn expense-sv-edit" title="Edit">✎</button>' +
      '<button class="acc-edit-icon-btn expense-sv-del" title="Delete">🗑</button>';
    row.querySelector('.expense-sv-edit').onclick = function () { expenseOpenSavingsTxModal(l.kind, l); };
    row.querySelector('.expense-sv-del').onclick = function () {
      expenseConfirm('Delete this savings entry?', function () {
        google.script.run.withSuccessHandler(expenseApplyData).withFailureHandler(expenseFail).deleteExpenseSavingsLog(l.id, expensePeriod);
      });
    };
    list.appendChild(row);
  });
  expenseMakeCollapsible(list, 'savings');
}

function expenseOpenSavingsGoalModal() {
  var sv = expenseData.savings;
  document.getElementById('expense-savings-name-input').value = sv ? sv.name : '';
  expenseSetAmountInputValue(document.getElementById('expense-savings-target-input'), sv ? sv.target : 0);
  document.getElementById('expense-savings-goal-modal').classList.add('active');
}
function expenseSaveSavingsGoal() {
  var name = document.getElementById('expense-savings-name-input').value.trim();
  if (!name) { toast('Enter a name'); return; }
  var target = expenseAmountInputValue(document.getElementById('expense-savings-target-input'));
  showLoading();
  google.script.run
    .withSuccessHandler(function (data) { hideLoading(); document.getElementById('expense-savings-goal-modal').classList.remove('active'); expenseApplyData(data); })
    .withFailureHandler(expenseFail)
    .saveExpenseSavingsGoal(name, target, expensePeriod);
}

function expenseOpenSavingsTxModal(kind, item) {
  expenseSavingsTxKind = kind;
  expenseEditingSavingsId = item ? item.id : null;
  document.getElementById('expense-savings-tx-title').textContent =
    (item ? 'Edit ' : '') + (kind === 'deposit' ? (item ? 'deposit' : 'Deposit to savings') : (item ? 'spend' : 'Spend from savings'));
  expenseSetAmountInputValue(document.getElementById('expense-savings-tx-amount'), item ? item.amount : 0);
  document.getElementById('expense-savings-tx-note').value = item ? item.note : '';
  document.getElementById('expense-savings-tx-date').value = item ? item.date : expenseMonthDefaultDate();
  // "Deduct from this month's balance" only makes sense for deposits; default ON for new ones.
  document.getElementById('expense-savings-tx-deduct-row').style.display = kind === 'deposit' ? '' : 'none';
  document.getElementById('expense-savings-tx-deduct').checked = item ? item.deduct !== false : true;
  document.getElementById('expense-savings-tx-wallet-caption').textContent = kind === 'deposit' ? 'Take from source' : 'Return to source';
  expenseFillWalletSelect(document.getElementById('expense-savings-tx-wallet'), item ? item.walletId : undefined,
    kind === 'deposit' ? 'No source' : 'None (money not returned to a source)');
  expenseSavingsTxToggleWallet();
  document.getElementById('expense-savings-tx-modal').classList.add('active');
}
// A deposit that is NOT deducted is money already in the fund — it doesn't touch any source.
function expenseSavingsTxToggleWallet() {
  var show = expenseSavingsTxKind === 'spend' || document.getElementById('expense-savings-tx-deduct').checked;
  document.getElementById('expense-savings-tx-wallet-row').style.display = show ? '' : 'none';
}
function expenseSaveSavingsTx() {
  var amount = expenseAmountInputValue(document.getElementById('expense-savings-tx-amount'));
  if (!amount || amount <= 0) { toast('Enter an amount'); return; }
  if (!expenseEditingSavingsId && expenseSavingsTxKind === 'spend' && expenseData.savings && amount > expenseData.savings.balance) { toast('Not enough savings'); return; }
  var date = document.getElementById('expense-savings-tx-date').value || expenseMonthDefaultDate();
  var note = document.getElementById('expense-savings-tx-note').value.trim();
  var deduct = document.getElementById('expense-savings-tx-deduct').checked;
  var walletId = (expenseSavingsTxKind === 'spend' || deduct) ? expenseSelValue(document.getElementById('expense-savings-tx-wallet')) : null;
  expenseRememberWallet(walletId);
  showLoading();
  var wasReached = expenseData.savings && expenseData.savings.target > 0 && expenseData.savings.balance >= expenseData.savings.target;
  var onDone = function (data) {
    hideLoading(); document.getElementById('expense-savings-tx-modal').classList.remove('active'); expenseApplyData(data); toast('Saved!');
    var sv = expenseData.savings;
    if (!wasReached && sv && sv.target > 0 && sv.balance >= sv.target) { confetti(null, null, 70); toast('Savings goal reached ✿'); }
  };
  var run = google.script.run.withSuccessHandler(onDone).withFailureHandler(expenseFail);
  if (expenseEditingSavingsId) run.updateExpenseSavingsLog(expenseEditingSavingsId, amount, note, date, deduct, expensePeriod, walletId);
  else run.addExpenseSavingsLog(expenseSavingsTxKind, amount, note, date, expensePeriod, deduct, walletId);
}

/* ---- Calendar tab ---- */
// The daily-spending plan for the month on show. Pool = the whole budget (every category, with carry);
// every expense counts. Repeat (fixed) payments only change the colours: a day with one stays green, and a
// week is judged without them. Up to today: what's left ÷ the days left, so a day under/over moves the days after;
// after today every day is the same share of what's left (today kept at its mark, or more if already over).
function expenseCalPlan() {
  var p = expensePeriod, n = expenseLastDay(p), y = Number(p.slice(0, 4)), m = Number(p.slice(5, 7));
  var today = expenseTodayStr(), tp = today.slice(0, 7), tk = p < tp ? n : p > tp ? 0 : Number(today.slice(8, 10));
  var repeat = {};
  (expenseData.categoryBudgets || []).forEach(function (c) { if (c.repeat) repeat[c.categoryId] = true; });
  var all = {}, fixed = {};
  expenseData.entries.forEach(function (e) {
    all[e.date] = (all[e.date] || 0) + e.amount;
    if (repeat[e.categoryId]) fixed[e.date] = (fixed[e.date] || 0) + e.amount;
  });
  var inc = {};   // money in that day (shown on the calendar; it does not change the daily plan)
  (expenseData.incomeEntries || []).forEach(function (it) { inc[it.date] = (inc[it.date] || 0) + it.amount; });
  var pool = expenseData.dailyPool, has = pool != null, before = 0, even = null, days = [];
  for (var k = 1; k <= n; k++) {
    var ds = p + '-' + String(k).padStart(2, '0'), sp = all[ds] || 0, allow = null;
    if (has) {
      if (k <= tk) allow = (pool - before) / (n - k + 1);
      else { if (even == null) even = (pool - before) / (n - k + 1); allow = even; }
      if (k === tk && k < n) before += Math.max(0, allow - sp);
    }
    before += sp;
    days.push({ k: k, date: ds, allow: allow, spent: sp, all: all[ds] || 0, fixed: fixed[ds] || 0, inc: inc[ds] || 0, dow: (new Date(y, m - 1, k).getDay() + 6) % 7 });
  }
  return { has: has, pool: pool, n: n, days: days };
}

function expenseRenderCalendar() {
  document.getElementById('expense-cal-month-label').textContent = expensePeriodLabel(expensePeriod);
  var today = expenseTodayStr();
  if (!expenseSelectedDay || expenseSelectedDay.slice(0, 7) !== expensePeriod) expenseSelectedDay = today.slice(0, 7) === expensePeriod ? today : expensePeriod + '-01';
  var P = expenseCalPlan();
  var grid = document.getElementById('expense-cal-grid');
  var html = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun','Week'].map(function (d) { return '<div class="expense-cal-head">' + d + '</div>'; }).join('');
  for (var i = 0; i < P.days[0].dow; i++) html += '<div class="expense-cal-cell empty"></div>';
  var weeks = [], cur = [];
  P.days.forEach(function (x) { cur.push(x); if (x.dow === 6 || x.k === P.n) { weeks.push(cur); cur = []; } });
  weeks.forEach(function (ws) {
    ws.forEach(function (x) {
      var shown = x.all;
      var cls = 'expense-cal-cell' + (x.date === expenseSelectedDay ? ' selected' : '') + (x.date === today ? ' is-today' : '') + (x.date > today ? ' later' : '') +
        (P.has && x.spent ? (x.spent > x.allow + 0.5 && !x.fixed ? ' over' : ' under') : (!P.has && x.all ? ' has-spend' : ''));
      html += '<div class="' + cls + '" data-day="' + x.date + '">' + (x.inc ? '<span class="expense-cal-inc money">+' + expenseShort(x.inc) + '</span>' : '') + '<span class="expense-cal-day">' + x.k + '</span>' +
        (P.has ? '<span class="expense-cal-allow money">' + expenseShort(x.allow) + '</span>' : '') +
        (shown ? '<span class="expense-cal-amt money">' + expenseShort(shown) + '</span>' : '') + '</div>';
    });
    for (var j = ws[ws.length - 1].dow; j < 6; j++) html += '<div class="expense-cal-cell empty"></div>';
    var wa = ws.reduce(function (t, x) { return t + (x.allow || 0); }, 0), wsp = ws.reduce(function (t, x) { return t + x.all; }, 0), wfx = ws.reduce(function (t, x) { return t + x.fixed; }, 0);
    html += '<div class="expense-cal-cell expense-cal-week' + (P.has && wsp ? (wsp - wfx > wa + 0.5 ? ' over' : ' under') : '') + '">' +
      (P.has ? '<span class="expense-cal-allow money">' + expenseShort(wa) + '</span>' : '') +
      (wsp ? '<span class="expense-cal-amt money">' + expenseShort(wsp) + '</span>' : '') + '</div>';
  });
  grid.innerHTML = html;

  // under the calendar: the month as a whole
  var spentAll = P.days.reduce(function (t, x) { return t + x.all; }, 0), left = P.has ? P.pool - spentAll : 0;
  document.getElementById('expense-cal-footer').innerHTML = P.has ?
    '<span>May spend <b class="money">' + expenseFmt(P.pool) + '</b></span><span>Spent <b class="money">' + expenseFmt(spentAll) + '</b></span>' +
    '<span class="' + (left < 0 ? 'neg' : 'pos') + '">' + (left < 0 ? 'Over ' : 'Left ') + '<b class="money">' + expenseFmt(Math.abs(left)) + '</b></span>' :
    '<span>Total this month: <b class="money">' + expenseFmt(spentAll) + '</b></span>';

  expenseRenderDayDetail(P);
}

function expenseOpenDay(dateStr) {
  expenseSelectedDay = dateStr;
  expenseRenderCalendar();
}

function expenseRenderDayDetail(P) {
  P = P || expenseCalPlan();
  var x = P.days.filter(function (d) { return d.date === expenseSelectedDay; })[0] || P.days[0];
  var dayEntries = expenseData.entries.filter(function (e) { return e.date === x.date; });
  var d = new Date(x.date + 'T00:00:00');
  var weekday = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()];
  document.getElementById('expense-day-title').textContent = weekday + ', ' + x.date.slice(8,10) + '/' + x.date.slice(5,7) + '/' + x.date.slice(0,4);
  var nums = document.getElementById('expense-day-nums'), left = P.has ? x.allow - x.spent : 0;
  nums.hidden = !P.has;
  nums.innerHTML = P.has ? '<div><small>May spend</small><b class="money">' + expenseFmt(x.allow) + '</b></div><div><small>Spent</small><b class="money">' + expenseFmt(x.spent) + '</b></div>' +
    '<div><small>' + (left < 0 ? 'Over' : 'Left') + '</small><b class="money ' + (left < 0 ? 'neg' : 'pos') + '">' + expenseFmt(Math.abs(left)) + '</b></div>' : '';
  // the plain "Total spent" row is only for a month without budgets (with one, the three numbers above say it)
  document.getElementById('expense-day-total-row').style.display = P.has ? 'none' : '';
  document.getElementById('expense-day-total').textContent = expenseFmt(x.all);
  var list = document.getElementById('expense-day-list');
  var dayIncome = (expenseData.incomeEntries || []).filter(function (it) { return it.date === x.date; });
  list.innerHTML = dayEntries.length || dayIncome.length ? '' : '<p class="expense-day-none">Nothing spent this day</p>';
  dayIncome.forEach(function (it) {
    var row = document.createElement('div');
    row.className = 'expense-day-row expense-day-income';
    row.innerHTML =
      '<span class="expense-dot" style="background:var(--exp-mint-deep)"></span>' +
      '<div class="expense-day-row-main"><div class="expense-day-row-name">' + icdEscape(it.source || 'Income') + '</div>' +
      '<div class="expense-day-row-cat">Income' + expenseWalletTag(it.walletId) + '</div></div>' +
      '<div class="expense-day-row-amt expense-income-amt">+' + expenseFmt(it.amount) + '</div>';
    row.onclick = function () { expenseOpenIncomeModal(it); };
    list.appendChild(row);
  });
  dayEntries.forEach(function (e) {
    var row = document.createElement('div');
    row.className = 'expense-day-row';
    row.innerHTML =
      '<span class="expense-dot" style="background:' + expenseColorFor(e.categoryId) + '"></span>' +
      '<div class="expense-day-row-main"><div class="expense-day-row-name">' + icdEscape(e.note || expenseNameFor(e.categoryId)) + '</div>' +
      '<div class="expense-day-row-cat">' + icdEscape(expenseNameFor(e.categoryId)) + '</div></div>' +
      '<div class="expense-day-row-amt">' + expenseFmt(e.amount) + '</div>';
    row.onclick = function (entry) { return function () { expenseOpenEntryModal(entry); }; }(e);
    list.appendChild(row);
  });
  document.getElementById('expense-day-add-btn').onclick = function () { expenseOpenEntryModal(null, x.date); };
  document.getElementById('expense-day-income-btn').onclick = function () { expenseOpenIncomeModal(null, x.date); };
}

/* ---- Stats tab ---- */
function expenseSetStatsRange(range) {
  expenseStatsRange = range;
  expenseRenderStats();
}

function expenseRenderStats() {
  document.getElementById('expense-stats-month-label').textContent = expensePeriodLabel(expensePeriod);
  var totalSpent = expenseEntriesTotal(expenseData.entries);
  var isCurrentMonth = expensePeriod === expenseCurrentPeriod();
  var elapsedDays = isCurrentMonth ? new Date().getDate() : expenseLastDay(expensePeriod);

  document.getElementById('expense-stats-total').textContent = expenseFmt(totalSpent);
  document.getElementById('expense-stats-income').textContent = expenseFmt(expenseData.income);
  document.getElementById('expense-stats-remaining').textContent = expenseFmt(expenseRemaining());
  document.getElementById('expense-stats-count').textContent = expenseData.entries.length;
  document.getElementById('expense-stats-avg').textContent = expenseFmt(elapsedDays ? totalSpent / elapsedDays : 0);

  expenseRenderPies();
  document.querySelectorAll('.expense-range-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.range === expenseStatsRange); });
  expenseDrawTrendChart();
}

/* ---- Statistics › pie charts: all spending by category, then one per budget, split by note ---- */
function expensePct(v, total) { return total ? (Math.round(v / total * 1000) / 10).toFixed(1).replace('.', ',') + '%' : '0%'; }
function expenseRenderPies() {
  var grid = document.getElementById('expense-pies');
  if (!grid) return;
  grid.innerHTML = '';
  var charts = [];
  var byCat = {};
  expenseData.entries.forEach(function (e) { byCat[e.categoryId] = (byCat[e.categoryId] || 0) + e.amount; });
  var all = Object.keys(byCat).map(function (cid) { return { label: expenseNameFor(Number(cid)), value: byCat[cid], color: expenseColorFor(Number(cid)) }; });
  if (all.length) charts.push({ title: 'All spending', items: all });
  (expenseData.categoryBudgets || []).slice().sort(function (a, b) {
    return expenseNameFor(a.categoryId).localeCompare(expenseNameFor(b.categoryId), 'vi', { sensitivity: 'base' });
  }).forEach(function (b) {
    var byNote = {}, names = {};
    expenseData.entries.forEach(function (e) {
      if (e.categoryId !== b.categoryId) return;
      var key = String(e.note || '').trim().toLowerCase() || '—';
      byNote[key] = (byNote[key] || 0) + e.amount;
      if (!names[key]) names[key] = String(e.note || '').trim() || '(no note)';
    });
    var keys = Object.keys(byNote);
    if (!keys.length) return;
    keys.sort(function (x, y) { return byNote[y] - byNote[x]; });
    charts.push({ title: expenseNameFor(b.categoryId), sub: 'budget ' + expenseFmt(b.effective != null ? b.effective : b.amount),
      items: keys.map(function (k, i) { return { label: names[k], value: byNote[k], color: EXPENSE_COLORS[i % EXPENSE_COLORS.length] }; }) });
  });
  if (!charts.length) { grid.innerHTML = '<div class="expense-card"><div class="empty-state"><span class="empty-icon">✿</span>No expenses yet this month</div></div>'; return; }
  charts.forEach(function (c) { grid.appendChild(expensePieCard(c)); });
}
function expensePieCard(c) {
  c.items.sort(function (a, b) { return b.value - a.value; });
  var total = c.items.reduce(function (t, x) { return t + x.value; }, 0);
  var card = document.createElement('div');
  card.className = 'expense-card expense-pie-card';
  var R = 60, cx = 70, cy = 70, ang = -Math.PI / 2, slices = '';
  c.items.forEach(function (it, i) {
    var a = total ? it.value / total * Math.PI * 2 : 0;
    if (c.items.length === 1 || a >= Math.PI * 2 - 1e-6) {
      slices += '<circle data-i="' + i + '" cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + it.color + '"/>';
    } else {
      var x1 = cx + R * Math.cos(ang), y1 = cy + R * Math.sin(ang), x2 = cx + R * Math.cos(ang + a), y2 = cy + R * Math.sin(ang + a);
      var mid = ang + a / 2;
      slices += '<path data-i="' + i + '" data-dx="' + (Math.cos(mid) * 5).toFixed(1) + '" data-dy="' + (Math.sin(mid) * 5).toFixed(1) + '" d="M' + cx + ' ' + cy + ' L' + x1.toFixed(2) + ' ' + y1.toFixed(2) +
        ' A' + R + ' ' + R + ' 0 ' + (a > Math.PI ? 1 : 0) + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2) + ' Z" fill="' + it.color + '"/>';
    }
    ang += a;
  });
  card.innerHTML =
    '<div class="expense-pie-head"><span class="expense-pie-title">' + icdEscape(c.title) + '</span>' + (c.sub ? '<span class="expense-pie-sub money">' + icdEscape(c.sub) + '</span>' : '') + '</div>' +
    '<div class="expense-pie-body">' +
      '<svg class="expense-pie-svg" viewBox="0 0 140 140">' + slices + '<circle cx="70" cy="70" r="26" fill="var(--surface)"/></svg>' +
      '<div class="expense-pie-legend">' + c.items.map(function (it, i) {
        return '<button type="button" class="expense-pie-item" data-i="' + i + '"><span class="expense-dot" style="background:' + it.color + '"></span>' +
          '<span class="expense-pie-name">' + icdEscape(it.label) + '</span><span class="expense-pie-pct">' + expensePct(it.value, total) + '</span>' +
          '<span class="expense-pie-amt money">' + expenseFmt(it.value) + '</span></button>';
      }).join('') + '</div>' +
    '</div>';
  var pick = function (i, fromSlice) {
    card.querySelectorAll('.expense-pie-item').forEach(function (b) { b.classList.toggle('on', b.dataset.i === String(i)); });
    card.querySelectorAll('.expense-pie-svg [data-i]').forEach(function (s) {
      var on = s.dataset.i === String(i);
      s.classList.toggle('on', on);
      s.style.transform = on && s.dataset.dx ? 'translate(' + s.dataset.dx + 'px,' + s.dataset.dy + 'px)' : '';
    });
    if (fromSlice && i !== null) {
      var item = card.querySelector('.expense-pie-item[data-i="' + i + '"]'), list = card.querySelector('.expense-pie-legend');
      if (item && list) list.scrollTop = item.offsetTop - list.offsetTop - list.clientHeight / 2 + item.offsetHeight / 2;
    }
  };
  card.querySelectorAll('.expense-pie-item').forEach(function (b) {
    b.onmouseenter = function () { pick(b.dataset.i); };
    b.onclick = function () { pick(b.classList.contains('on') ? null : b.dataset.i); };
  });
  card.querySelectorAll('.expense-pie-svg [data-i]').forEach(function (s) {
    s.addEventListener('mouseenter', function () { pick(s.dataset.i, true); });
    s.addEventListener('click', function () { pick(s.classList.contains('on') ? null : s.dataset.i, true); });
  });
  card.onmouseleave = function () { pick(null); };
  return card;
}

/* ---- Spending trend: axes, bold labels, a dot per day (or month); touch a point for its date + amount ---- */
var expenseTrendPts = [];
function expenseDrawTrendChart() {
  var canvas = document.getElementById('expense-trend-canvas');
  if (!canvas) return;
  var tip = document.getElementById('expense-trend-tip');
  if (tip) tip.classList.remove('show');
  var rect = canvas.getBoundingClientRect();
  var dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  var ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  var w = rect.width, h = rect.height;
  ctx.clearRect(0, 0, w, h);

  var points = [], year = expenseStatsRange === 'year';
  var label = document.getElementById('expense-trend-label');
  if (year) {
    var yr = expenseTrendYear || Number(expensePeriod.slice(0, 4));
    if (label) label.textContent = String(yr);
    if (!expenseTrendYearData || expenseTrendYearData.year !== yr) {
      google.script.run.withSuccessHandler(function (d) { expenseTrendYearData = d; if (expenseStatsRange === 'year') expenseDrawTrendChart(); })
        .withFailureHandler(function (err) { toast('Error: ' + err.message); }).getExpenseYearTrend(yr);
      return;
    }
    expenseTrendYearData.months.forEach(function (v, i) { points.push({ day: i + 1, value: v, label: 'Tháng ' + (i + 1) + '/' + yr }); });
  } else {
    var daysInMonth = expenseLastDay(expensePeriod);
    if (label) label.textContent = expensePeriodLabel(expensePeriod);
    var totalsByDay = {};
    expenseData.entries.forEach(function (e) { totalsByDay[e.date] = (totalsByDay[e.date] || 0) + e.amount; });
    for (var day = 1; day <= daysInMonth; day++) {
      var ds = expensePeriod + '-' + String(day).padStart(2, '0');
      points.push({ day: day, value: totalsByDay[ds] || 0, label: String(day).padStart(2, '0') + '/' + expensePeriod.slice(5, 7) + '/' + expensePeriod.slice(0, 4) });
    }
  }

  var css = getComputedStyle(document.documentElement);
  var ink = (css.getPropertyValue('--ink') || '#5a4a4a').trim() || '#5a4a4a';
  var max = Math.max.apply(null, points.map(function (p) { return p.value; }).concat([1]));
  max = Math.ceil(max / 100000) * 100000 || 100000;
  var padL = 52, padB = 26, padT = 12, padR = 14;
  var plotW = w - padL - padR, plotH = h - padT - padB;

  // grid + axes
  ctx.font = '800 11px Nunito, sans-serif';
  ctx.fillStyle = ink;
  ctx.strokeStyle = 'rgba(90,74,74,0.14)';
  ctx.lineWidth = 1;
  [0.25, 0.5, 0.75, 1].forEach(function (f) {
    var y = padT + plotH * (1 - f);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
  });
  [0, 0.5, 1].forEach(function (f) {
    var y = padT + plotH * (1 - f);
    ctx.textAlign = 'right'; ctx.fillText(expenseShort(max * f), padL - 8, y + 4);
  });
  ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(padL, padT - 4); ctx.lineTo(padL, padT + plotH); ctx.lineTo(w - padR + 4, padT + plotH); ctx.stroke();

  expenseTrendPts = [];
  if (points.length > 1) {
    var stepX = plotW / (points.length - 1);
    points.forEach(function (p, i) { expenseTrendPts.push({ x: padL + i * stepX, y: padT + plotH * (1 - p.value / max), p: p }); });
    // x labels
    ctx.textAlign = 'center';
    points.forEach(function (p, i) {
      var show = year || i === 0 || i === points.length - 1 || (p.day % 5 === 0 && points.length - 1 - i > 2);
      if (show) ctx.fillText(year ? 'T' + p.day : String(p.day), expenseTrendPts[i].x, padT + plotH + 17);
    });
    ctx.beginPath();
    expenseTrendPts.forEach(function (q, i) { if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
    ctx.lineTo(expenseTrendPts[expenseTrendPts.length - 1].x, padT + plotH);
    ctx.lineTo(padL, padT + plotH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(232,137,159,0.22)';
    ctx.fill();
    ctx.beginPath();
    expenseTrendPts.forEach(function (q, i) { if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
    ctx.strokeStyle = '#e0607a';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#e0607a';
    expenseTrendPts.forEach(function (q) { if (q.p.value > 0) { ctx.beginPath(); ctx.arc(q.x, q.y, 3, 0, Math.PI * 2); ctx.fill(); } });
  }
}
// touch / hover a point: a small box with its date and amount
function expenseTrendPoint(ev) {
  var canvas = document.getElementById('expense-trend-canvas'), tip = document.getElementById('expense-trend-tip');
  if (!canvas || !tip || !expenseTrendPts.length) return;
  var r = canvas.getBoundingClientRect(), x = ev.clientX - r.left;
  var best = expenseTrendPts.reduce(function (a, b) { return Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a; });
  tip.innerHTML = '<b>' + icdEscape(best.p.label) + '</b><span class="money">' + expenseFmt(best.p.value) + '</span>';
  tip.style.left = Math.max(4, Math.min(r.width - 130, best.x - 60)) + 'px';
  tip.style.top = Math.max(0, best.y - 52) + 'px';
  tip.classList.add('show');
}

/* ---- Budget tab ---- */
function expenseRenderBudget() {
  expenseRenderCategories();   // Categories live at the bottom of Budget
  document.getElementById('expense-budget-month-label').textContent = expensePeriodLabel(expensePeriod);
  // Monthly budget = sum of the category budgets (after last month's carry-over);
  // only spending in budgeted categories counts against it.
  var hasBudget = expenseData.categoryBudgets.length > 0;
  var totalSpent = expenseBudgetedSpent(expenseData.entries);
  var pct = expenseData.budgetOverall > 0 ? Math.min(100, (totalSpent / expenseData.budgetOverall) * 100) : (hasBudget && totalSpent > 0 ? 100 : 0);
  var remaining = expenseData.budgetOverall - totalSpent;

  document.getElementById('expense-budget-overall-value').textContent = expenseFmtSigned(expenseData.budgetOverall);
  document.getElementById('expense-budget-progress-fill').style.width = pct + '%';
  document.getElementById('expense-budget-used-pct').textContent = 'Used · ' + Math.round(pct) + '%';
  document.getElementById('expense-budget-remaining').textContent = expenseFmtSigned(remaining);

  var hintEl = document.getElementById('expense-budget-hint');
  var isCurrentMonth = expensePeriod === expenseCurrentPeriod();
  if (hasBudget && isCurrentMonth) {
    var daysLeft = Math.max(1, expenseLastDay(expensePeriod) - new Date().getDate() + 1);
    if (pct >= 100) { hintEl.textContent = "You've gone over budget this month."; hintEl.className = 'expense-hint money over'; }
    else if (pct >= 90) { hintEl.textContent = "Almost at your limit — maybe slow down a little."; hintEl.className = 'expense-hint money warn'; }
    else { hintEl.textContent = daysLeft + ' days left, about ' + expenseFmt(remaining / daysLeft) + '/day keeps you comfortable.'; hintEl.className = 'expense-hint money'; }
    hintEl.style.display = '';
  } else { hintEl.style.display = 'none'; }

  var byCat = {};
  expenseData.entries.forEach(function (e) { byCat[e.categoryId] = (byCat[e.categoryId] || 0) + e.amount; });

  var wrap = document.getElementById('expense-budget-by-category');
  wrap.innerHTML = '';
  expenseData.categoryBudgets.slice().sort(function (x, y) {
    return expenseNameFor(x.categoryId).localeCompare(expenseNameFor(y.categoryId), 'vi', { sensitivity: 'base' });
  }).forEach(function (b) {
    var spent = byCat[b.categoryId] || 0;
    var lim = b.effective;                      // this month's budget incl. last month's carry-over
    var p = lim > 0 ? Math.min(100, (spent / lim) * 100) : 100;
    var row = document.createElement('div');
    row.className = 'expense-budget-cat-card';
    row.innerHTML =
      '<div class="expense-budget-cat-top">' +
        '<div class="expense-budget-cat-name"><span class="expense-dot" style="background:' + expenseColorFor(b.categoryId) + '"></span>' + icdEscape(expenseNameFor(b.categoryId)) + (b.repeat ? ' <span class="expense-repeat-badge" title="Repeats every month">↻</span>' : '') + expenseBudgetLevelTag(b.categoryId) + '</div>' +
        '<div class="expense-budget-cat-nums">' + formatThousands(spent) + ' / ' + (lim < 0 ? '−' : '') + formatThousands(Math.abs(Math.round(lim))) + 'đ</div>' +
        '<button class="acc-edit-icon-btn expense-edit-cat-budget" title="Edit">✎</button>' +
        (b.hasRow === false ? '' : '<button class="acc-edit-icon-btn expense-del-cat-budget" title="Remove limit">🗑</button>') +
      '</div>' +
      '<div class="expense-progress-track"><div class="expense-progress-fill-sm" style="width:' + p + '%;background:' + (p >= 100 ? '#e8899f' : expenseColorFor(b.categoryId)) + '"></div></div>' +
      '<div class="expense-budget-cat-remain">' + (spent > lim || lim <= 0 ? 'Over budget' : expenseFmt(lim - spent) + ' left') + '</div>';
    row.querySelector('.expense-edit-cat-budget').onclick = function () { expenseOpenCategoryBudgetModal(b.categoryId, b.amount, b.repeat, b.walletId); };
    // a category that only shows last month's leftover/overspend has nothing to delete
    if (row.querySelector('.expense-del-cat-budget')) row.querySelector('.expense-del-cat-budget').onclick = function () { expenseConfirm('Remove the budget limit for "' + expenseNameFor(b.categoryId) + '"?', function () {
      google.script.run.withSuccessHandler(expenseApplyData).withFailureHandler(expenseFail).deleteExpenseCategoryBudget(expensePeriod, b.categoryId);
    }); };
    wrap.appendChild(row);
  });

  var addWrap = document.getElementById('expense-budget-add-row');
  var budgeted = expenseData.categoryBudgets.map(function (b) { return b.categoryId; });
  var available = expenseData.categories.filter(function (c) { return budgeted.indexOf(c.id) === -1; });
  addWrap.innerHTML = '';
  if (available.length) {
    var btn = document.createElement('button');
    btn.className = 'pill-btn expense-add-cat-budget-btn';
    btn.textContent = '+ Add category budget';
    btn.onclick = function () { expenseOpenCategoryBudgetModal(null, 0); };
    addWrap.appendChild(btn);
  }
}

// the Level (Money › Overview) a budget belongs to
function expenseBudgetLevelOf(categoryId) {
  var f = expenseData && expenseData.funds, id = f && f.catLevels ? f.catLevels[categoryId] : null;
  return id && f.funds.some(function (x) { return x.id === id; }) ? id : '';
}
function expenseBudgetLevelTag(categoryId) {
  var id = expenseBudgetLevelOf(categoryId);
  if (!id || typeof fundsLevelLabel !== 'function') return '';
  return ' · <span class="expense-wallet-chip">' + icdEscape(fundsLevelLabel(id)) + '</span>';
}
var expenseCategoryReturnToBudget = false;   // "+ New category" was picked in the budget popup
function expenseOpenCategoryBudgetModal(categoryId, amount, repeat, walletId, preselect) {
  expenseEditingCategoryBudgetId = categoryId;
  document.getElementById('expense-cat-budget-repeat-checkbox').checked = !!repeat;
  var sel = document.getElementById('expense-cat-budget-select');
  var budgeted = expenseData.categoryBudgets.map(function (b) { return b.categoryId; });
  if (categoryId === null) {
    sel.style.display = '';
    sel.innerHTML = '';
    expenseData.categories.filter(function (c) { return budgeted.indexOf(c.id) === -1; }).forEach(function (c) {
      var opt = document.createElement('option'); opt.value = c.id; opt.textContent = c.name; sel.appendChild(opt);
    });
    var addOpt = document.createElement('option'); addOpt.value = EXPENSE_NEW_CATEGORY_OPT; addOpt.textContent = '+ New category'; sel.appendChild(addOpt);
    if (preselect) sel.value = String(preselect);
    if (sel.value === EXPENSE_NEW_CATEGORY_OPT || !sel.value) sel.selectedIndex = 0;
    sel.dataset.prev = sel.value;
    sel.onchange = function () {
      if (sel.value !== EXPENSE_NEW_CATEGORY_OPT) { sel.dataset.prev = sel.value; return; }
      sel.value = sel.dataset.prev || '';
      expenseCategoryReturnToBudget = true;
      document.getElementById('expense-category-budget-modal').classList.remove('active');
      expenseOpenCategoryModal(null);
    };
  } else {
    sel.style.display = 'none';
  }
  document.getElementById('expense-cat-budget-label').textContent = categoryId ? expenseNameFor(categoryId) : '';
  document.getElementById('expense-cat-budget-label').style.display = categoryId ? '' : 'none';
  expenseSetAmountInputValue(document.getElementById('expense-cat-budget-amount'), amount);
  // Level: which fund (Money › Overview) this budget belongs to
  var lv = document.getElementById('expense-cat-budget-source');
  var funds = (expenseData.funds && expenseData.funds.funds) || [];
  document.getElementById('expense-cat-budget-source-wrap').style.display = funds.length ? '' : 'none';
  var rank = { personal: 0, fixed: 1, emergency: 2, other: 3 };
  lv.innerHTML = '<option value="">—</option>' + funds.filter(function (f) { return f.kind !== 'source'; }).sort(function (a, b) { return rank[a.kind] - rank[b.kind]; }).map(function (f) {
    return '<option value="' + icdEscape(f.id) + '">' + icdEscape(typeof fundsLevelLabel === 'function' ? fundsLevelLabel(f.id) : f.name) + '</option>';
  }).join('');
  lv.value = categoryId ? expenseBudgetLevelOf(categoryId) : (funds.some(function (f) { return f.kind === 'personal'; }) ? funds.find(function (f) { return f.kind === 'personal'; }).id : '');
  lv.onchange = null;
  document.getElementById('expense-category-budget-modal').classList.add('active');
}


function expenseSaveCategoryBudget() {
  var categoryId = expenseEditingCategoryBudgetId;
  if (categoryId === null) {
    var sel = document.getElementById('expense-cat-budget-select');
    if (!sel.value) { toast('Pick a category'); return; }
    categoryId = Number(sel.value);
  }
  var amount = expenseAmountInputValue(document.getElementById('expense-cat-budget-amount'));
  if (!amount || amount <= 0) { toast('Enter a budget amount'); return; }
  var levelId = document.getElementById('expense-cat-budget-source').value || '';
  showLoading();
  google.script.run
    .withSuccessHandler(function (data) { hideLoading(); document.getElementById('expense-category-budget-modal').classList.remove('active'); expenseApplyData(data); })
    .withFailureHandler(expenseFail)
    .setExpenseCategoryBudget(expensePeriod, categoryId, amount, document.getElementById('expense-cat-budget-repeat-checkbox').checked, null, levelId);
}

/* ---- Income (one row per payment: amount + source + date) ---- */
function expenseOpenIncomeModal(item, date) {
  expenseEditingIncomeId = item ? item.id : null;
  document.getElementById('expense-income-modal-title').textContent = item ? 'Edit Income' : 'Add Income';
  expenseSetAmountInputValue(document.getElementById('expense-income-amount-input'), item ? item.amount : 0);
  document.getElementById('expense-income-source-input').value = item ? item.source : '';
  document.getElementById('expense-income-date-input').value = item ? item.date : (date || expenseMonthDefaultDate());
  var incSel = document.getElementById('expense-income-wallet');
  expenseFillWalletSelect(incSel, item ? item.walletId : undefined, (item && item.walletId == null && (expenseData.wallets || []).length) ? 'No source (unassigned)' : null);
  document.getElementById('expense-income-modal').classList.add('active');
}
function expenseSaveIncome() {
  var amount = expenseAmountInputValue(document.getElementById('expense-income-amount-input'));
  if (!amount || amount <= 0) { toast('Enter an amount'); return; }
  var source = document.getElementById('expense-income-source-input').value.trim();
  var date = document.getElementById('expense-income-date-input').value || expenseMonthDefaultDate();
  var walletId = expenseSelValue(document.getElementById('expense-income-wallet'));
  expenseRememberWallet(walletId);
  showLoading();
  var onDone = function (data) { hideLoading(); document.getElementById('expense-income-modal').classList.remove('active'); expenseApplyData(data); toast('Saved!'); };
  if (expenseEditingIncomeId) {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(expenseFail).updateExpenseIncomeEntry(expenseEditingIncomeId, amount, source, date, expensePeriod, walletId);
  } else {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(expenseFail).addExpenseIncomeEntry(amount, source, date, walletId);
  }
}

/* ---- History tab ---- */
function expenseRenderHistory() {
  expenseRenderWallets();   // the sources card sits under the list
  document.getElementById('expense-history-month-label').textContent = expensePeriodLabel(expensePeriod);
  var catSel = document.getElementById('expense-history-category-filter');
  // deleted categories too, while this month still has spending in them
  var histCats = (expenseData.allCategories || expenseData.categories).filter(function (c) {
    return !c.deleted || expenseData.entries.some(function (e) { return e.categoryId === c.id; });
  });
  var catSig = histCats.map(function (c) { return c.id + ':' + c.name; }).join('|');
  if (catSel.dataset.built !== catSig) {
    catSel.innerHTML = '<option value="">All categories</option>';
    histCats.forEach(function (c) {
      var opt = document.createElement('option'); opt.value = c.id; opt.textContent = c.name; catSel.appendChild(opt);
    });
    catSel.value = expenseHistoryFilters.categoryId || '';
    catSel.dataset.built = catSig;
  }

  var walSel = document.getElementById('expense-history-wallet-filter');
  var walSig = (expenseData.wallets || []).map(function (w) { return w.id + ':' + w.name; }).join('|');
  walSel.style.display = (expenseData.wallets || []).length ? '' : 'none';
  if (walSel.dataset.built !== walSig) {
    walSel.innerHTML = '<option value="">All sources</option>';
    (expenseData.wallets || []).forEach(function (w) {
      var opt = document.createElement('option'); opt.value = w.id; opt.textContent = w.name; walSel.appendChild(opt);
    });
    var optNone = document.createElement('option'); optNone.value = 'none'; optNone.textContent = 'No source'; walSel.appendChild(optNone);
    walSel.value = expenseHistoryFilters.walletId || '';
    if (walSel.value !== (expenseHistoryFilters.walletId || '')) { walSel.value = ''; expenseHistoryFilters.walletId = ''; }
    walSel.dataset.built = walSig;
  }

  // one list for the month: expenses (−), income (+), transfers and savings; the Kind filter picks one
  var q = expenseHistoryFilters.search.toLowerCase(), kind = expenseHistoryFilters.amount || '';
  var wf = expenseHistoryFilters.walletId, cf = expenseHistoryFilters.categoryId;
  var onWallet = function (ids) {
    if (!wf) return true;
    if (wf === 'none') return ids.some(function (x) { return x == null; });
    return ids.some(function (x) { return String(x) === String(wf); });
  };
  var hit = function (text) { return !q || String(text || '').toLowerCase().indexOf(q) !== -1; };
  var items = [];
  if (!kind || kind === 'expense') expenseData.entries.forEach(function (e) {
    if (!onWallet([e.walletId]) || (cf && String(e.categoryId) !== String(cf))) return;
    if (!hit(e.note) && !hit(expenseNameFor(e.categoryId))) return;
    items.push({ kind: 'expense', date: e.date, id: e.id, sign: '−', amount: e.amount,
      name: icdEscape(e.note || expenseNameFor(e.categoryId)),
      sub: '<span class="expense-dot" style="background:' + expenseColorFor(e.categoryId) + '"></span>' + icdEscape(expenseNameFor(e.categoryId)) + expenseWalletTag(e.walletId),
      edit: function () { expenseOpenEntryModal(e); },
      del: function () { expenseConfirm('Delete this expense?', function () { google.script.run.withSuccessHandler(expenseApplyData).withFailureHandler(expenseFail).deleteExpenseEntry(e.id, expensePeriod); }); } });
  });
  if (!cf && (!kind || kind === 'income')) (expenseData.incomeEntries || []).forEach(function (it) {
    if (!onWallet([it.walletId]) || !hit(it.source)) return;
    items.push({ kind: 'income', date: it.date, id: it.id, sign: '+', amount: it.amount, name: icdEscape(it.source || 'Income'),
      sub: 'Income' + expenseWalletTag(it.walletId),
      edit: function () { expenseOpenIncomeModal(it); },
      del: function () { expenseConfirm('Delete this income?', function () { google.script.run.withSuccessHandler(expenseApplyData).withFailureHandler(expenseFail).deleteExpenseIncomeEntry(it.id, expensePeriod); }); } });
  });
  if (!cf && (!kind || kind === 'transfer')) (expenseData.transfers || []).forEach(function (tr) {
    if (!onWallet([tr.from, tr.to]) || (!hit(tr.note) && !hit(expenseWalletName(tr.from)) && !hit(expenseWalletName(tr.to)))) return;
    items.push({ kind: 'transfer', date: tr.date, id: tr.id, sign: '', amount: tr.amount,
      name: icdEscape(expenseWalletName(tr.from)) + ' → ' + icdEscape(expenseWalletName(tr.to)),
      sub: 'Transfer' + (tr.note ? ' · ' + icdEscape(tr.note) : ''),
      edit: function () { expenseOpenTransferModal(tr); },
      del: function () { expenseConfirm('Delete this transfer?', function () { google.script.run.withSuccessHandler(expenseApplyData).withFailureHandler(expenseFail).deleteExpenseTransfer(tr.id, expensePeriod); }); } });
  });
  var ps = expensePeriod + '-01', pe = expensePeriod + '-32';
  if (!cf && (!kind || kind === 'savings')) ((expenseData.savings && expenseData.savings.log) || []).forEach(function (l) {
    if (l.date < ps || l.date >= pe || !onWallet([l.walletId]) || !hit(l.note)) return;
    var dep = l.kind === 'deposit';
    items.push({ kind: 'savings', date: l.date, id: l.id, sign: dep ? (l.deduct ? '−' : '') : '+', amount: l.amount,
      name: (dep ? 'Deposit to savings' : 'Taken from savings') + (l.note ? ' · ' + icdEscape(l.note) : ''),
      sub: 'Savings' + (dep && !l.deduct ? ' · not deducted' : (l.walletId ? expenseWalletTag(l.walletId) : '')),
      edit: function () { expenseOpenSavingsTxModal(l.kind, l); },
      del: function () { expenseConfirm('Delete this savings entry?', function () { google.script.run.withSuccessHandler(expenseApplyData).withFailureHandler(expenseFail).deleteExpenseSavingsLog(l.id, expensePeriod); }); } });
  });
  var order = { expense: 0, income: 1, transfer: 2, savings: 3 };
  items.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (order[a.kind] - order[b.kind]) || (b.id - a.id); });

  var byDate = {}, dates = [];
  items.forEach(function (it) { if (!byDate[it.date]) { byDate[it.date] = []; dates.push(it.date); } byDate[it.date].push(it); });

  var list = document.getElementById('expense-history-list');
  list.innerHTML = '';
  if (!dates.length) {
    list.innerHTML = '<div class="empty-state"><span class="empty-icon">✿</span>Nothing here this month</div>';
    return;
  }
  dates.forEach(function (date) {
    var head = document.createElement('div');
    head.className = 'expense-history-date-head';
    var d = new Date(date + 'T00:00:00');
    var weekday = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()];
    var dayNet = byDate[date].reduce(function (t, it) { return it.kind === 'expense' ? t - it.amount : it.kind === 'income' ? t + it.amount : t; }, 0);
    head.innerHTML = '<span>' + weekday + ', ' + date.slice(8,10) + '/' + date.slice(5,7) + '</span><span>' + (dayNet ? (dayNet < 0 ? '−' : '+') + expenseFmt(Math.abs(dayNet)) : '') + '</span>';
    list.appendChild(head);
    byDate[date].forEach(function (it) {
      var row = document.createElement('div');
      row.className = 'expense-history-row hist-' + it.kind;
      row.innerHTML =
        '<div class="expense-history-row-main">' +
          '<div class="expense-history-row-name">' + it.name + '</div>' +
          '<div class="expense-history-row-cat">' + it.sub + '</div>' +
        '</div>' +
        '<div class="expense-history-row-amt' + (it.sign === '+' ? ' expense-income-amt' : '') + '">' + (it.kind === 'transfer' ? '⇄ ' : it.sign) + expenseFmt(it.amount) + '</div>' +
        '<button class="acc-edit-icon-btn expense-hist-edit" title="Edit">✎</button>' +
        '<button class="acc-edit-icon-btn expense-hist-del" title="Delete">🗑</button>';
      row.querySelector('.expense-hist-edit').onclick = it.edit;
      row.querySelector('.expense-hist-del').onclick = it.del;
      list.appendChild(row);
    });
  });
}

/* ---- Categories tab ---- */
function expenseRenderCategories() {
  var usage = {};
  expenseData.entries.forEach(function (e) { usage[e.categoryId] = (usage[e.categoryId] || 0) + 1; });

  var list = document.getElementById('expense-category-list');
  list.innerHTML = '';
  if (!expenseData.categories.length) {
    list.innerHTML = '<div class="empty-state"><span class="empty-icon">✿</span>No categories yet — add your first one below</div>';
  }
  expenseData.categories.forEach(function (c) {
    var row = document.createElement('div');
    row.className = 'expense-category-row';
    row.innerHTML =
      '<span class="expense-dot lg" style="background:' + c.color + '"></span>' +
      '<span class="expense-category-row-name">' + icdEscape(c.name) + '</span>' +
      '<span class="expense-category-row-usage">' + (usage[c.id] ? (usage[c.id] + (usage[c.id] === 1 ? ' entry' : ' entries') + ' this month') : 'Unused') + '</span>' +
      '<button class="acc-edit-icon-btn expense-cat-edit" title="Edit">✎</button>' +
      '<button class="acc-edit-icon-btn expense-cat-del" title="Delete">🗑</button>';
    row.querySelector('.expense-cat-edit').onclick = function () { expenseOpenCategoryModal(c); };
    row.querySelector('.expense-cat-del').onclick = function () {
      expenseConfirm('Delete category "' + c.name + '"? What you spent in it before keeps this name; from today it is gone.', function () {
        google.script.run
          .withSuccessHandler(function (cats) { expenseSetCategories(expenseData, cats); expenseReload(); toast('Deleted'); })
          .withFailureHandler(expenseFail)
          .deleteExpenseCategory(c.id);
      });
    };
    list.appendChild(row);
  });
}

function expenseOpenCategoryModal(cat) {
  expenseEditingCategoryId = cat ? cat.id : null;
  document.getElementById('expense-category-modal-title').textContent = cat ? 'Edit Category' : 'Add Category';
  document.getElementById('expense-category-name-input').value = cat ? cat.name : '';
  var chosen = cat ? cat.color : expenseFreeColor(expenseData.categories);
  var sw = document.getElementById('expense-category-color-swatches');
  sw.innerHTML = '';
  EXPENSE_COLORS.forEach(function (color) {
    var dot = document.createElement('div');
    dot.className = 'expense-swatch' + (color === chosen ? ' selected' : '');
    dot.style.background = color;
    dot.onclick = function () {
      sw.querySelectorAll('.expense-swatch').forEach(function (s) { s.classList.remove('selected'); });
      dot.classList.add('selected');
      sw.dataset.chosen = color;
    };
    sw.appendChild(dot);
  });
  sw.dataset.chosen = chosen;
  document.getElementById('expense-category-modal').classList.add('active');
}

function expenseSaveCategory() {
  var name = document.getElementById('expense-category-name-input').value.trim();
  if (!name) { toast('Enter a category name'); return; }
  var color = document.getElementById('expense-category-color-swatches').dataset.chosen || EXPENSE_COLORS[0];
  showLoading();
  var idsBefore = expenseData.categories.map(function (c) { return c.id; });
  var onDone = function (cats) {
    hideLoading();
    expenseSetCategories(expenseData, cats);
    document.getElementById('expense-category-modal').classList.remove('active');
    expenseRenderCategories();
    if (expenseCategoryReturnToBudget) {
      expenseCategoryReturnToBudget = false;
      var madeB = expenseData.categories.find(function (c) { return idsBefore.indexOf(c.id) === -1; });
      expenseOpenCategoryBudgetModal(null, 0, false, null, madeB ? madeB.id : null);
    }
    if (expenseCategoryReturnToEntry) {
      // "+ New category" was picked inside the Add Expense popup: refresh its dropdown and pick the new one.
      expenseCategoryReturnToEntry = false;
      var created = expenseData.categories.find(function (c) { return idsBefore.indexOf(c.id) === -1; });
      expenseRenderEntryCategorySelect(created ? created.id : null);
    }
    toast('Saved!');
  };
  if (expenseEditingCategoryId) {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(expenseFail).updateExpenseCategory(expenseEditingCategoryId, name, color);
  } else {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(expenseFail).addExpenseCategory(name, color);
  }
}

/* ---- Add / Edit expense entry modal ---- */
function expenseOpenEntryModal(entry, presetDate) {
  expenseEditingEntryId = entry ? entry.id : null;
  document.getElementById('expense-entry-modal-title').textContent = entry ? 'Edit Expense' : 'Add Expense';
  expenseSetAmountInputValue(document.getElementById('expense-amount-input'), entry ? entry.amount : 0);

  expenseRenderEntryCategorySelect(entry ? entry.categoryId : null);

  expenseFillWalletSelect(document.getElementById('expense-entry-wallet'), entry ? entry.walletId : undefined,
    (entry && entry.walletId == null && (expenseData.wallets || []).length) ? 'No source (unassigned)' : null);
  expenseFillLevelSelect(entry && typeof fundsEntryLevel === 'function' ? fundsEntryLevel(entry) : null);
  expensePendingDate = entry ? entry.date : (presetDate || expenseTodayStr());
  expenseUpdateDateButtons();
  document.getElementById('expense-note-input').value = entry ? entry.note : '';
  document.getElementById('expense-entry-save-btn').textContent = entry ? 'Save Changes' : 'Add Expense';
  document.getElementById('expense-entry-modal').classList.add('active');
}

// Level: the fund (Money › Overview) the chosen source belongs to. A source in one Level shows it;
// cash kept for several Levels asks which one this spending is for.
function expenseFillLevelSelect(want) {
  var wrap = document.getElementById('expense-entry-level-wrap'), sel = document.getElementById('expense-entry-level');
  var w = expenseSelValue(document.getElementById('expense-entry-wallet'));
  var levels = (w && typeof fundsLevelsOf === 'function') ? fundsLevelsOf(w) : [];
  if (!levels.length) { wrap.style.display = 'none'; sel.innerHTML = ''; return; }
  var prev = want || sel.value;
  sel.innerHTML = levels.map(function (l) { return '<option value="' + icdEscape(l.id) + '">' + icdEscape(l.label) + '</option>'; }).join('');
  if (prev && levels.some(function (l) { return l.id === prev; })) sel.value = prev;
  sel.disabled = levels.length === 1;
  wrap.style.display = '';
}

// Category dropdown inside the Add Expense popup (alphabetical). Starts on a
// "— Pick a category —" placeholder so the choice is always deliberate; the last
// option "+ New category" opens the Category modal right where you need it.
var EXPENSE_NEW_CATEGORY_OPT = '__new__';
function expenseRenderEntryCategorySelect(selectedId) {
  var sel = document.getElementById('expense-entry-category');
  sel.innerHTML = '';
  var ph = document.createElement('option'); ph.value = ''; ph.textContent = '— Pick a category —'; sel.appendChild(ph);
  expenseData.categories.forEach(function (c) {
    var opt = document.createElement('option'); opt.value = c.id; opt.textContent = c.name; sel.appendChild(opt);
  });
  // an old expense in a category deleted since: keep it on offer, so saving the expense does not move it
  var gone = selectedId && !expenseData.categories.some(function (c) { return String(c.id) === String(selectedId); }) &&
    (expenseData.allCategories || []).find(function (c) { return String(c.id) === String(selectedId); });
  if (gone) { var g = document.createElement('option'); g.value = gone.id; g.textContent = gone.name + ' (deleted)'; sel.appendChild(g); }
  var add = document.createElement('option'); add.value = EXPENSE_NEW_CATEGORY_OPT; add.textContent = '+ New category'; sel.appendChild(add);
  var want = selectedId ? String(selectedId) : '';
  sel.value = want;
  if (sel.value !== want) sel.value = '';
  sel.dataset.prev = sel.value;
}
function expenseOnEntryCategoryChange() {
  var sel = document.getElementById('expense-entry-category');
  if (sel.value === EXPENSE_NEW_CATEGORY_OPT) {
    sel.value = sel.dataset.prev || '';   // stays on the old pick if the Category modal is cancelled
    expenseCategoryReturnToEntry = true;
    expenseOpenCategoryModal(null);
    return;
  }
  sel.dataset.prev = sel.value;
}

function expenseSetQuickAmount(v) {
  var input = document.getElementById('expense-amount-input');
  expenseSetAmountInputValue(input, expenseAmountInputValue(input) + v);
}

function expensePickCustomDate(value) {
  if (!value) return;
  expensePendingDate = value;
  expenseUpdateDateButtons();
}
function expenseUpdateDateButtons() {
  document.getElementById('expense-date-custom-input').value = expensePendingDate;
  var d = new Date(expensePendingDate + 'T00:00:00');
  var weekday = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()];
  document.getElementById('expense-date-display').textContent = weekday + ', ' + expensePendingDate.slice(8,10) + '/' + expensePendingDate.slice(5,7) + '/' + expensePendingDate.slice(0,4);
}

function expenseSaveEntry() {
  var amount = expenseAmountInputValue(document.getElementById('expense-amount-input'));
  if (!amount || amount <= 0) { toast('Enter an amount'); return; }
  var categoryId = Number(document.getElementById('expense-entry-category').value);
  if (!categoryId) { toast('Pick a category'); return; }
  var note = document.getElementById('expense-note-input').value.trim();
  var date = expensePendingDate;
  var walletId = expenseSelValue(document.getElementById('expense-entry-wallet'));
  var levelSel = document.getElementById('expense-entry-level');
  var fundId = levelSel && levelSel.options.length ? levelSel.value : null;
  expenseRememberWallet(walletId);

  showLoading();
  var onDone = function (data) {
    hideLoading();
    document.getElementById('expense-entry-modal').classList.remove('active');
    expenseApplyData(data);
    toast('Saved!');
  };
  if (expenseEditingEntryId) {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(expenseFail).updateExpenseEntry(expenseEditingEntryId, amount, categoryId, note, date, expensePeriod, walletId, fundId);
  } else {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(expenseFail).addExpenseEntry(amount, categoryId, note, date, walletId, fundId);
  }
}

/* ---- shared helpers ---- */
function expenseApplyData(data) {
  // addExpenseEntry may return data for a DIFFERENT period (if a custom date
  // was picked outside the currently viewed month) — follow it either way.
  expenseData = expenseNormalize(data);
  expensePeriod = data.period;
  var ev = document.getElementById('expense-view');
  if (ev && ev.style.display === 'block') { expenseRenderShell(); expenseRenderActiveTab(); }   // Money page open
  // saved from the Home money box → its number follows
  var mv = document.getElementById('menu-view');
  if (mv && mv.style.display !== 'none' && typeof homeMoneyRefresh === 'function') homeMoneyRefresh();
}
// Home money box: "+ Chi" / "+ Thu" open the same popups as Money, on this month's data.
function homeMoneyAdd(kind) {
  var open = function () {
    // with Quỹ set up: + Chi records from a fund's own account, + Thu is Nhận lương
    var funds = typeof fundsActive === 'function' && fundsActive();
    if (kind === 'income') { if (funds) fundsOpenSalary(); else expenseOpenIncomeModal(null, expenseTodayStr()); }
    else { if (funds) fundsOpenSpend(); else expenseOpenEntryModal(null, expenseTodayStr()); }
  };
  if (expenseData && expenseData.categories && expensePeriod === expenseCurrentPeriod()) { open(); return; }
  showLoading();
  google.script.run
    .withSuccessHandler(function (data) {
      hideLoading();
      expenseData = expenseNormalize(data);
      expensePeriod = data.period;
      open();
    })
    .withFailureHandler(expenseFail)
    .getExpenseData(expenseCurrentPeriod());
}
function expenseFail(err) { hideLoading(); toast('Error: ' + err.message); }

function expenseConfirm(message, onYes) {
  document.getElementById('expense-confirm-message').textContent = message;
  expenseConfirmAction = onYes;
  document.getElementById('expense-confirm-modal').classList.add('active');
}

/* ---- Home widget ---- */
// Amount in thousands with at most one decimal (Vietnamese style): 30000 → "30",
// 30500 → "30,5", 1250000 → "1.250", -50000 → "-50".
function expenseK(n) {
  var v = Math.round(n / 100) / 10;              // thousands, 1 decimal
  var neg = v < 0; v = Math.abs(v);
  var whole = Math.floor(v), dec = Math.round((v - whole) * 10);
  return (neg ? '-' : '') + formatThousands(whole) + (dec ? ',' + dec : '');
}

/* ---- static event wiring (called once, from DOMContentLoaded) ---- */
function expenseWireEvents() {
  document.querySelectorAll('.expense-amount-field').forEach(function (el) {
    el.oninput = function () { expenseFormatAmountInputLive(el); };
  });
  document.querySelectorAll('.expense-tab-btn, .expense-mobile-tab-btn').forEach(function (b) {
    b.onclick = function () { expenseSwitchTab(b.dataset.tab); };
  });
  document.querySelectorAll('.expense-month-prev').forEach(function (b) { b.onclick = expensePrevMonth; });
  document.querySelectorAll('.expense-month-next').forEach(function (b) { b.onclick = expenseNextMonth; });
  document.querySelectorAll('.expense-range-btn').forEach(function (b) {
    b.onclick = function () { expenseSetStatsRange(b.dataset.range); };
  });
  // ‹ › under Spending trend: the month before / after, or the year before / after
  var trendStep = function (d) {
    if (expenseStatsRange === 'year') { expenseTrendYear = (expenseTrendYear || Number(expensePeriod.slice(0, 4))) + d; expenseDrawTrendChart(); }
    else if (d < 0) expensePrevMonth(); else expenseNextMonth();
  };
  document.getElementById('expense-trend-prev').onclick = function () { trendStep(-1); };
  var trendCanvas = document.getElementById('expense-trend-canvas');
  trendCanvas.addEventListener('pointermove', expenseTrendPoint);
  trendCanvas.addEventListener('pointerdown', expenseTrendPoint);
  trendCanvas.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') document.getElementById('expense-trend-tip').classList.remove('show'); });
  document.getElementById('expense-trend-next').onclick = function () { trendStep(1); };
  document.querySelectorAll('.expense-quick-amt-btn').forEach(function (b) {
    b.onclick = function () { expenseSetQuickAmount(Number(b.dataset.amount)); };
  });

  document.getElementById('open-expense').onclick = function () { requirePersonal(openExpense); };
  document.getElementById('profile-close').onclick = function () { document.getElementById('profile-modal').classList.remove('active'); };
  document.getElementById('profile-cancel').onclick = function () { document.getElementById('profile-modal').classList.remove('active'); };
  document.getElementById('profile-save').onclick = saveProfile;
  document.getElementById('profile-photo-input').onchange = function () { profilePickPhoto_(this.files && this.files[0]); };
  document.getElementById('profile-photo-remove').onclick = function () { profileDraftPhoto_ = ''; profileShowDraft_(); };

  (document.getElementById('expense-income-add-link') || {}).onclick = function () { expenseOpenIncomeModal(null); };
  (document.getElementById('expense-income-add-btn') || {}).onclick = function () { expenseOpenIncomeModal(null); };
  (document.getElementById('expense-savings-edit-link') || {}).onclick = expenseOpenSavingsGoalModal;
  (document.getElementById('expense-savings-deposit-btn') || {}).onclick = function () { expenseOpenSavingsTxModal('deposit'); };
  (document.getElementById('expense-savings-spend-btn') || {}).onclick = function () { expenseOpenSavingsTxModal('spend'); };
  document.getElementById('expense-savings-goal-close').onclick = function () { document.getElementById('expense-savings-goal-modal').classList.remove('active'); };
  document.getElementById('expense-savings-goal-cancel').onclick = function () { document.getElementById('expense-savings-goal-modal').classList.remove('active'); };
  document.getElementById('expense-savings-goal-save').onclick = expenseSaveSavingsGoal;
  document.getElementById('expense-savings-tx-close').onclick = function () { document.getElementById('expense-savings-tx-modal').classList.remove('active'); };
  document.getElementById('expense-savings-tx-cancel').onclick = function () { document.getElementById('expense-savings-tx-modal').classList.remove('active'); };
  document.getElementById('expense-savings-tx-save').onclick = expenseSaveSavingsTx;
  document.getElementById('expense-overview-add-btn').onclick = function () { expenseOpenEntryModal(null); };
  document.getElementById('expense-cal-grid').onclick = function (e) { var c = e.target.closest('[data-day]'); if (c) expenseOpenDay(c.dataset.day); };
  document.getElementById('expense-new-category-btn').onclick = function () { expenseOpenCategoryModal(null); };
  document.getElementById('expense-mobile-add-btn').onclick = function () {
    if (expenseActiveTab === 'overview' && typeof fundsActive === 'function' && fundsActive()) fundsOpenSpend(); else expenseOpenEntryModal(null);
  };

  document.getElementById('expense-entry-category').onchange = expenseOnEntryCategoryChange;
  document.getElementById('expense-entry-wallet').addEventListener('change', function () { expenseFillLevelSelect(null); });
  document.getElementById('expense-date-custom-input').onchange = function () { expensePickCustomDate(this.value); };
  document.getElementById('expense-date-custom-input').oninput = function () { expensePickCustomDate(this.value); };

  document.getElementById('expense-entry-modal-close').onclick = function () { document.getElementById('expense-entry-modal').classList.remove('active'); };
  document.getElementById('expense-entry-cancel-btn').onclick = function () { document.getElementById('expense-entry-modal').classList.remove('active'); };
  document.getElementById('expense-entry-save-btn').onclick = expenseSaveEntry;

  document.getElementById('expense-income-modal-close').onclick = function () { document.getElementById('expense-income-modal').classList.remove('active'); };
  document.getElementById('expense-income-cancel-btn').onclick = function () { document.getElementById('expense-income-modal').classList.remove('active'); };
  document.getElementById('expense-income-save-btn').onclick = expenseSaveIncome;


  document.getElementById('expense-catbudget-modal-close').onclick = function () { document.getElementById('expense-category-budget-modal').classList.remove('active'); };
  document.getElementById('expense-catbudget-cancel-btn').onclick = function () { document.getElementById('expense-category-budget-modal').classList.remove('active'); };
  document.getElementById('expense-catbudget-save-btn').onclick = expenseSaveCategoryBudget;

  document.getElementById('expense-category-modal-close').onclick = function () { expenseCategoryReturnToEntry = false; document.getElementById('expense-category-modal').classList.remove('active'); };
  document.getElementById('expense-category-cancel-btn').onclick = function () { expenseCategoryReturnToEntry = false; document.getElementById('expense-category-modal').classList.remove('active'); };
  document.getElementById('expense-category-save-btn').onclick = expenseSaveCategory;

  document.getElementById('expense-confirm-cancel-btn').onclick = function () { document.getElementById('expense-confirm-modal').classList.remove('active'); };
  document.getElementById('expense-confirm-yes-btn').onclick = function () {
    document.getElementById('expense-confirm-modal').classList.remove('active');
    if (expenseConfirmAction) expenseConfirmAction();
  };

  document.getElementById('expense-history-search').oninput = function () {
    expenseHistoryFilters.search = this.value;
    expenseRenderHistory();
  };
  document.getElementById('expense-history-category-filter').onchange = function () {
    expenseHistoryFilters.categoryId = this.value;
    expenseRenderHistory();
  };
  document.getElementById('expense-history-wallet-filter').onchange = function () {
    expenseHistoryFilters.walletId = this.value;
    expenseRenderHistory();
  };
  document.getElementById('expense-wallet-add-btn').onclick = function () { expenseOpenWalletModal(null); };
  document.getElementById('expense-transfer-btn').onclick = function () { expenseOpenTransferModal(null); };
  document.getElementById('expense-wallet-modal-close').onclick = function () { document.getElementById('expense-wallet-modal').classList.remove('active'); };
  document.getElementById('expense-wallet-cancel-btn').onclick = function () { document.getElementById('expense-wallet-modal').classList.remove('active'); };
  document.getElementById('expense-wallet-save-btn').onclick = expenseSaveWallet;
  document.getElementById('expense-wallet-delete-btn').onclick = expenseDeleteWallet;
  document.getElementById('expense-transfer-modal-close').onclick = function () { document.getElementById('expense-transfer-modal').classList.remove('active'); };
  document.getElementById('expense-transfer-cancel-btn').onclick = function () { document.getElementById('expense-transfer-modal').classList.remove('active'); };
  document.getElementById('expense-transfer-save-btn').onclick = expenseSaveTransfer;
  document.getElementById('expense-transfer-delete-btn').onclick = expenseDeleteTransfer;
  document.getElementById('expense-savings-tx-deduct').onchange = expenseSavingsTxToggleWallet;
  document.getElementById('expense-history-amount-filter').onchange = function () {
    expenseHistoryFilters.amount = this.value;
    expenseRenderHistory();
  };
}

// If the app stays open past midnight on the 1st: when it comes back to the
// foreground while viewing "the old current month", jump to the new month.
document.addEventListener('visibilitychange', function () {
  if (document.hidden || !expenseData) return;
  var view = document.getElementById('expense-view');
  if (!view || view.style.display === 'none') return;
  if (expenseData.currentPeriod && expenseData.currentPeriod !== expenseCurrentPeriod() && expensePeriod === expenseData.currentPeriod) {
    loadExpenseData(expenseCurrentPeriod());
  }
});

/* ---------------------------------------------------------------- */
/* HOME — TO DO LIST                                                   */
/* ---------------------------------------------------------------- */
var homeData = [];          // [{ row, checked, todolist, deadline }]
var homeEditingRow = null;  // null = không có dòng nào đang sửa | 'new' = dòng vừa Add chưa lưu | <rowNumber> = đang sửa dòng đó

/* ---- Home header: greeting by time of day + 3 tiles (spent today, Yakult
   streak, to-dos left). The to-do tile is filled from renderHomeList(). ---- */
function renderHomeGreeting() {
  // the words are yours (⚙︎ → Home); the date in front of the small line is always today (yymmdd)
  var d = new Date();
  var yymmdd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  var p = profileGet_();
  document.getElementById('home-greeting-title').textContent = p.greeting || PROFILE_DEFAULTS_.greeting;
  document.getElementById('home-greeting-sub').textContent = yymmdd + ' · ' + (p.sub || PROFILE_DEFAULTS_.sub);
  var tag = document.getElementById('nm-tag-text'); if (tag) tag.textContent = p.tagline || PROFILE_DEFAULTS_.tagline;
  renderProfileAvatar_();
  profileLoad_();
}
var PROFILE_DEFAULTS_ = { greeting: 'Hello namuwu', sub: 'My deadline isn\'t done, but I\'m sure done', tagline: 'have a good day' };

/* ---- Home words + photo: greeting, the small line under it, the tagline and the photo,
   edited from ⚙︎ → Home (after login). Saved on the server, so every device
   shows the same; this device keeps a copy for a fast first paint. The photo is
   cropped to a square and shrunk to 256px. No photo → the tomato. ---- */
var profileLoaded_ = false;
function profileLoad_() {
  if (profileLoaded_) return;
  profileLoaded_ = true;
  google.script.run
    .withSuccessHandler(function (p) {
      if (p && p.set) { profileCache_(p); renderHomeGreeting(); if (p.palette && window.NamuDeco) NamuDeco.setPalette(p.palette); }
      // never saved on the server yet but set on this device → upload it once unlocked
      else if (p && !p.set && (profileGet_().greeting || profileGet_().photo)) profileNeedsUpload_ = true;
    })
    .withFailureHandler(function () { profileLoaded_ = false; })
    .getHomeProfile();
}
var profileNeedsUpload_ = false;
function profileUploadIfNeeded_() {
  if (!profileNeedsUpload_ || !personalUnlocked) return;
  profileNeedsUpload_ = false;
  var p = profileGet_();
  google.script.run.withSuccessHandler(function () {}).withFailureHandler(function () { profileNeedsUpload_ = true; })
    .saveHomeProfile(p.greeting, p.photo, { greeting: p.greeting, sub: p.sub, tagline: p.tagline });
}
function profileCache_(p) {
  try {
    localStorage.setItem('henlo_profile_text', JSON.stringify({ greeting: p.greeting || '', sub: p.sub || '', tagline: p.tagline || '' }));
    if (p.photo) localStorage.setItem('henlo_profile_photo', p.photo); else localStorage.removeItem('henlo_profile_photo');
  } catch (e) {}
}
function profileGet_() {
  var p = { greeting: '', sub: '', tagline: '', photo: '' };
  try {
    var t = JSON.parse(localStorage.getItem('henlo_profile_text') || '{}') || {};
    p.greeting = t.greeting || ''; p.sub = t.sub || ''; p.tagline = t.tagline || '';
    p.photo = localStorage.getItem('henlo_profile_photo') || '';
  } catch (e) {}
  return p;
}
function renderProfileAvatar_() {
  var p = profileGet_();
  var img = document.getElementById('home-avatar-img');
  img.hidden = !p.photo;
  if (p.photo) img.src = p.photo; else img.removeAttribute('src');
  document.getElementById('home-avatar-default').hidden = !!p.photo;
}
var profileDraftPhoto_ = '';
function profileShowDraft_() {
  var img = document.getElementById('profile-photo-img');
  img.hidden = !profileDraftPhoto_;
  if (profileDraftPhoto_) img.src = profileDraftPhoto_; else img.removeAttribute('src');
  document.getElementById('profile-photo-default').hidden = !!profileDraftPhoto_;
  document.getElementById('profile-photo-remove').style.display = profileDraftPhoto_ ? '' : 'none';
}
function openProfileModal() {
  var p = profileGet_();
  profileDraftPhoto_ = p.photo;
  document.getElementById('profile-greeting-input').value = p.greeting || PROFILE_DEFAULTS_.greeting;
  document.getElementById('profile-sub-input').value = p.sub || PROFILE_DEFAULTS_.sub;
  document.getElementById('profile-tagline-input').value = p.tagline || PROFILE_DEFAULTS_.tagline;
  document.getElementById('profile-photo-input').value = '';
  profileShowDraft_();
  document.getElementById('profile-modal').classList.add('active');
}
function profilePickPhoto_(file) {
  if (!file || !/^image\//.test(file.type)) return;
  var reader = new FileReader();
  reader.onload = function () {
    var im = new Image();
    im.onload = function () {
      var size = 256, side = Math.min(im.naturalWidth, im.naturalHeight);
      var c = document.createElement('canvas');
      c.width = c.height = size;
      c.getContext('2d').drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      profileDraftPhoto_ = c.toDataURL('image/jpeg', 0.85);
      profileShowDraft_();
    };
    im.onerror = function () { toast("Couldn't read that photo"); };
    im.src = reader.result;
  };
  reader.readAsDataURL(file);
}
function saveProfile() {
  var text = { greeting: document.getElementById('profile-greeting-input').value.trim(), sub: document.getElementById('profile-sub-input').value.trim(), tagline: document.getElementById('profile-tagline-input').value.trim() };
  var photo = profileDraftPhoto_;
  showLoading();
  google.script.run
    .withSuccessHandler(function (p) {
      hideLoading();
      profileNeedsUpload_ = false;
      profileCache_(p);
      document.getElementById('profile-modal').classList.remove('active');
      renderHomeGreeting();
      var av = document.getElementById('home-avatar-btn');
      document.getElementById('village-settings-modal').classList.remove('active');
      animIn(av, 'anim-pop');
      var r = av.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 2, 24);
      toast('Saved!');
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .saveHomeProfile(text.greeting, photo, text);
}

// Days in a row with a Yakult, counting back from today (today not ticked yet
// doesn't break the streak — it starts from yesterday then).
function yakultStreak_(list) {
  var today = new Date().getDate();
  var byDay = {};
  (list || []).forEach(function (d) { byDay[d.day] = d; });
  var isYes = function (day) { var d = byDay[day]; return d && d.yakultMarked && d.yakultYes; };
  var day = isYes(today) ? today : today - 1;
  var n = 0;
  while (day >= 1 && isYes(day)) { n++; day--; }
  return n;
}

// Home "TO DO LIST" = the Work to-do list (work.js), shown once logged in.
// The old home_todos list below is no longer drawn.
function loadHomeData() {
  if (typeof wtHomeLoad === 'function') { wtHomeLoad(); return; }
  google.script.run
    .withSuccessHandler(function (list) {
      homeData = list;
      homeEditingRow = null;
      renderHomeList();
    })
    .withFailureHandler(function (err) { toast('Error: ' + err.message); })
    .getHomeData();
}

// 'yyyy-MM-dd' (giá trị input date) -> 'dd/mm/yyyy' để hiển thị.
function homeFormatDeadline(dateStr) {
  if (!dateStr) return '';
  var parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function homeOpenAdd() {
  if (homeEditingRow !== null) { toast('Lưu dòng đang sửa trước đã ✿'); return; }
  homeData.unshift({ row: null, checked: false, todolist: '', deadline: '' });
  homeEditingRow = 'new';
  renderHomeList();
  var input = document.querySelector('.todo-item.editing .todo-content-input');
  if (input) input.focus();
}

function homeOpenEdit(item) {
  if (homeEditingRow !== null) { toast('Lưu dòng đang sửa trước đã ✿'); return; }
  homeEditingRow = item.row;
  renderHomeList();
  var input = document.querySelector('.todo-item.editing .todo-content-input');
  if (input) input.focus();
}

// Huỷ chỉnh sửa: nếu là dòng Add mới chưa lưu thì bỏ hẳn dòng đó, nếu là dòng có sẵn thì chỉ đóng ô nhập.
function homeCancelEdit() {
  if (homeEditingRow === 'new') homeData.shift();
  homeEditingRow = null;
  renderHomeList();
}

var homeTogglesPending_ = 0;
// Ticking only flips that one row in place (its strike-through + checkmark animate
// once) — the list is NOT rebuilt, which used to replay every row's entrance
// animation twice (once on tap, again when the server answered).
function homeSetRowChecked_(el, on) {
  el.classList.toggle('checked', on);
  var box = el.querySelector('.todo-check');
  if (box) box.classList.toggle('checked', on);
}
function homeToggleCheck(item, el) {
  var next = !item.checked;
  item.checked = next;
  if (el) homeSetRowChecked_(el, next); else renderHomeList();
  
  if (next) {
    var allDone = homeData.every(function (t) { return t.checked || t.row === null; });
    var box = el && el.querySelector('.todo-check');
    var r = box ? box.getBoundingClientRect() : null;
    if (window.NamuCoins) NamuCoins.reward('todo:' + item.row + ':' + item.todolist);
    if (allDone) confetti(null, null, 70);
    else { buzz(10); confetti(r ? r.left + r.width / 2 : null, r ? r.top + r.height / 2 : null, 34); }
  }
  homeTogglesPending_++;
  google.script.run
    .withSuccessHandler(function (list) {
      homeTogglesPending_--;
      if (homeTogglesPending_ !== 0 || homeEditingRow !== null || !Array.isArray(list)) return;
      // Same rows in the same order → just refresh the data behind them, no redraw.
      // Identical to what's on screen → nothing to do (no redraw, no replayed animation).
      // Anything different (edited elsewhere, server disagreed) → show the server's list.
      var same = list.length === homeData.length && list.every(function (t, i) {
        var h = homeData[i];
        return h && h.row === t.row && h.checked === t.checked && h.todolist === t.todolist && h.deadline === t.deadline;
      });
      if (!same) { homeData = list; renderHomeList(); }
      
    })
    .withFailureHandler(function (err) {
      homeTogglesPending_--;
      item.checked = !next;
      if (el) homeSetRowChecked_(el, !next); else renderHomeList();
      
      toast('Error: ' + err.message);
    })
    .toggleHomeCheck(item.row, next);
}

var homeSaving_ = false;

function homeSaveItem(item) {
  if (homeSaving_) return; // đang có 1 lượt lưu chạy rồi -> bỏ qua lượt gọi thêm
  var editingEl = document.querySelector('.todo-item.editing');
  if (!editingEl) return;
  var content = editingEl.querySelector('.todo-content-input').value.trim();
  var deadline = editingEl.querySelector('.todo-deadline-input').value;
  if (!content) { toast('Nhập nội dung việc cần làm đã ✿'); return; }

  homeSaving_ = true;

  var onDone = function (list) {
    hideLoading();
    homeSaving_ = false;
    homeData = list;
    homeEditingRow = null;
    renderHomeList();
  };
  var onFail = function (err) {
    hideLoading();
    homeSaving_ = false;
    toast('Error: ' + err.message);
  };

  showLoading();
  if (item.row === null) {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(onFail).addHomeItem(content, deadline);
  } else {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(onFail).updateHomeItem(item.row, content, deadline);
  }
}

function homeConfirmReset() {
  document.getElementById('home-reset-modal').classList.remove('active');
  google.script.run
    .withSuccessHandler(function (list) {
      homeData = list;
      homeEditingRow = null;
      renderHomeList();
    })
    .withFailureHandler(function (err) { toast('Error: ' + err.message); })
    .resetHomeData();
}

function renderHomeList() {
  var container = document.getElementById('home-todo-list');
  if (!container) return;
  container.innerHTML = '';
  

  // Empty list → the cat in the middle; otherwise a little tomato next to the title.
  if (homeData.length === 0) {
    container.innerHTML = '<div class="empty-state"><span class="empty-icon">✿</span>Chưa có việc nào cả, thêm mới thôi!</div>';
    return;
  }

  homeData.forEach(function (item) {
    var isEditing = homeEditingRow !== null &&
      ((homeEditingRow === 'new' && item.row === null) || homeEditingRow === item.row);

    var el = document.createElement('div');
    el.className = 'todo-item' + (item.checked ? ' checked' : '') + (isEditing ? ' editing' : '');
    if (item.row !== null) el.dataset.row = item.row;

    if (isEditing) {
      el.innerHTML =
        '<div class="todo-edit-row">' +
          '<input type="text" class="todo-content-input" placeholder="Nhập việc cần làm..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">' +
          '<input type="date" class="todo-deadline-input">' +
          '<button class="todo-cancel-btn" title="Huỷ">✕</button>' +
          '<button class="todo-save-btn pill-btn">Save</button>' +
        '</div>';
      var contentInput = el.querySelector('.todo-content-input');
      var deadlineInput = el.querySelector('.todo-deadline-input');
      contentInput.value = item.todolist || '';
      deadlineInput.value = item.deadline || '';
      contentInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') homeSaveItem(item); });
      el.querySelector('.todo-save-btn').onclick = function () { homeSaveItem(item); };
      el.querySelector('.todo-cancel-btn').onclick = homeCancelEdit;
    } else {
      el.innerHTML =
        '<div class="todo-check' + (item.checked ? ' checked' : '') + '" title="Đánh dấu hoàn thành"></div>' +
        '<span class="todo-content-text">' + icdEscape(item.todolist || '(chưa có nội dung)') + '</span>' +
        (item.deadline ? '<span class="todo-deadline">' + homeFormatDeadline(item.deadline) + '</span>' : '') +
        '<button class="todo-edit-btn acc-edit-icon-btn" title="Edit">✎</button>';
      el.querySelector('.todo-check').onclick = function () { homeToggleCheck(item, el); };
      el.querySelector('.todo-edit-btn').onclick = function () { homeOpenEdit(item); };
    }

    container.appendChild(el);
  });
}

/* ---------------------------------------------------------------- */
/* MINESWEEPER                                                        */
/* ---------------------------------------------------------------- */
var MS_CONFIG = {
  easy:   { cols: 9,  rows: 9,  mines: 5,  safe: true },
  normal: { cols: 16, rows: 16, mines: 20, safe: true },
  hard:   { cols: 16, rows: 20, mines: 50, safe: false }
};

var msDifficulty = 'easy';
var msRows = 0, msCols = 0, msMineCount = 0, msSafeFirstClick = true;
var msBoard = [];       // [row][col] = { mine, revealed, flagged, adjacent }
var msCellEls = [];     // [row][col] = DOM element, built once per game
var msMinesPlaced = false;
var msMode = 'open';    // 'open' | 'flag' — for the mobile OPEN/FLAG toggle
var msState = 'idle';   // idle | playing | won | lost
var msFlagCount = 0;
var msRevealedSafeCount = 0;
var msTotalSafeCells = 0;
var msTimerInterval = null;
var msTimerStarted = false;
var msStartTime = null;
var msElapsedSeconds = 0;
var msScoreSaved = false;

function openMinesweeper() {
  showView('minesweeper-view');
  msShowStartScreen();
}

function msShowStartScreen() {
  msStopTimer();
  msState = 'idle';
  document.getElementById('ms-start-screen').style.display = 'flex';
  document.getElementById('ms-game-wrap').style.display = 'none';
  msLoadBestTime();
}

function msSelectDifficulty(diff) {
  msDifficulty = diff;
  document.querySelectorAll('.ms-diff-btn').forEach(function (b) {
    b.classList.toggle('selected', b.dataset.difficulty === diff);
  });
  msLoadBestTime();
}

function msLoadBestTime() {
  var el = document.getElementById('ms-best-time-value');
  el.textContent = '--:--';
  google.script.run
    .withSuccessHandler(function (list) {
      el.textContent = (list && list.length) ? msFormatTime(list[0].time) : 'No record';
    })
    .withFailureHandler(function () { el.textContent = '--:--'; })
    .getMinesweeperLeaderboard(msDifficulty);
}

function msFormatTime(totalSeconds) {
  var m = Math.floor(totalSeconds / 60);
  var s = totalSeconds % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

function msSetMode(mode) {
  msMode = mode;
  document.getElementById('ms-mode-open').classList.toggle('selected', mode === 'open');
  document.getElementById('ms-mode-flag').classList.toggle('selected', mode === 'flag');
}

function msStartGame() {
  document.getElementById('ms-win-modal').classList.remove('active');
  document.getElementById('ms-lose-modal').classList.remove('active');
  document.getElementById('ms-start-screen').style.display = 'none';
  document.getElementById('ms-game-wrap').style.display = 'block';

  var cfg = MS_CONFIG[msDifficulty];
  msRows = cfg.rows; msCols = cfg.cols; msMineCount = cfg.mines; msSafeFirstClick = cfg.safe;
  msMinesPlaced = false;
  msTimerStarted = false;
  msFlagCount = 0;
  msRevealedSafeCount = 0;
  msTotalSafeCells = msRows * msCols - msMineCount;
  msScoreSaved = false;
  msState = 'playing';
  msSetMode('open');
  msStopTimer();

  msBoard = [];
  for (var r = 0; r < msRows; r++) {
    var row = [];
    for (var c = 0; c < msCols; c++) row.push({ mine: false, revealed: false, flagged: false, adjacent: 0 });
    msBoard.push(row);
  }

  // Hard mode has no safe first click — place mines right away (no exclusion zone).
  if (!msSafeFirstClick) {
    msPlaceMines(-1, -1);
    msMinesPlaced = true;
  }

  document.getElementById('ms-mines-left').textContent = msMineCount;
  document.getElementById('ms-timer').textContent = '00:00';
  msElapsedSeconds = 0;

  msRenderBoard();
}

function msRenderBoard() {
  var boardEl = document.getElementById('ms-board');
  boardEl.innerHTML = '';
  boardEl.style.gridTemplateColumns = 'repeat(' + msCols + ', 1fr)';
  msCellEls = [];
  for (var r = 0; r < msRows; r++) {
    var rowEls = [];
    for (var c = 0; c < msCols; c++) {
      var cell = document.createElement('div');
      cell.className = 'ms-cell';
      cell.onclick = (function (rr, cc) { return function () { msHandleCellClick(rr, cc); }; })(r, c);
      cell.oncontextmenu = (function (rr, cc) { return function (e) { e.preventDefault(); msToggleFlag(rr, cc); }; })(r, c);
      boardEl.appendChild(cell);
      rowEls.push(cell);
    }
    msCellEls.push(rowEls);
  }
}

function msHandleCellClick(r, c) {
  if (msState !== 'playing') return;
  if (msMode === 'flag') msToggleFlag(r, c);
  else msOpenCell(r, c);
}

function msToggleFlag(r, c) {
  if (msState !== 'playing') return;
  var cell = msBoard[r][c];
  if (cell.revealed) return;
  cell.flagged = !cell.flagged;
  msFlagCount += cell.flagged ? 1 : -1;
  document.getElementById('ms-mines-left').textContent = msMineCount - msFlagCount;
  msRenderCell(r, c);
  msPlaySfx(cell.flagged ? 'flag' : 'unflag');
}

function msOpenCell(r, c) {
  var cell = msBoard[r][c];
  if (cell.revealed || cell.flagged) return;

  if (!msTimerStarted) { msTimerStarted = true; msStartTimer(); }
  if (!msMinesPlaced) { msPlaceMines(r, c); msMinesPlaced = true; }

  cell = msBoard[r][c];
  if (cell.mine) {
    msPlaySfx('lose');
    msRevealAllMines();
    msGameOver(false);
    return;
  }

  msPlaySfx('dig');
  msFloodReveal(r, c);

  if (msRevealedSafeCount >= msTotalSafeCells) msGameOver(true);
}

// Places mines anywhere except (optionally) a 3x3 zone centered on the first click,
// so Easy/Normal's very first move can never be an instant loss. Then computes each
// safe cell's adjacent-mine count.
function msPlaceMines(excludeR, excludeC) {
  var cells = [];
  for (var r = 0; r < msRows; r++) {
    for (var c = 0; c < msCols; c++) {
      var inSafeZone = msSafeFirstClick && excludeR >= 0 &&
        Math.abs(r - excludeR) <= 1 && Math.abs(c - excludeC) <= 1;
      if (!inSafeZone) cells.push([r, c]);
    }
  }
  for (var i = cells.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = cells[i]; cells[i] = cells[j]; cells[j] = tmp;
  }
  cells.slice(0, msMineCount).forEach(function (pos) { msBoard[pos[0]][pos[1]].mine = true; });

  for (var r2 = 0; r2 < msRows; r2++) {
    for (var c2 = 0; c2 < msCols; c2++) {
      if (msBoard[r2][c2].mine) continue;
      var count = 0;
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          var nr = r2 + dr, nc = c2 + dc;
          if (nr >= 0 && nr < msRows && nc >= 0 && nc < msCols && msBoard[nr][nc].mine) count++;
        }
      }
      msBoard[r2][c2].adjacent = count;
    }
  }
}

// Reveals the clicked cell and, if it's a 0, ripples outward to reveal the whole
// connected empty region — one "layer" (BFS depth) at a time with a small delay,
// so a big open area animates in like a gentle ripple instead of popping instantly.
function msFloodReveal(startR, startC) {
  var visited = {};
  var layers = [];
  var queue = [[startR, startC, 0]];
  visited[startR + '_' + startC] = true;

  while (queue.length) {
    var item = queue.shift();
    var r = item[0], c = item[1], depth = item[2];
    if (!layers[depth]) layers[depth] = [];
    layers[depth].push([r, c]);

    if (msBoard[r][c].adjacent === 0) {
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          var nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= msRows || nc < 0 || nc >= msCols) continue;
          var key = nr + '_' + nc;
          if (visited[key]) continue;
          var ncell = msBoard[nr][nc];
          if (ncell.mine || ncell.flagged || ncell.revealed) continue;
          visited[key] = true;
          queue.push([nr, nc, depth + 1]);
        }
      }
    }
  }

  layers.forEach(function (layerCells, depth) {
    setTimeout(function () {
      layerCells.forEach(function (pos) {
        var r = pos[0], c = pos[1];
        var cell = msBoard[r][c];
        if (cell.revealed) return;
        cell.revealed = true;
        msRevealedSafeCount++;
        msRenderCell(r, c);
      });
    }, depth * 35);
  });
}

function msRevealAllMines() {
  for (var r = 0; r < msRows; r++) {
    for (var c = 0; c < msCols; c++) {
      if (msBoard[r][c].mine) {
        msBoard[r][c].revealed = true;
        msRenderCell(r, c);
      }
    }
  }
}

function msRenderCell(r, c) {
  var cell = msBoard[r][c];
  var el = msCellEls[r][c];
  el.className = 'ms-cell';
  el.textContent = '';
  if (cell.revealed) {
    el.classList.add('revealed');
    if (cell.mine) {
      el.classList.add('mine');
      el.textContent = '💩';
    } else if (cell.adjacent > 0) {
      el.textContent = cell.adjacent;
      el.classList.add('ms-num-' + cell.adjacent);
    }
  } else if (cell.flagged) {
    el.classList.add('flagged');
    el.textContent = '🌷';
  }
}

function msStartTimer() {
  msStartTime = Date.now();
  clearInterval(msTimerInterval);
  msTimerInterval = setInterval(function () {
    msElapsedSeconds = Math.floor((Date.now() - msStartTime) / 1000);
    document.getElementById('ms-timer').textContent = msFormatTime(msElapsedSeconds);
  }, 1000);
}

function msStopTimer() {
  clearInterval(msTimerInterval);
  msTimerInterval = null;
}

function msGameOver(won) {
  msState = won ? 'won' : 'lost';
  msStopTimer();
  if (won) {
    msPlaySfx('win');
    if (window.NamuCoins) NamuCoins.earn({ easy: 100, normal: 150, hard: 200 }[msDifficulty] || 100);
    document.getElementById('ms-win-time').textContent = msFormatTime(msElapsedSeconds);
    document.getElementById('ms-player-name').value = '';
    msScoreSaved = false;
    document.getElementById('ms-win-modal').classList.add('active');
    confetti(null, null, 50);
    msLoadLeaderboardInto('ms-win-leaderboard-body');
  } else {
    setTimeout(function () {
      document.getElementById('ms-lose-modal').classList.add('active');
    }, 400);
  }
}

function msLoadLeaderboardInto(bodyId) {
  google.script.run
    .withSuccessHandler(function (list) { msRenderLeaderboard(list, bodyId); })
    .withFailureHandler(function (err) { toast('Error: ' + err.message); })
    .getMinesweeperLeaderboard(msDifficulty);
}

function msRenderLeaderboard(list, bodyId) {
  var body = document.getElementById(bodyId);
  body.innerHTML = '';
  if (!list || list.length === 0) {
    body.innerHTML = '<tr><td colspan="3" style="text-align:center;opacity:.6;">No scores yet ✿</td></tr>';
    return;
  }
  list.forEach(function (item, i) {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + (i + 1) + '</td><td>' + item.name + '</td><td>' + msFormatTime(item.time) + '</td>';
    body.appendChild(tr);
  });
}

function msSaveScore() {
  if (msScoreSaved) { toast('Already saved this round'); return; }
  var name = document.getElementById('ms-player-name').value.trim();
  if (!name) { toast('Enter your name first'); return; }
  showLoading();
  google.script.run
    .withSuccessHandler(function (list) {
      hideLoading();
      msScoreSaved = true;
      msRenderLeaderboard(list, 'ms-win-leaderboard-body');
      toast('Saved!');
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .submitMinesweeperScore(msDifficulty, name, msElapsedSeconds);
}

/* -- Web Audio SFX (same lazy-context pattern as Memory Match / Mochi Fly) -- */
var msAudioCtx = null;
function msEnsureAudio() {
  if (!msAudioCtx) {
    try { msAudioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no-op */ }
  }
  if (msAudioCtx && msAudioCtx.state === 'suspended') msAudioCtx.resume();
}
function msPlaySfx(type) {
  msEnsureAudio();
  if (!msAudioCtx) return;
  var ctx = msAudioCtx, now = ctx.currentTime;

  if (type === 'dig') {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = 480;
    o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    o.start(now); o.stop(now + 0.1);
  } else if (type === 'flag') {
    var o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(700, now);
    o2.frequency.exponentialRampToValueAtTime(1000, now + 0.08);
    o2.connect(g2); g2.connect(ctx.destination);
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.exponentialRampToValueAtTime(0.13, now + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    o2.start(now); o2.stop(now + 0.12);
  } else if (type === 'unflag') {
    var o3 = ctx.createOscillator(), g3 = ctx.createGain();
    o3.type = 'sine';
    o3.frequency.setValueAtTime(600, now);
    o3.frequency.exponentialRampToValueAtTime(400, now + 0.08);
    o3.connect(g3); g3.connect(ctx.destination);
    g3.gain.setValueAtTime(0.0001, now);
    g3.gain.exponentialRampToValueAtTime(0.1, now + 0.01);
    g3.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    o3.start(now); o3.stop(now + 0.12);
  } else if (type === 'win') {
    [523, 659, 784, 1047].forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      o.connect(g); g.connect(ctx.destination);
      var t = now + i * 0.1;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.13, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.start(t); o.stop(t + 0.16);
    });
  } else if (type === 'lose') {
    var o4 = ctx.createOscillator(), g4 = ctx.createGain();
    o4.type = 'square';
    o4.frequency.setValueAtTime(220, now);
    o4.frequency.exponentialRampToValueAtTime(80, now + 0.3);
    o4.connect(g4); g4.connect(ctx.destination);
    g4.gain.setValueAtTime(0.0001, now);
    g4.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    g4.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    o4.start(now); o4.stop(now + 0.37);
  }
}

/* ---------------------------------------------------------------- */
/* QR COLLECTION                                                       */
/* ---------------------------------------------------------------- */
var qrData = [];        // [{ row, name, link, note }]
var qrEditingId = null; // null when Add modal is open, otherwise the row being edited
var qrDeletingId = null;
var topToastTimer = null;

function openQrCollection() {
  showView('qr-view');
  loadQrData();
}

function loadQrData() {
  showLoading();
  google.script.run
    .withSuccessHandler(function (list) {
      hideLoading();
      qrData = list;
      renderQrList();
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .getQrData();
}

function renderQrList() {
  var container = document.getElementById('qr-list');
  container.innerHTML = '';

  if (qrData.length === 0) {
    container.innerHTML = '<div class="empty-state"><span class="empty-icon">⌘</span>No QR codes yet</div>';
    return;
  }

  // Always display sorted A→Z by name, numbered to match that order —
  // independent of whatever order the server happened to return them in.
  var sorted = qrData.slice().sort(function (a, b) {
    return String(a.name).localeCompare(String(b.name), undefined, { sensitivity: 'base' });
  });

  sorted.forEach(function (item, idx) {
    var card = document.createElement('div');
    card.className = 'qr-card';
    card.innerHTML =
      '<div class="qr-canvas-wrap">' +
        '<button class="qr-delete-btn" title="Delete">✕</button>' +
        '<div class="qr-canvas-holder"></div>' +
      '</div>' +
      '<div class="qr-meta-row">' +
        '<span class="qr-index">#' + (idx + 1) + '</span>' +
        '<div class="qr-actions">' +
          '<button class="qr-download-btn" title="Download">' +
            '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
              '<path d="M12 3V15M12 15L7 10M12 15L17 10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<path d="M4 17V18C4 19.6569 5.34315 21 7 21H17C18.6569 21 20 19.6569 20 18V17" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
            '</svg>' +
          '</button>' +
          '<button class="qr-edit-btn" title="Edit">✎</button>' +
        '</div>' +
      '</div>' +
      '<div class="qr-name">' + icdEscape(item.name) + '</div>' +
      (item.note ? '<div class="qr-note">' + icdEscape(item.note) + '</div>' : '');

    var holder = card.querySelector('.qr-canvas-holder');
    var canvasWrap = card.querySelector('.qr-canvas-wrap');
    qrRenderCanvas(holder, item.link, item.embedLogo !== false);

    // only real web links open (never "javascript:" etc.)
    var openLink = function () { if (/^https?:\/\//i.test(String(item.link || '').trim())) window.open(item.link, '_blank', 'noopener'); };
    canvasWrap.onclick = openLink;
    card.querySelector('.qr-name').onclick = openLink;
    card.querySelector('.qr-download-btn').onclick = function (e) {
      e.stopPropagation();
      var canvas = holder.querySelector('canvas');
      qrDownload(canvas, idx + 1);
    };
    card.querySelector('.qr-edit-btn').onclick = function (e) {
      e.stopPropagation();
      openQrForm(item);
    };
    card.querySelector('.qr-delete-btn').onclick = function (e) {
      e.stopPropagation();
      qrDeletingId = item.row;
      document.getElementById('qr-delete-modal').classList.add('active');
    };

    container.appendChild(card);
  });
}

// Draws the QR code for `link` inside `container` (a plain <div>) — the library
// creates its own <canvas> in there. Rendered at 480×480 internally (well above
// the ~110px it actually displays at) purely so the downloaded PNG stays crisp
// when viewed full-size or printed — CSS still scales it to fit the card either way.
// If embedLogo is true, stamps the tomato logo in the center with a thin white
// ring around it (just enough so it doesn't sit flush against the QR's dark
// modules) — QR codes have enough built-in redundancy (error correction level H)
// to survive a small logo covering their middle and still scan correctly.
function qrRenderCanvas(container, link, embedLogo) {
  container.innerHTML = '';
  new QRCode(container, {
    text: link || '',
    width: 480,
    height: 480,
    colorDark: '#5a4a4a',
    colorLight: '#fffaea',
    correctLevel: QRCode.CorrectLevel.H
  });

  var canvas = container.querySelector('canvas');
  if (!canvas) return; // extremely old browser fallback (table-based) — no logo overlay possible

  // The qrcode.js library quietly swaps the canvas for a static snapshot <img>
  // shortly after drawing (for old-Android compatibility) — that swap runs
  // asynchronously right after creation. Force the canvas to stay the visible
  // element so whatever we draw (or don't draw) on it actually shows.
  function fixVisibility() {
    canvas.style.display = 'block';
    var snapshotImg = container.querySelector('img');
    if (snapshotImg) snapshotImg.style.display = 'none';
  }

  if (embedLogo) {
    var ctx = canvas.getContext('2d');
    var logo = new Image();
    logo.onload = function () {
      var size = canvas.width * 0.22;
      var x = (canvas.width - size) / 2;
      var y = (canvas.height - size) / 2;
      // A hairline quiet zone (~3px at this resolution), sharp corners — just enough
      // so the QR's dark modules don't touch the icon directly. Deliberately NOT a
      // padded, rounded tile — that reads as a sticker slapped on top instead of an
      // icon set into the code.
      var ring = canvas.width * 0.006;
      ctx.fillStyle = '#fffaea';
      ctx.fillRect(x - ring, y - ring, size + ring * 2, size + ring * 2);
      ctx.drawImage(logo, x, y, size, size);
      fixVisibility();
    };
    logo.onerror = fixVisibility;
    logo.src = '/images/icon-192.png';
  } else {
    setTimeout(fixVisibility, 0);
  }
}

function qrDownload(canvas, fileNumber) {
  try {
    var a = document.createElement('a');
    a.download = String(fileNumber) + '.png';
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showTopToast('Saved to your downloads ✓');
  } catch (e) {
    toast("Couldn't download");
  }
}

// A separate top-of-screen toast used only for this — the regular toast()
// stays at the bottom for everything else in the app.
function showTopToast(msg) {
  var t = document.getElementById('top-toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(topToastTimer);
  topToastTimer = setTimeout(function () { t.classList.remove('show'); }, 2000);
}

function openQrForm(item) {
  qrEditingId = item ? item.row : null;
  document.getElementById('qr-modal-title').textContent = item ? 'Edit QR' : 'Add QR';
  document.getElementById('qr-field-name').value = item ? item.name : '';
  document.getElementById('qr-field-link').value = item ? item.link : '';
  document.getElementById('qr-field-note').value = item ? item.note : '';
  document.getElementById('qr-field-embed-logo').checked = item ? item.embedLogo !== false : true;
  document.getElementById('qr-modal').classList.add('active');
}

function saveQrEntry() {
  var name = document.getElementById('qr-field-name').value.trim();
  var link = document.getElementById('qr-field-link').value.trim();
  var note = document.getElementById('qr-field-note').value.trim();
  var embedLogo = document.getElementById('qr-field-embed-logo').checked;
  if (!name || !link) { toast('Enter both Name and Link'); return; }

  showLoading();
  var onDone = function (list) {
    hideLoading();
    qrData = list;
    document.getElementById('qr-modal').classList.remove('active');
    renderQrList();
    toast('Saved!');
  };
  var onFail = function (err) { hideLoading(); toast('Error: ' + err.message); };

  if (qrEditingId) {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(onFail).updateQrRow(qrEditingId, name, link, note, embedLogo);
  } else {
    google.script.run.withSuccessHandler(onDone).withFailureHandler(onFail).addQrRow(name, link, note, embedLogo);
  }
}

function confirmQrDelete() {
  document.getElementById('qr-delete-modal').classList.remove('active');
  if (qrDeletingId == null) return;
  var rowToDelete = qrDeletingId;
  qrDeletingId = null;
  showLoading();
  google.script.run
    .withSuccessHandler(function (list) {
      hideLoading();
      qrData = list;
      renderQrList();
    })
    .withFailureHandler(function (err) { hideLoading(); toast('Error: ' + err.message); })
    .deleteQrRow(rowToDelete);
}

/* ---------------------------------------------------------------- */
/* INIT                                                               */
/* ---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {

  syncFixedHeaderOffsets();

  // Open whatever the URL points at ("/" = Home, "/tools/yakult", "/personal/expenses"…).
  try { localStorage.removeItem('henlo_nav'); } catch (e) {}   // old "last page" memory, replaced by URLs
  try { routeFromLocation_(); } finally {
    requestAnimationFrame(function () { document.documentElement.classList.remove('booting'); });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('button, .todo-check, .eating-day-cell, .expense-cal-cell, .symbol-cell, .nav-card')) buzz(6);
  }, true);

  jellyfy_(document);
  wireButtonFx_();
  applyMoneyHidden_(moneyHidden());
  syncThemeSwitches_();
  document.querySelectorAll('.theme-switch').forEach(function (b) { b.onclick = toggleTheme; });
  document.querySelectorAll('.money-eye-btn').forEach(function (b) { b.onclick = toggleMoneyHidden; });

  window.addEventListener('resize', syncFixedHeaderOffsets);

  // Plain nav links (desktop dock's Home/Tools/Games, and the mobile
  // drawer's Home) just navigate straight away. The mobile drawer's
  // Tools/Games are ".app-nav-group-toggle" instead — handled separately
  // below, since tapping them opens an in-drawer accordion rather than
  // navigating immediately.
  document.querySelectorAll('.app-nav-link:not(.app-nav-group-toggle)').forEach(function (btn) {
    btn.onclick = function () {
      var sec = btn.dataset.navSection;
      closeMobileNavDrawer();
      goHome(sec);
    };
  });
  document.querySelectorAll('.app-nav-group-toggle').forEach(function (btn) {
    btn.onclick = function () { toggleMobileNavSubmenu(btn.dataset.navSection); };
  });
  document.querySelectorAll('.app-nav-sublink').forEach(function (btn) {
    btn.onclick = function () {
      var opener = MOBILE_NAV_OPENERS_[btn.dataset.open];
      closeMobileNavDrawer();
      if (opener) opener();
    };
  });


  document.getElementById('open-accounts').onclick = openAccountsGate;
  document.getElementById('open-work').onclick = function () { requirePersonal(openWork); };
  document.getElementById('open-calendar').onclick = function () { requirePersonal(openCalendar); };
  document.getElementById('open-converter').onclick = function () { openConverter(); };
  document.getElementById('open-symbols').onclick = loadSymbols;
  document.getElementById('open-datediff').onclick = openDateDiff;
  document.getElementById('open-memory').onclick = openMemory;
  document.getElementById('open-mochi').onclick = openMochi;
  document.getElementById('open-minesweeper').onclick = openMinesweeper;
  document.getElementById('open-qr').onclick = openQrCollection;

  document.getElementById('memory-newgame').onclick = memoryNewGame;
  document.getElementById('memory-start-btn').onclick = memoryNewGame;
  document.getElementById('memory-result-newgame').onclick = memoryNewGame;
  document.getElementById('memory-save-score').onclick = memorySaveScore;
  document.getElementById('memory-result-close').onclick = function () { document.getElementById('memory-result-modal').classList.remove('active'); };

  document.getElementById('open-eating').onclick = openEating;
  document.getElementById('eating-reset-btn').onclick = openEatingReset;
  document.getElementById('eating-reset-cancel').onclick = function () { document.getElementById('eating-reset-modal').classList.remove('active'); };
  document.getElementById('eating-reset-close').onclick = function () { document.getElementById('eating-reset-modal').classList.remove('active'); };
  document.getElementById('eating-reset-confirm').onclick = confirmEatingReset;

  document.querySelectorAll('.mochi-color-swatch').forEach(function (btn) {
    btn.onclick = function () {
      document.querySelectorAll('.mochi-color-swatch').forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');
      mochiColor = btn.dataset.color;
    };
  });
  document.getElementById('mochi-start-btn').onclick = mochiStartGame;
  document.getElementById('mochi-pause-btn').onclick = mochiPause;
  document.getElementById('mochi-resume-btn').onclick = mochiResume;
  document.getElementById('mochi-music-btn').onclick = mochiToggleMusic;
  document.getElementById('mochi-save-score').onclick = mochiSaveScore;
  document.getElementById('mochi-result-newgame').onclick = function () {
    document.getElementById('mochi-result-modal').classList.remove('active');
    mochiStartGame();
  };
  document.getElementById('mochi-result-close').onclick = function () {
    document.getElementById('mochi-result-modal').classList.remove('active');
    mochiShowStartScreen();
  };
  document.addEventListener('keydown', function (e) {
    if (e.code === 'Space' && mochiState === 'playing') { e.preventDefault(); mochiFlap(); }
  });


  document.getElementById('datediff-start').onchange = datediffCalc;
  document.getElementById('datediff-end').onchange = datediffCalc;
  document.getElementById('datediff-swap').onclick = datediffSwap;

  document.getElementById('btn-add-type').onclick = function () { openAccountEntryModal(null); };
  document.getElementById('edit-close').onclick = function () { document.getElementById('edit-modal').classList.remove('active'); };
  document.getElementById('edit-save').onclick = saveAccountEntry;

  document.getElementById('btn-open-add-symbol').onclick = openAddSymbol;
  document.getElementById('symbol-add-close').onclick = function () { document.getElementById('symbol-add-modal').classList.remove('active'); };
  document.getElementById('symbol-add-more').onclick = addSymbolRow;
  document.getElementById('symbol-add-save').onclick = saveSymbols;

  document.getElementById('acc-gate-close').onclick = function () {
    document.getElementById('accounts-modal').classList.remove('active');
    personalAfterUnlock_ = null;
    if (!personalUnlocked && /^\/personal\//.test(location.pathname)) goHome('personal');
  };

  document.getElementById('home-add-btn').onclick = function () { requirePersonal(wtHomeAdd); };
  document.getElementById('home-reset-nope').onclick = function () { document.getElementById('home-reset-modal').classList.remove('active'); };
  document.getElementById('home-reset-yah').onclick = homeConfirmReset;

  document.querySelectorAll('.ms-diff-btn').forEach(function (btn) {
    btn.onclick = function () { msSelectDifficulty(btn.dataset.difficulty); };
  });
  document.getElementById('ms-start-btn').onclick = msStartGame;
  document.getElementById('ms-newgame-btn').onclick = msStartGame;
  document.getElementById('ms-mode-open').onclick = function () { msSetMode('open'); };
  document.getElementById('ms-mode-flag').onclick = function () { msSetMode('flag'); };
  document.getElementById('ms-save-score').onclick = msSaveScore;
  document.getElementById('ms-win-newgame').onclick = msStartGame;
  document.getElementById('ms-win-close').onclick = function () {
    document.getElementById('ms-win-modal').classList.remove('active');
    msShowStartScreen();
  };
  document.getElementById('ms-lose-tryagain').onclick = function () {
    document.getElementById('ms-lose-modal').classList.remove('active');
    msStartGame();
  };

  document.getElementById('qr-add-btn').onclick = function () { openQrForm(null); };
  document.getElementById('qr-modal-close').onclick = function () { document.getElementById('qr-modal').classList.remove('active'); };
  document.getElementById('qr-save-btn').onclick = saveQrEntry;
  document.getElementById('qr-delete-mistake').onclick = function () {
    qrDeletingId = null;
    document.getElementById('qr-delete-modal').classList.remove('active');
  };
  document.getElementById('qr-delete-yah').onclick = confirmQrDelete;

  expenseWireEvents();
});
