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
  var KIND_TINT = { emergency: 'var(--tint-red)', fixed: 'var(--tint-mint)', personal: 'var(--tint-pink)', other: 'var(--tint-lilac)', source: 'var(--tint-warn)' };
  var KIND_ICON = { emergency: '⛑', fixed: '⌂', personal: '✿', other: '✦', source: '✮' };
  var coinDrop = false;   // a salary just landed → the coins fall in once

  function $(id) { return document.getElementById(id); }
  function esc(s) { return typeof icdEscape === 'function' ? icdEscape(s) : String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function fmt(n) { return (n < 0 ? '−' : '') + expenseFmt(Math.abs(n)); }
  function cfg() { return (expenseData && expenseData.funds) || { saved: false, split: { savings: 0, love: 0 }, funds: [], closed: {} }; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fundBy(kind) { return cfg().funds.find(function (f) { return f.kind === kind; }) || null; }
  function fundById(id) { return cfg().funds.find(function (f) { return f.id === id; }) || null; }
  function fundOfWallet(wid) { return cfg().funds.find(function (f) { return f.wallets.indexOf(Number(wid)) !== -1; }) || null; }
  function walletBal(id) { var w = expenseWalletById(id); return w ? w.balance : 0; }
  function walletName(id) { var w = expenseWalletById(id); return w ? w.name : '?'; }
  function fundBal(f) { return f.wallets.reduce(function (t, w) { return t + walletBal(w); }, 0); }
  function inFund(f, wid) { return wid != null && f.wallets.indexOf(Number(wid)) !== -1; }
  function monthSpent(f) { return (expenseData.entries || []).reduce(function (t, e) { return inFund(f, e.walletId) ? t + e.amount : t; }, 0); }
  function isNow() { return expensePeriod === expenseCurrentPeriod(); }
  function defDate() {
    if (isNow()) return expenseTodayStr();
    return expensePeriod + '-01';
  }
  // what left Nguồn this month: transfers out + passbook deposits + the shared fund
  function sourceSplitThisMonth(src) {
    var t = 0;
    (expenseData.transfers || []).forEach(function (tr) { if (inFund(src, tr.from) && !inFund(src, tr.to)) t += tr.amount; });
    var ps = expensePeriod + '-01', pe = expensePeriod + '-32';
    ((expenseData.savings && expenseData.savings.log) || []).forEach(function (l) {
      if (l.kind === 'deposit' && l.deduct && inFund(src, l.walletId) && l.date >= ps && l.date < pe) t += l.amount;
    });
    (expenseData.entries || []).forEach(function (e) { if (inFund(src, e.walletId) && /^Góp quỹ chung/.test(e.note || '')) t += e.amount; });
    return t;
  }

  /* ---------------- the glass piggy bank (after your reference sheet, front view) ---------------- */
  function starPath(r) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      p.push((Math.cos(a) * rr).toFixed(2) + ' ' + (Math.sin(a) * rr).toFixed(2));
    }
    return 'M' + p.join(' L') + ' Z';
  }
  function piggySvg(ratio) {
    ratio = Math.max(0, Math.min(1, ratio));
    var top = 166 - ratio * 118;          // the coins fill the body from its bottom (y 166) up to here
    var coins = '', star = starPath(4.6), row = 0;
    if (ratio > 0) {
      for (var y = 158; y > top - 2; y -= 9, row++) {
        for (var x = 26 + (row % 2) * 10; x < 176; x += 20) {
          var jx = ((x * 7 + row * 13) % 5) - 2, jy = ((x * 3 + row * 11) % 4) - 2;
          coins += '<g transform="translate(' + (x + jx) + ' ' + (y + jy) + ')"><g class="fp-coin" style="animation-delay:' + ((row * 0.07) + (x % 40) / 400).toFixed(2) + 's">' +
            '<ellipse rx="10" ry="9" fill="url(#fp-gold)" stroke="#d6951c" stroke-width="1.2"/>' +
            '<ellipse rx="7" ry="6.3" fill="none" stroke="#f9d56b" stroke-width="1"/>' +
            '<path d="' + star + '" fill="#f6c343" stroke="#df9f1f" stroke-width=".8"/></g></g>';
        }
      }
    }
    return '<svg class="fp-pig" viewBox="0 0 200 190" role="img" aria-label="Heo đất trong suốt">' +
      '<defs>' +
        '<radialGradient id="fp-gold" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff1a8"/><stop offset=".55" stop-color="#fbcd3f"/><stop offset="1" stop-color="#e9a521"/></radialGradient>' +
        '<radialGradient id="fp-glass" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#ffffff" stop-opacity=".6"/><stop offset=".45" stop-color="#f4f7fb" stop-opacity=".06"/><stop offset="1" stop-color="#c9d3e2" stop-opacity=".3"/></radialGradient>' +
        '<clipPath id="fp-body"><ellipse cx="100" cy="104" rx="76" ry="66"/></clipPath>' +
      '</defs>' +
      // feet (clear, a little pink where they meet the floor)
      '<g class="fp-feet" fill="rgba(235,241,248,.55)" stroke="#aeb9c8" stroke-width="2">' +
        '<rect x="48" y="156" width="24" height="20" rx="8"/><rect x="128" y="156" width="24" height="20" rx="8"/></g>' +
      // ears
      '<g stroke="#aeb9c8" stroke-width="2.2" stroke-linejoin="round">' +
        '<path d="M40 66 Q30 22 72 38 Q58 48 40 66 Z" fill="rgba(240,245,251,.7)"/><path d="M160 66 Q170 22 128 38 Q142 48 160 66 Z" fill="rgba(240,245,251,.7)"/></g>' +
      '<path d="M45 58 Q40 32 64 40 Q54 46 45 58 Z" fill="#f7b3c0"/><path d="M155 58 Q160 32 136 40 Q146 46 155 58 Z" fill="#f7b3c0"/>' +
      // body, back half of the glass
      '<ellipse cx="100" cy="104" rx="76" ry="66" fill="rgba(226,233,242,.28)"/>' +
      '<g clip-path="url(#fp-body)"><g class="fp-coins' + (coinDrop ? ' drop' : '') + '">' + coins + '</g></g>' +
      // the glass on top: shine, rim, slot
      '<ellipse cx="100" cy="104" rx="76" ry="66" fill="url(#fp-glass)" stroke="#a9b5c6" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="104" rx="70" ry="60" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.6"/>' +
      '<path d="M52 72 Q66 50 96 44" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M156 128 Q150 150 128 162" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="95" y="36" width="10" height="26" rx="5" fill="rgba(255,255,255,.6)" stroke="#9eabbd" stroke-width="2"/>' +
      // face
      '<ellipse cx="58" cy="114" rx="11" ry="6.5" fill="#ff9fb2" opacity=".75"/><ellipse cx="142" cy="114" rx="11" ry="6.5" fill="#ff9fb2" opacity=".75"/>' +
      '<circle cx="70" cy="96" r="7" fill="#2b2326"/><circle cx="130" cy="96" r="7" fill="#2b2326"/>' +
      '<circle cx="72.5" cy="93" r="2.3" fill="#fff"/><circle cx="132.5" cy="93" r="2.3" fill="#fff"/>' +
      '<ellipse cx="100" cy="117" rx="23" ry="17" fill="#f8bccb" stroke="#e999ab" stroke-width="2"/>' +
      '<ellipse cx="92" cy="117" rx="4" ry="6.5" fill="#cf7d8f"/><ellipse cx="108" cy="117" rx="4" ry="6.5" fill="#cf7d8f"/>' +
      '<ellipse cx="94" cy="108" rx="7" ry="3" fill="#fff" opacity=".55"/>' +
    '</svg>';
  }
  // how full the pig looks: against one month of what you split (or 20 million before anything is set)
  function piggyRatio(bal) {
    if (!(bal > 0)) return 0;
    var c = cfg(), ref = (c.split.savings || 0) + (c.split.love || 0);
    c.funds.forEach(function (f) { if (f.kind !== 'source' && f.kind !== 'other') ref += f.monthly || 0; });
    if (ref < 5000000) ref = 20000000;
    return Math.max(0.1, Math.min(0.92, bal / (ref * 1.4)));
  }

  /* ---------------- the page ---------------- */
  function render() {
    var root = $('funds-root');
    if (!root || !expenseData) return;
    $('funds-month-label').textContent = expensePeriodLabel(expensePeriod);
    var c = cfg(), src = fundBy('source');
    var html = '';
    if (!c.saved) {
      html += '<div class="expense-card funds-intro"><div class="expense-section-title">Chia tiền thành các quỹ ✿</div>' +
        '<div class="funds-muted">Gắn tài khoản (Sources) của bạn vào từng quỹ. Mọi khoản thu, chi cũ của tài khoản đó sẽ tự tính vào quỹ, không mất dòng nào. ' +
        'Mức mỗi tháng đang để sẵn: Tiết kiệm 3tr, Quỹ chung 1,5tr, Khẩn cấp 1tr, Nhà và cố định 4,5tr. Sửa được hết.</div>' +
        '<button class="pill-btn" id="funds-start-btn">Bắt đầu thiết lập</button></div>';
    }

    // Nguồn — the glass pig
    var srcBal = src ? fundBal(src) : 0, split = src ? sourceSplitThisMonth(src) : 0;
    html += '<div class="expense-card funds-source">' +
      '<div class="funds-pig-wrap">' + piggySvg(piggyRatio(srcBal)) + '</div>' +
      '<div class="funds-source-info">' +
        '<div class="funds-source-label">' + KIND_ICON.source + ' ' + esc(src ? src.name : 'Nguồn') + '</div>' +
        '<div class="funds-source-bal money' + (srcBal < 0 ? ' neg' : '') + '">' + fmt(srcBal) + '</div>' +
        '<div class="funds-muted money">' + (isNow() ? 'Tháng này' : expensePeriodLabel(expensePeriod)) + ' đã chia ' + fmt(split) + '</div>' +
        walletChips(src) +
        '<div class="funds-actions">' +
          '<button class="pill-btn" id="funds-salary-btn">Nhận lương</button>' +
          '<button class="pill-btn secondary" id="funds-spend-btn">+ Chi</button>' +
          '<button class="pill-btn secondary" id="funds-close-btn">Chốt tháng</button>' +
          '<button class="funds-gear" id="funds-setup-btn" title="Thiết lập quỹ" aria-label="Thiết lập quỹ">⚙︎</button>' +
        '</div>' +
        (c.closed && c.closed[expensePeriod] ? '<div class="funds-muted">Đã chốt tháng ngày ' + expenseVNDate(c.closed[expensePeriod]) + '</div>' : '') +
      '</div></div>';

    html += '<div class="funds-grid">';
    c.funds.forEach(function (f) { if (f.kind !== 'source') html += fundCard(f); });
    html += '<button class="funds-card funds-add" id="funds-add-other">＋ Thêm Quỹ khác<small>tiết kiệm cho món đồ muốn mua</small></button>';
    html += '</div>';

    // what isn't in any fund yet
    var loose = (expenseData.wallets || []).filter(function (w) { return !fundOfWallet(w.id); });
    var un = expenseData.unassigned || { count: 0 };
    if (loose.length || un.count) {
      html += '<div class="expense-card funds-loose">';
      if (loose.length) html += '<div><b>Tài khoản chưa thuộc quỹ nào:</b> ' + loose.map(function (w) { return esc(w.name); }).join(', ') + '. <span class="expense-edit-link" id="funds-loose-setup">Gắn vào quỹ</span></div>';
      if (un.count) html += '<div>' + un.count + ' khoản cũ chưa gắn tài khoản nên chưa thuộc quỹ nào. Sửa từng khoản ở History để chọn tài khoản.</div>';
      html += '</div>';
    }
    root.innerHTML = html;
    coinDrop = false;
    wire(root);
  }

  function walletChips(f) {
    if (!f || !f.wallets.length) return '<div class="funds-chips"><span class="funds-chip none">Chưa gắn tài khoản</span></div>';
    return '<div class="funds-chips">' + f.wallets.map(function (w) {
      var ww = expenseWalletById(w);
      return '<span class="funds-chip"><span class="expense-wallet-dot" style="background:' + (ww ? ww.color : '#ddd') + '"></span>' + esc(walletName(w)) +
        ' <b class="money">' + fmt(walletBal(w)) + '</b></span>';
    }).join('') + '</div>';
  }

  function bar(p, cls) {
    return '<div class="expense-progress-track"><div class="expense-progress-fill ' + (cls || '') + '" style="width:' + Math.max(0, Math.min(100, p)) + '%"></div></div>';
  }
  function fundCard(f) {
    var bal = fundBal(f), spent = monthSpent(f), body = '';
    if (f.kind === 'emergency') {
      body = (f.target ? bar(bal / f.target * 100, 'funds-fill-em') + '<div class="funds-meta money"><span>' + Math.round(Math.max(0, bal) / f.target * 100) + '% mốc ' + fmt(f.target) + '</span><span>+' + fmt(f.monthly) + '/tháng</span></div>' : '') +
        '<div class="funds-muted">Không dùng để tiêu, chỉ khi thật cần.</div>';
    } else if (f.kind === 'personal') {
      var budget = f.monthly || 0, left = budget - spent;
      if (budget) {
        var daysLeft = isNow() ? (expenseLastDay(expensePeriod) - new Date().getDate() + 1) : 0;
        body = bar(spent / budget * 100, spent > budget ? 'funds-fill-over' : '') +
          '<div class="funds-meta money"><span>Đã tiêu ' + fmt(spent) + ' / ' + fmt(budget) + '</span><span' + (left < 0 ? ' class="neg"' : '') + '>Còn ' + fmt(left) + '</span></div>' +
          (daysLeft > 0 ? '<div class="funds-muted money">Khoảng ' + fmt(left / daysLeft) + ' mỗi ngày cho ' + daysLeft + ' ngày còn lại</div>' : '');
      } else body = '<div class="funds-muted">Đặt mức mỗi tháng (✎) để có ngân sách tháng và ô HÔM NAY ở trang chủ.</div>';
    } else if (f.kind === 'fixed') {
      body = '<div class="funds-meta money"><span>Tháng này đã chi ' + fmt(spent) + '</span><span>+' + fmt(f.monthly) + '/tháng</span></div>';
    } else {
      body = f.target ? bar(bal / f.target * 100, 'funds-fill-other') + '<div class="funds-meta money"><span>' + Math.round(Math.max(0, bal) / f.target * 100) + '% của ' + fmt(f.target) + '</span><span>còn thiếu ' + fmt(Math.max(0, f.target - bal)) + '</span></div>'
        : '<div class="funds-muted">Chỉ nhận tiền thừa khi chốt tháng.</div>';
      if (spent) body += '<div class="funds-muted money">Tháng này đã chi ' + fmt(spent) + '</div>';
    }
    return '<div class="funds-card" style="--fund-tint:' + KIND_TINT[f.kind] + '">' +
      '<div class="funds-card-head"><span class="funds-card-icon">' + KIND_ICON[f.kind] + '</span><span class="funds-card-name">' + esc(f.name) + '</span>' +
        '<button class="acc-edit-icon-btn" data-edit="' + esc(f.id) + '" title="Sửa quỹ">✎</button></div>' +
      '<div class="funds-card-bal money' + (bal < 0 ? ' neg' : '') + '">' + fmt(bal) + '</div>' +
      body + walletChips(f) +
      (f.wallets.length ? '<button class="pill-btn secondary funds-card-spend" data-spend="' + esc(f.id) + '">+ Chi</button>'
        : '<button class="pill-btn secondary funds-card-spend" data-edit="' + esc(f.id) + '">Gắn tài khoản</button>') +
      '</div>';
  }

  function wire(root) {
    var on = function (id, fn) { var el = $(id); if (el) el.onclick = fn; };
    on('funds-start-btn', openSetup);
    on('funds-setup-btn', openSetup);
    on('funds-loose-setup', openSetup);
    on('funds-salary-btn', function () { openSalary(); });
    on('funds-spend-btn', function () { openSpend(); });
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
        '<div id="funds-modal-body"></div><div class="modal-actions"><button class="pill-btn secondary" id="funds-modal-cancel">Huỷ</button><button class="pill-btn" id="funds-modal-save"></button></div></div>';
      document.body.appendChild(ov);
      $('funds-modal-close').onclick = closeModal;
      $('funds-modal-cancel').onclick = closeModal;
    }
    $('funds-modal-title').textContent = title;
    $('funds-modal-body').innerHTML = html;
    $('funds-modal-save').textContent = saveLabel || 'Lưu';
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

  /* ---------------- ⚙ setup: the split + the list of funds ---------------- */
  function openSetup() {
    var c = cfg();
    var html = '<div class="funds-muted">Mỗi lần nhận lương, các khoản dưới đây được gợi ý trừ khỏi Nguồn trước khi chia vào quỹ.</div>' +
      '<div class="expense-field-caption">Gửi sổ tiết kiệm mỗi tháng</div>' + amountField('fs-savings', c.split.savings) +
      '<div class="expense-field-caption">Góp quỹ chung mỗi tháng (tiêu ở mục Love)</div>' + amountField('fs-love', c.split.love) +
      '<div class="expense-field-caption">Các quỹ</div><div class="funds-setup-list">' +
      c.funds.map(function (f) {
        return '<div class="funds-setup-row"><span>' + KIND_ICON[f.kind] + ' <b>' + esc(f.name) + '</b><small>' +
          (f.wallets.length ? f.wallets.map(walletName).map(esc).join(', ') : 'chưa gắn tài khoản') +
          (f.monthly && f.kind !== 'source' && f.kind !== 'other' ? ' · ' + fmt(f.monthly) + '/tháng' : '') + '</small></span>' +
          '<button class="acc-edit-icon-btn" data-fs-edit="' + esc(f.id) + '">✎</button></div>';
      }).join('') + '</div>' +
      '<button class="pill-btn secondary funds-small-btn" id="fs-add-other">＋ Thêm Quỹ khác</button>';
    var body = modal('Thiết lập quỹ', html, function () {
      var n = clone(c);
      n.split = { savings: amt('fs-savings'), love: amt('fs-love') };
      run('saveMoneyFunds', [n, expensePeriod], function () { toast('Đã lưu ✿'); });
    });
    body.querySelectorAll('[data-fs-edit]').forEach(function (b) { b.onclick = function () { openFund(fundById(b.dataset.fsEdit)); }; });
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
      var owner = fundOfWallet(w.id), mine = fundDraftChecked.indexOf(w.id) !== -1, taken = owner && owner.id !== f.id;
      return '<label class="funds-check' + (taken ? ' taken' : '') + '"><input type="checkbox" data-w="' + w.id + '"' + (mine ? ' checked' : '') + (taken ? ' disabled' : '') + '>' +
        '<span class="expense-wallet-dot" style="background:' + w.color + '"></span><span class="funds-check-name">' + esc(w.name) +
        (taken ? '<small>đang thuộc ' + esc(owner.name) + '</small>' : '') + '</span><b class="money">' + fmt(w.balance) + '</b></label>';
    }).join('') || '<div class="funds-muted">Bạn chưa có tài khoản nào. Thêm ở dưới.</div>';
    var hint = { source: 'Lương và thưởng vào đây, phần dư nằm lại làm đệm.', emergency: 'Không dùng để tiêu. Mốc đầu khoảng 3 tháng chi phí thiết yếu.',
      fixed: 'Tiền nhà, ăn uống, hoá đơn cố định. Chi chỉ cần ghi số tiền và nội dung.', personal: 'Mức mỗi tháng cũng là ngân sách tháng, ô HÔM NAY ở trang chủ tính từ quỹ này.',
      other: 'Ví dụ để dành mua một món đắt tiền. Chỉ nhận tiền thừa khi chốt tháng.' }[f.kind];
    var html = '<div class="funds-muted">' + hint + '</div>' +
      '<div class="expense-field-caption">Tên quỹ</div><input type="text" id="ff-name" class="funds-text" maxlength="40" value="' + esc(name) + '" placeholder="VD: Mua máy ảnh">' +
      (f.kind === 'emergency' || f.kind === 'fixed' || f.kind === 'personal' ? '<div class="expense-field-caption">Mỗi tháng chuyển vào</div>' + amountField('ff-monthly', monthly) : '') +
      (f.kind === 'emergency' || f.kind === 'other' ? '<div class="expense-field-caption">Mục tiêu (không bắt buộc)</div>' + amountField('ff-target', target) : '') +
      '<div class="expense-field-caption">Tài khoản của quỹ này</div><div class="funds-check-list">' + list + '</div>' +
      '<details class="funds-newacc"><summary>＋ Thêm tài khoản mới</summary>' +
        '<input type="text" id="ff-acc-name" class="funds-text" maxlength="40" placeholder="Tên ngân hàng + tên gọi, không ghi số tài khoản">' +
        '<div class="expense-field-caption">Số dư hiện tại</div>' + amountField('ff-acc-open', 0) +
        '<button class="pill-btn secondary funds-small-btn" id="ff-acc-add">Thêm tài khoản</button></details>' +
      (f.kind === 'other' && !isNew ? '<button type="button" class="expense-danger-link" id="ff-delete" style="display:block">Xoá quỹ này (tài khoản và các khoản cũ vẫn giữ nguyên)</button>' : '');
    var body = modal(isNew ? 'Thêm Quỹ khác' : 'Quỹ ' + f.name, html, function () {
      var n = clone(c), nm = $('ff-name').value.trim();
      if (!nm) { toast('Nhập tên quỹ'); return; }
      var item = { id: f.id, kind: f.kind, name: nm, wallets: fundDraftChecked.slice(), monthly: $('ff-monthly') ? amt('ff-monthly') : 0, target: $('ff-target') ? amt('ff-target') : 0 };
      var i = n.funds.findIndex(function (x) { return x.id === f.id; });
      if (i === -1) n.funds.push(item); else n.funds[i] = item;
      run('saveMoneyFunds', [n, expensePeriod], function () { toast('Đã lưu ✿'); });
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
      if (!an) { toast('Nhập tên tài khoản'); return; }
      if (/\d{6,}/.test(an.replace(/[\s.-]/g, ''))) { toast('Đừng ghi số tài khoản, chỉ cần tên gọi'); return; }
      var draft = { name: $('ff-name').value, monthly: $('ff-monthly') ? amt('ff-monthly') : monthly, target: $('ff-target') ? amt('ff-target') : target };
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
      expenseConfirm('Xoá quỹ "' + f.name + '"? Tài khoản và các khoản thu chi cũ vẫn giữ nguyên.', function () {
        var n = clone(c); n.funds = n.funds.filter(function (x) { return x.id !== f.id; });
        run('saveMoneyFunds', [n, expensePeriod]);
      });
    };
  }

  /* ---------------- Nhận lương ---------------- */
  function openSalary(presetAmount) {
    var c = cfg(), src = fundBy('source');
    if (!c.saved || !src || !src.wallets.length) { toast('Gắn tài khoản cho Nguồn trước'); openFund(src || fundBy('source')); return; }
    var rows = '', targets = c.funds.filter(function (f) { return f.kind === 'emergency' || f.kind === 'fixed' || f.kind === 'personal'; });
    rows += splitRow('sv', 'Gửi sổ tiết kiệm', c.split.savings, '');
    rows += splitRow('lv', 'Góp quỹ chung', c.split.love, '');
    targets.forEach(function (f) {
      rows += splitRow('f-' + f.id, KIND_ICON[f.kind] + ' ' + f.name, f.wallets.length ? f.monthly : 0,
        f.wallets.length ? (f.wallets.length > 1 ? '<select class="expense-modal-select funds-split-wallet" id="fsw-' + esc(f.id) + '">' + walletOptions(f) + '</select>' : '<small>→ ' + esc(walletName(f.wallets[0])) + '</small>')
          : '<small>chưa gắn tài khoản</small>', !f.wallets.length);
    });
    var html = '<div class="expense-field-caption">Số tiền nhận</div>' + amountField('fsal-amount', presetAmount || 0) +
      '<div class="expense-field-caption">Vào tài khoản Nguồn</div><select class="expense-modal-select" id="fsal-wallet">' + walletOptions(src, src.wallets[0]) + '</select>' +
      '<div class="expense-field-caption">Ngày</div><input type="date" id="fsal-date" value="' + defDate() + '">' +
      '<div class="expense-field-caption">Ghi chú</div><input type="text" id="fsal-note" class="funds-text" maxlength="80" placeholder="VD: Lương tháng ' + Number((defDate()).slice(5, 7)) + '">' +
      '<div class="expense-field-caption">Chia ngay (bỏ tick nếu chưa chia)</div><div class="funds-split">' + rows + '</div>' +
      '<div class="funds-split-left money" id="fsal-left"></div>';
    var body = modal('Nhận lương', html, function () {
      var amount = amt('fsal-amount');
      if (!amount) { toast('Nhập số tiền'); return; }
      var on = function (k) { var cb = $('fsc-' + k); return cb && cb.checked ? amt('fsa-' + k) : 0; };
      var moves = [];
      targets.forEach(function (f) {
        var a = on('f-' + f.id); if (!a) return;
        var sel = $('fsw-' + f.id);
        moves.push({ to: sel ? Number(sel.value) : f.wallets[0], amount: a });
      });
      var p = { amount: amount, walletId: Number($('fsal-wallet').value), date: $('fsal-date').value, source: $('fsal-note').value.trim(), savings: on('sv'), love: on('lv'), moves: moves };
      run('receiveMoneySalary', [p], function () { coinDrop = true; toast('Đã nhận và chia ✿'); });
    }, 'Nhận và chia');
    var recalc = function () {
      var left = amt('fsal-amount');
      body.querySelectorAll('.funds-split-row').forEach(function (r) {
        var cb = r.querySelector('input[type=checkbox]'), a = r.querySelector('.expense-amount-field');
        if (cb.checked) left -= expenseAmountInputValue(a);
      });
      var el = $('fsal-left');
      el.textContent = 'Còn lại ở Nguồn: ' + fmt(left);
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

  /* ---------------- + Chi from a fund ---------------- */
  function openSpend(fundId) {
    var c = cfg();
    var usable = c.funds.filter(function (f) { return f.wallets.length; });
    if (!c.saved || !usable.length) { toast('Gắn tài khoản cho quỹ trước'); openSetup(); return; }
    var pick = (fundId && fundById(fundId)) || fundBy('personal');
    if (!pick || !pick.wallets.length) pick = usable[0];
    var cats = (expenseData.categories || []).map(function (ct) { return '<option value="' + ct.id + '">' + esc(ct.name) + '</option>'; }).join('');
    var html = '<div class="expense-field-caption">Chi từ quỹ</div><select class="expense-modal-select" id="fsp-fund">' +
        usable.map(function (f) { return '<option value="' + esc(f.id) + '"' + (f.id === pick.id ? ' selected' : '') + '>' + esc(f.name) + '</option>'; }).join('') + '</select>' +
      '<div class="funds-warn" id="fsp-warn" style="display:none">Quỹ khẩn cấp chỉ dùng khi thật cần nhé.</div>' +
      '<div class="expense-field-caption">Tài khoản</div><select class="expense-modal-select" id="fsp-wallet"></select>' +
      '<div class="expense-field-caption">Số tiền</div>' + amountField('fsp-amount', 0) +
      '<div id="fsp-cat-wrap"><div class="expense-field-caption">Danh mục</div><select class="expense-modal-select" id="fsp-cat"><option value="">Chi cho cá nhân (chung)</option>' + cats + '</select></div>' +
      '<div class="expense-field-caption">Nội dung</div><input type="text" id="fsp-note" class="funds-text" maxlength="200" placeholder="VD: tiền điện tháng 1">' +
      '<div class="expense-field-caption">Ngày</div><input type="date" id="fsp-date" value="' + defDate() + '">';
    var body = modal('+ Chi', html, function () {
      var a = amt('fsp-amount');
      if (!a) { toast('Nhập số tiền'); return; }
      var f = fundById($('fsp-fund').value);
      var p = { fundId: f.id, walletId: Number($('fsp-wallet').value), amount: a, note: $('fsp-note').value.trim(), date: $('fsp-date').value,
        categoryId: f.kind === 'personal' ? Number($('fsp-cat').value) || null : null, period: expensePeriod };
      run('addMoneyFundSpend', [p], function () { toast('Đã ghi ✿'); });
    }, 'Ghi khoản chi');
    var sync = function () {
      var f = fundById($('fsp-fund').value);
      $('fsp-wallet').innerHTML = walletOptions(f, expenseLastWallet && inFund(f, expenseLastWallet) ? expenseLastWallet : f.wallets[0]);
      $('fsp-cat-wrap').style.display = f.kind === 'personal' ? '' : 'none';
      $('fsp-warn').style.display = f.kind === 'emergency' ? '' : 'none';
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
      modal('Chốt tháng', '<div class="funds-muted">Tiền thừa của quỹ Nhà và cố định và Chi cho cá nhân sẽ chuyển sang một Quỹ khác. Bạn chưa có Quỹ khác nào có tài khoản, hãy thêm một quỹ trước.</div>',
        function () { closeModal(); openFund(null); }, 'Thêm Quỹ khác');
      return;
    }
    var rows = '';
    c.funds.filter(function (f) { return f.kind === 'fixed' || f.kind === 'personal'; }).forEach(function (f) {
      f.wallets.forEach(function (w) {
        var b = walletBal(w);
        rows += '<div class="funds-split-row"><label class="funds-split-label"><input type="checkbox" data-from="' + w + '"' + (b > 0 ? ' checked' : '') + '> ' + esc(f.name) + ' · ' + esc(walletName(w)) + '</label>' +
          '<input type="text" class="expense-amount-field funds-split-amt" data-amt="' + w + '" inputmode="numeric" placeholder="0" value="' + (b > 0 ? formatThousands(Math.round(b)) : '') + '">' +
          '<div class="funds-split-extra"><small class="money">số dư ' + fmt(b) + '</small></div></div>';
      });
    });
    var dest = others.map(function (f) {
      return '<optgroup label="' + esc(f.name) + '">' + walletOptions(f) + '</optgroup>';
    }).join('');
    var last = isNow() ? expenseTodayStr() : expensePeriod + '-' + String(expenseLastDay(expensePeriod)).padStart(2, '0');
    var html = '<div class="funds-muted">Số dư hiện tại của từng tài khoản được gợi ý sẵn, sửa được nếu còn khoản sắp phải trả.</div>' +
      '<div class="funds-split">' + (rows || '<div class="funds-muted">Chưa có tài khoản nào trong 2 quỹ này.</div>') + '</div>' +
      '<div class="expense-field-caption">Chuyển sang</div><select class="expense-modal-select" id="fcl-to">' + dest + '</select>' +
      '<div class="expense-field-caption">Ngày</div><input type="date" id="fcl-date" value="' + last + '">' +
      '<div class="funds-split-left money" id="fcl-total"></div>';
    var body = modal('Chốt tháng ' + expensePeriod.slice(5, 7) + '/' + expensePeriod.slice(0, 4), html, function () {
      var moves = [];
      body.querySelectorAll('input[data-from]').forEach(function (cb) {
        if (!cb.checked) return;
        var a = expenseAmountInputValue(body.querySelector('input[data-amt="' + cb.dataset.from + '"]'));
        if (a > 0) moves.push({ from: Number(cb.dataset.from), amount: a });
      });
      run('closeMoneyMonth', [{ period: expensePeriod, to: Number($('fcl-to').value), date: $('fcl-date').value, moves: moves }], function () { toast('Đã chốt tháng ✿'); });
    }, 'Chuyển và chốt');
    var recalc = function () {
      var t = 0;
      body.querySelectorAll('input[data-from]').forEach(function (cb) {
        if (cb.checked) t += expenseAmountInputValue(body.querySelector('input[data-amt="' + cb.dataset.from + '"]'));
      });
      $('fcl-total').textContent = 'Tổng chuyển: ' + fmt(t);
    };
    body.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', recalc); i.addEventListener('change', recalc); });
    recalc();
  }

  /* ---------------- hooks for app.js / home.js ---------------- */
  window.fundsRender = render;
  window.fundsActive = function () { var c = cfg(); return !!(c.saved && c.funds.some(function (f) { return f.wallets.length; })); };
  window.fundsOpenSpend = openSpend;
  window.fundsOpenSalary = openSalary;
})();
