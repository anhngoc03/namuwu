/**
 * home.js — the Namuwu front page (replaces the old 3D village).
 * Fabric band + "Namuwu", the tagline whose ✮ logs in / out, a row of little round buttons
 * (♡ link, clock, what's left to spend today, light/dark, ⚙︎ settings), the old Home blocks,
 * "Due soon" and the Personal cards once logged in, then Tools / Shop / Games for everyone.
 */
(function () {
  'use strict';

  function unlocked() { return typeof personalUnlocked !== 'undefined' && personalUnlocked; }
  function $(id) { return document.getElementById(id); }

  /* ---------------- clock + date ---------------- */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function tickClock() {
    var el = $('nm-clock'); if (!el) return;
    var d = new Date();
    el.innerHTML = '<b>' + two(d.getHours()) + ':' + two(d.getMinutes()) + '</b><span>' +
      DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + '</span>';
  }
  setInterval(function () { if (onHome()) tickClock(); }, 5000);

  /* ---------------- what's left to spend today (anyone sees it) ---------------- */
  function loadLeft() {
    var el = $('nm-left'); if (!el) return;
    call('getExpenseTodayTotal').then(function (r) {
      if (!r || r.perDay == null) { el.hidden = true; return; }
      var left = r.perDay - (r.spent || 0), k = Math.round(left / 1000);
      el.querySelector('b').textContent = (Math.abs(left) >= 1e6 ? (Math.round(left / 1e5) / 10).toString().replace('.', ',') + 'M' : k + 'k');
      el.classList.toggle('over', left < 0); el.hidden = false;
    }).catch(function () { el.hidden = true; });
  }
  setInterval(function () { if (onHome()) loadLeft(); }, 120000);

  /* ---------------- Due soon (Work), after login ---------------- */
  function addDays(d, n) {
    var t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n);
    return t.toISOString().slice(0, 10);
  }
  function renderDue(list) {
    var box = $('nm-due'); if (!box) return;
    box.hidden = !unlocked();
    if (!unlocked()) return;
    $('nm-due-list').innerHTML = list.length ? list.map(function (t) {
      var late = t.eff < t.today;
      return '<div class="home-work-row prio-' + t.priority + '"><span>' + icdEscape(t.title) + '</span>' +
        '<span class="work-due' + (late ? ' over' : '') + '">' + (late ? 'late · ' : '') + workFmtDue(t.eff) + '</span></div>';
    }).join('') : '<p class="nm-due-empty">Nothing due today or tomorrow ✿</p>';
  }
  function loadUrgent() {
    if (!unlocked() || typeof workEffDue_ !== 'function') { renderDue([]); return; }
    call('getWorkData').then(function (d) {
      if (!d || !d.tasks) { renderDue([]); return; }
      var soon = addDays(d.today, 1);
      renderDue(d.tasks.filter(function (t) { return t.status !== 'done'; })
        .map(function (t) { return { title: t.title, priority: t.priority, eff: workEffDue_(t), today: d.today }; })
        .filter(function (t) { return t.eff && t.eff <= soon; })
        .sort(function (a, b) { return a.eff < b.eff ? -1 : a.eff > b.eff ? 1 : 0; }));
    }).catch(function () { renderDue([]); });
  }
  setInterval(function () { if (onHome() && unlocked() && !document.hidden) loadUrgent(); }, 5 * 60 * 1000);

  /* ---------------- ⚙ settings: reminders + this device's notifications ---------------- */
  function call(name) {                       // google.script.run as a Promise
    var args = Array.prototype.slice.call(arguments, 1);
    return new Promise(function (res, rej) {
      var r = google.script.run.withSuccessHandler(res).withFailureHandler(function (e) { rej(new Error((e && e.message) || 'Error')); });
      r[name].apply(r, args);
    });
  }
  var pushOK = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  function keyBytes(b64) {
    var s = b64.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function deviceLabel() {
    var ua = navigator.userAgent;
    var dev = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Device';
    var br = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : '';
    return dev + (br ? ' · ' + br : '');
  }
  function currentSub() {
    if (!pushOK) return Promise.resolve(null);
    return navigator.serviceWorker.getRegistration('/').then(function (reg) { return reg ? reg.pushManager.getSubscription() : null; });
  }
  function renderPush() {
    var st = document.getElementById('set-push-status'), btn = document.getElementById('set-push-toggle'),
      test = document.getElementById('set-push-test'), hint = document.getElementById('set-push-hint');
    hint.textContent = '';
    if (!pushOK) {
      st.textContent = 'Not available here'; btn.style.display = 'none'; test.style.display = 'none';
      hint.textContent = isIOS && !standalone
        ? 'On iPhone: open this site in Safari → Share → Add to Home Screen, open it from the new icon, then turn this on.'
        : 'This browser can\'t show notifications.';
      return Promise.resolve();
    }
    btn.style.display = ''; test.style.display = '';
    return currentSub().then(function (sub) {
      var on = !!sub && Notification.permission === 'granted';
      st.textContent = on ? 'On' : (Notification.permission === 'denied' ? 'Blocked' : 'Off');
      btn.textContent = on ? 'Turn off' : 'Turn on';
      btn.dataset.on = on ? '1' : '';
      test.disabled = !on;
      if (Notification.permission === 'denied') hint.textContent = 'Notifications are blocked for this site — allow them in the browser / phone settings, then try again.';
    });
  }
  function pushOn() {
    return Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') throw new Error('Permission not given');
      return navigator.serviceWorker.register('/sw.js', { scope: '/' });
    }).then(function () { return navigator.serviceWorker.ready; })
      .then(function (reg) {
        return call('getPushKey').then(function (key) {
          return reg.pushManager.getSubscription().then(function (old) {
            return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(key) });
          });
        });
      })
      .then(function (sub) { return call('savePushSubscription', sub.toJSON(), deviceLabel()); });
  }
  function pushOff() {
    return currentSub().then(function (sub) {
      if (!sub) return;
      var ep = sub.endpoint;
      return sub.unsubscribe().then(function () { return call('deletePushSubscription', ep); });
    });
  }
  function fillSettings(r) {
    var $ = function (id) { return document.getElementById(id); };
    $('set-morning-on').checked = r.morning.on; $('set-morning-time').value = r.morning.time;
    $('set-evening-on').checked = r.evening.on; $('set-evening-time').value = r.evening.time;
    $('set-before-on').checked = r.before.on; $('set-before-time').value = r.before.time;
    var sel = $('set-before-days');
    if (!sel.querySelector('option[value="' + r.before.days + '"]')) sel.insertAdjacentHTML('beforeend', '<option value="' + r.before.days + '">' + r.before.days + ' days before</option>');
    sel.value = String(r.before.days);
    $('set-src-work').checked = r.sources.work; $('set-src-calendar').checked = r.sources.calendar; $('set-src-todo').checked = r.sources.todo;
    $('set-src-study').checked = r.sources.study !== false; $('set-src-goals').checked = r.sources.goals !== false;
    $('set-private').checked = !!r.private;
  }
  function readSettings() {
    var $ = function (id) { return document.getElementById(id); };
    return {
      morning: { on: $('set-morning-on').checked, time: $('set-morning-time').value },
      evening: { on: $('set-evening-on').checked, time: $('set-evening-time').value },
      before: { on: $('set-before-on').checked, days: Number($('set-before-days').value), time: $('set-before-time').value },
      sources: { work: $('set-src-work').checked, calendar: $('set-src-calendar').checked, todo: $('set-src-todo').checked, study: $('set-src-study').checked, goals: $('set-src-goals').checked },
      private: $('set-private').checked
    };
  }
  var driveOn = false;
  function renderDrive() {
    var st = document.getElementById('set-drive-status'), btn = document.getElementById('set-drive-btn'), hint = document.getElementById('set-drive-hint');
    st.textContent = '…'; hint.textContent = '';
    return call('getDriveStatus').then(function (d) {
      driveOn = d.connected;
      if (!d.configured) {
        st.textContent = 'Not set up'; btn.style.display = 'none';
        hint.textContent = 'Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on Cloudflare first (see docs/PLAN.md).';
        return;
      }
      btn.style.display = '';
      st.textContent = d.connected ? 'Connected' + (d.folderName ? ' · ' + d.folderName : '') : 'Not connected';
      btn.textContent = d.connected ? 'Disconnect' : 'Connect';
      if (d.error) hint.textContent = d.error;
    }).catch(function (e) { st.textContent = 'Error'; hint.textContent = e.message; });
  }
  // page colours (the pages inside the houses): follow the phone, or always light / dark
  function pageTheme() { try { var t = localStorage.getItem('henlo_theme'); return t === 'dark' || t === 'light' ? t : 'auto'; } catch (e) { return 'auto'; } }
  function setPageTheme(t) {
    try { if (t === 'auto') localStorage.removeItem('henlo_theme'); else localStorage.setItem('henlo_theme', t); } catch (e) {}
    if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
    if (typeof syncThemeSwitches_ === "function") syncThemeSwitches_();
  }
  function openSettings() {
    if (!unlocked()) return;
    var th = pageTheme();
    document.querySelectorAll('input[name=set-theme]').forEach(function (r) { r.checked = r.value === th; });
    $('village-settings-modal').classList.add('active');
    renderPush();
    renderDrive();
    call('getReminderSettings').then(fillSettings).catch(function (e) { toast(e.message); });
  }
  function wireSettings() {
    $('nm-gear').onclick = openSettings;
    $('set-close').onclick = function () { $('village-settings-modal').classList.remove('active'); };
    $('set-save').onclick = function () {
      showLoading();
      call('saveReminderSettings', readSettings()).then(function (r) {
        hideLoading(); fillSettings(r); toast('Saved ✿');
        $('village-settings-modal').classList.remove('active');
      }).catch(function (e) { hideLoading(); toast(e.message); });
    };
    $('set-push-toggle').onclick = function () {
      var btn = this, wasOn = !!btn.dataset.on;
      btn.disabled = true;
      (wasOn ? pushOff() : pushOn()).then(function () {
        toast(wasOn ? 'Notifications off on this device' : 'Notifications on ✿');
      }).catch(function (e) { toast(e.message || 'Couldn\'t turn it on'); })
        .then(function () { btn.disabled = false; renderPush(); });
    };
    $('set-push-test').onclick = function () {
      call('sendTestPush').then(function (r) { toast(r.sent ? 'Sent ✿ (' + r.sent + ' device' + (r.sent === 1 ? '' : 's') + ')' : 'No device has notifications on'); })
        .catch(function (e) { toast(e.message); });
    };
    document.querySelectorAll('input[name=set-theme]').forEach(function (r) { r.onchange = function () { setPageTheme(r.value); }; });
    $('set-drive-btn').onclick = function () {
      if (driveOn) {
        if (!confirm('Disconnect Google Drive? Photos stay in Drive; the album can\'t show them until you connect again.')) return;
        call('disconnectGoogleDrive').then(renderDrive).catch(function (e) { toast(e.message); });
        return;
      }
      call('googleAuthUrl').then(function (u) { location.href = u; }).catch(function (e) { toast(e.message); });
    };
    // back from Google's sign-in page
    var m = /[?&]drive=(\w+)/.exec(location.search);
    if (m) {
      toast({ ok: 'Google Drive connected ♡', denied: 'Google Drive was not connected', expired: 'That took too long — try Connect again',
        norefresh: 'Google didn\'t give long-term access — remove the app at myaccount.google.com/permissions, then Connect again' }[m[1]] || 'Google Drive: ' + m[1]);
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
    }
  }

  /* ---------------- the page ---------------- */
  function onHome() { var v = $('menu-view'); return v && v.style.display !== 'none' && !document.hidden; }

  // ✮ in the tagline: log in; when logged in, ask before logging out
  function star() {
    if (!unlocked()) { openPersonalGate(function () { homeRefresh(); }); return; }
    $('nm-logout-modal').classList.add('active');
  }

  // Love → "Shop for dinner": what's paid for goes on their table (store.js asks villageShopForLove)
  var shopForLove = false;
  window.villageShopForLove = function () { return shopForLove; };
  window.homeShopForLove = function () { shopForLove = true; openStore(); };

  // After lock / unlock and whenever Home is shown.
  function homeRefresh() {
    var on = unlocked();
    document.body.classList.toggle('nm-in', on);
    document.querySelectorAll('.nm-only-in').forEach(function (el) { el.hidden = !on; });
    if (!on) $('village-settings-modal').classList.remove('active');
    tickClock();
    loadLeft();
    if (on) loadUrgent(); else renderDue([]);
  }
  window.homeRefresh = homeRefresh;
  window.homeShown = function () { shopForLove = false; homeRefresh(); };

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('nm-star')) return;
    $('nm-star').onclick = function (e) { e.preventDefault(); star(); };
    $('nm-logout-no').onclick = function () { $('nm-logout-modal').classList.remove('active'); };
    $('nm-logout-yes').onclick = function () { $('nm-logout-modal').classList.remove('active'); lockPersonal('Logged out ✿'); homeRefresh(); };
    $('nm-due-work').onclick = function () { requirePersonal(openWork); };
    $('nm-back').onclick = function () {
      // shopping for dinner from Love: back to Love, with the table set
      if (shopForLove && $('store-view').style.display === 'block') { shopForLove = false; openLove(); return; }
      goHome('home');
    };
    var cards = {
      'nm-open-health': function () { requirePersonal(openHealth); },
      'nm-open-notes': function () { requirePersonal(openNotes); },
      'nm-open-love': function () { requirePersonal(openLove); },
      'nm-open-goals': function () { requirePersonal(openGoals); },
      'open-store': function () { shopForLove = false; openStore(); }
    };
    Object.keys(cards).forEach(function (id) { var b = $(id); if (b) b.onclick = cards[id]; });
    wireSettings();
  });
})();
