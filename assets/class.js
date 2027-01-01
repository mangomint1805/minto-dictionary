/* Minto Dictionary — dùng trên lớp: bộ từ giao cho học viên (link chia sẻ), nghe – viết, chiếu lớp, in phiếu.
   Một "bộ từ" lấy từ: ?w=a~b~c (bộ tự tạo) · ?u=<bài học> · ?tp=<chủ đề TOEIC> · ?so=1 (sổ từ).
   Bộ đã tạo lưu ở md.bo, bản nháp ở md.bonhap. */
window.MD_CLASS = function (A, LR) {
  'use strict';
  var esc = A.esc, disp = A.disp, link = A.link, J = A.J, S = A.S, main = A.main, RICH = A.RICH, HAS = A.HAS;
  var MAXW = 120;
  var CEFR = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };

  function title(t) { document.title = t + ' · Minto Dictionary'; if (A.inp) A.inp.value = ''; }
  function back(h, t) { return '<p class="crumb noprint"><a href="' + h + '">← ' + esc(t) + '</a></p>'; }
  function lvb(L) { return L ? '<span class="lvl ' + esc(L) + '">' + esc(L) + '</span>' : '<span class="lvl na" title="Chưa xếp mức CEFR">–</span>'; }
  function mix(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((r || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function usable(w) { return Object.prototype.hasOwnProperty.call(HAS, w) && (A.showV() || !A.bad(w)); }
  function uniq(a) { var seen = Object.create(null); return a.filter(function (w) { if (seen[w]) return false; seen[w] = 1; return true; }); }
  function enc(w) { return encodeURIComponent(w).replace(/%20/g, '+').replace(/~/g, '%7E'); }
  function setQs(name, words) { return (name ? 'n=' + enc(name) + '&' : '') + 'w=' + words.map(enc).join('~'); }
  function pageQs(p, qs) { return '?p=' + p + '&' + qs; }

  // đọc bộ từ theo tham số trên địa chỉ
  function getSet(P) {
    var u = P.get('u'), tp = P.get('tp'), s = null;
    if (u) {
      var L = (window.MD_LOP || []).filter(function (x) { return x.id === u; })[0];
      if (L) s = { name: L.cname + ' · ' + L.title.split(':')[0], words: L.words, qs: 'u=' + encodeURIComponent(u), back: '?p=lop&u=' + encodeURIComponent(u) };
    } else if (tp) {
      var T = (window.MD_TOEIC || []).filter(function (x) { return x.id === tp; })[0];
      if (T) s = { name: 'TOEIC · ' + T.name, words: T.words, qs: 'tp=' + encodeURIComponent(tp), back: '?p=toeic&t=' + encodeURIComponent(tp) };
    } else if (P.get('so')) {
      var C = A.cards();
      s = { name: 'Sổ từ', words: Object.keys(C).sort(function (a, b) { return (C[b].at || 0) - (C[a].at || 0); }), qs: 'so=1', back: '?p=so-tu' };
    } else if (P.get('w')) {
      var name = (P.get('n') || '').slice(0, 80), words = P.get('w').split('~').map(A.norm).filter(Boolean).slice(0, MAXW);
      s = { name: name || 'Bộ từ', words: words, qs: setQs(name, words), back: pageQs('bo', setQs(name, words)), custom: 1 };
    }
    if (s) s.words = uniq(s.words).filter(usable);
    return s;
  }
  function noSet() { title('Bộ từ'); main.innerHTML = back('./', 'Trang chủ') + '<div class="basic empty"><p><b>Bộ từ này chưa có từ nào.</b></p><p class="muted">Link có thể bị chép thiếu. Xin lại link, hoặc <a href="?p=bo">tạo bộ từ mới</a>.</p></div>'; }

  // thanh nút luyện tập dùng chung cho bộ từ, bài học, chủ đề TOEIC, sổ từ
  window.mdBar = function (qs) {
    return '<div class="tools cbar noprint" role="group" aria-label="Dùng trên lớp">' +
      '<a class="btn" href="?p=nghe&amp;' + esc(qs) + '">🎧 Nghe – viết</a>' +
      '<a class="btn" href="?p=chieu&amp;' + esc(qs) + '">🖥️ Chiếu lớp</a>' +
      '<a class="btn" href="?p=in&amp;' + esc(qs) + '">🖨️ In phiếu</a></div>';
  };

  var INFO = Object.create(null);
  function info(w) {
    return INFO[w] || (INFO[w] = fetch('data/w/' + encodeURIComponent(w) + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var ex = null; d.entries.some(function (e) { return e.senses.some(function (s) { if (!s.tag && s.ex && s.ex.length) { ex = s.ex[0]; return true; } return false; }); });
      return { us: d.us || '', uk: d.uk || '', ex: ex };
    }).catch(function () { delete INFO[w]; return { us: '', uk: '', ex: null }; }));
  }
  function spk(w, rg) { return '<button class="say' + (rg === 'uk' ? ' uk' : '') + '" type="button" data-say="' + esc(w) + '" data-rg="' + rg + '" aria-label="Nghe ' + esc(w) + '">' + A.SPK + '</button>'; }
  function picOf(w) { var M = window.MD_PIC; if (!M || !Object.prototype.hasOwnProperty.call(M, w)) return ''; var v = M[w]; return 'pics/' + (typeof v === 'string' ? v : v[0]) + '.svg'; }

  /* ================= TẠO BỘ TỪ ================= */
  function lemma(w) {
    if (usable(w)) return w;
    var F = window.MD_FORMS || {};
    if (Object.prototype.hasOwnProperty.call(F, w) && usable(F[w])) return F[w];
    return '';
  }
  // một dòng là một từ / cụm từ; bỏ số thứ tự, loại từ trong ngoặc, phần nghĩa sau dấu - : =
  function fromList(text) {
    var found = [], miss = [];
    text.split(/[\n,;]+/).forEach(function (line) {
      var t = line.replace(/^\s*(\d+\s*[.)]|[-•*+])\s*/, '').split(/\t|\s[-–—=]\s|\s*[:=]\s*/)[0].replace(/\([^)]*\)/g, ' ').replace(/\/[^\/]*\//g, ' ').replace(/[’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase().replace(/[.!?]+$/, '');
      if (!t) return;
      var k = lemma(t);
      if (!k && / /.test(t)) { var p = t.split(' '), head = lemma(p[0]); if (head) k = lemma([head].concat(p.slice(1)).join(' ')); }
      if (k) found.push(k); else miss.push(t);
    });
    return { found: uniq(found), miss: uniq(miss) };
  }
  // đoạn văn: dò cụm 3 từ, 2 từ rồi đến từng từ (theo dạng gốc)
  function fromText(text) {
    var found = [], F = window.MD_FORMS || {};
    text.replace(/[’]/g, "'").toLowerCase().split(/[.!?;:,()\[\]"“”\n—–]+/).forEach(function (seg) {
      var T = seg.match(/[a-z0-9]+(?:['-][a-z0-9]+)*/g); if (!T) return;
      for (var i = 0, used = 0; i < T.length; i++) {
        for (var n = 3; n >= 2 && i >= used; n--) {
          if (i + n > T.length) continue;
          var g = T.slice(i, i + n), k = lemma(g.join(' '));
          if (!k && Object.prototype.hasOwnProperty.call(F, g[0])) k = lemma([F[g[0]]].concat(g.slice(1)).join(' '));
          if (k && / /.test(k)) { found.push(k); used = i + n; break; }
        }
        var t = T[i].replace(/'s$/, ''), w = /^[a-z]/.test(t) && t.length > 1 ? lemma(t) : '';
        if (w) found.push(w);
      }
    });
    return { found: uniq(found).slice(0, 400), miss: [] };
  }
  function hard(w) { var L = HAS[w][1]; return L ? CEFR[L] >= 3 : true; }

  function saved() { var v = J('md.bo', []); return Array.isArray(v) ? v : []; }
  function create() {
    title('Tạo bộ từ cho lớp');
    var draft = J('md.bonhap', {}) || {}, mode = draft.mode === 'text' ? 'text' : 'list';
    main.innerHTML = back('./', 'Trang chủ') + '<section class="hero sm"><h1>📝 Bộ từ cho lớp</h1><p>Chọn từ, đặt tên, rồi gửi link cho học viên. Bộ từ nào cũng nghe – viết, chiếu lớp và in phiếu được.</p></section>' +
      '<form id="mk" class="mk2"><label for="bn">Tên bộ từ</label><input id="bn" class="filt" maxlength="80" placeholder="Ví dụ: Unit 3 – Office" autocomplete="off">' +
      '<div class="lvf" role="group" aria-label="Kiểu nhập"><button type="button" data-m="list" aria-pressed="' + (mode === 'list') + '">Danh sách từ</button><button type="button" data-m="text" aria-pressed="' + (mode === 'text') + '">Đoạn văn</button></div>' +
      '<label for="bt" id="btl"></label><textarea id="bt" rows="7" autocapitalize="off" spellcheck="false"></textarea>' +
      '<div class="tools" id="quick"><button class="btn sm" type="button" data-add="recent">+ Từ vừa tra</button><button class="btn sm" type="button" data-add="so">+ Từ trong sổ</button></div>' +
      '<div class="tools big"><button class="btn on" type="submit">Tìm từ</button></div></form><div id="pick"></div><div id="old"></div>';
    var bn = document.getElementById('bn'), bt = document.getElementById('bt'), mk = document.getElementById('mk');
    bn.value = draft.name || ''; bt.value = draft.text || '';
    function keep() { S('md.bonhap', { name: bn.value, text: bt.value, mode: mode }); }
    function label() {
      document.getElementById('btl').textContent = mode === 'list' ? 'Mỗi dòng một từ hoặc cụm từ (hoặc cách nhau bằng dấu phẩy)' : 'Dán bài đọc tiếng Anh, web tự lọc từ vựng';
      bt.placeholder = mode === 'list' ? 'invoice\nshipment\nlook forward to' : 'Dear customers, our store will be closed for renovation…';
      document.getElementById('quick').hidden = mode !== 'list';
    }
    label();
    bn.oninput = bt.oninput = keep;
    mk.querySelector('.lvf').onclick = function (e) { var b = e.target.closest('[data-m]'); if (!b) return; mode = b.getAttribute('data-m'); [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); label(); keep(); document.getElementById('pick').innerHTML = ''; };
    document.getElementById('quick').onclick = function (e) {
      var b = e.target.closest('[data-add]'); if (!b) return;
      var C = A.cards(), add = b.getAttribute('data-add') === 'so' ? Object.keys(C) : J('md.recent', []);
      var have = fromList(bt.value).found;
      add = add.filter(function (w) { return usable(w) && have.indexOf(w) < 0; });
      if (!add.length) return A.toast('Không có từ nào mới để thêm');
      bt.value = (bt.value.trim() ? bt.value.trim() + '\n' : '') + add.join('\n'); keep(); A.toast('Đã thêm ' + add.length + ' từ');
    };
    mk.onsubmit = function (e) {
      e.preventDefault(); keep();
      var R = mode === 'list' ? fromList(bt.value) : fromText(bt.value);
      pick(R, mode, bn);
    };
    old();
  }
  function old() {
    var box = document.getElementById('old'), L = saved();
    if (!box) return;
    box.innerHTML = L.length ? '<section class="sec"><h2>Bộ đã tạo trên máy này</h2><ul class="nb">' + L.map(function (x, i) {
      return '<li><div class="nw"><a href="' + esc(pageQs('bo', setQs(x.n, x.w))) + '">' + esc(x.n || 'Bộ từ') + '</a></div><p class="nd">' + x.w.length + ' từ · ' + esc(x.w.slice(0, 4).join(', ')) + (x.w.length > 4 ? '…' : '') + '</p><button class="x" type="button" data-del="' + i + '" aria-label="Xoá bộ ' + esc(x.n) + '">✕</button></li>';
    }).join('') + '</ul></section>' : '';
    box.onclick = function (e) { var b = e.target.closest('[data-del]'); if (!b) return; var L2 = saved(), i = +b.getAttribute('data-del'); if (!confirm('Xoá bộ "' + (L2[i].n || 'Bộ từ') + '" khỏi máy này? Link đã gửi vẫn mở được.')) return; L2.splice(i, 1); S('md.bo', L2); old(); };
  }
  function pick(R, mode, bn) {
    var box = document.getElementById('pick');
    if (!R.found.length) { box.innerHTML = '<div class="basic"><p>Chưa tìm được từ nào. ' + (R.miss.length ? 'Không có trong từ điển: <b>' + R.miss.map(esc).join(', ') + '</b>.' : 'Nhập vài từ rồi bấm Tìm từ nha.') + '</p></div>'; box.scrollIntoView({ block: 'nearest' }); return; }
    var on = Object.create(null), n = 0;
    R.found.forEach(function (w) { if ((mode === 'list' || hard(w)) && n < MAXW) { on[w] = 1; n++; } });
    var words = R.found.slice();
    if (mode === 'text') words.sort(function (a, b) { return (on[b] ? 1 : 0) - (on[a] ? 1 : 0) || (CEFR[HAS[b][1]] || 7) - (CEFR[HAS[a][1]] || 7); });
    box.innerHTML = '<section class="sec"><h2>Chọn từ</h2>' + (mode === 'text' ? '<p class="muted">Đã chọn sẵn từ B1 trở lên và từ chưa xếp mức. Bỏ bớt hoặc chọn thêm tuỳ lớp.</p>' : '') +
      (R.miss.length ? '<p class="vmini">Chưa có trong từ điển: ' + R.miss.map(esc).join(', ') + '</p>' : '') +
      '<div class="tools"><button class="btn sm" type="button" data-all="1">Chọn hết</button><button class="btn sm" type="button" data-all="0">Bỏ hết</button></div>' +
      '<ul class="pk">' + words.map(function (w) { return '<li><label><input type="checkbox" value="' + esc(w) + '"' + (on[w] ? ' checked' : '') + '><span class="pw"><b>' + esc(disp(w)) + '</b> ' + lvb(HAS[w][1]) + '<small>' + esc(HAS[w][3]) + '</small></span></label></li>'; }).join('') + '</ul>' +
      '<div class="mkbar"><button class="btn on" type="button" id="done"></button></div></section>';
    var boxes = [].slice.call(box.querySelectorAll('input[type=checkbox]')), done = document.getElementById('done');
    function chosen() { return boxes.filter(function (c) { return c.checked; }).map(function (c) { return c.value; }); }
    function count() { var k = chosen().length; done.textContent = k > MAXW ? 'Tối đa ' + MAXW + ' từ (đang chọn ' + k + ')' : 'Tạo bộ ' + k + ' từ →'; done.disabled = !k || k > MAXW; }
    box.onchange = count;
    box.onclick = function (e) { var b = e.target.closest('[data-all]'); if (b) { var v = b.getAttribute('data-all') === '1'; boxes.forEach(function (c) { c.checked = v; }); count(); } };
    done.onclick = function () {
      var w = chosen(), name = bn.value.trim();
      var L = saved().filter(function (x) { return !(x.n === name && name) && x.w.join('~') !== w.join('~'); });
      L.unshift({ n: name, w: w, at: Date.now() }); S('md.bo', L.slice(0, 30)); S('md.bonhap', {});
      history.pushState(null, '', pageQs('bo', setQs(name, w))); A.route(); window.scrollTo(0, 0);
    };
    count();
    box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  /* ================= TRANG BỘ TỪ (học viên mở từ link) ================= */
  function view(s) {
    title(s.name);
    var url = location.origin + location.pathname + pageQs('bo', s.qs);
    main.innerHTML = back('?p=bo', 'Bộ từ cho lớp') + '<section class="hero sm"><p class="kick">Bộ từ</p><h1>' + esc(s.name) + '</h1><p>' + s.words.length + ' từ. Bấm loa để nghe, bấm vào từ để xem đủ nghĩa và ví dụ.</p></section>' +
      '<div class="tools"><button class="btn on" type="button" id="shr">📤 Gửi link cho lớp</button><button class="btn" type="button" id="sva"></button></div>' + window.mdBar(s.qs) +
      '<ul class="tl snd" id="tl"></ul><p class="muted"><a href="#" id="edit">Sửa bộ này</a></p>';
    function paint() {
      var C = A.cards();
      document.getElementById('tl').innerHTML = s.words.map(function (w) {
        var r = HAS[w];
        return '<li>' + spk(w, 'us') + '<a class="tw" href="' + link(w) + '">' + esc(disp(w)) + '</a>' + lvb(r[1]) + '<em class="tpos">' + esc(r[2]) + '</em><span class="tm">' + esc(r[3]) + '</span><button type="button" class="star' + (C[w] ? ' on' : '') + '" data-sv="' + esc(w) + '" aria-label="' + (C[w] ? 'Đã lưu ' : 'Lưu ') + esc(w) + '" aria-pressed="' + !!C[w] + '">' + (C[w] ? '★' : '☆') + '</button></li>';
      }).join('');
      var left = s.words.filter(function (w) { return !C[w]; }).length, b = document.getElementById('sva');
      b.disabled = !left; b.textContent = left ? '☆ Lưu cả bộ vào sổ từ' : '★ Đã lưu cả bộ';
    }
    paint();
    document.getElementById('tl').onclick = function (e) {
      var b = e.target.closest('[data-sv]'); if (!b) return; var w = b.getAttribute('data-sv');
      if (A.cards()[w]) { LR.delCard(w); A.toast('Đã bỏ khỏi sổ từ'); } else { LR.addRow(w); A.toast('Đã lưu vào sổ từ'); }
      paint();
    };
    document.getElementById('sva').onclick = function () { var k = 0; s.words.forEach(function (w) { if (LR.addRow(w)) k++; }); paint(); A.toast('Đã lưu ' + k + ' từ vào sổ từ'); };
    document.getElementById('shr').onclick = function () {
      function copy() {
        var ok = function () { A.toast('Đã chép link, dán vào Zalo là được'); }, no = function () { prompt('Chép link này gửi cho lớp:', url); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, no); else no();
      }
      if (navigator.share) navigator.share({ title: s.name, text: 'Bộ từ: ' + s.name, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
      else copy();
    };
    document.getElementById('edit').onclick = function (e) { e.preventDefault(); S('md.bonhap', { name: s.name === 'Bộ từ' ? '' : s.name, text: s.words.join('\n'), mode: 'list' }); history.pushState(null, '', '?p=bo'); A.route(); window.scrollTo(0, 0); };
  }
  function set(P) {
    if (!P.get('w')) return create();
    var s = getSet(P); if (!s || !s.words.length) return noSet();
    view(s);
  }

  /* ================= NGHE – VIẾT ================= */
  function clean(t) { return String(t).toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?,]+$/, '').replace(/\s+/g, ' ').trim(); }
  // so từng chữ cái: tô chữ sai / thừa trong câu trả lời, chữ thiếu trong đáp án
  function letters(a, b, cls) {
    var n = a.length, m = b.length, L = [], i, j, h = '';
    for (i = n; i >= 0; i--) { L[i] = []; for (j = m; j >= 0; j--) L[i][j] = i === n || j === m ? 0 : a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]); }
    i = 0; j = 0;
    while (i < n) { if (j < m && a[i] === b[j]) { h += esc(a[i]); i++; j++; } else if (j >= m || L[i + 1][j] >= L[i][j + 1]) { h += '<em class="' + cls + '">' + (a[i] === ' ' ? '␣' : esc(a[i])) + '</em>'; i++; } else j++; }
    return h;
  }
  function dictation(P) {
    var s = getSet(P); if (!s || !s.words.length) return noSet();
    title('Nghe – viết · ' + s.name);
    var opt = J('md.nghe', {}) || {}, rg = opt.rg === 'uk' ? 'uk' : 'us', hint = opt.hint !== false, num = opt.num === 'all' ? 'all' : '10';
    var head = back(s.back, s.name) + '<section class="hero sm"><h1>🎧 Nghe – viết</h1></section>';
    function keepOpt() { S('md.nghe', { rg: rg, hint: hint, num: num }); }
    function start() {
      main.innerHTML = head + '<div class="basic"><p>Nghe từ rồi gõ lại cho đúng chính tả. Bộ này có <b>' + s.words.length + '</b> từ.</p>' +
        (s.words.length > 10 ? '<div class="lvf" role="group" aria-label="Số từ" data-k="num"><button type="button" data-v="10" aria-pressed="' + (num === '10') + '">10 từ ngẫu nhiên</button><button type="button" data-v="all" aria-pressed="' + (num === 'all') + '">Cả ' + s.words.length + ' từ</button></div>' : '') +
        '<div class="lvf" role="group" aria-label="Giọng đọc" data-k="rg"><button type="button" data-v="us" aria-pressed="' + (rg === 'us') + '">Giọng Mỹ</button><button type="button" data-v="uk" aria-pressed="' + (rg === 'uk') + '">Giọng Anh</button></div>' +
        '<label class="chk"><input type="checkbox" id="hn"' + (hint ? ' checked' : '') + '> Hiện nghĩa tiếng Việt để gợi ý</label>' +
        '<div class="tools big"><button class="btn on" type="button" id="go">▶ Bắt đầu</button></div></div>';
      main.querySelector('.basic').onclick = function (e) {
        var b = e.target.closest('[data-v]'); if (!b) return; var g = b.parentNode;
        if (g.getAttribute('data-k') === 'rg') rg = b.getAttribute('data-v'); else num = b.getAttribute('data-v');
        [].forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      };
      document.getElementById('go').onclick = function () { hint = document.getElementById('hn').checked; keepOpt(); var q = mix(s.words); run(num === 'all' ? q : q.slice(0, 10)); };
    }
    function run(q) {
      var i = 0, score = 0, wrong = [];
      function show() {
        if (i >= q.length) return finish();
        var w = q[i], r = HAS[w], target = clean(disp(w));
        var mask = target.replace(/[a-z0-9]/g, '•');
        main.innerHTML = head + '<div class="rvtop"><div class="bar" aria-hidden="true"><i style="width:' + Math.round(i / q.length * 100) + '%"></i></div><span>Từ ' + (i + 1) + '/' + q.length + '</span></div>' +
          '<div class="dict"><div class="dplay"><button class="say big' + (rg === 'uk' ? ' uk' : '') + '" type="button" id="pl" aria-label="Nghe lại">' + A.SPK + '</button><button class="btn sm" type="button" id="slow">🐢 Nghe chậm</button></div>' +
          '<p class="mask" aria-label="' + target.replace(/[^a-z0-9]/g, '').length + ' chữ cái">' + esc(mask) + '</p>' + (hint ? '<p class="dm">' + esc(r[3]) + ' <small>(' + esc(r[2]) + ')</small></p>' : '') +
          '<form id="df"><input id="da" class="filt" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Gõ từ em nghe được" aria-label="Gõ từ em nghe được"><button class="btn on" type="submit">Kiểm tra</button></form><button class="btn sm" type="button" id="dk">Chưa biết, xem đáp án</button><div id="fb" aria-live="polite"></div></div>';
        var da = document.getElementById('da');
        document.getElementById('pl').onclick = function () { A.say(w, rg); da.focus(); };
        document.getElementById('slow').onclick = function () { A.say(w, rg, 0.65); da.focus(); };
        var answered = false;
        function check(give) {
          if (answered) return;
          var a = clean(da.value); if (!give && !a) { da.focus(); return; }
          answered = true;
          var ok = !give && (a === target || a === clean(w));
          if (ok) score++; else wrong.push(w);
          da.disabled = true; document.querySelector('#df button').hidden = true; document.getElementById('dk').hidden = true;
          document.getElementById('fb').innerHTML = '<div class="fbk ' + (ok ? 'ok' : 'no') + '"><p><b>' + (ok ? '✓ Đúng rồi!' : give ? 'Đáp án:' : '✗ Chưa đúng.') + '</b></p>' +
            (!ok && !give ? '<p class="spell">Em gõ: ' + letters(a, target, 'bad') + '</p><p class="spell">Đúng là: ' + letters(target, a, 'good') + '</p>' : '') +
            '<p><a href="' + link(w) + '" target="_blank" rel="noopener"><b>' + esc(disp(w)) + '</b> ↗</a> <span class="ipa" id="dipa"></span> — ' + esc(r[3]) + '</p><button class="btn on" type="button" id="nx">' + (i + 1 < q.length ? 'Từ tiếp →' : 'Xem kết quả') + '</button></div>';
          info(w).then(function (d) { var el = document.getElementById('dipa'); if (el && q[i] === w) el.textContent = d[rg] || ''; });
          var nx = document.getElementById('nx'); nx.focus(); nx.onclick = function () { i++; show(); window.scrollTo(0, 0); };
        }
        document.getElementById('df').onsubmit = function (e) { e.preventDefault(); check(false); };
        document.getElementById('dk').onclick = function () { check(true); };
        A.say(w, rg); da.focus({ preventScroll: true });
      }
      function finish() {
        var C = A.cards(), can = wrong.filter(function (w) { return !C[w]; });
        main.innerHTML = head + '<div class="basic done"><p class="big">' + (score === q.length ? '🎉' : score >= q.length * 0.7 ? '👏' : '💪') + ' Đúng ' + score + '/' + q.length + ' từ</p>' +
          (wrong.length ? '<p>Từ viết sai: ' + wrong.map(function (w) { return '<a href="' + link(w) + '">' + esc(disp(w)) + '</a>'; }).join(', ') + '</p>' : '<p class="muted">Không sai từ nào, giỏi ghê!</p>') +
          '<div class="tools">' + (wrong.length ? '<button class="btn on" type="button" id="re">🔁 Viết lại từ sai</button>' : '') + (can.length ? '<button class="btn" type="button" id="svw">☆ Lưu ' + can.length + ' từ sai vào sổ từ</button>' : '') + '<button class="btn" type="button" id="ag">Làm lượt mới</button></div></div>';
        var re = document.getElementById('re'), sv = document.getElementById('svw');
        if (re) re.onclick = function () { run(mix(wrong)); };
        if (sv) sv.onclick = function () { can.forEach(function (w) { LR.addRow(w); }); sv.disabled = true; sv.textContent = '★ Đã lưu'; A.toast('Đã lưu vào sổ từ'); };
        document.getElementById('ag').onclick = start;
      }
      show();
    }
    start();
  }

  /* ================= CHIẾU LỚP ================= */
  function present(P) {
    var s = getSet(P); if (!s || !s.words.length) return noSet();
    title('Chiếu lớp · ' + s.name);
    var q = s.words.slice(), i = 0, open = false, ask = J('md.chieu', 'en') === 'vi' ? 'vi' : 'en';
    document.body.classList.add('md-show');
    main.innerHTML = '<div class="show" id="show"><div class="stop"><a class="btn sm" href="' + esc(s.back) + '" aria-label="Thoát chiếu lớp">✕ Thoát</a><b>' + esc(s.name) + '</b><span id="sn"></span></div>' +
      '<div class="sopt"><button class="btn sm" type="button" id="ask"></button><button class="btn sm" type="button" id="mx">🔀 Trộn</button>' + (document.documentElement.requestFullscreen ? '<button class="btn sm" type="button" id="fs">⛶ Toàn màn hình</button>' : '') + '</div>' +
      '<div class="stage" id="stage" tabindex="0" role="button" aria-label="Thẻ từ, bấm để hiện đáp án"></div>' +
      '<div class="snav"><button class="btn" type="button" id="pv">← Trước</button><button class="btn on" type="button" id="fl"></button><button class="say" type="button" id="sp" aria-label="Nghe">' + A.SPK + '</button><button class="btn" type="button" id="nt">Tiếp →</button></div></div>';
    var stage = document.getElementById('stage');
    function draw() {
      var w = q[i], r = HAS[w], pic = picOf(w);
      var img = pic ? '<img src="' + esc(pic) + '" alt="" width="200" height="200">' : '';
      var en = '<p class="sw1">' + esc(disp(w)) + '</p><p class="sipa ipa" id="sipa"></p>';
      var vi = '<p class="svi">' + esc(r[3]) + '</p><p class="spos">' + esc(r[2]) + '</p>';
      var h = ask === 'en' ? en + (open ? img + vi : '') : img + vi + (open ? en : '');
      if (open) h += '<p class="sex" id="sex"></p>';
      stage.innerHTML = '<div class="sin">' + h + '</div>';
      document.getElementById('sn').textContent = (i + 1) + '/' + q.length;
      document.getElementById('ask').textContent = ask === 'en' ? 'Hỏi: tiếng Anh' : 'Hỏi: nghĩa Việt';
      document.getElementById('fl').textContent = open ? 'Ẩn' : 'Hiện đáp án';
      document.getElementById('sp').style.visibility = ask === 'vi' && !open ? 'hidden' : '';
      document.getElementById('pv').disabled = !i; document.getElementById('nt').disabled = i === q.length - 1;
      info(w).then(function (d) {
        if (q[i] !== w) return;
        var a = document.getElementById('sipa'), b = document.getElementById('sex');
        if (a) a.textContent = d.us;
        if (b && d.ex) b.innerHTML = '<span>' + esc(d.ex.en) + '</span><small>' + esc(d.ex.vi) + '</small>';
      });
    }
    function go(n) { if (n < 0 || n >= q.length) return; i = n; open = false; draw(); }
    function flip() { open = !open; draw(); }
    stage.onclick = flip;
    document.getElementById('fl').onclick = flip;
    document.getElementById('pv').onclick = function () { go(i - 1); };
    document.getElementById('nt').onclick = function () { go(i + 1); };
    document.getElementById('sp').onclick = function () { A.say(q[i], 'us'); };
    document.getElementById('mx').onclick = function () { q = mix(q); i = 0; open = false; draw(); A.toast('Đã trộn thứ tự'); };
    document.getElementById('ask').onclick = function () { ask = ask === 'en' ? 'vi' : 'en'; S('md.chieu', ask); open = false; draw(); };
    var fs = document.getElementById('fs');
    if (fs) fs.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () {}); };
    document.onkeydown = function (e) {
      if (!document.getElementById('show')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(i + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(i - 1); }
      else if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest && e.target.closest('a,button')) return; e.preventDefault(); flip(); }
    };
    draw();
  }

  /* ================= IN PHIẾU ================= */
  function rng(seed) { return function () { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; }; }
  function sheet(P) {
    var s = getSet(P); if (!s || !s.words.length) return noSet();
    title('In phiếu · ' + s.name);
    var kind = 'list', key = false, first = true, IPA = Object.create(null);
    var seed = 1 + s.words.join('').split('').reduce(function (a, c) { return (a * 31 + c.charCodeAt(0)) % 1000003; }, 7);
    document.body.classList.add('md-print');
    var K = [['list', 'Bảng từ'], ['en', 'Điền tiếng Anh'], ['vi', 'Điền nghĩa'], ['match', 'Nối từ']];
    main.innerHTML = back(s.back, s.name) + '<div class="noprint"><section class="hero sm"><h1>🖨️ In phiếu</h1></section>' +
      '<div class="lvf" role="group" aria-label="Kiểu phiếu" id="kd">' + K.map(function (k) { return '<button type="button" data-k="' + k[0] + '" aria-pressed="' + (k[0] === kind) + '">' + k[1] + '</button>'; }).join('') + '</div>' +
      '<label class="chk" id="lf"><input type="checkbox" id="fc1" checked> Gợi ý chữ cái đầu</label><label class="chk" id="lk"><input type="checkbox" id="kc"> In kèm đáp án (trang riêng)</label>' +
      '<div class="tools big"><button class="btn on" type="button" id="pr">In / Lưu PDF</button></div><p class="muted">Xem trước:</p></div><div class="paper" id="paper"></div>';
    var paper = document.getElementById('paper');
    function tbl(head, rows) { return '<table><thead><tr>' + head.map(function (h) { return '<th class="' + h[1] + '">' + h[0] + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table>'; }
    function ipaCell(t) { return String(t || '').split(' ').map(function (p) { return '<span>' + esc(p) + '</span>'; }).join(' '); }
    function hintOf(w) { return disp(w).split(' ').map(function (p) { return p.charAt(0) + p.slice(1).replace(/[a-z0-9]/gi, ' _'); }).join('   '); }
    function draw() {
      var W = s.words, h = '<div class="ph"><b>Minto English</b><h2>' + esc(s.name) + '</h2><p class="who">Họ tên: ………………………………… &nbsp; Lớp: ………… &nbsp; Ngày: …………</p></div>', ans = '';
      function num(k) { return '<td class="c">' + (k + 1) + '</td>'; }
      function full() { return tbl([['#', 'c'], ['Từ', ''], ['Phiên âm', ''], ['Nghĩa', '']], W.map(function (w, k) { return '<tr>' + num(k) + '<td><b>' + esc(disp(w)) + '</b> <i>(' + esc(HAS[w][2]) + ')</i></td><td class="ipa">' + ipaCell(IPA[w]) + '</td><td>' + esc(HAS[w][3]) + '</td></tr>'; })); }
      if (kind === 'list') h += full();
      else if (kind === 'en') {
        var E = mix(W, rng(seed));
        h += '<p class="task">Viết từ tiếng Anh đúng với nghĩa đã cho.</p>' + tbl([['#', 'c'], ['Nghĩa', ''], ['Từ tiếng Anh', 'wide']], E.map(function (w, k) { return '<tr>' + num(k) + '<td>' + esc(HAS[w][3]) + ' <i>(' + esc(HAS[w][2]) + ')</i></td><td class="hint">' + (first ? esc(hintOf(w)) : '') + '</td></tr>'; }));
        ans = tbl([['#', 'c'], ['Từ tiếng Anh', '']], E.map(function (w, k) { return '<tr>' + num(k) + '<td>' + esc(disp(w)) + '</td></tr>'; }));
      } else if (kind === 'vi') {
        var V = mix(W, rng(seed + 1));
        h += '<p class="task">Viết nghĩa tiếng Việt của mỗi từ.</p>' + tbl([['#', 'c'], ['Từ', ''], ['Phiên âm', ''], ['Nghĩa', 'wide']], V.map(function (w, k) { return '<tr>' + num(k) + '<td><b>' + esc(disp(w)) + '</b> <i>(' + esc(HAS[w][2]) + ')</i></td><td class="ipa">' + ipaCell(IPA[w]) + '</td><td></td></tr>'; }));
        ans = tbl([['#', 'c'], ['Từ', ''], ['Nghĩa', '']], V.map(function (w, k) { return '<tr>' + num(k) + '<td>' + esc(disp(w)) + '</td><td>' + esc(HAS[w][3]) + '</td></tr>'; }));
      } else {
        var M = mix(W, rng(seed + 2)), r = rng(seed + 3), keys = [], size = 8, n = Math.ceil(M.length / size), at = 0;
        h += '<p class="task">Nối mỗi từ với nghĩa đúng: viết chữ cái vào ô trống.</p>';
        for (var g = 0; g < n; g++) {
          var G = M.slice(at, at + Math.ceil((M.length - at) / (n - g))), base = at; at += G.length;
          var order = mix(G, r);
          if (G.length > 1 && order.every(function (w, k) { return w === G[k]; })) order.reverse();
          h += tbl([['#', 'c'], ['Từ', ''], ['Trả lời', 'c'], ['', 'c'], ['Nghĩa', '']], G.map(function (w, k) {
            keys.push((base + k + 1) + ' – ' + String.fromCharCode(97 + order.indexOf(w)));
            return '<tr>' + num(base + k) + '<td><b>' + esc(disp(w)) + '</b></td><td class="c ans"></td><td class="c"><b>' + String.fromCharCode(97 + k) + '</b></td><td>' + esc(HAS[order[k]][3]) + '</td></tr>';
          }));
        }
        ans = '<p class="keys">' + keys.join(' &nbsp;·&nbsp; ') + '</p>';
      }
      if (key && ans) h += '<div class="anskey"><h2>Đáp án · ' + esc(s.name) + '</h2>' + ans + '</div>';
      paper.innerHTML = h;
      document.getElementById('lf').hidden = kind !== 'en'; document.getElementById('lk').hidden = kind === 'list';
    }
    document.getElementById('kd').onclick = function (e) { var b = e.target.closest('[data-k]'); if (!b) return; kind = b.getAttribute('data-k'); [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); };
    document.getElementById('fc1').onchange = function () { first = this.checked; draw(); };
    document.getElementById('kc').onchange = function () { key = this.checked; draw(); };
    document.getElementById('pr').onclick = function () { window.print(); };
    draw();
    Promise.all(s.words.map(function (w) { return info(w).then(function (d) { IPA[w] = d.us || d.uk; }); })).then(function () { if (paper.isConnected) draw(); });
  }

  function leave() { document.body.classList.remove('md-show', 'md-print'); }
  return { set: set, dictation: dictation, present: present, sheet: sheet, leave: leave };
};
