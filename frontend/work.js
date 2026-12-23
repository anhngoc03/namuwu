/* ------------------------------------------------------------------
 * work.js — Personal › Work: a scored to-do list (12/2026).
 *   Left: work groups (All + each group). Right: the to-do list of the picked group.
 *   Each to-do has a deadline (→ urgency 1–5, worked out from days left), a
 *   difficulty (1–5, picked) and, for bigger tasks only, an impact (Lớn ×1.5,
 *   Rất lớn ×2). Score = urgency × difficulty (× impact), rounded; the list sorts itself
 *   by score. Ticking a to-do strikes it through and moves it to the bottom;
 *   ticked to-dos are removed by the server 3 days later. The "?" button shows
 *   the scoring table. Rows, checkbox, strike-through, confetti and coins are the
 *   same as the Home to-do list styles (style.css .todo-*).
 *   The Home page "TO DO LIST" shows these same to-dos (all groups) once logged in.
 *   A group with "Has Posts" also gets a Posts tab (posts.js reads workTab / workJob).
 * Server side: functions/api.js (getWorkData, saveWorkTodo, setWorkTaskStatus,
 * deleteWorkTask, clearOldWorkTasks, saveWorkGroup, deleteWorkGroup).
 * Tables: supabase/work.sql + supabase/work_todo.sql (adds work_tasks.difficulty + impact).
 * ------------------------------------------------------------------ */
var workData = { groups: [], tasks: [], ready: true, today: '', now: '' };
var workLoaded_ = false;
var workTab = 'list';                 // 'list' | 'posts'  (posts.js checks this)
var workJob = '';                     // picked group id ('' = all)  (posts.js reads this)
try { workJob = localStorage.getItem('henlo_work_job') || ''; } catch (e) {}
var workEditingGroupId = null;

// The same list is drawn in two places: the Work page and the Home page.
var WT_CTX = {
  work: { box: 'wt-list', job: function () { return workJob; }, editing: null, diff: 3, impact: null },
  home: { box: 'home-todo-list', job: function () { return ''; }, editing: null, diff: 3, impact: null }
};
var wtSaving_ = false;
var wtPending_ = 0;                   // tick requests still waiting for the server
var wtMoveTimer_ = null;
var WT_DONE_KEEP_MS = 3 * 24 * 3600 * 1000;
var WT_DIFF_NAMES = { 1: '~15 phút', 2: '1–2 giờ', 3: 'nửa ngày–1 ngày', 4: '2–3 ngày', 5: 'vài ngày / chờ người khác' };
var WT_IMPACTS = [{ v: null, label: 'Thường' }, { v: 4, label: 'Lớn ×1,5' }, { v: 5, label: 'Rất lớn ×2' }];

function wtUnlocked_() { return typeof personalUnlocked === 'undefined' || personalUnlocked; }
function wtWorkOpen_() { var v = document.getElementById('work-view'); return !!v && v.style.display === 'block'; }

/* ---------- loading ---------- */
function openWork() {
  showView('work-view');
  workLoad();
}
function workLoad() {
  showLoading();
  google.script.run
    .withSuccessHandler(function (d) { hideLoading(); workApply(d, true); })
    .withFailureHandler(workFail_)
    .getWorkData();
}
function workFail_(err) {
  hideLoading();
  wtSaving_ = false;
  var msg = (err && err.message) || String(err);
  if (/impact|difficulty/.test(msg)) toast('Chạy supabase/work_todo.sql trong Supabase trước đã ✿');
  else if (/work_tasks|work_groups|does not exist|42P01/.test(msg)) toast('Work isn\'t set up yet — run supabase/work.sql in Supabase');
  else toast('Error: ' + msg);
}
function workRun_(fn) {     // google.script.run with the standard handlers
  showLoading();
  return google.script.run
    .withSuccessHandler(function (d) { hideLoading(); wtSaving_ = false; workApply(d, false); })
    .withFailureHandler(workFail_)[fn];
}
// New data → redraw the Work page (fresh after opening it) and the Home list.
function workApply(d, fresh) {
  workData = d || workData;
  workLoaded_ = true;
  if (workJob && !workJobGroup()) workSetJob_('');
  wtRenderSide_();
  wtRenderHead_();
  if (workTab === 'posts') { if (typeof postsShow === 'function') postsShow(); }
  else wtRender(WT_CTX.work, fresh ? 'fresh' : 'flip');
  wtRender(WT_CTX.home, 'flip');
}
function workJobGroup() { return workData.groups.find(function (g) { return String(g.id) === String(workJob); }) || null; }
function workSetJob_(id) {
  workJob = id ? String(id) : '';
  try { localStorage.setItem('henlo_work_job', workJob); } catch (e) {}
}

/* ---------- Home page list (called from app.js / home.js) ---------- */
function wtHomeLoad(then) {
  WT_CTX.home.editing = null;
  if (!wtUnlocked_()) { wtRender(WT_CTX.home, 'fresh'); return; }
  google.script.run
    .withSuccessHandler(function (d) {
      workData = d || workData;
      workLoaded_ = true;
      wtRender(WT_CTX.home, 'fresh');
      if (then) then();
    })
    .withFailureHandler(function (err) {
      var box = document.getElementById('home-todo-list');
      if (box) box.innerHTML = '<div class="empty-state"><span class="empty-icon">✿</span>Chưa tải được việc, thử lại sau nhé</div>';
      if (!/Unauthorized/.test((err && err.message) || '')) toast('Error: ' + ((err && err.message) || err));
    })
    .getWorkData();
}
function wtHomeAdd() {
  if (!workLoaded_) { wtHomeLoad(function () { wtOpenAdd(WT_CTX.home); }); return; }
  wtOpenAdd(WT_CTX.home);
}

/* ---------- scoring ---------- */
function wtToday_() { return workData.today || expenseTodayStr(); }
function wtDaysLeft_(due) {     // whole days from today to the deadline (negative = late)
  if (!due) return null;
  return Math.round((Date.parse(due + 'T00:00:00Z') - Date.parse(wtToday_() + 'T00:00:00Z')) / 86400000);
}
function wtUrgency(t) {
  var d = wtDaysLeft_(t.due);
  if (d === null) return 1;
  if (d <= 0) return 5;
  if (d <= 2) return 4;
  if (d <= 7) return 3;
  if (d <= 14) return 2;
  return 1;
}
// rows from the first version (impact 1–5, no difficulty) count as difficulty 3
function wtIsNew_(t) { return (t.difficulty !== null && t.difficulty !== undefined) || (t.impact !== null && t.impact !== undefined); }
function wtDiff_(t) { return t.difficulty || 3; }
function wtMult_(t) { return t.impact === 5 ? 2 : t.impact === 4 ? 1.5 : 1; }
function wtScore(t) { return Math.round(wtUrgency(t) * wtDiff_(t) * wtMult_(t)); }
function wtBand_(s) { return s >= 15 ? 'b-now' : s >= 8 ? 'b-plan' : s >= 4 ? 'b-fit' : 'b-later'; }
function wtIsDone_(t) { return t.status === 'done'; }
function wtFind_(id) { return workData.tasks.find(function (x) { return String(x.id) === String(id); }) || null; }

// To-dos of a group ('' = all), open ones by score, ticked ones at the bottom
// (the one ticked last is the lowest). Old-Work rows (no difficulty / impact) aren't shown.
function wtTasks_(job) {
  var now = Date.now();
  var list = workData.tasks.filter(function (t) {
    if (!wtIsNew_(t)) return false;
    if (job && String(t.groupId) !== job) return false;
    if (wtIsDone_(t) && t.doneAt && now - Date.parse(t.doneAt) > WT_DONE_KEEP_MS) return false;
    return true;
  });
  var open = list.filter(function (t) { return !wtIsDone_(t); }).sort(function (a, b) {
    var sa = wtScore(a), sb = wtScore(b);
    if (sa !== sb) return sb - sa;
    var da = a.due || '9999-99-99', db = b.due || '9999-99-99';
    if (da !== db) return da < db ? -1 : 1;
    if (wtMult_(a) !== wtMult_(b)) return wtMult_(b) - wtMult_(a);
    if (wtDiff_(a) !== wtDiff_(b)) return wtDiff_(b) - wtDiff_(a);
    return a.id - b.id;
  });
  var done = list.filter(wtIsDone_).sort(function (a, b) {
    return String(a.doneAt || '').localeCompare(String(b.doneAt || '')) || a.id - b.id;
  });
  return { open: open, done: done };
}
function wtOldCount_() {
  return workData.tasks.filter(function (t) { return !wtIsNew_(t); }).length;
}

/* ---------- small helpers ---------- */
function wtFmtDue_(d) {
  if (!d) return '';
  var p = d.split('-');
  return p[2] + '/' + p[1] + (p[0] !== wtToday_().slice(0, 4) ? '/' + p[0].slice(2) : '');
}
function wtDueText_(t) {
  var d = wtDaysLeft_(t.due);
  if (d === null) return 'không hạn';
  if (d < 0) return 'quá hạn ' + (-d) + ' ngày';
  if (d === 0) return 'hạn hôm nay';
  return 'còn ' + d + ' ngày';
}
function wtGroupName_(id) {
  var g = workData.groups.find(function (x) { return x.id === id; });
  return g ? g.name : '';
}

/* ---------- Work page, left: groups ---------- */
function wtRenderSide_() {
  var box = document.getElementById('wt-groups');
  if (!box) return;
  box.innerHTML = '';
  var openCount = function (gid) {
    return workData.tasks.filter(function (t) {
      return wtIsNew_(t) && !wtIsDone_(t) && (gid === '' || String(t.groupId) === String(gid));
    }).length;
  };
  var row = function (label, id, g) {
    var b = document.createElement('div');
    b.className = 'wt-group' + (String(id) === workJob ? ' active' : '');
    b.innerHTML = '<span class="wt-group-name">' + icdEscape(label) + '</span>' +
      (g && g.hasPosts ? '<span class="wt-group-tag">Posts</span>' : '') +
      '<span class="wt-group-n">' + openCount(id) + '</span>' +
      (g ? '<button type="button" class="wt-group-edit" title="Sửa nhóm">✎</button>' : '');
    b.onclick = function (e) {
      if (e.target.closest('.wt-group-edit')) { workOpenGroup(g); return; }
      if (String(id) === workJob) return;
      WT_CTX.work.editing = null;
      workSetJob_(id);
      wtRenderSide_();
      wtRenderHead_();
      if (workTab === 'posts') { if (typeof postsShow === 'function') postsShow(); }
      else wtRender(WT_CTX.work, 'fresh');
    };
    box.appendChild(b);
  };
  row('Tất cả', '', null);
  workData.groups.forEach(function (g) { row(g.name, g.id, g); });
}

/* ---------- Work page, right: header, tabs, setup notes ---------- */
function wtRenderHead_() {
  var g = workJobGroup();
  document.getElementById('wt-title').textContent = g ? g.name.toUpperCase() : 'TO DO LIST';
  var hasPosts = !!(g && g.hasPosts);
  document.getElementById('wt-tabs').style.display = hasPosts ? '' : 'none';
  if (!hasPosts && workTab === 'posts') workSetTab('list');
  document.getElementById('wt-add-btn').style.display = workTab === 'posts' ? 'none' : '';

  var setup = document.getElementById('wt-setup');
  if (!workData.ready) {
    setup.style.display = '';
    setup.innerHTML = '<b>Còn 1 bước để bật to-do list mới ✿</b>' +
      '<p>Mở Supabase → SQL Editor, dán dòng dưới, bấm Run rồi tải lại trang này.</p>' +
      '<code id="wt-setup-sql">alter table public.work_tasks add column if not exists impact smallint check (impact is null or impact between 1 and 5);\nalter table public.work_tasks add column if not exists difficulty smallint check (difficulty is null or difficulty between 1 and 5);</code>' +
      '<button type="button" class="pill-btn secondary" id="wt-setup-copy">Copy</button>';
    document.getElementById('wt-setup-copy').onclick = function () {
      var txt = document.getElementById('wt-setup-sql').textContent;
      try { navigator.clipboard.writeText(txt).then(function () { toast('Copied'); }); } catch (e) { toast('Copy tay giúp mình nhé'); }
    };
  } else setup.style.display = 'none';

  var old = document.getElementById('wt-old');
  var n = workData.ready ? wtOldCount_() : 0;
  if (n) {
    old.style.display = '';
    old.innerHTML = '<span>Còn <b>' + n + '</b> việc từ bản Work cũ đang ẩn.</span>' +
      '<button type="button" class="pill-btn secondary" id="wt-old-clear">Xoá hết</button>';
    document.getElementById('wt-old-clear').onclick = function () {
      expenseConfirm('Xoá hẳn ' + n + ' việc cũ? Xoá rồi không lấy lại được.', function () { workRun_('clearOldWorkTasks')(); });
    };
  } else old.style.display = 'none';
}
function workSetTab(tab) {
  workTab = tab;
  document.querySelectorAll('.wt-tab').forEach(function (b) { b.classList.toggle('active', b.dataset.wtab === tab); });
  document.querySelectorAll('#work-view .work-panel').forEach(function (p) {
    p.style.display = p.dataset.wpanel === tab ? '' : 'none';
    if (p.dataset.wpanel === tab) animIn(p);
  });
  document.getElementById('wt-add-btn').style.display = tab === 'posts' ? 'none' : '';
  if (tab === 'posts') { if (typeof postsShow === 'function') postsShow(); }
  else { WT_CTX.work.editing = null; wtRender(WT_CTX.work, 'fresh'); }
}

/* ---------- the list (Work page or Home) ----------
 * 'fresh' rebuilds every row (each one plays the to-do entrance animation);
 * 'flip' keeps the rows already on screen, updates what changed, adds/removes rows
 * and slides the moved ones to their new place. */
function wtRowSig_(ctx, t, editing) {
  return editing ? 'edit' : [t.title, t.due, t.impact, t.difficulty, t.groupId, t.status, wtUrgency(t), ctx.job() ? 1 : 0, wtGroupName_(t.groupId)].join('|');
}
function wtBuildRow_(ctx, t, editing) {
  var el = document.createElement('div');
  // once its entrance has played, a row never replays it when it is moved
  el.addEventListener('animationend', function () { el.classList.add('wt-settled'); });
  wtFillRow_(ctx, el, t, editing);
  return el;
}
function wtFillRow_(ctx, el, t, editing) {
  var isDone = t && wtIsDone_(t);
  el.className = 'todo-item wt-item' + (isDone ? ' checked' : '') + (editing ? ' editing' : '') +
    (el.classList.contains('wt-settled') ? ' wt-settled' : '');
  el.dataset.key = t ? String(t.id) : 'new';
  el.dataset.sig = t ? wtRowSig_(ctx, t, editing) : 'edit';
  if (editing) { wtFillEditRow_(ctx, el, t); return; }
  var s = wtScore(t), u = wtUrgency(t), dl = wtDaysLeft_(t.due);
  var meta = [];
  if (!ctx.job() && t.groupId && wtGroupName_(t.groupId)) meta.push('<span class="wt-chip">' + icdEscape(wtGroupName_(t.groupId)) + '</span>');
  if (wtMult_(t) > 1) meta.push('<span class="wt-big">' + (t.impact === 5 ? 'Tác động rất lớn' : 'Tác động lớn') + '</span>');
  if (!isDone) meta.push('<span class="wt-when' + (dl !== null && dl < 0 ? ' over' : '') + '">' + wtDueText_(t) + '</span>');
  el.innerHTML =
    '<div class="todo-check' + (isDone ? ' checked' : '') + '" title="Đánh dấu hoàn thành"></div>' +
    '<div class="wt-body"><span class="todo-content-text">' + icdEscape(t.title) + '</span>' +
      (meta.length ? '<div class="wt-meta">' + meta.join('') + '</div>' : '') + '</div>' +
    (t.due ? '<span class="todo-deadline' + (!isDone && dl < 0 ? ' wt-over' : '') + '">' + wtFmtDue_(t.due) + '</span>' : '') +
    '<span class="wt-score ' + wtBand_(s) + '" title="Gấp ' + u + ' × Khó ' + wtDiff_(t) + (wtMult_(t) > 1 ? ' × ' + String(wtMult_(t)).replace('.', ',') : '') + '">' + s + '</span>' +
    '<button class="todo-edit-btn acc-edit-icon-btn" title="Edit">✎</button>';
  var id = t.id;
  el.querySelector('.todo-check').onclick = function () { wtToggle(ctx, id, el); };
  el.querySelector('.todo-edit-btn').onclick = function () { wtOpenEdit(ctx, id); };
}
function wtFillEditRow_(ctx, el, t) {
  ctx.diff = t ? wtDiff_(t) : (ctx.diff || 3);
  ctx.impact = t ? (wtMult_(t) > 1 ? t.impact : null) : ctx.impact;
  var gOpts = '';
  if (workData.groups.length) {
    var cur = t ? String(t.groupId || '') : ctx.job();
    gOpts = '<select class="wt-group-input" title="Nhóm"><option value="">Không nhóm</option>' +
      workData.groups.map(function (g) {
        return '<option value="' + g.id + '"' + (String(g.id) === cur ? ' selected' : '') + '>' + icdEscape(g.name) + '</option>';
      }).join('') + '</select>';
  }
  var picks = [1, 2, 3, 4, 5].map(function (n) {
    return '<button type="button" data-i="' + n + '" title="' + WT_DIFF_NAMES[n] + '">' + n + '</button>';
  }).join('');
  var imps = WT_IMPACTS.map(function (o, i) {
    return '<button type="button" data-k="' + i + '">' + o.label + '</button>';
  }).join('');
  el.innerHTML =
    '<div class="todo-edit-row">' +
      '<input type="text" class="todo-content-input" placeholder="Nhập việc cần làm..." maxlength="200" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">' +
      '<input type="date" class="todo-deadline-input" title="Hạn chót">' +
      gOpts +
      '<div class="wt-impact-row"><span class="wt-impact-cap">Độ khó</span>' +
        '<div class="wt-impact-pick">' + picks + '</div><span class="wt-impact-name"></span></div>' +
      '<div class="wt-impact-row wt-imp-row"><span class="wt-impact-cap">Tác động</span>' +
        '<div class="wt-imp-pick">' + imps + '</div></div>' +
      (t ? '<button class="todo-cancel-btn wt-del-btn" title="Xoá việc này">🗑</button>' : '') +
      '<button class="todo-cancel-btn wt-x-btn" title="Huỷ">✕</button>' +
      '<button class="todo-save-btn pill-btn">Save</button>' +
    '</div>';
  el.querySelector('.todo-content-input').value = t ? t.title : '';
  el.querySelector('.todo-deadline-input').value = t ? t.due : '';
  var paint = function () {
    el.querySelectorAll('.wt-impact-pick button').forEach(function (b) {
      b.classList.toggle('active', Number(b.dataset.i) === ctx.diff);
    });
    el.querySelector('.wt-impact-name').textContent = WT_DIFF_NAMES[ctx.diff];
    el.querySelectorAll('.wt-imp-pick button').forEach(function (b) {
      b.classList.toggle('active', WT_IMPACTS[Number(b.dataset.k)].v === ctx.impact);
    });
  };
  el.querySelectorAll('.wt-impact-pick button').forEach(function (b) {
    b.onclick = function () { ctx.diff = Number(b.dataset.i); paint(); buzz(6); };
  });
  el.querySelectorAll('.wt-imp-pick button').forEach(function (b) {
    b.onclick = function () { ctx.impact = WT_IMPACTS[Number(b.dataset.k)].v; paint(); buzz(6); };
  });
  paint();
  el.querySelector('.todo-save-btn').onclick = function () { wtSave(ctx, t ? t.id : null); };
  el.querySelector('.wt-x-btn').onclick = function () { wtCancelEdit(ctx); };
  var del = el.querySelector('.wt-del-btn');
  if (del) del.onclick = function () {
    var id = t.id;
    expenseConfirm('Xoá việc này?', function () { ctx.editing = null; workRun_('deleteWorkTask')(id); });
  };
}

function wtRender(ctx, mode) {
  var box = document.getElementById(ctx.box);
  if (!box) return;
  if (ctx === WT_CTX.home && !wtUnlocked_()) {
    box.innerHTML = '<div class="empty-state"><span class="empty-icon">✿</span>Đăng nhập để xem việc cần làm ✿</div>';
    return;
  }
  if (ctx === WT_CTX.home && !workLoaded_) return;
  var parts = wtTasks_(ctx.job());
  var order = [];   // rows in screen order, plus the "done" divider
  if (ctx.editing === 'new') order.push({ key: 'new', t: null, editing: true });
  parts.open.forEach(function (t) { order.push({ key: String(t.id), t: t, editing: String(ctx.editing) === String(t.id) }); });
  if (parts.done.length) {
    order.push({ key: 'divider' });
    parts.done.forEach(function (t) { order.push({ key: String(t.id), t: t, editing: String(ctx.editing) === String(t.id) }); });
  }

  if (!order.length) {
    var msg = workData.ready ? 'Chưa có việc nào cả, thêm mới thôi!'
      : (ctx === WT_CTX.home ? 'Mở Work để bật to-do list mới ✿' : 'Làm xong bước ở trên là thêm việc được ngay ✿');
    box.innerHTML = '<div class="empty-state"><span class="empty-icon">✿</span>' + msg + '</div>';
    return;
  }
  if (mode === 'fresh' || box.querySelector('.empty-state')) box.innerHTML = '';

  // where every row is now (for the slide), and which rows already exist
  var existing = {}, before = {};
  Array.prototype.forEach.call(box.children, function (el) {
    if (!el.dataset.key) return;
    existing[el.dataset.key] = el;
    before[el.dataset.key] = el.getBoundingClientRect().top;
  });
  var keep = {};
  order.forEach(function (o, i) {
    var el = existing[o.key];
    if (o.key === 'divider') {
      if (!el) {
        el = document.createElement('div');
        el.className = 'wt-divider';
        el.dataset.key = 'divider';
        el.textContent = 'Đã xong · tự xoá sau 3 ngày';
      }
    } else if (!el) {
      el = wtBuildRow_(ctx, o.t, o.editing);
    } else if (el.dataset.sig !== (o.t ? wtRowSig_(ctx, o.t, o.editing) : 'edit')) {
      wtFillRow_(ctx, el, o.t, o.editing);
    }
    keep[o.key] = true;
    if (box.children[i] !== el) box.insertBefore(el, box.children[i] || null);
  });
  Object.keys(existing).forEach(function (k) { if (!keep[k]) existing[k].remove(); });

  // FLIP: slide every row that moved from its old place to the new one
  if (mode === 'flip' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Array.prototype.forEach.call(box.children, function (el) {
      var k = el.dataset.key;
      if (!(k in before)) return;
      var dy = before[k] - el.getBoundingClientRect().top;
      if (!dy) return;
      el.style.transition = 'none';
      el.style.transform = 'translateY(' + dy + 'px)';
      void el.offsetWidth;
      el.style.transition = 'transform .45s var(--ease-soft)';
      el.style.transform = '';
      var clean = function () { el.style.transition = ''; el.removeEventListener('transitionend', clean); };
      el.addEventListener('transitionend', clean);
    });
  }
}
function wtRenderLists_() {
  wtRender(WT_CTX.work, 'flip');
  wtRender(WT_CTX.home, 'flip');
  wtRenderSide_();
}

/* ---------- tick ---------- */
function wtToggle(ctx, id, el) {
  if (ctx.editing !== null) { toast('Lưu dòng đang sửa trước đã ✿'); return; }
  var t = wtFind_(id);
  if (!t) return;
  var next = !wtIsDone_(t);
  var prevDoneAt = t.doneAt;
  t.status = next ? 'done' : 'todo';
  t.doneAt = next ? new Date().toISOString() : null;
  // only this row flips in place first (strike-through + tick animate)
  el.classList.toggle('checked', next);
  var box = el.querySelector('.todo-check');
  if (box) box.classList.toggle('checked', next);

  if (next) {
    var left = wtTasks_(ctx.job()).open.length;
    var r = box ? box.getBoundingClientRect() : null;
    if (window.NamuCoins) NamuCoins.reward('work:' + t.id);
    if (!left) confetti(null, null, 70);
    else { buzz(10); confetti(r ? r.left + r.width / 2 : null, r ? r.top + r.height / 2 : null, 34); }
  }
  // let the strike-through finish, then slide the row to its new place
  clearTimeout(wtMoveTimer_);
  wtMoveTimer_ = setTimeout(wtRenderLists_, 650);

  wtPending_++;
  google.script.run
    .withSuccessHandler(function (d) {
      wtPending_--;
      if (wtPending_ !== 0 || WT_CTX.work.editing !== null || WT_CTX.home.editing !== null || !d || !d.tasks) return;
      workData = d;
      clearTimeout(wtMoveTimer_);
      wtMoveTimer_ = setTimeout(wtRenderLists_, 250);
    })
    .withFailureHandler(function (err) {
      wtPending_--;
      t.status = next ? 'todo' : 'done';
      t.doneAt = prevDoneAt;
      wtRenderLists_();
      toast('Error: ' + ((err && err.message) || err));
    })
    .setWorkTaskStatus(t.id, t.status);
}

/* ---------- add / edit ---------- */
function wtFocusEdit_(ctx) {
  var input = document.querySelector('#' + ctx.box + ' .todo-item.editing .todo-content-input');
  if (input) input.focus();
}
function wtOpenAdd(ctx) {
  if (!workData.ready) { toast(ctx === WT_CTX.home ? 'Mở Work để bật to-do list mới trước đã ✿' : 'Làm bước ở trên trước đã ✿'); return; }
  if (ctx.editing !== null) { toast('Lưu dòng đang sửa trước đã ✿'); return; }
  ctx.editing = 'new';
  ctx.diff = 3;
  ctx.impact = null;
  wtRender(ctx, 'flip');
  wtFocusEdit_(ctx);
}
function wtOpenEdit(ctx, id) {
  if (ctx.editing !== null) { toast('Lưu dòng đang sửa trước đã ✿'); return; }
  ctx.editing = id;
  wtRender(ctx, 'flip');
  wtFocusEdit_(ctx);
}
function wtCancelEdit(ctx) {
  ctx.editing = null;
  wtRender(ctx, 'flip');
}
function wtSave(ctx, id) {
  if (wtSaving_) return;     // Enter (enter-confirm.js) and the button can both fire
  var el = document.querySelector('#' + ctx.box + ' .todo-item.editing');
  if (!el) return;
  var title = el.querySelector('.todo-content-input').value.trim();
  if (!title) { toast('Nhập nội dung việc cần làm đã ✿'); return; }
  var t = id ? wtFind_(id) : null;
  var gSel = el.querySelector('.wt-group-input');
  var item = {
    id: id || null,
    title: title,
    due: el.querySelector('.todo-deadline-input').value,
    difficulty: ctx.diff,
    impact: ctx.impact,
    groupId: gSel ? (gSel.value || null) : (t ? t.groupId : (ctx.job() || null))
  };
  wtSaving_ = true;
  ctx.editing = null;
  workRun_('saveWorkTodo')(item);
}

/* ---------- group popup ---------- */
function workOpenGroup(g) {
  workEditingGroupId = g ? g.id : null;
  document.getElementById('work-group-modal-title').textContent = g ? 'Sửa nhóm' : 'Nhóm mới';
  document.getElementById('work-group-name').value = g ? g.name : '';
  document.getElementById('work-group-posts').checked = !!(g && g.hasPosts);
  document.getElementById('work-group-delete').style.display = g ? '' : 'none';
  document.getElementById('work-group-modal').classList.add('active');
  setTimeout(function () { document.getElementById('work-group-name').focus(); }, 60);
}
function workSaveGroup() {
  var name = document.getElementById('work-group-name').value.trim();
  if (!name) { toast('Đặt tên nhóm đã ✿'); return; }
  document.getElementById('work-group-modal').classList.remove('active');
  workRun_('saveWorkGroup')(workEditingGroupId, name, document.getElementById('work-group-posts').checked);
}
function workDeleteGroup() {
  var id = workEditingGroupId;
  var g = workData.groups.find(function (x) { return x.id === id; });
  if (!g) return;
  expenseConfirm('Xoá nhóm "' + g.name + '"? Việc trong nhóm vẫn giữ, chỉ không còn nhóm.', function () {
    document.getElementById('work-group-modal').classList.remove('active');
    if (String(id) === workJob) workSetJob_('');
    workRun_('deleteWorkGroup')(id);
  });
}

/* ---------- wiring ---------- */
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('wt-add-btn').onclick = function () { wtOpenAdd(WT_CTX.work); };
  document.getElementById('wt-group-add').onclick = function () { workOpenGroup(null); };
  document.querySelectorAll('.wt-tab').forEach(function (b) { b.onclick = function () { workSetTab(b.dataset.wtab); }; });
  document.getElementById('wt-help-btn').onclick = function () { document.getElementById('wt-help-modal').classList.add('active'); };
  document.getElementById('wt-help-close').onclick = function () { document.getElementById('wt-help-modal').classList.remove('active'); };
  document.getElementById('wt-help-modal').addEventListener('click', function (e) {
    if (e.target === this) this.classList.remove('active');
  });

  document.getElementById('work-group-close').onclick = function () { document.getElementById('work-group-modal').classList.remove('active'); };
  document.getElementById('work-group-cancel').onclick = function () { document.getElementById('work-group-modal').classList.remove('active'); };
  document.getElementById('work-group-save').onclick = workSaveGroup;
  document.getElementById('work-group-delete').onclick = workDeleteGroup;

  // the scores depend on today's date: reload when the page comes back on a new day
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || !workData.today || workData.today === expenseTodayStr()) return;
    if (wtWorkOpen_()) workLoad(); else wtHomeLoad();
  });
});
