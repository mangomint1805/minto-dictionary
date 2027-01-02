/* Minto Dictionary — học từ: sổ từ + ôn flashcard (lặp lại ngắt quãng), quiz hằng ngày, từ vựng TOEIC theo chủ đề, tra ngược Việt → Anh.
   app.js gọi window.MD_LEARN(api) để lấy các trang. Dữ liệu học lưu trong trình duyệt:
   vocab.cards (sổ từ, dùng chung với web TOEIC/IELTS) · md.srs (lịch ôn) · md.quiz (kết quả quiz) · md.dir (mặt trước thẻ). */
window.MD_LEARN = function (A) {
  'use strict';
  var esc = A.esc, disp = A.disp, link = A.link, J = A.J, S = A.S, main = A.main, RICH = A.RICH, HAS = A.HAS;
  var DAY = 864e5, INT = [0, 1, 3, 7, 14, 30, 60, 120]; // số ngày chờ theo từng "hộp" nhớ
  var LVN = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
  function lvb(L) { return L ? '<span class="lvl ' + esc(L) + '">' + esc(L) + '</span>' : '<span class="lvl na" title="Chưa xếp mức CEFR">–</span>'; }
  var POSV = A.POSV;
  function today() { return Math.floor((Date.now() + 7 * 3600e3) / DAY); } // ngày theo giờ Việt Nam
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function title(t) { document.title = t + ' · Minto Dictionary'; }
  function back(h, t) { return '<p class="crumb"><a href="' + h + '">← ' + esc(t) + '</a></p>'; }
  function rich(w) { return fetch('data/w/' + encodeURIComponent(w) + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); }

  /* ================= SỔ TỪ + LỊCH ÔN ================= */
  function srs() { return J('md.srs', {}) || {}; }
  function due(rec, now) { return !rec || rec.d <= now; }
  function grade(w, g) { // g: 0 chưa nhớ · 1 hơi nhớ · 2 nhớ rồi
    var R = srs(), r = R[w] || { b: 0, d: 0, n: 0 }, now = Date.now();
    if (g === 0) { r.b = 0; r.d = now + 10 * 60e3; }
    else if (g === 1) { r.b = Math.max(1, r.b); r.d = now + Math.max(1, Math.round(INT[r.b] / 2)) * DAY; }
    else { r.b = Math.min(INT.length - 1, r.b + (r.n ? 1 : 2)); r.d = now + INT[r.b] * DAY; }
    r.n = (r.n || 0) + 1; R[w] = r; S('md.srs', R);
  }
  function stats() {
    var C = A.cards(), R = srs(), now = Date.now(), ks = Object.keys(C), d = 0, k = 0;
    ks.forEach(function (w) { if (due(R[w], now)) d++; if (R[w] && R[w].b >= 4) k++; });
    return { total: ks.length, due: d, known: k };
  }
  function cardFromRow(r) { return { w: r[0], ipa: '', m: (A.POSS[r[2].split(', ')[0]] ? A.POSS[r[2].split(', ')[0]] + '. ' : '') + r[3], ex: '', src: 'Minto Dictionary', at: Date.now(), lv: 0 }; }
  function addRow(w) { var C = A.cards(); if (C[w] || !HAS[w] || A.rtag(w) === 'slur') return false; C[w] = cardFromRow(HAS[w]); S('vocab.cards', C); return true; }
  function delCard(w) { var C = A.cards(); delete C[w]; S('vocab.cards', C); var R = srs(); delete R[w]; S('md.srs', R); }
  function whenTxt(rec) {
    if (!rec) return 'Mới lưu · cần ôn';
    var dd = Math.ceil((rec.d - Date.now()) / DAY);
    return rec.d <= Date.now() ? 'Cần ôn hôm nay' : dd <= 1 ? 'Ôn lại ngày mai' : 'Ôn lại sau ' + dd + ' ngày';
  }
  function boxDots(rec) { var b = rec ? rec.b : 0, h = ''; for (var i = 1; i < INT.length; i++) h += '<i class="' + (i <= b ? 'on' : '') + '"></i>'; return '<span class="dots" title="Mức nhớ ' + b + '/' + (INT.length - 1) + '" aria-label="Mức nhớ ' + b + ' trên ' + (INT.length - 1) + '">' + h + '</span>'; }

  function notebook() {
    title('Sổ từ');
    var C = A.cards(), R = srs(), now = Date.now(), st = stats();
    var ks = Object.keys(C).sort(function (a, b) { var da = due(R[a], now), db = due(R[b], now); if (da !== db) return da ? -1 : 1; return (C[b].at || 0) - (C[a].at || 0); });
    var h = back('./', 'Trang chủ') + '<section class="hero sm"><h1>📒 Sổ từ của em</h1><p>Bấm <b>☆ Lưu vào sổ từ</b> ở trang mỗi từ để thêm. Mỗi ngày vào ôn mấy từ đến hạn: nhớ càng chắc thì thẻ càng lâu mới quay lại, quên thì thẻ quay lại sớm.</p></section>';
    h += '<div class="stats"><div><b>' + st.total + '</b><span>từ trong sổ</span></div><div class="hot"><b>' + st.due + '</b><span>cần ôn hôm nay</span></div><div><b>' + st.known + '</b><span>đã nhớ chắc</span></div></div>';
    if (!st.total) {
      h += '<div class="basic empty"><p><b>Sổ từ còn trống.</b></p><p class="muted">Tra một từ rồi bấm ☆ Lưu vào sổ từ, hoặc mở <a href="?p=toeic">Từ vựng TOEIC theo chủ đề</a> để lưu nhanh cả nhóm từ.</p></div>';
      main.innerHTML = h; return;
    }
    h += '<div class="tools big">' + (st.due ? '<a class="btn on" href="?p=on-tap">🃏 Ôn ' + Math.min(st.due, 20) + ' từ cần ôn</a>' : '<span class="okmsg">✓ Hôm nay ôn xong rồi!</span><a class="btn" href="?p=on-tap&them=1">🃏 Ôn thêm 10 từ</a>') + '</div>';
    if (window.mdBar) h += window.mdBar('so=1');
    h += '<input class="filt" id="nf" type="search" placeholder="Tìm trong sổ từ…" aria-label="Tìm trong sổ từ"><ul class="nb" id="nbl">' + ks.map(function (w) {
      var c = C[w], k = A.hw(w);
      return '<li data-w="' + esc(w) + '"><div class="nw">' + (k ? '<a href="' + link(k) + '">' + esc(disp(w)) + '</a>' : '<b>' + esc(w) + '</b>') + boxDots(R[w]) + '</div><p class="nm">' + esc(c.m || '') + '</p><p class="nd ' + (due(R[w], now) ? 'due' : '') + '">' + whenTxt(R[w]) + '</p><button class="x" type="button" data-del="' + esc(w) + '" aria-label="Xoá ' + esc(w) + ' khỏi sổ từ">✕</button></li>';
    }).join('') + '</ul>';
    main.innerHTML = h;
    var nf = document.getElementById('nf');
    nf.addEventListener('input', function () { var q = A.norm(nf.value), dq = A.deaccent(q); [].forEach.call(document.querySelectorAll('#nbl li'), function (li) { var t = li.getAttribute('data-w') + ' ' + li.querySelector('.nm').textContent.toLowerCase(); li.hidden = !!q && t.indexOf(q) < 0 && A.deaccent(t).indexOf(dq) < 0; }); });
    document.getElementById('nbl').addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (!b) return; var w = b.getAttribute('data-del'); if (!confirm('Xoá "' + w + '" khỏi sổ từ?')) return; delCard(w); notebook(); A.toast('Đã xoá ' + w); });
  }

  function review(extra) {
    title('Ôn sổ từ');
    var C = A.cards(), R = srs(), now = Date.now(), ks = Object.keys(C);
    var q = extra ? shuffle(ks, rng(now % 1e9)).sort(function (a, b) { return (R[a] ? R[a].b : 0) - (R[b] ? R[b].b : 0); }).slice(0, 10)
      : ks.filter(function (w) { return due(R[w], now); }).sort(function (a, b) { return (R[a] ? R[a].d : 0) - (R[b] ? R[b].d : 0); }).slice(0, 20);
    if (!q.length) { main.innerHTML = back('?p=so-tu', 'Sổ từ') + '<div class="basic empty"><p><b>Không có từ nào cần ôn.</b></p><p class="muted">' + (ks.length ? 'Hôm nay ôn xong rồi, mai quay lại nha.' : 'Sổ từ còn trống, lưu vài từ trước đã.') + '</p></div>'; return; }
    var dir = J('md.dir', 'en'), i = 0, total = q.length, done = 0, res = [0, 0, 0], again = {};
    function face(w) {
      var c = C[w], k = A.hw(w), ipa = c.ipa ? '<p class="fipa2">' + esc(c.ipa) + '</p>' : '';
      var sayb = k ? '<div class="fsay"><button class="say uk" type="button" data-say="' + esc(k) + '" data-rg="uk" aria-label="Nghe giọng Anh">' + A.SPK + '</button><button class="say" type="button" data-say="' + esc(k) + '" data-rg="us" aria-label="Nghe giọng Mỹ">' + A.SPK + '</button></div>' : '';
      var en = '<p class="fw">' + esc(disp(w)) + '</p>' + ipa + sayb, vi = '<p class="fm">' + esc(c.m || '').split(' | ').join('<br>') + '</p>' + (c.ex ? '<p class="fex">' + esc(c.ex) + '</p>' : '');
      return dir === 'vi' ? [vi, en + (k ? '<p><a href="' + link(k) + '" target="_blank" rel="noopener">Xem cả mục từ ↗</a></p>' : '')] : [en, vi + (k ? '<p><a href="' + link(k) + '" target="_blank" rel="noopener">Xem cả mục từ ↗</a></p>' : '')];
    }
    function show() {
      if (i >= q.length) return finish();
      var w = q[i], f = face(w);
      main.innerHTML = back('?p=so-tu', 'Sổ từ') + '<div class="rvtop"><div class="bar" aria-hidden="true"><i style="width:' + Math.round(done / total * 100) + '%"></i></div><span>' + done + '/' + total + '</span><button class="btn sm" type="button" id="dir">Mặt trước: ' + (dir === 'vi' ? 'Tiếng Việt' : 'Tiếng Anh') + '</button></div>' +
        '<div class="fcard" id="fc" tabindex="0" role="button" aria-label="Thẻ từ, bấm để lật"><div class="front">' + f[0] + '<p class="hint">Bấm vào thẻ hoặc phím cách để lật</p></div><div class="backf" hidden>' + f[1] + '</div></div>' +
        '<div class="grades" id="gr" hidden><button type="button" class="g0" data-g="0"><b>Chưa nhớ</b><small>ôn lại ngay</small></button><button type="button" class="g1" data-g="1"><b>Hơi nhớ</b><small>' + nextTxt(w, 1) + '</small></button><button type="button" class="g2" data-g="2"><b>Nhớ rồi</b><small>' + nextTxt(w, 2) + '</small></button></div>';
      var fc = document.getElementById('fc');
      fc.onclick = function (e) { if (e.target.closest('a,button')) return; flip(); };
      document.getElementById('dir').onclick = function () { dir = dir === 'vi' ? 'en' : 'vi'; S('md.dir', dir); show(); };
      document.getElementById('gr').onclick = function (e) { var b = e.target.closest('[data-g]'); if (b) answer(+b.getAttribute('data-g')); };
    }
    function nextTxt(w, g) { var r = srs()[w] || { b: 0, n: 0 }, b = g === 2 ? Math.min(INT.length - 1, r.b + (r.n ? 1 : 2)) : Math.max(1, r.b), d = g === 2 ? INT[b] : Math.max(1, Math.round(INT[b] / 2)); return d + ' ngày nữa'; }
    function flip() { var fc = document.getElementById('fc'); if (!fc || !fc.querySelector('.backf').hidden) return; fc.querySelector('.front .hint').remove(); fc.querySelector('.backf').hidden = false; fc.classList.add('open'); document.getElementById('gr').hidden = false; document.querySelector('#gr .g2').focus(); }
    function answer(g) {
      var w = q[i]; res[g]++;
      grade(w, g);
      if (g === 0 && !again[w]) { again[w] = 1; q.push(w); } else done++;
      i++; show();
    }
    function finish() {
      var st = stats();
      main.innerHTML = back('?p=so-tu', 'Sổ từ') + '<div class="basic done"><p class="big">🎉 Xong ' + total + ' từ!</p><p>Nhớ rồi: <b>' + res[2] + '</b> · Hơi nhớ: <b>' + res[1] + '</b> · Chưa nhớ: <b>' + res[0] + '</b></p><p class="muted">' + (st.due ? 'Còn ' + st.due + ' từ cần ôn.' : 'Hôm nay hết từ cần ôn rồi. Mai mở lại sổ từ nha.') + '</p><div class="tools">' + (st.due ? '<a class="btn on" href="?p=on-tap">Ôn tiếp</a>' : '') + '<a class="btn" href="?p=so-tu">Về sổ từ</a><a class="btn" href="?p=quiz">⚡ Quiz hôm nay</a></div></div>';
    }
    document.onkeydown = function (e) {
      if (!document.getElementById('fc') || e.target.closest('input')) return;
      if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button,a') && e.target.id !== 'fc') return; e.preventDefault(); flip(); }
      else if (/^[123]$/.test(e.key) && !document.getElementById('gr').hidden) answer(+e.key - 1);
    };
    show();
  }

  /* ================= TỪ CỦA HÔM NAY + QUIZ ================= */
  function blankIn(sentence, d) {
    var w = d.w, toks = w.split(' ');
    function tokRe(t) {
      if (t === 'someone' || t === 'something') return "[\\w'’-]+(?:\\s[\\w'’-]+){0,2}";
      if (t === "someone's") return "[\\w'’-]+(?:\\s[\\w'’-]+){0,2}'s|my|your|his|her|its|our|their";
      var e = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), alts = [e];
      if (toks.length === 1) {
        (d.entries || []).forEach(function (en) { String(en.forms || '').split(/[^A-Za-z'-]+/).forEach(function (x) { x = x.toLowerCase(); if (x.length > 1 && x !== 'hoặc' && alts.indexOf(x) < 0 && x[0] === t[0]) alts.push(x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); }); });
      }
      if (/^(be|is|are)$/.test(t)) return '(?:be|is|are|was|were|been|being|am)';
      if (/^(your|my|one's)$/.test(t)) return "(?:my|your|his|her|its|our|their|one's|someone's)";
      return '(?:' + alts.join('|') + ")(?:s|es|ed|d|ing|'s)?";
    }
    var re = new RegExp('(^|[^A-Za-z])(' + toks.map(tokRe).join("\\s+") + ')(?![A-Za-z])', 'i'), m = sentence.match(re);
    if (!m) return null;
    var st = m.index + m[1].length;
    return { before: sentence.slice(0, st), word: m[2], after: sentence.slice(st + m[2].length) };
  }
  function distract(r, n, r0) {
    var pos = r[2].split(', ')[0], multi = r[0].indexOf(' ') > 0, lv = LVN[r[1]] || 3, pool = [];
    for (var t = 0; t < 4000 && pool.length < n; t++) {
      var x = RICH[Math.floor(r0() * RICH.length)];
      if (x[0] === r[0] || pool.indexOf(x) >= 0 || (x[0].indexOf(' ') > 0) !== multi || x[2].split(', ')[0] !== pos || Math.abs((LVN[x[1]] || 3) - lv) > 1) continue;
      if (x[3] === r[3]) continue;
      if (A.badAny(x[0])) continue;
      pool.push(x);
    }
    return pool;
  }
  function quiz() {
    title('Quiz hôm nay');
    var day = today(), words = [0, 1, 2, 3, 4].map(function (k) { return A.wod(day - k); }).filter(Boolean);
    main.innerHTML = back('./', 'Trang chủ') + '<p class="muted" style="margin-top:20px">Đang soạn câu hỏi…</p>';
    Promise.all(words.map(function (r) { return rich(r[0]).catch(function () { return null; }); })).then(function (ds) {
      var Q = [];
      ds.forEach(function (d, k) {
        var r = words[k], r0 = rng(day * 131 + k * 17); if (!d) return;
        var exs = []; d.entries.forEach(function (e) { e.senses.forEach(function (s) { (s.ex || []).forEach(function (x) { exs.push({ x: x, s: s }); }); }); });
        var hit = null; for (var j = 0; j < exs.length && !hit; j++) { var b = blankIn(exs[j].x.en, d); if (b) hit = { b: b, x: exs[j].x, s: exs[j].s }; }
        var ds3 = distract(r, 3, r0);
        if (hit && ds3.length === 3) Q.push({ t: 'blank', r: r, d: d, hit: hit, opts: shuffle([r].concat(ds3), r0) });
        else if (ds3.length === 3) Q.push({ t: 'mean', r: r, d: d, opts: shuffle([r].concat(ds3), r0) });
      });
      run(Q, day);
    });
  }
  function run(Q, day) {
    var i = 0, score = 0, wrong = [], t0 = Date.now(), st = J('md.quiz', {}) || {}, redo = st.last === day;
    function head() { return back('./', 'Trang chủ') + '<section class="hero sm"><h1>⚡ Quiz hôm nay</h1><p>' + Q.length + ' câu về <b>từ của hôm nay</b> và từ của 4 ngày trước. Khoảng 1 phút thôi.' + (redo ? ' Hôm nay em làm rồi, làm lại cho nhớ thêm nha.' : '') + '</p></section>'; }
    function show() {
      if (i >= Q.length) return finish();
      var q = Q[i], h = head() + '<div class="rvtop"><div class="bar" aria-hidden="true"><i style="width:' + Math.round(i / Q.length * 100) + '%"></i></div><span>Câu ' + (i + 1) + '/' + Q.length + '</span></div><div class="quiz">';
      if (q.t === 'blank') h += '<p class="qk">Chọn từ hợp với chỗ trống <span class="muted">(trong câu, từ có thể đã đổi dạng như thêm -s, -ed, -ing)</span></p><p class="qs">' + esc(q.hit.b.before) + '<span class="blank">_____</span>' + esc(q.hit.b.after) + '</p>';
      else h += '<p class="qk">Nghĩa của từ này là gì?</p><p class="qs big">' + esc(disp(q.r[0])) + ' <em class="muted">' + esc(q.r[2]) + '</em></p>';
      h += '<div class="opts" id="op">' + q.opts.map(function (o, k) { return '<button type="button" data-k="' + k + '">' + (q.t === 'blank' ? esc(disp(o[0])) : esc(o[3])) + '</button>'; }).join('') + '</div><div id="fb"></div></div>';
      main.innerHTML = h;
      document.getElementById('op').onclick = function (e) {
        var b = e.target.closest('[data-k]'); if (!b || this.dataset.done) return; this.dataset.done = 1;
        var o = q.opts[+b.getAttribute('data-k')], ok = o === q.r;
        if (ok) score++; else wrong.push(q);
        [].forEach.call(this.children, function (x) { var oo = q.opts[+x.getAttribute('data-k')]; x.disabled = true; if (oo === q.r) x.className = 'right'; else if (x === b) x.className = 'wrongc'; });
        var fb = '<div class="fbk ' + (ok ? 'ok' : 'no') + '"><p><b>' + (ok ? '✓ Đúng rồi!' : '✗ Chưa đúng.') + '</b> <a href="' + link(q.r[0]) + '">' + esc(disp(q.r[0])) + '</a> — ' + esc(q.r[3]) + '</p>';
        if (q.t === 'blank') fb += '<p class="qs sm">' + esc(q.hit.b.before) + '<b class="fill">' + esc(q.hit.b.word) + '</b>' + esc(q.hit.b.after) + '</p><p class="muted">' + esc(q.hit.x.vi) + '</p>';
        fb += '<button class="btn on" type="button" id="nx">' + (i + 1 < Q.length ? 'Câu tiếp →' : 'Xem kết quả') + '</button></div>';
        document.getElementById('fb').innerHTML = fb; var nx = document.getElementById('nx'); nx.focus(); nx.onclick = function () { i++; show(); window.scrollTo(0, 0); };
      };
    }
    function finish() {
      var secs = Math.round((Date.now() - t0) / 1000), s = J('md.quiz', {}) || {};
      if (s.last !== day) { s.streak = s.last === day - 1 ? (s.streak || 0) + 1 : 1; s.last = day; s.score = score; s.n = Q.length; }
      s.best = Math.max(s.best || 0, s.streak || 0); S('md.quiz', s);
      var C = A.cards(), canSave = wrong.filter(function (q) { return !C[q.r[0]]; });
      var h = head() + '<div class="basic done"><p class="big">' + (score === Q.length ? '🎉' : score >= Q.length - 1 ? '👏' : '💪') + ' Đúng ' + score + '/' + Q.length + ' câu</p><p>⏱ ' + Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2) + ' · 🔥 Chuỗi ' + s.streak + ' ngày liền</p>' +
        (wrong.length ? '<p>Từ cần nhớ thêm: ' + wrong.map(function (q) { return '<a href="' + link(q.r[0]) + '">' + esc(disp(q.r[0])) + '</a>'; }).join(', ') + '</p>' : '<p class="muted">Không sai câu nào, giỏi ghê!</p>') +
        '<div class="tools">' + (canSave.length ? '<button class="btn on" type="button" id="svw">☆ Lưu ' + canSave.length + ' từ sai vào sổ từ</button>' : '') + '<a class="btn" href="?p=so-tu">📒 Sổ từ</a><a class="btn" href="./">Trang chủ</a></div></div>';
      main.innerHTML = h;
      var sv = document.getElementById('svw');
      if (sv) sv.onclick = function () { var C2 = A.cards(); canSave.forEach(function (q) { C2[q.r[0]] = A.cardFrom(q.d); }); S('vocab.cards', C2); sv.disabled = true; sv.textContent = '★ Đã lưu vào sổ từ'; A.toast('Đã lưu vào sổ từ'); };
    }
    if (!Q.length) { main.innerHTML = head() + '<div class="basic"><p>Hôm nay chưa soạn được câu hỏi, em thử tải lại trang nha.</p></div>'; return; }
    show();
  }
  function quizState() { var s = J('md.quiz', {}) || {}, d = today(); return { done: s.last === d, score: s.score, n: s.n, streak: s.last >= d - 1 ? s.streak || 0 : 0 }; }

  /* ================= TOEIC THEO CHỦ ĐỀ ================= */
  var TOP = window.MD_TOEIC || [], TW = Object.create(null);
  TOP.forEach(function (t) { t.words.forEach(function (w) { (TW[w] = TW[w] || []).push(t); }); });
  var LOP = window.MD_LOP || [], LW = Object.create(null);
  LOP.forEach(function (u) { u.words.forEach(function (w) { (LW[w] = LW[w] || []).push(u); }); });
  function ushort(u) { return u.cname.replace(' (giáo trình cũ)', ' cũ') + ' · ' + u.title.split(':')[0].replace('Listening ', 'Nghe ').replace('Reading ', 'Đọc '); }
  function topicChips(w) {
    var ts = TW[w], us = LW[w], h = '';
    if (ts) h += '<p class="tchips"><span class="tk">TOEIC</span>' + ts.map(function (t) { return '<a href="?p=toeic&t=' + t.id + '">' + t.icon + ' ' + esc(t.name) + '</a>'; }).join('') + '</p>';
    if (us) h += '<p class="tchips"><span class="tk lk">Lớp học</span>' + us.map(function (u) { return '<a href="?p=lop&u=' + u.id + '">📘 ' + esc(ushort(u)) + '</a>'; }).join('') + '</p>';
    return h;
  }
  /* ================= TỪ VỰNG THEO BÀI HỌC CÁC LỚP ================= */
  function lop(id) {
    var u = LOP.filter(function (x) { return x.id === id; })[0], C = A.cards();
    if (!u) {
      title('Từ vựng theo bài học');
      var h = back('./', 'Trang chủ') + '<section class="hero sm"><h1>📘 Từ vựng theo bài học</h1><p>Từ vựng trong Bảng từ vựng của từng bài ở lớp TOEIC Pre và TOEIC A. Chọn bài để xem nghĩa và lưu cả bài vào sổ từ để ôn.</p></section>';
      ['pre', 'a', 'pre-cu'].forEach(function (c) {
        var L = LOP.filter(function (x) { return x.course === c; }); if (!L.length) return;
        h += '<h2 class="lh">' + esc(L[0].cname) + '</h2><div class="tgrid">' + L.map(function (x) { var s = x.words.filter(function (w) { return C[w]; }).length; return '<a class="tcard" href="?p=lop&u=' + x.id + '"><b>' + esc(x.title.split(':')[0]) + '</b><small>' + esc((x.title.split(':')[1] || '').trim()) + '</small><small>' + x.words.length + ' từ' + (s ? ' · đã lưu ' + s : '') + '</small>' + (s ? '<span class="tp"><i style="width:' + Math.round(s / x.words.length * 100) + '%"></i></span>' : '') + '</a>'; }).join('') + '</div>';
      });
      main.innerHTML = h; return;
    }
    title(u.title + ' · ' + u.cname);
    main.innerHTML = back('?p=lop', 'Tất cả bài học') + '<section class="hero sm"><p class="kick">' + esc(u.cname) + '</p><h1>' + esc(u.title) + '</h1><p>' + u.words.length + ' từ trong Bảng từ vựng của bài. <a href="' + esc(u.url) + '" target="_blank" rel="noopener">Mở bài tóm tắt ↗</a></p></section>' +
      '<div class="tools"><button class="btn" type="button" id="sva">☆ Lưu cả bài vào sổ từ</button></div>' + (window.mdBar ? window.mdBar('u=' + u.id) : '') + '<ul class="tl" id="tl"></ul>';
    function paint() {
      var C = A.cards();
      document.getElementById('tl').innerHTML = u.words.map(function (w) {
        var r = HAS[w]; if (!r) return ''; var L = r[1] || '', as = u.as[w];
        return '<li><a class="tw" href="' + link(w) + '">' + esc(disp(w)) + '</a>' + lvb(L) + '<em class="tpos">' + esc(r[2]) + '</em><span class="tm">' + esc(r[3]) + (as ? ' <i class="tas">· trong bài: ' + esc(as) + '</i>' : '') + '</span><button type="button" class="star' + (C[w] ? ' on' : '') + '" data-sv="' + esc(w) + '" aria-label="' + (C[w] ? 'Đã lưu ' : 'Lưu ') + esc(w) + '" aria-pressed="' + !!C[w] + '">' + (C[w] ? '★' : '☆') + '</button></li>';
      }).join('');
      var left = u.words.filter(function (w) { return !C[w] && HAS[w]; }).length, b = document.getElementById('sva');
      b.disabled = !left; b.textContent = left ? '☆ Lưu ' + left + ' từ còn lại vào sổ từ' : '★ Đã lưu cả bài';
    }
    paint();
    document.getElementById('tl').onclick = function (e) {
      var b = e.target.closest('[data-sv]'); if (!b) return; var w = b.getAttribute('data-sv'), C = A.cards();
      if (C[w]) { delCard(w); A.toast('Đã bỏ ' + w + ' khỏi sổ từ'); } else { addRow(w); A.toast('Đã lưu ' + w + ' vào sổ từ'); }
      paint();
    };
    document.getElementById('sva').onclick = function () { var k = 0; u.words.forEach(function (w) { if (addRow(w)) k++; }); paint(); A.toast('Đã lưu ' + k + ' từ vào sổ từ'); };
  }
  function toeic(id) {
    var t = TOP.filter(function (x) { return x.id === id; })[0], C = A.cards();
    if (!t) {
      title('Từ vựng TOEIC theo chủ đề');
      main.innerHTML = back('./', 'Trang chủ') + '<section class="hero sm"><h1>🎯 Từ vựng TOEIC theo chủ đề</h1><p>Những từ hay gặp trong đề TOEIC, chia theo chủ đề. Chọn một chủ đề để xem nghĩa, lọc theo bậc và lưu vào sổ từ để ôn.</p></section><div class="tgrid">' +
        TOP.map(function (x) { var s = x.words.filter(function (w) { return C[w]; }).length; return '<a class="tcard" href="?p=toeic&t=' + x.id + '"><span class="ti">' + x.icon + '</span><b>' + esc(x.name) + '</b><small>' + x.words.length + ' từ' + (s ? ' · đã lưu ' + s : '') + '</small>' + (s ? '<span class="tp"><i style="width:' + Math.round(s / x.words.length * 100) + '%"></i></span>' : '') + '</a>'; }).join('') + '</div>';
      return;
    }
    title(t.name + ' · TOEIC');
    var lv = 'all', h = back('?p=toeic', 'Tất cả chủ đề') + '<section class="hero sm"><h1>' + t.icon + ' ' + esc(t.name) + '</h1><p>' + t.words.length + ' từ hay gặp trong đề TOEIC, xếp từ thông dụng nhất trở xuống.</p></section>' +
      '<div class="lvf" role="group" aria-label="Lọc theo bậc">' + [['all', 'Tất cả'], ['A', 'A1–A2'], ['B1', 'B1'], ['B2', 'B2'], ['C', 'C1–C2']].map(function (x) { return '<button type="button" data-lv="' + x[0] + '" aria-pressed="' + (x[0] === 'all') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="tools"><input class="filt" id="tf" type="search" placeholder="Tìm trong chủ đề…" aria-label="Tìm trong chủ đề"><button class="btn" type="button" id="sva">☆ Lưu cả chủ đề vào sổ từ</button></div>' + (window.mdBar ? window.mdBar('tp=' + t.id) : '') + '<ul class="tl" id="tl"></ul>';
    main.innerHTML = h;
    function paint() {
      var C = A.cards(), q = A.norm(document.getElementById('tf').value), dq = A.deaccent(q), n = 0;
      document.getElementById('tl').innerHTML = t.words.map(function (w) {
        var r = HAS[w]; if (!r) return '';
        var L = r[1] || '', okL = lv === 'all' || (lv === 'A' ? /^A/.test(L) : lv === 'C' ? /^C/.test(L) : L === lv);
        var txt = w + ' ' + r[3].toLowerCase(); if (!okL || q && txt.indexOf(q) < 0 && A.deaccent(txt).indexOf(dq) < 0) return '';
        n++;
        return '<li><a class="tw" href="' + link(w) + '">' + esc(disp(w)) + '</a>' + lvb(L) + '<em class="tpos">' + esc(r[2]) + '</em><span class="tm">' + esc(r[3]) + '</span><button type="button" class="star' + (C[w] ? ' on' : '') + '" data-sv="' + esc(w) + '" aria-label="' + (C[w] ? 'Đã lưu ' : 'Lưu ') + esc(w) + '" aria-pressed="' + !!C[w] + '">' + (C[w] ? '★' : '☆') + '</button></li>';
      }).join('') || '<li class="muted">Không có từ nào khớp.</li>';
      var left = t.words.filter(function (w) { return !C[w] && HAS[w]; }).length, b = document.getElementById('sva');
      b.disabled = !left; b.textContent = left ? '☆ Lưu ' + left + ' từ còn lại vào sổ từ' : '★ Đã lưu cả chủ đề';
    }
    paint();
    document.querySelector('.lvf').onclick = function (e) { var b = e.target.closest('[data-lv]'); if (!b) return; lv = b.getAttribute('data-lv'); [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); paint(); };
    document.getElementById('tf').oninput = paint;
    document.getElementById('tl').onclick = function (e) {
      var b = e.target.closest('[data-sv]'); if (!b) return; var w = b.getAttribute('data-sv'), C = A.cards();
      if (C[w]) { delCard(w); A.toast('Đã bỏ ' + w + ' khỏi sổ từ'); } else { addRow(w); A.toast('Đã lưu ' + w + ' vào sổ từ'); }
      paint();
    };
    document.getElementById('sva').onclick = function () { var k = 0; t.words.forEach(function (w) { if (addRow(w)) k++; }); paint(); A.toast('Đã lưu ' + k + ' từ vào sổ từ'); };
  }

  /* ================= TIẾNG LÓNG / CHỮ VIẾT TẮT ================= */
  var TGP = null;
  function loadTags() {
    if (TGP) return TGP;
    return (TGP = new Promise(function (res) { var s = document.createElement('script'); s.src = 'data/tags.js?v=10'; s.onload = function () { res(window.MD_TAGS || { slang: [], abbr: [] }); }; s.onerror = function () { TGP = null; res({ slang: [], abbr: [] }); }; document.head.appendChild(s); }));
  }
  function tagList(kind) {
    var slang = kind === 'slang';
    title(slang ? 'Tiếng lóng' : 'Chữ viết tắt');
    var head = back('./', 'Trang chủ') + '<section class="hero sm"><h1>' + (slang ? '💬 Tiếng lóng' : '🔤 Chữ viết tắt') + '</h1><p>' + (slang
      ? 'Từ lóng hay gặp trên mạng xã hội, trong phim và khi nói chuyện với bạn bè. Nên <b>hiểu</b> khi gặp, nhưng chỉ dùng với bạn bè, <b>không dùng</b> trong email công việc hay bài thi.'
      : 'Chữ viết tắt trong email công sở, thông báo, quảng cáo (hay gặp ở TOEIC Part 7) và khi nhắn tin. Mỗi từ có dạng đầy đủ, cách đọc và dùng ở đâu.') + '</p></section>';
    main.innerHTML = head + '<p class="muted">Đang tải…</p>';
    loadTags().then(function (T) {
      var L = (T[kind] || []).filter(function (x) { return HAS[x[0]] && !A.bad(x[0]); });
      var MSG = /^(lol|omg|brb|idk|imo|imho|tbh|nvm|ttyl|dm|afk|icymi|irl|jk|smh|tmi|thx|pls|ngl|omw|rn|idc|ikr|lmk|hmu|np|ty|bff|gg)$/;
      var groups = slang ? [['all', 'Tất cả'], ['w', 'Cả từ là lóng'], ['s', 'Từ thường có nghĩa lóng']] : [['all', 'Tất cả'], ['work', 'Email, công việc'], ['msg', 'Nhắn tin']];
      L.sort(function (a, b) { return disp(a[0]).toLowerCase().localeCompare(disp(b[0]).toLowerCase()); });
      var g = 'all', h = head + '<div class="lvf" role="group" aria-label="Lọc">' + groups.map(function (x) { return '<button type="button" data-g="' + x[0] + '" aria-pressed="' + (x[0] === 'all') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<div class="tools"><input class="filt" id="tf" type="search" placeholder="Tìm trong danh sách…" aria-label="Tìm trong danh sách"></div><p class="muted" id="tn"></p><ul class="tl" id="tl"></ul>';
      main.innerHTML = h;
      function paint() {
        var C = A.cards(), q = A.norm(document.getElementById('tf').value), dq = A.deaccent(q), n = 0;
        document.getElementById('tl').innerHTML = L.map(function (x) {
          var w = x[0], r = HAS[w], m = MSG.test(w);
          if (g === 'w' && !x[2] || g === 's' && x[2] || g === 'msg' && !m || g === 'work' && m) return '';
          var txt = (w + ' ' + disp(w) + ' ' + x[1]).toLowerCase(); if (q && txt.indexOf(q) < 0 && A.deaccent(txt).indexOf(dq) < 0) return '';
          n++;
          return '<li><a class="tw" href="' + link(w) + '">' + esc(disp(w)) + '</a>' + lvb(r[1]) + '<em class="tpos">' + esc(r[2]) + '</em><span class="tm">' + esc(x[1]) + (x[2] ? '' : ' <i class="tas">· ' + (kind === 'abbr' ? 'cách viết tắt' : 'nghĩa lóng') + ' của từ thường</i>') + '</span><button type="button" class="star' + (C[w] ? ' on' : '') + '" data-sv="' + esc(w) + '" aria-label="' + (C[w] ? 'Đã lưu ' : 'Lưu ') + esc(w) + '" aria-pressed="' + !!C[w] + '">' + (C[w] ? '★' : '☆') + '</button></li>';
        }).join('') || '<li class="muted">Không có từ nào khớp.</li>';
        document.getElementById('tn').textContent = n + ' từ';
      }
      paint();
      document.querySelector('.lvf').onclick = function (e) { var b = e.target.closest('[data-g]'); if (!b) return; g = b.getAttribute('data-g'); [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); paint(); };
      document.getElementById('tf').oninput = paint;
      document.getElementById('tl').onclick = function (e) {
        var b = e.target.closest('[data-sv]'); if (!b) return; var w = b.getAttribute('data-sv'), C = A.cards();
        if (C[w]) { delCard(w); A.toast('Đã bỏ ' + disp(w) + ' khỏi sổ từ'); } else { addRow(w); A.toast('Đã lưu ' + disp(w) + ' vào sổ từ'); }
        paint();
      };
    });
  }

  /* ================= TRA NGƯỢC VIỆT → ANH ================= */
  var VIP = null;
  function loadVi() {
    if (VIP) return VIP;
    var get = function (o) { return fetch('data/vi.json', o).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    // số thứ tự trong vi.json phải khớp core.json cùng phiên bản; lệch (web vừa cập nhật) thì tải lại bản mới
    return (VIP = Promise.all([get(), A.ready()]).then(function (x) { if (x[0].v === A.cv()) return x[0]; return get({ cache: 'reload' }).then(function (j) { if (j.v !== A.cv()) throw 0; return j; }); }).then(function (j) {
      var rows = [], L = j.t.split('\n'), at = 0;
      for (var k = 0; k < L.length; k++) {
        var p = L[k].split('§'); at += parseInt(p[0], 36);
        for (var e = 1; e < p.length; e++) { if (!p[e]) continue; var S2 = p[e].split('¦'); for (var s = 0; s < S2.length; s++) if (S2[s]) rows.push([at, e - 1, s, S2[s]]); }
      }
      return rows;
    }).catch(function () { VIP = null; return []; }));
  }
  var IDIOM = /^(idiom|phrase)$/, TONE = /[\u0300\u0301\u0303\u0309\u0323]/g;
  // "huỷ" và "hủy", "hoà" và "hòa" viết khác chỗ đặt dấu: đưa dấu thanh về cuối âm tiết để so cho khớp
  function vkey(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\p{L}\p{M}]+/gu, function (t) { var m = t.match(TONE) || []; return t.replace(TONE, '') + m.join(''); }); }
  var PRE = new RegExp('^(' + ['sự', 'việc', 'cái', 'làm cho', 'bị', 'được', 'người', 'một cách'].map(vkey).join('|') + ')\\s');
  function viSearch(q, rows) {
    q = vkey(A.norm(q).replace(/[“”"]/g, '')); var dq = A.deaccent(q), plain = dq === q, best = {};
    var esc2 = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var wre = new RegExp('(^|[^\\p{L}\\p{M}])' + esc2(q) + '(?![\\p{L}\\p{M}])', 'u'), dre = new RegExp('(^|[^a-z])' + esc2(dq) + '(?![a-z])');
    // Gõ không dấu mà vẫn là chữ đúng ("ngon", "ma", "ban"): nếu có nghĩa khớp đúng y chữ đó thì bỏ các nghĩa chỉ khớp khi bỏ dấu ("ngốn", "mã", "bán")
    var hits = [], exact = false;
    for (var i = 0; i < rows.length; i++) {
      // lọc nhanh trước (bỏ dấu), chỉ dòng có thể khớp mới so kỹ
      var d0 = rows[i][5] || (rows[i][5] = A.deaccent(rows[i][3].toLowerCase()));
      if (d0.indexOf(dq) < 0) continue;
      var v = rows[i][4] || (rows[i][4] = vkey(rows[i][3])), sc = 0, ex = false;
      if (v.indexOf(q) >= 0) {
        var segs = v.split(/[,;\/()]|\s[-–]\s/).map(function (x) { return x.trim(); });
        if (segs.indexOf(q) >= 0) sc = 100;
        else if (segs.some(function (s) { return s.replace(PRE, '') === q; })) sc = 85;
        else if (wre.test(v)) sc = segs.some(function (s) { return s.indexOf(q + ' ') === 0; }) ? 60 : 45;
        else sc = 15;
        ex = true; if (sc >= 45) exact = true;
      } else if (plain) {
        var dv = A.deaccent(v); if (dv.indexOf(dq) < 0) continue;
        var dsegs = dv.split(/[,;\/()]|\s[-–]\s/).map(function (x) { return x.trim(); });
        sc = dsegs.indexOf(dq) >= 0 ? 90 : dre.test(dv) ? 40 : 10;
      }
      if (sc) hits.push([i, sc, ex]);
    }
    for (var h = 0; h < hits.length; h++) {
      if (exact && !hits[h][2]) continue;
      var i = hits[h][0], sc = hits[h][1], v = rows[i][4];
      var r = typeof rows[i][0] === 'number' ? RICH[rows[i][0]] : rows[i][0]; if (!r) continue;
      sc += [0, 14, 12, 9, 6, 3, 0][LVN[r[1]] || 4] + (rows[i][1] === 0 && rows[i][2] === 0 ? 8 : rows[i][2] === 0 ? 3 : 0) - (r[0].indexOf(' ') > 0 && !IDIOM.test(r[2]) ? 2 : 0) - Math.min(6, Math.floor(v.length / 25));
      var k = r[0]; if (!best[k] || best[k].sc < sc) best[k] = { sc: sc, r: r, ei: rows[i][1], si: rows[i][2], vi: rows[i][3] };
    }
    var all = Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return b.sc - a.sc || (LVN[a.r[1]] || 4) - (LVN[b.r[1]] || 4) || a.r[0].length - b.r[0].length; });
    var top = all.length ? all[0].sc : 0, cut = top >= 60 ? 40 : 0;
    all = all.filter(function (x) { return x.sc >= cut; });
    return { top: top, words: all.filter(function (x) { return !IDIOM.test(x.r[2].split(', ')[x.ei] || x.r[2]); }).slice(0, 10), idioms: all.filter(function (x) { return IDIOM.test(x.r[2].split(', ')[x.ei] || x.r[2]); }).slice(0, 8), more: all.length };
  }
  /* ---------- chỉ mục nhỏ data/vi-s/ (xem tools/build_learn.js): chỉ tải phần chứa tiếng đang tra ---------- */
  var VSN = null, VSF = {};
  function viHash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 128; return h; }
  function viGet(f) { return VSF[f] || (VSF[f] = fetch('data/vi-s/' + f + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { delete VSF[f]; throw e; })); }
  // các dòng chứa tiếng hiếm nhất của câu tra (null: câu không có tiếng nào để chọn file)
  function viRows(q) {
    var T = A.deaccent(vkey(A.norm(q).replace(/[“”"]/g, ''))).match(/[a-z]+/g);
    if (!T) return Promise.resolve(null);
    return (VSN || (VSN = viGet('_'))).then(function (m) {
      var own = Object.prototype.hasOwnProperty, count = function (t) { return own.call(m.n, t) ? m.n[t] : 0; };
      var t = T.reduce(function (a, b) { return count(b) < count(a) ? b : a; });
      var get = count(t) ? viGet(t.replace(/^(con|prn|aux|nul|com\d|lpt\d)$/, '$1_')).then(function (j) { return j.t; }) : viGet('_' + viHash(t)).then(function (j) { return own.call(j, t) ? j[t] : ''; });
      return get.then(function (s) {
        return s ? s.split('\n').map(function (line) { var a = line.split('|'); return [[a[0], a[1], a[2], '', '', a[6]], +a[3], +a[4], a[5]]; }) : [];
      });
    }).catch(function (e) { VSN = null; return null; });
  }
  // kết quả từ chỉ mục nhỏ đã chắc giống hệt tra cả vi.json chưa? Điểm từ 60: phần khớp nửa chữ (≤ 37) bị loại hết.
  function viSure(R) { var full = function (L, n) { return L.length >= n && L[n - 1].sc > 37; }; return R.top >= 60 || full(R.words, 10) && full(R.idioms, 8); }
  function viKey(R) { return R.words.concat(R.idioms).map(function (x) { return x.r[0] + ':' + x.ei + ':' + x.si; }).join(); }
  // cb(kết quả, cònTìm): gọi ngay với phần tìm được; chỉ tải cả vi.json khi phần đó chưa chắc đủ
  function viLookup(q, cb) {
    viRows(q).then(function (rows) {
      var R = rows && viSearch(q, rows);
      if (R && viSure(R)) return cb(R);
      var shown = R && R.words.length + R.idioms.length;
      if (shown) cb(R, true);
      loadVi().then(function (all) {
        var F = viSearch(q, all);
        if (!shown || all.length && viKey(F) !== viKey(R)) cb(F);
      });
    });
  }
  function vi(q) {
    q = String(q || '').trim(); title(q + ' (Việt → Anh)');
    if (A.inp) A.inp.value = q;
    main.innerHTML = '<p class="muted" style="margin-top:24px">Đang tìm các từ tiếng Anh có nghĩa “' + esc(q) + '”…</p>';
    var mine = location.search;
    viLookup(q, function (R) {
      if (location.search !== mine) return;
      var n = R.words.length + R.idioms.length;
      var h = '<section class="hero sm"><p class="kick">Tra ngược Việt → Anh</p><h1>“' + esc(q) + '” tiếng Anh là gì?</h1>';
      if (!n) { main.innerHTML = h + '<p>Chưa tìm thấy từ nào có nghĩa này. Em thử gõ ngắn hơn, hoặc gõ có dấu (ví dụ: <a href="?vi=' + encodeURIComponent('hủy bỏ') + '">hủy bỏ</a>, <a href="?vi=' + encodeURIComponent('cuộc họp') + '">cuộc họp</a>).</p></section>'; return; }
      h += '<p>' + (R.words.length > 1 ? 'Có ' + R.words.length + ' từ hay gặp, xếp theo mức thông dụng. Đọc phần <b>dùng khi nào</b> và ví dụ để chọn từ cho đúng.' : 'Bấm vào từ để xem đủ nghĩa, ví dụ và cấu trúc.') + '</p></section>';
      h += '<div id="vr">' + R.words.map(function (x, k) { return '<article class="vc" data-k="' + k + '"><header><a class="vw" href="' + link(x.r[0]) + '">' + esc(x.r[5] || disp(x.r[0])) + '</a>' + lvb(x.r[1]) + '<em>' + esc(x.r[2].split(', ')[x.ei] || x.r[2]) + '</em></header><p class="vm">' + esc(x.vi) + '</p><div class="vd muted">Đang tải ví dụ…</div></article>'; }).join('') + '</div>';
      if (R.idioms.length) h += '<section class="sec"><h2>Cụm từ &amp; thành ngữ có nghĩa này</h2><div class="chips">' + R.idioms.map(function (x) { return '<a href="' + link(x.r[0]) + '"><b>' + esc(x.r[5] || disp(x.r[0])) + '</b> <small class="muted">' + esc(x.vi) + '</small></a>'; }).join('') + '</div></section>';
      h += '<p class="muted" style="margin-top:22px">Mẹo: từ có bậc thấp hơn (A1, A2, B1) thường dùng hằng ngày; bậc C1–C2 trang trọng hoặc ít gặp hơn.</p>';
      main.innerHTML = h;
      // tải chi tiết: định nghĩa tiếng Anh (cho biết dùng khi nào), từ hay đi kèm, 1 ví dụ; ghi chú phân biệt nếu mục từ có
      var names = R.words.map(function (x) { return x.r[0]; });
      R.words.forEach(function (x, k) {
        rich(x.r[0]).then(function (d) {
          var e = d.entries[x.ei] || d.entries[0], s = e.senses[x.si] || e.senses[0], ex = (s.ex || [])[0], col = (s.col || [])[0], pat = (s.pat || []).slice(0, 2);
          var g = '<p class="vuse"><span class="vl">Dùng khi:</span> ' + esc(s.def) + (s.gw ? ' <small class="gwt">(' + esc(s.gw) + ')</small>' : '') + '</p>';
          if (pat.length || col) g += '<p class="vcol">' + (pat.length ? '<span class="vl">Cấu trúc:</span> ' + pat.map(esc).join(' · ') : '') + (pat.length && col ? '<br>' : '') + (col ? '<span class="vl">' + esc(col.t) + ':</span> ' + col.w.slice(0, 4).map(esc).join(' · ') : '') + '</p>';
          if (ex) g += '<p class="vex"><span class="en">' + esc(ex.en) + '</span><span class="tr">' + esc(ex.vi) + '</span></p>';
          if (d.note && names.some(function (o) { return o !== d.w && o.length > 2 && new RegExp('\\b' + o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(d.note); })) g += '<p class="vnote">💡 ' + esc(d.note) + '</p>';
          var el = document.querySelector('.vc[data-k="' + k + '"] .vd'); if (el) { el.className = 'vd'; el.innerHTML = g; }
        }).catch(function () { var el = document.querySelector('.vc[data-k="' + k + '"] .vd'); if (el) el.remove(); });
      });
    });
  }
  function viHits(q, cb) { viLookup(q, function (R, more) { if (!more) cb(R); }); }

  return { addRow: addRow, delCard: delCard, notebook: notebook, review: review, quiz: quiz, quizState: quizState, toeic: toeic, lop: lop, topicChips: topicChips, vi: vi, viHits: viHits, tagList: tagList, stats: stats, today: today };
};
