/**
 * houses.js — Personal › Notes, Goals, Food & Gym.
 * Small helpers (studyCall, studyEsc, studyMd, studyWait) are just below.
 * Server: functions/api.js; tables in supabase/houses.sql. No AI anywhere.
 */

// small shared helpers (used to live in study.js, which is gone with Languages / Skills)
function studyCall(name) {
  var args = Array.prototype.slice.call(arguments, 1);
  return new Promise(function (res, rej) {
    var r = google.script.run.withSuccessHandler(res).withFailureHandler(function (e) { rej(new Error((e && e.message) || 'Error')); });
    r[name].apply(r, args);
  });
}
function studyEsc(s) { return icdEscape(s == null ? '' : String(s)).replace(/"/g, '&quot;'); }
function studyFmtDay(d) { if (!d) return ''; var x = new Date(d + 'T00:00:00'); return x.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
// a tiny, safe markdown: ## headings, - lists, **bold**, line breaks (everything escaped first)
function studyMd(text) {
  var out = [], list = false;
  String(text || '').split(/\r?\n/).forEach(function (line) {
    var t = studyEsc(line).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    if (/^\s*[-*•]\s+/.test(line)) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + t.replace(/^\s*[-*•]\s+/, '') + '</li>'); return; }
    if (list) { out.push('</ul>'); list = false; }
    if (/^#{1,6}\s+/.test(line)) out.push('<h4>' + t.replace(/^#{1,6}\s+/, '') + '</h4>');
    else if (/^\s*\d+[.)]\s+/.test(line)) out.push('<p class="st-num">' + t + '</p>');
    else if (line.trim()) out.push('<p>' + t + '</p>');
  });
  if (list) out.push('</ul>');
  return out.join('');
}
function studyWait(el, msg) { el.innerHTML = '<div class="st-wait"><i class="st-dots"><b></b><b></b><b></b></i><span>' + studyEsc(msg) + '</span></div>'; }
function hsMoney(n) { return (typeof formatThousands === 'function' ? formatThousands(Math.round(n || 0)) : String(Math.round(n || 0))) + ' ₫'; }
function hsDay(d) { return d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
function hsModal(id, on) { document.getElementById(id).classList.toggle('active', on !== false); }
function hsErr(box) { return function (e) { if (box) box.innerHTML = '<div class="st-empty">' + studyEsc(e.message) + '</div>'; else toast(e.message); }; }

/* ======================= NOTES ======================= */
var notesState = { notes: [], book: null, q: '', edit: null, undo: null };
function openNotes() {
  showView('notes-view');
  notesState.book = null;
  var box = document.getElementById('notes-main');
  studyWait(box, 'Opening your notes…');
  studyCall('getNotesData').then(function (d) { notesState.notes = d.notes || []; notesRender(); }).catch(hsErr(box));
}
function notesFields() {
  var f = {};
  notesState.notes.forEach(function (n) {
    var k = n.field || '', x = f[k] || (f[k] = { name: k, n: 0, pinned: false, at: '' });
    x.n++; if (n.pinned) x.pinned = true; if (String(n.updatedAt || '') > x.at) x.at = String(n.updatedAt || '');
  });
  return Object.keys(f).sort(function (a, b) { return (a === '') - (b === '') || a.localeCompare(b); }).map(function (k) { return f[k]; });
}
function notesBookName(f) { return f || 'Unsorted'; }
// every topic is a book; its look (colour, height, label) comes from its name so it never jumps around
var NOTES_BOOK_COLORS = ['#2f3e5c', '#2c6b66', '#3c7d78', '#b8636b', '#2f5f45', '#8c2f35', '#a33a3f', '#b88d5a', '#c9a46a', '#e3d7bd', '#2f7a7a', '#c99a2e', '#5a3a63', '#6b4a3a'];
function notesHash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function notesBook(f) {
  var h = notesHash(f.name || '~unsorted'), color = NOTES_BOOK_COLORS[h % NOTES_BOOK_COLORS.length];
  var light = /^#(e3|c9|b8)/.test(color);
  var len = notesBookName(f.name).length, long = len > 13;
  var tall = Math.min(1, 0.78 + ((h >>> 5) % 15) / 100 + (long ? 0.08 : 0)).toFixed(2), wide = Math.min(64, 30 + Math.min(f.n, 10) * 2.6 + ((h >>> 11) % 8));
  var lab = (h >>> 15) % 3;
  if (lab === 1 && len > 12) lab = 0;   // wide uppercase letters only for short names
  return '<button type="button" class="nb-book' + (light ? ' light' : '') + (f.pinned ? ' ribbon' : '') + '" data-book="' + studyEsc(f.name) + '" ' +
    'style="--c:' + color + ';--h:' + tall + ';--w:' + Math.round(wide) + '" title="' + studyEsc(notesBookName(f.name)) + ' · ' + f.n + '">' +
    '<span class="nb-label nb-l' + lab + (len > 18 ? ' nb-small' : '') + '">' + studyEsc(notesBookName(f.name)) + '</span></button>';
}
function notesShelf(fields) {
  var cat = window.ShopArt && ShopArt.url('cat_sit', 2);
  return '<div class="nb-shelf">' + fields.map(function (f) { return '<div class="nb-slot">' + notesBook(f) + '</div>'; }).join('') +
    (cat ? '<div class="nb-slot nb-pet"><img src="' + cat.url + '" width="' + cat.w + '" height="' + cat.h + '" alt=""></div>' : '') + '</div>';
}
/* ---- note body: rich text (bold, italic, colour, tables) kept as cleaned HTML behind a marker;
   older notes are the plain "## heading / - list / **bold**" text and still open fine ---- */
var NOTE_HTML = '<!--html-->';
var NOTE_TAGS = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', BR: 'br', P: 'p', DIV: 'div', UL: 'ul', OL: 'ol', LI: 'li', H3: 'h4', H4: 'h4', TABLE: 'table', THEAD: 'tbody', TBODY: 'tbody', TR: 'tr', TD: 'td', TH: 'td', SPAN: 'span', FONT: 'span' };
function noteIsHtml(body) { return String(body || '').indexOf(NOTE_HTML) === 0; }
function noteColor(el) {
  var c = String(el.getAttribute('color') || (el.style && el.style.color) || '').trim().toLowerCase();
  return /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/.test(c) ? c : '';
}
// keep only the tags above, with a text colour as the one style; everything else is dropped (its text stays)
function noteClean(html) {
  var t = document.createElement('template'); t.innerHTML = String(html || '');
  var walk = function (src, dst) {
    Array.prototype.forEach.call(src.childNodes, function (n) {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT)$/.test(n.tagName)) return;
      var tag = NOTE_TAGS[n.tagName], st = n.style || {}, into = dst;
      if (st.fontWeight === 'bold' || Number(st.fontWeight) >= 600) { var bb = document.createElement('b'); into.appendChild(bb); into = bb; }
      if (st.fontStyle === 'italic') { var ii = document.createElement('i'); into.appendChild(ii); into = ii; }
      var c = noteColor(n);
      if (!tag) { if (c) { var cs = document.createElement('span'); cs.style.color = c; into.appendChild(cs); into = cs; } walk(n, into); return; }
      var el = document.createElement(tag);
      if (c) el.style.color = c;
      into.appendChild(el);
      if (tag !== 'br') walk(n, el);
    });
  };
  var out = document.createElement('div'); walk(t.content, out); return out.innerHTML;
}
function noteToHtml(body) { return noteIsHtml(body) ? noteClean(String(body).slice(NOTE_HTML.length)) : studyMd(body); }
function noteText(body) {
  if (!noteIsHtml(body)) return String(body || '').replace(/[#*\-]/g, ' ');
  var d = document.createElement('div'); d.innerHTML = noteToHtml(body).replace(/<(br|\/p|\/div|\/li|\/td|\/tr|\/h4)>/g, ' $&');
  return d.textContent;
}
function notesCards(list, showField) {
  return '<div class="hs-grid">' + list.map(function (n) {
    var snip = noteText(n.body).replace(/\s+/g, ' ').trim().slice(0, 160);
    return '<button type="button" class="hs-note" data-note="' + n.id + '">' + (n.pinned ? '<i class="hs-pin">Pinned</i>' : '') +
      (showField ? '<small>' + studyEsc(notesBookName(n.field)) + '</small>' : '') + '<b>' + studyEsc(n.title || snip.slice(0, 40) || 'Untitled') + '</b><span>' + studyEsc(snip) + '</span>' +
      '<em>' + hsDay(String(n.updatedAt || '').slice(0, 10)) + '</em></button>';
  }).join('') + '</div>';
}
function notesRender() {
  var fields = notesFields(), q = notesState.q.toLowerCase(), box = document.getElementById('notes-main');
  document.getElementById('note-fields-list').innerHTML = fields.filter(function (f) { return f.name; }).map(function (f) { return '<option value="' + studyEsc(f.name) + '">'; }).join('');
  var byPin = function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')); };
  if (q) {
    var hits = notesState.notes.filter(function (n) { return (n.title + ' ' + noteText(n.body) + ' ' + n.field).toLowerCase().indexOf(q) >= 0; }).sort(byPin);
    box.innerHTML = hits.length ? notesCards(hits, true) : '<div class="st-empty">Nothing matches “' + studyEsc(notesState.q) + '”</div>';
    return;
  }
  if (notesState.book !== null) {
    var name = notesState.book, inBook = notesState.notes.filter(function (n) { return (n.field || '') === name; }).sort(byPin);
    if (!inBook.length) { notesState.book = null; return notesRender(); }
    var c = NOTES_BOOK_COLORS[notesHash(name || '~unsorted') % NOTES_BOOK_COLORS.length];
    box.innerHTML = '<div class="nb-open" style="--c:' + c + '"><button type="button" class="nb-back" data-shelf="1" aria-label="Back to the shelf">‹</button>' +
      '<div class="nb-cover"><b>' + studyEsc(notesBookName(name)) + '</b><small>' + inBook.length + ' note' + (inBook.length > 1 ? 's' : '') + '</small></div></div>' + notesCards(inBook, false);
    return;
  }
  box.innerHTML = notesShelf(fields) + (notesState.notes.length ? '' : '<div class="st-empty"><b>No books yet</b><span>Each topic becomes a book — work, Japanese, recipes, ideas…</span><button type="button" class="pill-btn" data-nn="1">+ Note</button></div>');
}
function noteOpen(n) {
  notesState.edit = n ? Object.assign({}, n) : { id: null, field: notesState.book || '', title: '', body: '', pinned: false };
  notesState.undo = null;
  var e = notesState.edit;
  document.getElementById('note-field').value = e.field; document.getElementById('note-title').value = e.title;
  document.getElementById('note-body').innerHTML = noteToHtml(e.body); document.getElementById('note-pin').checked = !!e.pinned;
  document.getElementById('note-del').hidden = !e.id;
  noteRange = null; document.getElementById('note-tbl').hidden = true;
  noteMode(e.id ? 'read' : 'edit');
  hsModal('note-modal');
}
function noteMode(m) {
  var read = m === 'read', e = notesState.edit;
  document.getElementById('note-read').hidden = !read; document.getElementById('note-form').hidden = read;
  document.getElementById('note-edit').hidden = !read; document.getElementById('note-save').hidden = read;
  document.getElementById('note-head').textContent = read ? (e.title || 'Note') : (e.id ? 'Edit note' : 'New note');
  if (read) document.getElementById('note-read').innerHTML = '<small class="hs-badge">' + studyEsc(e.field) + '</small>' + noteToHtml(e.body);
}
function noteRead() { var v = function (id) { return document.getElementById(id).value; }; return { id: notesState.edit.id, field: v('note-field'), title: v('note-title'), body: noteBodyOut(), pinned: document.getElementById('note-pin').checked }; }
function noteBodyOut() {
  var ed = document.getElementById('note-body'), html = noteClean(ed.innerHTML);
  return (ed.textContent.trim() || /<table/i.test(html)) ? NOTE_HTML + html : '';
}
/* ---- the editor's toolbar ---- */
var noteRange = null;
function noteEd() { return document.getElementById('note-body'); }
function noteCell() {
  var n = noteRange && noteRange.startContainer; if (!n) return null;
  var el = n.nodeType === 1 ? n : n.parentNode, td = el && el.closest && el.closest('td');
  return td && noteEd().contains(td) ? td : null;
}
function noteRestore() {
  var ed = noteEd(), sel = window.getSelection();
  // still typing in the editor (desktop): leave the caret alone, or a pending bold/italic/colour is lost
  if (document.activeElement === ed && sel.rangeCount && ed.contains(sel.getRangeAt(0).startContainer)) return;
  ed.focus();
  if (noteRange && ed.contains(noteRange.startContainer)) { var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(noteRange); }
}
function noteTableOp(op) {
  var td = noteCell(); if (!td) return;
  var tr = td.parentNode, table = tr.closest('table'), idx = Array.prototype.indexOf.call(tr.children, td), rows = table.querySelectorAll('tr');
  var cell = function () { var c = document.createElement('td'); c.appendChild(document.createElement('br')); return c; };
  if (op === 'row+') { var nr = document.createElement('tr'); for (var k = 0; k < tr.children.length; k++) nr.appendChild(cell()); tr.parentNode.insertBefore(nr, tr.nextSibling); }
  else if (op === 'col+') Array.prototype.forEach.call(rows, function (r) { r.insertBefore(cell(), r.children[idx + 1] || null); });
  else if (op === 'row-') { tr.remove(); if (!table.querySelector('tr')) table.remove(); }
  else if (op === 'col-') { Array.prototype.forEach.call(rows, function (r) { if (r.children[idx]) r.children[idx].remove(); if (!r.children.length) r.remove(); }); if (!table.querySelector('td')) table.remove(); }
  noteRange = null; noteSync();
}
function noteCmd(b) {
  noteRestore();
  try { document.execCommand('styleWithCSS', false, false); } catch (e) {}
  var c = b.dataset.neColor, op = b.dataset.ne;
  if (c) document.execCommand('foreColor', false, c);
  else if (op === 'bold' || op === 'italic') document.execCommand(op);
  else if (op === 'table') {
    var row = '<tr>' + '<td><br></td><td><br></td><td><br></td>' + '</tr>';
    document.execCommand('insertHTML', false, '<table><tbody><tr><td id="ne-new"><br></td><td><br></td><td><br></td></tr>' + row + row + '</tbody></table><p><br></p>');
    var first = document.getElementById('ne-new');
    if (first) {   // put the caret in the first cell
      first.removeAttribute('id');
      var r = document.createRange(); r.setStart(first, 0); r.collapse(true);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); noteRange = r.cloneRange();
    }
  } else noteTableOp(op);
  noteSync();
}
function noteSync() {
  var sel = window.getSelection(), ed = noteEd();
  if (sel.rangeCount && ed.contains(sel.getRangeAt(0).startContainer)) noteRange = sel.getRangeAt(0).cloneRange();
  document.getElementById('note-tbl').hidden = !noteCell();
  ['bold', 'italic'].forEach(function (k) {
    var on = false; try { on = noteRange && document.queryCommandState(k); } catch (e) {}
    document.querySelector('#note-bar [data-ne="' + k + '"]').classList.toggle('on', !!on);
  });
}
function noteEditorWire() {
  var ed = noteEd();
  ['note-bar', 'note-tbl'].forEach(function (id) {
    var bar = document.getElementById(id);
    bar.addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });   // keep the text selected
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) noteCmd(b); });
  });
  document.addEventListener('selectionchange', function () { if (document.getElementById('note-modal').classList.contains('active')) noteSync(); });
  ed.addEventListener('paste', function (e) {   // pasted text comes in plain, so other apps' styling doesn't tag along
    var t = e.clipboardData && e.clipboardData.getData('text/plain'); if (t == null) return;
    e.preventDefault(); document.execCommand('insertText', false, t);
  });
}
function noteSave() {
  var n = noteRead();
  studyCall('saveNote', n).then(function (d) { notesState.notes = d.notes || []; notesRender(); hsModal('note-modal', false); toast('Saved ✿'); }).catch(hsErr());
}

/* ======================= GOALS ======================= */
var goalsState = { year: 0, years: [], goals: [], today: '', edit: null };
function openGoals() {
  showView('goals-view');
  goalsLoad(goalsState.year || new Date().getFullYear());
}
function goalsLoad(y) {
  var box = document.getElementById('goals-main');
  studyWait(box, 'Opening your goals…');
  studyCall('getGoalsData', y).then(function (d) { goalsState.year = d.year; goalsState.years = d.years; goalsState.goals = d.goals || []; goalsState.today = d.today; goalsRender(); }).catch(hsErr(box));
}
/* ---- Goals › Wishlist: what I want and what it costs, cheapest first; tick it when it's mine ---- */
var wishState = { items: [], tab: 'goals', loaded: false };
function goalsTab(t) {
  wishState.tab = t;
  document.querySelectorAll('#goals-tabs [data-gtab]').forEach(function (b) { b.classList.toggle('on', b.dataset.gtab === t); });
  var show = function (id, on) { document.getElementById(id).style.display = on ? '' : 'none'; };
  show('goals-main', t === 'goals'); show('wish-main', t === 'wish'); show('goals-new', t === 'goals'); show('goals-year', t === 'goals');
  if (t === 'wish') {
    if (wishState.loaded) wishRender();
    else { studyWait(document.getElementById('wish-list'), 'Opening your wishlist…');
      studyCall('getGoalWishlist').then(function (d) { wishState.items = d.items || []; wishState.loaded = true; wishRender(); }).catch(hsErr(document.getElementById('wish-list'))); }
  }
}
function wishMoney(n) { return n ? formatThousands(n) + 'đ' : '—'; }
function wishRender() {
  var box = document.getElementById('wish-list'), byPrice = function (a, b) { return a.price - b.price || a.name.localeCompare(b.name); };
  var todo = wishState.items.filter(function (i) { return !i.done; }).sort(byPrice), got = wishState.items.filter(function (i) { return i.done; }).sort(byPrice);
  if (!wishState.items.length) { box.innerHTML = '<div class="st-empty"><b>Nothing on the wishlist yet</b><span>Add something you want and what it costs — the cheapest comes first.</span></div>'; return; }
  var line = function (i) {
    return '<div class="wl-item' + (i.done ? ' done' : '') + '"><label><input type="checkbox" data-wt="' + i.id + '"' + (i.done ? ' checked' : '') + '><span class="wl-name">' + studyEsc(i.name) + '</span></label>' +
      '<b class="wl-price">' + wishMoney(i.price) + '</b><button type="button" class="wl-del" data-wd="' + i.id + '" aria-label="Remove">✕</button></div>';
  };
  var sum = todo.reduce(function (a, i) { return a + i.price; }, 0);
  box.innerHTML = '<div class="st-card wl-card">' + (todo.length ? todo.map(line).join('') : '<p class="wl-none">Everything here is yours already ♡</p>') +
    '<div class="wl-sum"><span>Still to save</span><b>' + wishMoney(sum) + '</b></div></div>' +
    (got.length ? '<h3 class="wl-h">Got it · ' + got.length + '</h3><div class="st-card wl-card">' + got.map(line).join('') + '</div>' : '');
}
function wishSave() {
  return studyCall('saveGoalWishlist', wishState.items).then(function (d) { wishState.items = d.items || []; wishRender(); }).catch(hsErr());
}
function wishWire() {
  var $ = function (id) { return document.getElementById(id); };
  $('goals-tabs').onclick = function (e) { var b = e.target.closest('[data-gtab]'); if (b) goalsTab(b.dataset.gtab); };
  $('wish-price').oninput = function () { var d = this.value.replace(/\D/g, ''); this.value = d ? formatThousands(Number(d)) : ''; };
  $('wish-form').onsubmit = function (e) {
    e.preventDefault();
    var name = $('wish-name').value.trim(); if (!name) return;
    wishState.items.push({ id: Date.now().toString(36), name: name, price: Number($('wish-price').value.replace(/\D/g, '')) || 0, done: false });
    $('wish-name').value = ''; $('wish-price').value = ''; wishRender(); wishSave(); $('wish-name').focus();
  };
  $('wish-list').onchange = function (e) {
    var c = e.target.closest('[data-wt]'); if (!c) return;
    wishState.items.forEach(function (i) { if (i.id === c.dataset.wt) { i.done = c.checked; i.doneAt = ''; } });
    wishRender(); wishSave();
    if (c.checked) toast('Yay, it’s yours ✿');
  };
  $('wish-list').onclick = function (e) {
    var d = e.target.closest('[data-wd]'); if (!d) return;
    var it = wishState.items.filter(function (i) { return i.id === d.dataset.wd; })[0];
    if (!it || !confirm('Remove “' + it.name + '” from the wishlist?')) return;
    wishState.items = wishState.items.filter(function (i) { return i !== it; }); wishRender(); wishSave();
  };
}
function goalPct(g) {
  if (g.status === 'done') return 100;
  var st = g.steps.length ? g.steps.filter(function (s) { return s.done; }).length / g.steps.length : null;
  var mo = g.target ? Math.min(1, g.saved / g.target) : null;
  var v = st != null && mo != null ? (st + mo) / 2 : st != null ? st : mo != null ? mo : 0;
  return Math.round(v * 100);
}
function goalsRender() {
  var sel = document.getElementById('goals-year');
  sel.innerHTML = goalsState.years.map(function (y) { return '<option' + (y === goalsState.year ? ' selected' : '') + '>' + y + '</option>'; }).join('');
  var gs = goalsState.goals, box = document.getElementById('goals-main'), today = goalsState.today;
  if (!gs.length) { box.innerHTML = '<div class="st-empty"><b>No goals for ' + goalsState.year + ' yet</b><span>Write down what you want this year, how much it costs, and the steps to get there.</span><button type="button" class="pill-btn" data-ng="1">+ Goal</button></div>'; return; }
  var act = gs.filter(function (g) { return g.status === 'active'; }), done = gs.filter(function (g) { return g.status === 'done'; });
  var target = gs.filter(function (g) { return g.status !== 'dropped'; }).reduce(function (s, g) { return s + g.target; }, 0);
  var saved = gs.filter(function (g) { return g.status !== 'dropped'; }).reduce(function (s, g) { return s + Math.min(g.saved, g.target || g.saved); }, 0);
  var html = '<div class="st-card hs-sum"><div><b>' + done.length + ' / ' + (act.length + done.length) + '</b><small>goals done</small></div>' +
    '<div><b>' + hsMoney(saved) + '</b><small>of ' + hsMoney(target) + ' saved</small></div>' +
    '<div class="st-bar big"><i style="width:' + (target ? Math.round(saved / target * 100) : 0) + '%"></i></div></div>';
  html += gs.map(function (g) {
    var pc = goalPct(g), next = g.steps.filter(function (s) { return !s.done; })[0];
    var late = g.status === 'active' && g.deadline && g.deadline < today;
    return '<button type="button" class="st-plan hs-goal ' + g.status + '" data-goal="' + g.id + '">' +
      '<div class="st-plan-top"><b>' + studyEsc(g.title) + '</b>' + (g.area ? '<em>' + studyEsc(g.area) + '</em>' : '') + (g.status !== 'active' ? '<em>' + g.status + '</em>' : '') + '</div>' +
      '<div class="st-bar"><i style="width:' + pc + '%"></i></div>' +
      '<div class="st-plan-meta"><span>' + pc + '%' + (g.steps.length ? ' · ' + g.steps.filter(function (s) { return s.done; }).length + '/' + g.steps.length + ' steps' : '') + '</span>' +
      '<span' + (late ? ' class="st-late"' : '') + '>' + (g.deadline ? (late ? 'late · ' : 'by ') + hsDay(g.deadline) : '') + '</span></div>' +
      (g.target ? '<div class="st-next">Saved ' + hsMoney(g.saved) + ' / ' + hsMoney(g.target) + '</div>' : '') +
      (next && g.status === 'active' ? '<div class="st-next">Next: <b>' + studyEsc(next.text) + '</b>' + (next.due ? ' · ' + hsDay(next.due) : '') + '</div>' : '') + '</button>';
  }).join('');
  box.innerHTML = html;
}
function goalOpen(g) {
  goalsState.edit = g ? JSON.parse(JSON.stringify(g)) : { id: null, year: goalsState.year, title: '', area: '', why: '', deadline: '', target: 0, saved: 0, status: 'active', steps: [] };
  var e = goalsState.edit, $ = function (id) { return document.getElementById(id); };
  $('goal-head').textContent = e.id ? 'Goal' : 'New goal';
  $('goal-title').value = e.title; $('goal-area').value = e.area; $('goal-why').value = e.why; $('goal-deadline').value = e.deadline || '';
  $('goal-target').value = e.target ? Number(e.target).toLocaleString('en-US') : ''; $('goal-saved').value = e.saved ? Number(e.saved).toLocaleString('en-US') : ''; $('goal-status').value = e.status;
  $('goal-del').hidden = !e.id;
  goalSteps();
  hsModal('goal-modal');
}
function goalSteps() {
  var e = goalsState.edit;
  document.getElementById('goal-steps').innerHTML = e.steps.map(function (s, i) {
    return '<div class="hs-step' + (s.done ? ' done' : '') + '"><button type="button" class="st-check" data-gs="tick" data-i="' + i + '">' + (s.done ? '✓' : '') + '</button>' +
      '<input type="text" value="' + studyEsc(s.text) + '" data-gs="text" data-i="' + i + '"><input type="date" value="' + (s.due || '') + '" data-gs="due" data-i="' + i + '">' +
      '<button type="button" class="hs-x" data-gs="del" data-i="' + i + '">✕</button></div>';
  }).join('') || '<div class="st-none">No steps yet — add one</div>';
}
function goalRead() {
  var e = goalsState.edit, $ = function (id) { return document.getElementById(id).value; };
  return { id: e.id, year: e.year, title: $('goal-title'), area: $('goal-area'), why: $('goal-why'), deadline: $('goal-deadline'),
    target: Number(String($('goal-target')).replace(/[^\d]/g, '')) || 0, saved: Number(String($('goal-saved')).replace(/[^\d]/g, '')) || 0, status: $('goal-status'), steps: e.steps };
}

/* ======================= FOOD & GYM ======================= */
var hlState = { day: '', today: '', logs: [], profile: {}, lastWeight: null, from: '', to: '' };
function openHealth() {
  showView('health-view');
  hlLoad();
}
function hlLoad() {
  var box = document.getElementById('health-main');
  studyWait(box, 'Opening your diary…');
  studyCall('getHealthData').then(hlSet).catch(hsErr(box));
}
function hlSet(d) {
  hlState.logs = d.logs || []; hlState.profile = d.profile || {}; hlState.lastWeight = d.lastWeight; hlState.today = d.today; hlState.from = d.from; hlState.to = d.to;
  if (!hlState.day) hlState.day = d.today;
  hlRender();
}
function hlAddDays(day, n) { var x = new Date(day + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
function hlRender() {
  var day = hlState.day, p = hlState.profile, logs = hlState.logs.filter(function (l) { return l.day === day; });
  var meals = logs.filter(function (l) { return l.kind === 'meal'; }), wos = logs.filter(function (l) { return l.kind === 'workout'; });
  var eat = meals.reduce(function (s, l) { return s + (l.kcal || 0); }, 0), burn = wos.reduce(function (s, l) { return s + (l.kcal || 0); }, 0);
  var mins = wos.reduce(function (s, l) { return s + (l.minutes || 0); }, 0);
  var water = logs.filter(function (l) { return l.kind === 'water'; }).reduce(function (s, l) { return s + (l.value || 0); }, 0);
  var wt = logs.filter(function (l) { return l.kind === 'weight'; }).slice(-1)[0];
  var target = p.kcalTarget || 0;
  var lbl = day === hlState.today ? 'Today' : hsDay(day);
  var row = function (l) {
    var icon = '<i class="hs-dot ' + l.kind + '"></i>';
    var right = l.kind === 'meal' ? (l.kcal != null ? l.kcal + ' kcal' : '') : l.kind === 'workout' ? [(l.minutes ? l.minutes + ' min' : ''), (l.kcal ? '−' + l.kcal + ' kcal' : '')].filter(Boolean).join(' · ') : l.kind === 'weight' ? l.value + ' kg' : l.value + ' ml';
    return '<div class="hs-log"><span>' + icon + '</span><b>' + studyEsc(l.title || (l.kind === 'weight' ? 'Weight' : 'Water')) + '</b><em>' + right + '</em><button type="button" class="hs-x" data-hl="del" data-id="' + l.id + '">✕</button></div>';
  };
  // the last 7 days, little bars
  var days = []; for (var k = 6; k >= 0; k--) days.push(hlAddDays(day, -k));
  var dk = days.map(function (d) { var ls = hlState.logs.filter(function (l) { return l.day === d; });
    return { d: d, eat: ls.filter(function (l) { return l.kind === 'meal'; }).reduce(function (s, l) { return s + (l.kcal || 0); }, 0), min: ls.filter(function (l) { return l.kind === 'workout'; }).reduce(function (s, l) { return s + (l.minutes || 0); }, 0) }; });
  var maxE = Math.max(target || 0, 1, Math.max.apply(null, dk.map(function (x) { return x.eat; }))), maxM = Math.max(30, Math.max.apply(null, dk.map(function (x) { return x.min; })));
  var weights = hlState.logs.filter(function (l) { return l.kind === 'weight'; });
  var html = '<div class="st-card hs-day"><div class="hs-daynav"><button type="button" data-hl="prev">‹</button><b>' + lbl + '</b><button type="button" data-hl="next"' + (day >= hlState.today ? ' disabled' : '') + '>›</button></div>' +
    '<div class="hs-rings">' +
    '<div><b>' + eat + '</b><small>kcal eaten' + (target ? ' / ' + target : '') + '</small>' + (target ? '<div class="st-bar"><i style="width:' + Math.min(100, Math.round(eat / target * 100)) + '%"></i></div>' : '') + '</div>' +
    '<div><b>' + mins + '</b><small>min moved' + (burn ? ' · −' + burn + ' kcal' : '') + '</small></div>' +
    '<div><b>' + (wt ? wt.value : (hlState.lastWeight || '–')) + '</b><small>kg' + (p.goalWeight ? ' · goal ' + p.goalWeight : '') + '</small></div>' +
    '<div><b>' + (water / 1000).toFixed(1) + '</b><small>L water</small></div></div>' +
    '<div class="hs-add"><button type="button" data-hl="add" data-k="meal">Meal</button><button type="button" data-hl="add" data-k="workout">Workout</button><button type="button" data-hl="add" data-k="weight">Weight</button><button type="button" data-hl="water">Water +250 ml</button></div>' +
    (logs.length ? logs.map(row).join('') : '<div class="st-none">Nothing logged ' + (day === hlState.today ? 'yet today' : 'this day') + '</div>') + '</div>';
  html += '<div class="st-card"><div class="st-week-h"><b>Last 7 days</b><span></span></div><div class="hs-bars">' + dk.map(function (x) {
    return '<div class="hs-bar' + (x.d === day ? ' on' : '') + '" data-hl="day" data-d="' + x.d + '"><div class="hs-bar-in"><i class="e" style="height:' + Math.round(x.eat / maxE * 100) + '%"></i><i class="m" style="height:' + Math.round(x.min / maxM * 100) + '%"></i></div><small>' + new Date(x.d + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'narrow' }) + '</small></div>';
  }).join('') + '</div><div class="hs-legend"><span><i class="e"></i>kcal eaten</span><span><i class="m"></i>minutes moved</span>' +
    (weights.length > 1 ? '<span>Weight ' + weights[0].value + ' → ' + weights[weights.length - 1].value + ' kg (4 weeks)</span>' : '') + '</div></div>';
  html += '<div class="st-card"><div class="st-week-h"><b>My plan</b><span>' + (p.planAt ? 'made ' + hsDay(p.planAt) : '') + '</span><button type="button" class="st-chip" data-hl="profile">⚙︎ Me</button></div>' +
    (p.plan ? '<div class="st-body hs-plan">' + studyMd(p.plan) + '</div>' : '<div class="st-none">No plan yet — tap “⚙︎ Me” and paste your plan for the week</div>') + '</div>';
  document.getElementById('health-main').innerHTML = html;
}
function hlAdd(kind) {
  var $ = function (id) { return document.getElementById(id); };
  $('hl-head').textContent = { meal: 'Meal', workout: 'Workout', weight: 'Weight' }[kind];
  $('hl-modal').dataset.kind = kind;
  $('hl-title-wrap').hidden = kind === 'weight'; $('hl-min-wrap').hidden = kind !== 'workout'; $('hl-kcal-wrap').hidden = kind === 'weight'; $('hl-val-wrap').hidden = kind !== 'weight';
  $('hl-title').value = ''; $('hl-min').value = ''; $('hl-kcal').value = ''; $('hl-val').value = kind === 'weight' && hlState.lastWeight ? hlState.lastWeight : ''; $('hl-note').textContent = '';
  $('hl-title').placeholder = kind === 'meal' ? 'e.g. phở bò, 1 bát' : 'e.g. chạy bộ, yoga, gym tay';
  hsModal('hl-modal');
  setTimeout(function () { (kind === 'weight' ? $('hl-val') : $('hl-title')).focus(); }, 200);
}
function hlSave() {
  var $ = function (id) { return document.getElementById(id).value; }, kind = document.getElementById('hl-modal').dataset.kind;
  var l = { kind: kind, day: hlState.day, title: $('hl-title'), kcal: $('hl-kcal'), minutes: $('hl-min'), value: $('hl-val') };
  studyCall('saveHealthLog', l, [hlState.from, hlState.to]).then(function (d) { hlSet(d); hsModal('hl-modal', false); }).catch(hsErr());
}

/* ======================= LAW ======================= */

/* ======================= wiring ======================= */
function housesWire() {
  var $ = function (id) { return document.getElementById(id); };
  // notes
  $('notes-new').onclick = function () { noteOpen(null); };
  $('notes-q').oninput = function () { notesState.q = this.value; notesRender(); };
  $('notes-main').onclick = function (e) {
    if (e.target.closest('[data-nn]')) { noteOpen(null); return; }
    if (e.target.closest('[data-shelf]')) { notesState.book = null; notesRender(); return; }
    var bk = e.target.closest('[data-book]'); if (bk) { notesState.book = bk.dataset.book; notesRender(); window.scrollTo(0, 0); return; }
    var b = e.target.closest('[data-note]'); if (!b) return;
    noteOpen(notesState.notes.filter(function (n) { return n.id === Number(b.dataset.note); })[0]);
  };
  noteEditorWire();
  $('note-close').onclick = function () { hsModal('note-modal', false); };
  $('note-edit').onclick = function () { noteMode('edit'); };
  $('note-save').onclick = noteSave;
  $('note-del').onclick = function () { var id = notesState.edit.id; if (!id || !confirm('Delete this note?')) return; studyCall('deleteNote', id).then(function (d) { notesState.notes = d.notes || []; notesRender(); hsModal('note-modal', false); }).catch(hsErr()); };
  // goals
  wishWire();
  $('goals-new').onclick = function () { goalOpen(null); };
  $('goals-year').onchange = function () { goalsLoad(Number(this.value)); };
  $('goals-main').onclick = function (e) {
    if (e.target.closest('[data-ng]')) { goalOpen(null); return; }
    var b = e.target.closest('[data-goal]'); if (!b) return;
    goalOpen(goalsState.goals.filter(function (g) { return g.id === Number(b.dataset.goal); })[0]);
  };
  $('goal-close').onclick = function () { hsModal('goal-modal', false); };
  $('goal-steps').addEventListener('click', function (e) {
    var b = e.target.closest('[data-gs]'); if (!b) return; var i = Number(b.dataset.i), st = goalsState.edit.steps;
    if (b.dataset.gs === 'tick') { st[i].done = !st[i].done; goalSteps(); } else if (b.dataset.gs === 'del') { st.splice(i, 1); goalSteps(); }
  });
  $('goal-steps').addEventListener('input', function (e) {
    var b = e.target.closest('[data-gs]'); if (!b) return; var s = goalsState.edit.steps[Number(b.dataset.i)];
    if (b.dataset.gs === 'text') s.text = b.value; else if (b.dataset.gs === 'due') s.due = b.value;
  });
  $('goal-add-step').onclick = function () { goalsState.edit.steps.push({ text: '', done: false, due: '' }); goalSteps(); var ins = $('goal-steps').querySelectorAll('input[data-gs="text"]'); if (ins.length) ins[ins.length - 1].focus(); };
  $('goal-save').onclick = function () { studyCall('saveGoal', goalRead()).then(function (d) { goalsState.year = d.year; goalsState.years = d.years; goalsState.goals = d.goals; goalsRender(); hsModal('goal-modal', false); toast('Saved ✿'); }).catch(hsErr()); };
  $('goal-del').onclick = function () { var e = goalsState.edit; if (!e.id || !confirm('Delete this goal?')) return; studyCall('deleteGoal', e.id, goalsState.year).then(function (d) { goalsState.goals = d.goals; goalsRender(); hsModal('goal-modal', false); }).catch(hsErr()); };
  ['goal-target', 'goal-saved'].forEach(function (id) { $(id).addEventListener('input', function () { var n = this.value.replace(/[^\d]/g, ''); this.value = n ? Number(n).toLocaleString('en-US') : ''; }); });
  // food & gym
  $('health-main').onclick = function (e) {
    var b = e.target.closest('[data-hl]'); if (!b) return; var k = b.dataset.hl;
    if (k === 'prev') { hlState.day = hlAddDays(hlState.day, -1); if (hlState.day < hlState.from) { hlState.from = hlAddDays(hlState.day, -27); studyCall('getHealthData', hlState.from, hlState.to).then(hlSet).catch(hsErr()); } else hlRender(); }
    else if (k === 'next') { if (hlState.day < hlState.today) { hlState.day = hlAddDays(hlState.day, 1); hlRender(); } }
    else if (k === 'day') { hlState.day = b.dataset.d; hlRender(); }
    else if (k === 'add') hlAdd(b.dataset.k);
    else if (k === 'water') studyCall('saveHealthLog', { kind: 'water', day: hlState.day, value: 250, title: 'Water' }, [hlState.from, hlState.to]).then(function (d) { hlSet(d); toast('+250 ml water'); }).catch(hsErr());
    else if (k === 'del') studyCall('deleteHealthLog', Number(b.dataset.id), [hlState.from, hlState.to]).then(hlSet).catch(hsErr());
    else if (k === 'profile') { var p = hlState.profile; $('hp-height').value = p.height || ''; $('hp-weight').value = p.weight || hlState.lastWeight || ''; $('hp-goalw').value = p.goalWeight || ''; $('hp-kcal').value = p.kcalTarget || ''; $('hp-plan').value = p.plan || ''; $('hp-goal').value = p.goal || ''; $('hp-notes').value = p.notes || ''; hsModal('hp-modal'); }
  };
  $('hl-close').onclick = function () { hsModal('hl-modal', false); };
  $('hl-save').onclick = hlSave;
  $('hp-close').onclick = function () { hsModal('hp-modal', false); };
  $('hp-save').onclick = function () {
    var v = function (id) { return $(id).value; };
    studyCall('saveHealthProfile', { height: v('hp-height'), weight: v('hp-weight'), goalWeight: v('hp-goalw'), kcalTarget: v('hp-kcal'), goal: v('hp-goal'), notes: v('hp-notes'), plan: v('hp-plan') })
      .then(function (p) { hlState.profile = p; hlRender(); hsModal('hp-modal', false); toast('Saved ✿'); }).catch(hsErr());
  };
}
document.addEventListener('DOMContentLoaded', housesWire);
