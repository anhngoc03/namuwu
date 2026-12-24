/**
 * funds.js — Money › Quỹ (12/2026).
 * Your money split into funds; each fund is some of your sources (accounts) from Money, so the
 * old entries of a source count in its fund by themselves. The settings live in app_settings
 * 'money_funds' (see functions/api.js › saveMoneyFunds); the numbers come from getExpenseData.
 *   Nguồn (glass piggy bank) → Khẩn cấp · Nhà và cố định · Chi cho cá nhân · Quỹ khác (0..n)
 * Nhận lương: money lands in Nguồn, then passbook + shared fund + each fund's monthly amount.
 * + Chi: from one fund, only from its own accounts. Chốt tháng: leftovers → a Quỹ khác.
 */
(function () {
  'use strict';

  var KIND_LABEL = { source: 'Nguồn', emergency: 'Khẩn cấp', fixed: 'Nhà và cố định', personal: 'Chi cho cá nhân', other: 'Quỹ khác' };
  var KIND_TINT = { emergency: 'red', fixed: 'mint', personal: 'pink', other: 'lilac', source: 'warn' };
  // each fund's frame colour: the one picked in ⚙ Settings, else its kind's
  function tintKey(f) { return /^(pink|mint|lilac|warn|peach|red)$/.test(f.color || '') ? f.color : KIND_TINT[f.kind]; }
  function tintVar(f) { return 'var(--tint-' + tintKey(f) + ')'; }
  var coinDrop = false;   // a salary just landed → the coins fall in once

  function $(id) { return document.getElementById(id); }
  function esc(s) { return typeof icdEscape === 'function' ? icdEscape(s) : String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function fmt(n) { return (n < 0 ? '−' : '') + expenseFmt(Math.abs(n)); }
  function cfg() { return (expenseData && expenseData.funds) || { saved: false, split: { savings: 0, love: 0 }, funds: [], closed: {} }; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fundBy(kind) { return cfg().funds.find(function (f) { return f.kind === kind; }) || null; }
  function fundById(id) { return cfg().funds.find(function (f) { return f.id === id; }) || null; }
  function walletBal(id) { var w = expenseWalletById(id); return w ? w.balance : 0; }
  function walletName(id) { var w = expenseWalletById(id); return w ? w.name : '?'; }
  function inFund(f, wid) { return wid != null && f.wallets.indexOf(Number(wid)) !== -1; }
  // a source can sit in several funds (cash): then each fund holds its own share of it
  function fundsOf(wid) { return cfg().funds.filter(function (f) { return inFund(f, wid); }); }
  function shared(wid) { return fundsOf(wid).length > 1; }
  function homeOf(wid) { var l = fundsOf(wid); return ((l.find(function (f) { return f.kind === 'personal'; }) || l[0]) || {}).id || null; }
  function share(f, wid) {
    if (!shared(wid)) return walletBal(wid);
    var s = (expenseData.fundShares || {})[wid] || {};
    return s[f.id] || 0;
  }
  function entryFund(e) { var t = (expenseData.fundTags || {}).e || {}; return t[e.id] || homeOf(e.walletId); }
  function fundBal(f) { return f.wallets.reduce(function (t, w) { return t + share(f, w); }, 0); }
  function monthSpent(f) {
    return (expenseData.entries || []).reduce(function (t, e) {
      return inFund(f, e.walletId) && (!shared(e.walletId) || entryFund(e) === f.id) ? t + e.amount : t;
    }, 0);
  }
  function levelTag(wid) {
    return fundsOf(wid).map(function (f) { return f.kind === 'source' ? f.name : title(f); }).join(', ');
  }
  function isNow() { return expensePeriod === expenseCurrentPeriod(); }
  function defDate() {
    if (isNow()) return expenseTodayStr();
    return expensePeriod + '-01';
  }
  // what left Nguồn this month: transfers out + passbook deposits + the shared fund
  function sourceSplitThisMonth(src) {
    var t = 0;
    (expenseData.transfers || []).forEach(function (tr) { if (inFund(src, tr.from) && !inFund(src, tr.to)) t += tr.amount; });   // money out to the funds
    var ps = expensePeriod + '-01', pe = expensePeriod + '-32';
    ((expenseData.savings && expenseData.savings.log) || []).forEach(function (l) {
      if (l.kind === 'deposit' && l.deduct && inFund(src, l.walletId) && l.date >= ps && l.date < pe) t += l.amount;
    });
    (expenseData.entries || []).forEach(function (e) { if (inFund(src, e.walletId) && /^Góp quỹ chung/.test(e.note || '')) t += e.amount; });
    return t;
  }

  /* ---------------- the glass piggy bank (after your reference sheet): stands still, drag to turn it ---------------- */
  function starPath(r) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      p.push((Math.cos(a) * rr).toFixed(2) + ' ' + (Math.sin(a) * rr).toFixed(2));
    }
    return 'M' + p.join(' L') + ' Z';
  }
  // an ear: a rounded triangle; the pink inside is the same shape, smaller, around the same centre
  function earPath(pts, k) {
    var cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    var q = pts.map(function (p) { return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]; });
    var mid = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    var d = '', r = 0.22;
    for (var i = 0; i < 3; i++) {
      var a = q[(i + 2) % 3], b = q[i], c = q[(i + 1) % 3];
      var s = mid(b, a, r), e = mid(b, c, r);
      d += (i ? ' L' : 'M') + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ' Q' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + e[0].toFixed(1) + ' ' + e[1].toFixed(1);
    }
    return d + ' Z';
  }
  var EAR_L = [[32, 74], [46, 18], [88, 42]], EAR_R = EAR_L.map(function (p) { return [200 - p[0], p[1]]; });
  function piggySvg(ratio, back) {
    ratio = Math.max(0, Math.min(1, ratio));
    var id = back ? 'fpb' : 'fpf';
    var top = 166 - ratio * 118;          // the coins fill the body from its bottom (y 166) up to here
    var coins = '', star = starPath(4.6), row = 0;
    if (ratio > 0) {
      for (var y = 158; y > top - 2; y -= 9, row++) {
        for (var x = 26 + (row % 2) * 10; x < 176; x += 20) {
          var xx = back ? 200 - x : x;
          var jx = ((x * 7 + row * 13) % 5) - 2, jy = ((x * 3 + row * 11) % 4) - 2;
          coins += '<g transform="translate(' + (xx + jx) + ' ' + (y + jy) + ')"><g class="fp-coin" style="animation-delay:' + ((row * 0.07) + (x % 40) / 400).toFixed(2) + 's">' +
            '<ellipse rx="10" ry="9" fill="url(#' + id + '-gold)" stroke="#d6951c" stroke-width="1.2"/>' +
            '<ellipse rx="7" ry="6.3" fill="none" stroke="#f9d56b" stroke-width="1"/>' +
            '<path d="' + star + '" fill="#f6c343" stroke="#df9f1f" stroke-width=".8"/></g></g>';
        }
      }
    }
    var ears = '<g clip-path="url(#' + id + '-out)">' +
      '<path d="' + earPath(EAR_L, 1) + '" fill="rgba(240,245,251,.75)" stroke="#a9b5c6" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="' + earPath(EAR_R, 1) + '" fill="rgba(240,245,251,.75)" stroke="#a9b5c6" stroke-width="2.4" stroke-linejoin="round"/>' +
      (back ? '' : '<path d="' + earPath(EAR_L, 0.55) + '" fill="#f7b3c0"/><path d="' + earPath(EAR_R, 0.55) + '" fill="#f7b3c0"/>') +
      '</g>';
    var face = back
      ? '<path d="M100 120 c-7 0 -7 -9 0 -9 c9 0 9 14 -1 14 c-13 0 -13 -20 2 -20" fill="none" stroke="#a9b5c6" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M100 120 c-7 0 -7 -9 0 -9 c9 0 9 14 -1 14 c-13 0 -13 -20 2 -20" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/>'
      : '<ellipse cx="58" cy="114" rx="11" ry="6.5" fill="#ff9fb2" opacity=".75"/><ellipse cx="142" cy="114" rx="11" ry="6.5" fill="#ff9fb2" opacity=".75"/>' +
        '<circle cx="70" cy="96" r="7" fill="#2b2326"/><circle cx="130" cy="96" r="7" fill="#2b2326"/>' +
        '<circle cx="72.5" cy="93" r="2.3" fill="#fff"/><circle cx="132.5" cy="93" r="2.3" fill="#fff"/>' +
        '<ellipse cx="100" cy="117" rx="23" ry="17" fill="#f8bccb" stroke="#e999ab" stroke-width="2"/>' +
        '<ellipse cx="92" cy="117" rx="4" ry="6.5" fill="#cf7d8f"/><ellipse cx="108" cy="117" rx="4" ry="6.5" fill="#cf7d8f"/>' +
        '<ellipse cx="94" cy="108" rx="7" ry="3" fill="#fff" opacity=".55"/>';
    return '<svg class="fp-pig" viewBox="0 0 200 190" role="img" aria-label="Heo đất">' +
      '<defs>' +
        '<radialGradient id="' + id + '-gold" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff1a8"/><stop offset=".55" stop-color="#fbcd3f"/><stop offset="1" stop-color="#e9a521"/></radialGradient>' +
        '<radialGradient id="' + id + '-glass" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#ffffff" stop-opacity=".6"/><stop offset=".45" stop-color="#f4f7fb" stop-opacity=".06"/><stop offset="1" stop-color="#c9d3e2" stop-opacity=".3"/></radialGradient>' +
        '<clipPath id="' + id + '-body"><ellipse cx="100" cy="104" rx="76" ry="66"/></clipPath>' +
        '<clipPath id="' + id + '-out"><path clip-rule="evenodd" d="M0 0H200V190H0Z M24 104 a76 66 0 1 0 152 0 a76 66 0 1 0 -152 0 Z"/></clipPath>' +
      '</defs>' +
      '<g clip-path="url(#' + id + '-out)" fill="rgba(235,241,248,.6)" stroke="#a9b5c6" stroke-width="2">' +
        '<rect x="48" y="150" width="24" height="26" rx="8"/><rect x="128" y="150" width="24" height="26" rx="8"/></g>' +
      ears +
      '<ellipse cx="100" cy="104" rx="76" ry="66" fill="rgba(226,233,242,.28)"/>' +
      '<g clip-path="url(#' + id + '-body)"><g class="fp-coins' + (coinDrop ? ' drop' : '') + '">' + coins + '</g></g>' +
      '<ellipse cx="100" cy="104" rx="76" ry="66" fill="url(#' + id + '-glass)" stroke="#a9b5c6" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="104" rx="70" ry="60" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.6"/>' +
      '<path d="' + (back ? 'M148 72 Q134 50 104 44' : 'M52 72 Q66 50 96 44') + '" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="95" y="36" width="10" height="26" rx="5" fill="rgba(255,255,255,.6)" stroke="#9eabbd" stroke-width="2"/>' +
      face +
    '</svg>';
  }
  // the pig: a real 3D one (lib/pig3d.js, three.js) when the browser can; the drawing stays as a stand-in
  var pig3d = null, pig3dTried = false;
  function piggy(ratio) {
    return '<div class="fp-3d" id="funds-pig" aria-label="Heo đất, kéo để xoay">' +
      '<div class="fp-flat">' + piggySvg(ratio, false) + '</div></div>';
  }
  function mountPig(ratio) {
    var el = $('funds-pig');
    if (!el) return;
    var go = function (m) { try { if (m.mount(el, ratio)) el.classList.add('is-3d'); } catch (e) {} };
    if (pig3d) { go(pig3d); return; }
    if (pig3dTried) return;
    pig3dTried = true;
    import('/lib/pig3d.js?v=6').then(function (m) { pig3d = m; go(m); var e2 = $('funds-pig'); if (e2 && e2 !== el) go(m); }).catch(function () {});
  }
  // how full the pig looks: against one month of what you split (or 20 million before anything is set)
  function piggyRatio(bal) {
    if (!(bal > 0)) return 0;
    var c = cfg(), ref = (c.split.savings || 0) + (c.split.love || 0);
    c.funds.forEach(function (f) { if (f.kind !== 'source' && f.kind !== 'other') ref += f.monthly || 0; });
    if (ref < 5000000) ref = 20000000;
    return Math.max(0.1, Math.min(0.92, bal / (ref * 1.4)));
  }

  // Level 3 Chi cho cá nhân on top, then Level 2 Nhà và cố định, Level 1 Khẩn cấp, then each Quỹ khác
  var LEVEL = { personal: 3, fixed: 2, emergency: 1 };
  function title(f) { return LEVEL[f.kind] ? 'Level ' + LEVEL[f.kind] : f.name; }
  function ordered() {
    var c = cfg();
    return c.funds.filter(function (f) { return f.kind !== 'source'; }).sort(function (a, b) {
      return (LEVEL[b.kind] || 0) - (LEVEL[a.kind] || 0);
    });
  }

  /* ---------------- the section at the top of Money › Overview ---------------- */
  function render() {
    var root = $('funds-root');
    if (!root || !expenseData) return;
    var c = cfg(), src = fundBy('source');
    var srcBal = src ? fundBal(src) : 0, split = src ? sourceSplitThisMonth(src) : 0;
    var ratio = piggyRatio(srcBal);
    // the pig floats on the page's own background, above the Nguồn card (no frame of its own)
    var html = '<div class="funds-hero"><div class="funds-pig-stage">' + piggy(ratio) + '</div>' +
      '<div class="expense-card funds-source">' +
      '<div class="funds-source-info">' +
        '<button type="button" class="money-eye-btn funds-eye" aria-label="Hide / show amounts" title="Hide / show amounts">' +
          '<svg class="eye-open" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>' +
          '<svg class="eye-closed" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10c2.2 3 5.4 4.6 9 4.6s6.8-1.6 9-4.6"/><path d="M6.2 13.4 4.5 16M12 14.6V17.5M17.8 13.4l1.7 2.6"/></svg></button>' +
        '<div class="funds-source-label">' + esc(src ? src.name : 'Nguồn') + '</div>' +
        '<div class="funds-source-bal money' + (srcBal < 0 ? ' neg' : '') + '">' + fmt(srcBal) + '</div>' +
        (split ? '<div class="funds-muted money">Đã chia ' + fmt(split) + '</div>' : '') +
        '<div class="funds-actions">' +
          '<button class="pill-btn" id="funds-salary-btn">+ Income</button>' +
          '<button class="pill-btn secondary" id="funds-spend-btn">+ Spend</button>' +
          '<button class="pill-btn secondary" id="funds-close-btn">Close month</button>' +
          '<button class="funds-gear" id="funds-setup-btn" title="Settings" aria-label="Settings">⚙︎</button>' +
        '</div>' +
        (c.closed && c.closed[expensePeriod] ? '<div class="funds-muted">Đã chốt ' + expenseVNDate(c.closed[expensePeriod]) + '</div>' : '') +
      '</div></div></div>';
    html += '<div class="funds-grid">';
    ordered().forEach(function (f) { if (LEVEL[f.kind]) html += fundCard(f); });
    html += savingsCard();
    ordered().forEach(function (f) { if (!LEVEL[f.kind]) html += fundCard(f); });
    html += '<button class="funds-card funds-add" id="funds-add-other">＋ Add fund</button>';
    html += '</div>';
    root.innerHTML = html;
    coinDrop = false;
    wire(root);
    mountPig(ratio);
  }

  function walletChips(f) {
    if (!f || !f.wallets.length) return '';
    return '<div class="funds-chips">' + f.wallets.map(function (w) {
      var ww = expenseWalletById(w);
      return '<span class="funds-chip"><span class="expense-wallet-dot" style="background:' + (ww ? ww.color : '#ddd') + '"></span>' + esc(walletName(w)) +
        ' <b class="money">' + fmt(share(f, w)) + '</b></span>';
    }).join('') + '</div>';
  }

  // the passbook (Money's Savings) as a card beside the levels
  function savingsCard() {
    var sv = expenseData.savings || { name: '', target: 0, balance: 0 };
    var body = sv.target ? bar(sv.balance / sv.target * 100, 'funds-fill-save') + '<div class="funds-meta money"><span>' + Math.round(Math.max(0, sv.balance) / sv.target * 100) + '%</span><span>' + fmt(sv.target) + '</span></div>' : '';
    return '<div class="funds-card" style="--fund-tint:var(--tint-mint)">' +
      '<div class="funds-card-head"><span class="funds-card-icon">✿</span><span class="funds-card-name">Tiết kiệm' + (sv.name ? '<small>' + esc(sv.name) + '</small>' : '') + '</span>' +
        '<button class="acc-edit-icon-btn" id="funds-sv-edit" title="Edit">✎</button></div>' +
      '<div class="funds-card-bal money">' + fmt(sv.balance) + '</div>' + body +
      '<div class="funds-card-btns"><button class="pill-btn secondary funds-card-spend" id="funds-sv-dep">+ Deposit</button>' +
      '<button class="pill-btn secondary funds-card-spend" id="funds-sv-out">− Spend</button></div></div>';
  }
  function bar(p, cls) {
    return '<div class="expense-progress-track"><div class="expense-progress-fill ' + (cls || '') + '" style="width:' + Math.max(0, Math.min(100, p)) + '%"></div></div>';
  }
  function fundCard(f) {
    var bal = fundBal(f), spent = monthSpent(f), body = '';
    if (f.kind === 'emergency') {
      if (f.target) body = bar(bal / f.target * 100, 'funds-fill-em') + '<div class="funds-meta money"><span>' + Math.round(Math.max(0, bal) / f.target * 100) + '%</span><span>' + fmt(f.target) + '</span></div>';
    } else if (f.kind === 'personal') {
      var budget = f.monthly || 0, left = budget - spent;
      if (budget) body = bar(spent / budget * 100, spent > budget ? 'funds-fill-over' : '') +
        '<div class="funds-meta money"><span>' + fmt(spent) + ' / ' + fmt(budget) + '</span><span' + (left < 0 ? ' class="neg"' : '') + '>Còn ' + fmt(left) + '</span></div>';
    } else if (f.kind === 'fixed') {
      if (spent) body = '<div class="funds-meta money"><span>Đã chi ' + fmt(spent) + '</span></div>';
    } else {
      if (f.target) body = bar(bal / f.target * 100, 'funds-fill-other') + '<div class="funds-meta money"><span>' + Math.round(Math.max(0, bal) / f.target * 100) + '%</span><span>' + fmt(f.target) + '</span></div>';
    }
    return '<div class="funds-card" style="--fund-tint:' + tintVar(f) + '">' +
      '<div class="funds-card-head"><span class="funds-card-icon">✿</span><span class="funds-card-name">' + esc(title(f)) +
        (LEVEL[f.kind] ? '<small>' + esc(f.name) + '</small>' : '') + '</span>' +
        '<button class="acc-edit-icon-btn" data-edit="' + esc(f.id) + '" title="Edit">✎</button></div>' +
      '<div class="funds-card-bal money' + (bal < 0 ? ' neg' : '') + '">' + fmt(bal) + '</div>' +
      body + walletChips(f) +
      (f.wallets.length ? '<button class="pill-btn secondary funds-card-spend" data-spend="' + esc(f.id) + '">+ Spend</button>' : '') +
      '</div>';
  }

  function wire(root) {
    var on = function (id, fn) { var el = $(id); if (el) el.onclick = fn; };
    on('funds-setup-btn', openSetup);
    root.querySelectorAll('.money-eye-btn').forEach(function (b) {
      if (typeof toggleMoneyHidden === 'function') b.onclick = toggleMoneyHidden;
      b.setAttribute('aria-pressed', document.body.classList.contains('money-hidden') ? 'true' : 'false');
    });
    on('funds-salary-btn', function () { openSalary(); });
    on('funds-spend-btn', function () { openSplit(); });
    on('funds-sv-edit', function () { expenseOpenSavingsGoalModal(); });
    on('funds-sv-dep', function () { expenseOpenSavingsTxModal('deposit'); });
    on('funds-sv-out', function () { expenseOpenSavingsTxModal('spend'); });
    on('funds-close-btn', openClose);
    on('funds-add-other', function () { openFund(null); });
    root.querySelectorAll('[data-edit]').forEach(function (b) { b.onclick = function () { openFund(fundById(b.dataset.edit)); }; });
    root.querySelectorAll('[data-spend]').forEach(function (b) { b.onclick = function () { openSpend(b.dataset.spend); }; });
  }

  /* ---------------- one popup, filled per use ---------------- */
  function modal(title, html, onSave, saveLabel) {
    var ov = $('funds-modal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'funds-modal'; ov.className = 'modal-overlay';
      ov.innerHTML = '<div class="modal-box"><div class="modal-header"><h3 id="funds-modal-title"></h3><button class="modal-close" id="funds-modal-close">✕</button></div>' +
        '<div id="funds-modal-body"></div><div class="modal-actions"><button class="pill-btn secondary" id="funds-modal-cancel">Cancel</button><button class="pill-btn" id="funds-modal-save"></button></div></div>';
      document.body.appendChild(ov);
      $('funds-modal-close').onclick = closeModal;
      $('funds-modal-cancel').onclick = closeModal;
    }
    $('funds-modal-title').textContent = title;
    $('funds-modal-body').innerHTML = html;
    $('funds-modal-save').textContent = saveLabel || 'Save';
    $('funds-modal-save').onclick = onSave;
    $('funds-modal-body').querySelectorAll('.expense-amount-field').forEach(function (el) {
      el.addEventListener('input', function () { expenseFormatAmountInputLive(el); });
    });
    ov.classList.add('active');
    return $('funds-modal-body');
  }
  function closeModal() { var ov = $('funds-modal'); if (ov) ov.classList.remove('active'); }
  function amountField(id, v, cls) {
    return '<div class="expense-amount-row ' + (cls || '') + '"><input type="text" id="' + id + '" class="expense-amount-field" placeholder="0" inputmode="numeric" value="' + (v ? formatThousands(Math.round(v)) : '') + '"><span>đ</span></div>';
  }
  function amt(id) { var el = $(id); return el ? expenseAmountInputValue(el) : 0; }
  function walletOptions(f, sel) {
    return f.wallets.map(function (w) { return '<option value="' + w + '"' + (String(w) === String(sel) ? ' selected' : '') + '>' + esc(walletName(w)) + ' · ' + fmt(walletBal(w)) + '</option>'; }).join('');
  }
  function run(name, payload, done) {
    showLoading();
    google.script.run
      .withSuccessHandler(function (data) { hideLoading(); closeModal(); if (done) done(); expenseApplyData(data); })
      .withFailureHandler(expenseFail)[name].apply(null, payload);
  }

  /* ---------------- ⚙ setup: pig name, the split, each fund's name + frame colour ---------------- */
  var TINTS = ['pink', 'mint', 'lilac', 'warn', 'peach', 'red'];
  function swatches(f) {
    var cur = tintKey(f);
    return '<div class="funds-swatches" data-fs-color="' + esc(f.id) + '">' + TINTS.map(function (t) {
      return '<button type="button" class="funds-swatch' + (t === cur ? ' on' : '') + '" data-t="' + t + '" style="background:var(--tint-' + t + ')" aria-label="' + t + '"></button>';
    }).join('') + '</div>';
  }
  function openSetup() {
    var c = cfg();
    var src0 = fundBy('source');
    var rows = ordered().map(function (f) {
      return '<div class="funds-setup-row funds-setup-edit">' +
        '<div class="funds-setup-top"><b>' + esc(title(f)) + '</b>' +
          '<button class="acc-edit-icon-btn" data-fs-edit="' + esc(f.id) + '" title="Edit">✎</button></div>' +
        '<input type="text" class="funds-text" data-fs-name="' + esc(f.id) + '" maxlength="40" value="' + esc(f.name) + '" aria-label="Name">' +
        (f.kind === 'emergency' ? '<div class="expense-field-caption">Goal</div>' + amountField('fs-target-' + f.id, f.target) : '') +
        swatches(f) +
        '<small>' + (f.wallets.length ? f.wallets.map(walletName).map(esc).join(', ') : 'No account yet') +
          (f.monthly && f.kind !== 'other' ? ' · ' + fmt(f.monthly) + '/month' : '') + '</small>' +
      '</div>';
    }).join('');
    var html = '<div class="expense-field-caption">Pig name</div><input type="text" id="fs-pig-name" class="funds-text" maxlength="40" value="' + esc(src0 ? src0.name : 'Nguồn') + '">' +
      '<div class="expense-field-caption">Savings deposit per month</div>' + amountField('fs-savings', c.split.savings) +
      '<div class="expense-field-caption">Couple fund per month (spent in Love)</div>' + amountField('fs-love', c.split.love) +
      '<div class="expense-field-caption">Funds</div><div class="funds-setup-list">' +
        '<div class="funds-setup-row"><span><b>' + esc(src0 ? src0.name : 'Nguồn') + '</b><small>' + (src0 && src0.wallets.length ? src0.wallets.map(walletName).map(esc).join(', ') : 'No account yet') + '</small></span>' +
        '<button class="acc-edit-icon-btn" data-fs-edit="' + esc(src0 ? src0.id : '') + '" title="Edit">✎</button></div>' +
        rows + '</div>' +
      '<button class="pill-btn secondary funds-small-btn" id="fs-add-other">＋ Add fund</button>';
    var body = modal('Settings', html, function () {
      var n = clone(c);
      n.split = { savings: amt('fs-savings'), love: amt('fs-love') };
      var pn = $('fs-pig-name').value.trim();
      n.funds.forEach(function (f) {
        if (f.kind === 'source') { if (pn) f.name = pn; return; }
        var nm = body.querySelector('[data-fs-name="' + f.id + '"]');
        if (nm && nm.value.trim()) f.name = nm.value.trim();
        var sw = body.querySelector('[data-fs-color="' + f.id + '"] .on');
        if (sw) f.color = sw.dataset.t;
        if ($('fs-target-' + f.id)) f.target = amt('fs-target-' + f.id);
      });
      run('saveMoneyFunds', [n, expensePeriod], function () { toast('Saved ✿'); });
    });
    body.querySelectorAll('[data-fs-edit]').forEach(function (b) { b.onclick = function () { openFund(fundById(b.dataset.fsEdit)); }; });
    body.querySelectorAll('.funds-swatch').forEach(function (b) {
      b.onclick = function () {
        b.parentNode.querySelectorAll('.funds-swatch').forEach(function (x) { x.classList.toggle('on', x === b); });
      };
    });
    $('fs-add-other').onclick = function () { openFund(null); };
  }

  /* ---------------- one fund: name, amounts, which accounts ---------------- */
  var fundDraftChecked = null;
  function openFund(f) {
    var c = cfg(), isNew = !f;
    if (isNew) f = { id: 'q' + Date.now().toString(36), kind: 'other', name: '', wallets: [], monthly: 0, target: 0 };
    fundDraftChecked = f.wallets.slice();
    paintFund(f, isNew);
  }
  function paintFund(f, isNew, keep) {
    var c = cfg();
    var name = keep ? keep.name : f.name, monthly = keep ? keep.monthly : f.monthly, target = keep ? keep.target : f.target;
    var wallets = (expenseData.wallets || []);
    var list = wallets.map(function (w) {
      var mine = fundDraftChecked.indexOf(w.id) !== -1;
      var others = fundsOf(w.id).filter(function (x) { return x.id !== f.id; }).map(function (x) { return x.kind === 'source' ? x.name : title(x); });
      return '<div class="funds-check"><label><input type="checkbox" data-w="' + w.id + '"' + (mine ? ' checked' : '') + '>' +
        '<span class="expense-wallet-dot" style="background:' + w.color + '"></span><span class="funds-check-name">' + esc(w.name) +
        (others.length ? '<small>' + esc(others.join(', ')) + '</small>' : '') + '</span><b class="money">' + fmt(w.balance) + '</b></label>' +
        '<button type="button" class="acc-edit-icon-btn" data-acc="' + w.id + '" title="Edit">✎</button></div>';
    }).join('');
    // a level's ✎: monthly amount + accounts only (name and colour live in ⚙ Settings); Nguồn: accounts; a Quỹ khác: name, goal, accounts
    var isLevel = !!LEVEL[f.kind], isOther = f.kind === 'other';
    var html = (isOther ? '<div class="expense-field-caption">Name</div><input type="text" id="ff-name" class="funds-text" maxlength="40" value="' + esc(name) + '" placeholder="Camera">' : '') +
      (isLevel ? '<div class="expense-field-caption">Monthly amount</div>' + amountField('ff-monthly', monthly) : '') +
      (isOther ? '<div class="expense-field-caption">Goal</div>' + amountField('ff-target', target) : '') +
      '<div class="expense-field-caption">Accounts</div><div class="funds-check-list">' + list + '</div>' +
      '<details class="funds-newacc"><summary>＋ Add account</summary>' +
        '<input type="text" id="ff-acc-name" class="funds-text" maxlength="40" placeholder="Bank + nickname">' +
        '<div class="expense-field-caption">Balance</div>' + amountField('ff-acc-open', 0) +
        '<button class="pill-btn secondary funds-small-btn" id="ff-acc-add">Add account</button></details>' +
      (isOther && !isNew ? '<button type="button" class="expense-danger-link" id="ff-delete" style="display:block">Delete fund</button>' : '');
    var body = modal(isNew ? 'New fund' : (f.kind === 'source' ? f.name : title(f) + (isLevel ? ' · ' + f.name : '')), html, function () {
      var n = clone(c), nm = isOther ? $('ff-name').value.trim() : f.name;
      if (!nm) { toast('Enter a name'); return; }
      var item = { id: f.id, kind: f.kind, name: nm, color: f.color || '', wallets: fundDraftChecked.slice(),
        monthly: $('ff-monthly') ? amt('ff-monthly') : (f.monthly || 0), target: $('ff-target') ? amt('ff-target') : (f.target || 0), note: f.note || '' };
      var i = n.funds.findIndex(function (x) { return x.id === f.id; });
      if (i === -1) n.funds.push(item); else n.funds[i] = item;
      run('saveMoneyFunds', [n, expensePeriod], function () { toast('Saved ✿'); });
    });
    body.querySelectorAll('[data-acc]').forEach(function (b) {
      b.onclick = function () { closeModal(); expenseOpenWalletModal(expenseWalletById(b.dataset.acc)); };
    });
    body.querySelectorAll('input[data-w]').forEach(function (cb) {
      cb.onchange = function () {
        var id = Number(cb.dataset.w), i = fundDraftChecked.indexOf(id);
        if (cb.checked && i === -1) fundDraftChecked.push(id);
        if (!cb.checked && i !== -1) fundDraftChecked.splice(i, 1);
      };
    });
    $('ff-acc-add').onclick = function () {
      var an = $('ff-acc-name').value.trim();
      if (!an) { toast('Enter an account name'); return; }
      if (/\d{6,}/.test(an.replace(/[\s.-]/g, ''))) { toast('No account numbers, just a nickname'); return; }
      var draft = { name: $('ff-name') ? $('ff-name').value : name, monthly: $('ff-monthly') ? amt('ff-monthly') : monthly, target: $('ff-target') ? amt('ff-target') : target };
      var before = (expenseData.wallets || []).map(function (w) { return w.id; });
      showLoading();
      google.script.run.withSuccessHandler(function (data) {
        hideLoading();
        expenseData = expenseNormalize(data); expensePeriod = data.period;
        var made = (expenseData.wallets || []).find(function (w) { return before.indexOf(w.id) === -1; });
        if (made) fundDraftChecked.push(made.id);
        paintFund(f, isNew, draft);
        render();
      }).withFailureHandler(expenseFail).addExpenseWallet(an, expenseFreeColor(expenseData.wallets), amt('ff-acc-open'), expensePeriod);
    };
    if ($('ff-delete')) $('ff-delete').onclick = function () {
      closeModal();
      expenseConfirm('Delete fund "' + f.name + '"? Its accounts and past entries stay.', function () {
        var n = clone(c); n.funds = n.funds.filter(function (x) { return x.id !== f.id; });
        run('saveMoneyFunds', [n, expensePeriod]);
      });
    };
  }

  /* ---------------- Nhận lương ---------------- */
  function openSalary(presetAmount) {
    var c = cfg(), src = fundBy('source');
    if (!c.saved || !src || !src.wallets.length) { toast('Link an account to ' + (src ? src.name : 'Nguồn') + ' first'); openFund(src || fundBy('source')); return; }
    var rows = '', targets = c.funds.filter(function (f) { return f.kind === 'emergency' || f.kind === 'fixed' || f.kind === 'personal'; });
    rows += splitRow('sv', 'Savings deposit', c.split.savings, '');
    rows += splitRow('lv', 'Couple fund', c.split.love, '');
    targets.forEach(function (f) {
      rows += splitRow('f-' + f.id, title(f) + ' · ' + f.name, f.wallets.length ? f.monthly : 0,
        f.wallets.length ? (f.wallets.length > 1 ? '<select class="expense-modal-select funds-split-wallet" id="fsw-' + esc(f.id) + '">' + walletOptions(f) + '</select>' : '<small>→ ' + esc(walletName(f.wallets[0])) + '</small>')
          : '<small>No account yet</small>', !f.wallets.length);
    });
    var html = '<div class="expense-field-caption">Amount received</div>' + amountField('fsal-amount', presetAmount || 0) +
      '<div class="expense-field-caption">Into account</div><select class="expense-modal-select" id="fsal-wallet">' + walletOptions(src, src.wallets[0]) + '</select>' +
      '<div class="expense-field-caption">Date</div><input type="date" id="fsal-date" value="' + defDate() + '">' +
      '<div class="expense-field-caption">Note</div><input type="text" id="fsal-note" class="funds-text" maxlength="80" placeholder="Salary ' + Number((defDate()).slice(5, 7)) + '">' +
      '<div class="expense-field-caption">Split</div><div class="funds-split">' + rows + '</div>' +
      '<div class="funds-split-left money" id="fsal-left"></div>';
    var body = modal('+ Income', html, function () {
      var amount = amt('fsal-amount');
      if (!amount) { toast('Enter an amount'); return; }
      var on = function (k) { var cb = $('fsc-' + k); return cb && cb.checked ? amt('fsa-' + k) : 0; };
      var moves = [];
      targets.forEach(function (f) {
        var a = on('f-' + f.id); if (!a) return;
        var sel = $('fsw-' + f.id);
        moves.push({ to: sel ? Number(sel.value) : f.wallets[0], fund: f.id, amount: a });
      });
      var p = { amount: amount, walletId: Number($('fsal-wallet').value), date: $('fsal-date').value, source: $('fsal-note').value.trim(), savings: on('sv'), love: on('lv'), moves: moves };
      run('receiveMoneySalary', [p], function () { coinDrop = true; toast('Received and split ✿'); });
    }, 'Confirm');
    var recalc = function () {
      var left = amt('fsal-amount');
      body.querySelectorAll('.funds-split-row').forEach(function (r) {
        var cb = r.querySelector('input[type=checkbox]'), a = r.querySelector('.expense-amount-field');
        if (cb.checked) left -= expenseAmountInputValue(a);
      });
      var el = $('fsal-left');
      el.textContent = 'Left in ' + (src ? src.name : 'Nguồn') + ': ' + fmt(left);
      el.classList.toggle('neg', left < 0);
    };
    body.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', recalc); i.addEventListener('change', recalc); });
    recalc();
  }
  function splitRow(key, label, value, extra, disabled) {
    return '<div class="funds-split-row' + (disabled ? ' off' : '') + '"><label class="funds-split-label"><input type="checkbox" id="fsc-' + esc(key) + '"' + (value > 0 && !disabled ? ' checked' : '') + (disabled ? ' disabled' : '') + '> ' + esc(label) + '</label>' +
      '<input type="text" id="fsa-' + esc(key) + '" class="expense-amount-field funds-split-amt" inputmode="numeric" placeholder="0" value="' + (value ? formatThousands(Math.round(value)) : '') + '"' + (disabled ? ' disabled' : '') + '>' +
      '<div class="funds-split-extra">' + extra + '</div></div>';
  }

  /* ---------------- Nguồn › + Spend: split what is in Nguồn into every account, by Level ---------------- */
  function openSplit() {
    var c = cfg(), src = fundBy('source');
    if (!c.saved || !src || !src.wallets.length) { toast('Link an account to ' + (src ? src.name : 'Nguồn') + ' first'); openFund(src); return; }
    var rows = '';
    rows += splitRow('sv', 'Savings', 0, '<small class="money">' + fmt((expenseData.savings || {}).balance || 0) + '</small>');
    rows += splitRow('lv', 'Couple fund', 0, '');
    var pairs = [];
    ordered().forEach(function (f) { f.wallets.forEach(function (w) { pairs.push({ f: f, w: w }); }); });
    (expenseData.wallets || []).forEach(function (w) { if (!fundsOf(w.id).length) pairs.push({ f: null, w: w.id }); });
    pairs.forEach(function (p, i) {
      if (inFund(src, p.w)) return;
      rows += '<div class="funds-split-row"><label class="funds-split-label"><input type="checkbox" data-pair="' + i + '"> ' +
        '<span><b>' + esc(p.f ? title(p.f) : '—') + '</b> · ' + esc(walletName(p.w)) + '</span></label>' +
        '<input type="text" class="expense-amount-field funds-split-amt" data-pamt="' + i + '" inputmode="numeric" placeholder="0">' +
        '<div class="funds-split-extra"><small class="money">' + esc(p.f && LEVEL[p.f.kind] ? p.f.name + ' · ' : '') + fmt(p.f ? share(p.f, p.w) : walletBal(p.w)) + '</small></div></div>';
    });
    var html = '<div class="expense-field-caption">From account</div><select class="expense-modal-select" id="fsx-wallet">' + walletOptions(src, src.wallets[0]) + '</select>' +
      '<div class="funds-split">' + rows + '</div>' +
      '<div class="expense-field-caption">Date</div><input type="date" id="fsx-date" value="' + defDate() + '">' +
      '<div class="funds-split-left money" id="fsx-left"></div>';
    var body = modal('+ Spend', html, function () {
      var on = function (k) { var cb = $('fsc-' + k); return cb && cb.checked ? amt('fsa-' + k) : 0; };
      var moves = [];
      body.querySelectorAll('input[data-pair]').forEach(function (cb) {
        var a = expenseAmountInputValue(body.querySelector('input[data-pamt="' + cb.dataset.pair + '"]'));
        if (!cb.checked || !a) return;
        var p = pairs[Number(cb.dataset.pair)];
        moves.push({ to: Number(p.w), fund: p.f ? p.f.id : '', amount: a });
      });
      if (!moves.length && !on('sv') && !on('lv')) { toast('Enter an amount'); return; }
      run('splitMoneySource', [{ walletId: Number($('fsx-wallet').value), date: $('fsx-date').value, savings: on('sv'), love: on('lv'), moves: moves, period: expensePeriod }], function () { toast('Split ✿'); });
    }, 'Save');
    var recalc = function () {
      var w = Number($('fsx-wallet').value), left = walletBal(w);
      body.querySelectorAll('.funds-split-row').forEach(function (r) {
        var a = r.querySelector('.expense-amount-field'), cb = r.querySelector('input[type=checkbox]');
        if (a && expenseAmountInputValue(a) > 0 && !cb.checked && document.activeElement === a) cb.checked = true;   // typing an amount ticks the row
        if (cb.checked) left -= expenseAmountInputValue(a);
      });
      var el = $('fsx-left');
      el.textContent = 'Left in ' + walletName(w) + ': ' + fmt(left);
      el.classList.toggle('neg', left < 0);
    };
    body.querySelectorAll('input, select').forEach(function (i) { i.addEventListener('input', recalc); i.addEventListener('change', recalc); });
    recalc();
  }

  /* ---------------- + Spend from a fund ---------------- */
  function openSpend(fundId) {
    var c = cfg();
    var usable = c.funds.filter(function (f) { return f.wallets.length; });
    if (!c.saved || !usable.length) { toast('Link accounts to your funds first'); openSetup(); return; }
    var pick = (fundId && fundById(fundId)) || fundBy('personal');
    if (!pick || !pick.wallets.length) pick = usable[0];
    var cats = (expenseData.categories || []).map(function (ct) { return '<option value="' + ct.id + '">' + esc(ct.name) + '</option>'; }).join('');
    var html = '<div class="expense-field-caption">From fund</div><select class="expense-modal-select" id="fsp-fund">' +
        usable.map(function (f) { return '<option value="' + esc(f.id) + '"' + (f.id === pick.id ? ' selected' : '') + '>' + esc(LEVEL[f.kind] ? title(f) + ' · ' + f.name : f.name) + '</option>'; }).join('') + '</select>' +
      '<div class="expense-field-caption">Account</div><select class="expense-modal-select" id="fsp-wallet"></select>' +
      '<div class="expense-field-caption">Amount</div>' + amountField('fsp-amount', 0) +
      '<div id="fsp-cat-wrap"><div class="expense-field-caption">Category</div><select class="expense-modal-select" id="fsp-cat"><option value="">General</option>' + cats + '</select></div>' +
      '<div class="expense-field-caption">Note</div><input type="text" id="fsp-note" class="funds-text" maxlength="200" placeholder="">' +
      '<div class="expense-field-caption">Date</div><input type="date" id="fsp-date" value="' + defDate() + '">';
    var body = modal('+ Spend', html, function () {
      var a = amt('fsp-amount');
      if (!a) { toast('Enter an amount'); return; }
      var f = fundById($('fsp-fund').value);
      var p = { fundId: f.id, walletId: Number($('fsp-wallet').value), amount: a, note: $('fsp-note').value.trim(), date: $('fsp-date').value,
        categoryId: f.kind === 'personal' ? Number($('fsp-cat').value) || null : null, period: expensePeriod };
      run('addMoneyFundSpend', [p], function () { toast('Saved ✿'); });
    }, 'Add');
    var sync = function () {
      var f = fundById($('fsp-fund').value);
      $('fsp-wallet').innerHTML = walletOptions(f, expenseLastWallet && inFund(f, expenseLastWallet) ? expenseLastWallet : f.wallets[0]);
      $('fsp-cat-wrap').style.display = f.kind === 'personal' ? '' : 'none';
    };
    $('fsp-fund').onchange = sync;
    sync();
    setTimeout(function () { var i = $('fsp-amount'); if (i && window.matchMedia('(pointer:fine)').matches) i.focus(); }, 60);
  }

  /* ---------------- Chốt tháng: leftovers → a Quỹ khác ---------------- */
  function openClose() {
    var c = cfg();
    var others = c.funds.filter(function (f) { return f.kind === 'other' && f.wallets.length; });
    if (!c.saved || !others.length) {
      modal('Close month', '<div class="funds-muted">No other fund yet to take the leftovers.</div>',
        function () { closeModal(); openFund(null); }, 'Add fund');
      return;
    }
    var rows = '';
    c.funds.filter(function (f) { return f.kind === 'fixed' || f.kind === 'personal'; }).forEach(function (f) {
      f.wallets.forEach(function (w) {
        var b = share(f, w), key = f.id + ':' + w;
        rows += '<div class="funds-split-row"><label class="funds-split-label"><input type="checkbox" data-from="' + key + '"' + (b > 0 ? ' checked' : '') + '> ' + esc(title(f)) + ' · ' + esc(walletName(w)) + '</label>' +
          '<input type="text" class="expense-amount-field funds-split-amt" data-amt="' + key + '" inputmode="numeric" placeholder="0" value="' + (b > 0 ? formatThousands(Math.round(b)) : '') + '">' +
          '<div class="funds-split-extra"><small class="money">balance ' + fmt(b) + '</small></div></div>';
      });
    });
    var dest = others.map(function (f) {
      return '<optgroup label="' + esc(f.name) + '">' + walletOptions(f) + '</optgroup>';
    }).join('');
    var last = isNow() ? expenseTodayStr() : expensePeriod + '-' + String(expenseLastDay(expensePeriod)).padStart(2, '0');
    var html = '<div class="funds-split">' + rows + '</div>' +
      '<div class="expense-field-caption">Move to</div><select class="expense-modal-select" id="fcl-to">' + dest + '</select>' +
      '<div class="expense-field-caption">Date</div><input type="date" id="fcl-date" value="' + last + '">' +
      '<div class="funds-split-left money" id="fcl-total"></div>';
    var body = modal('Close month ' + expensePeriod.slice(5, 7) + '/' + expensePeriod.slice(0, 4), html, function () {
      var moves = [];
      body.querySelectorAll('input[data-from]').forEach(function (cb) {
        if (!cb.checked) return;
        var a = expenseAmountInputValue(body.querySelector('input[data-amt="' + cb.dataset.from + '"]'));
        var k = cb.dataset.from.split(':');
        if (a > 0) moves.push({ fund: k[0], from: Number(k[1]), amount: a });
      });
      run('closeMoneyMonth', [{ period: expensePeriod, to: Number($('fcl-to').value), date: $('fcl-date').value, moves: moves }], function () { toast('Month closed ✿'); });
    }, 'Confirm');
    var recalc = function () {
      var t = 0;
      body.querySelectorAll('input[data-from]').forEach(function (cb) {
        if (cb.checked) t += expenseAmountInputValue(body.querySelector('input[data-amt="' + cb.dataset.from + '"]'));
      });
      $('fcl-total').textContent = 'Total moved: ' + fmt(t);
    };
    body.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', recalc); i.addEventListener('change', recalc); });
    recalc();
  }

  /* ---------------- hooks for app.js / home.js ---------------- */
  // while Money loads: the same layout as Overview (pig card, the level cards), with blank amounts
  function skeleton() {
    var root = $('funds-root');
    if (!root || root.children.length) return;
    var blank = '<span class="funds-skel"></span>';
    var html = '<div class="funds-hero"><div class="funds-pig-stage">' + piggy(0.4) + '</div><div class="expense-card funds-source is-skel">' +
      '<div class="funds-source-info"><div class="funds-source-label">' + blank + '</div><div class="funds-source-bal">' + blank + '</div>' +
      '<div class="funds-actions"><button class="pill-btn" disabled>+ Income</button><button class="pill-btn secondary" disabled>+ Spend</button>' +
      '<button class="pill-btn secondary" disabled>Close month</button><button class="funds-gear" disabled aria-label="Settings">⚙︎</button></div></div></div></div>';
    html += '<div class="funds-grid">' + ['pink', 'mint', 'red', 'mint'].map(function (t) {
      return '<div class="funds-card is-skel" style="--fund-tint:var(--tint-' + t + ')"><div class="funds-card-head"><span class="funds-card-icon">✿</span><span class="funds-card-name">' + blank + '</span></div>' +
        '<div class="funds-card-bal">' + blank + '</div></div>';
    }).join('') + '</div>';
    root.innerHTML = html;
  }
  window.fundsSkeleton = skeleton;
  window.fundsRender = render;
  window.fundsActive = function () { var c = cfg(); return !!(c.saved && c.funds.some(function (f) { return f.wallets.length; })); };
  window.fundsOpenSpend = openSpend;
  window.fundsOpenSalary = openSalary;
  // Money › Add Expense: the Levels a source belongs to, for its Level picker
  window.fundsLevelsOf = function (wid) {
    return fundsOf(wid).map(function (f) { return { id: f.id, label: (f.kind === 'source' ? f.name : title(f)) + (LEVEL[f.kind] ? ' · ' + f.name : '') }; });
  };
  window.fundsLevelLabel = function (id) { var f = fundById(id); return f ? (LEVEL[f.kind] ? title(f) + ' · ' + f.name : f.name) : ''; };
  window.fundsEntryLevel = function (e) { return e && e.walletId != null && fundsOf(e.walletId).length ? entryFund(e) : null; };
})();
