/* Minto Dictionary — tìm từ, hiện mục từ (data/w/<từ>.json), từ điển rút gọn dự phòng (data/basic.js) */
(function () {
  'use strict';
  // RICH / HAS rỗng lúc mở trang, được đổ dữ liệu tại chỗ khi tải xong (xem phần "nạp danh sách từ")
  var RICH = [], HAS = {}, BASIC = null, main = document.getElementById('main');
  var READY = false, FULL = false, SEQ = 0; // READY: có từ, bậc, từ loại, dạng chia · FULL: có thêm nghĩa ngắn
  var POSV = { noun: 'danh từ', verb: 'động từ', adjective: 'tính từ', adverb: 'trạng từ', preposition: 'giới từ', conjunction: 'liên từ', pronoun: 'đại từ', determiner: 'từ hạn định', exclamation: 'thán từ', 'phrasal verb': 'cụm động từ', 'modal verb': 'động từ khuyết thiếu', 'auxiliary verb': 'trợ động từ', number: 'số từ', predeterminer: 'từ hạn định', idiom: 'thành ngữ', phrase: 'cụm từ' };
  var POSS = { noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv', preposition: 'prep', conjunction: 'conj', pronoun: 'pron' };

  /* ---------- nhãn: từ thô tục / miệt thị (ẩn mặc định), tiếng lóng, viết tắt ---------- */
  var VULG = { vulgar: 1, 'very-vulgar': 1, slur: 1 }, TAGV = { vulgar: '⚠ Từ thô tục', 'very-vulgar': '⚠⚠ Rất thô tục', slur: '🚫 Từ miệt thị, xúc phạm' }, CHIP = { slang: 'Tiếng lóng', abbr: 'Viết tắt' };
  function rtag(w) { var r = HAS[w]; return r && r[4] || ''; }
  // cả mục là từ thô tục / miệt thị (tra cả dạng chia: fucked → fuck)
  function bad(w) { if (VULG[rtag(w)]) return true; var f = (window.MD_FORMS || {})[w]; return !!(f && VULG[rtag(f)]); }
  // có nghĩa thô tục / miệt thị ở bất kỳ đâu (ass, screw…): tránh ở Từ của hôm nay, quiz
  function badAny(w) { return bad(w) || /^\+.*(vulgar|slur)/.test(rtag(w)); }
  function showV() { return !!J('md.vulgar', false); }
  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CAP = /^(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|english|british|american|german|french|chinese|japanese|vietnamese|england|china|japan|america|europe|european|asia|asian|africa|african|christmas|internet|alsatian|alzheimer's|americanization|antarctic|arctic|brit|britain|cantonese|celsius|christian|christianity|englishman|englishwoman|fahrenheit|highlander|impressionism|jewish|judaism|pilates|protestant)$/;
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function disp(w, d) { if (HAS[w] && HAS[w][5]) return HAS[w][5]; if (w === 'china' && d) return 'China / china'; var DUAL = { pm: ['p.m. / PM', 'p.m.'], god: ['God / god', 'god'], bible: ['Bible / bible', 'Bible'], mandarin: ['Mandarin / mandarin', 'mandarin'], scotch: ['Scotch / scotch', 'scotch'] }; if (own(DUAL, w)) return DUAL[w][d ? 0 : 1]; if (w === 'may' || w === 'march') return w; var UP = { ai: 'AI', abc: 'ABC', uv: 'UV', ufo: 'UFO', mc: 'MC', nda: 'NDA', noel: 'Noel', olympic: 'Olympic', olympian: 'Olympian', rv: 'RV', phd: 'PhD', gps: 'GPS', hq: 'HQ', icu: 'ICU', pc: 'PC', mp: 'MP', tv: 'TV', vip: 'VIP', atm: 'ATM', gp: 'GP', jew: 'Jew', cd: 'CD', i: 'I', suv: 'SUV', id: 'ID', iou: 'IOU', mr: 'Mr', mrs: 'Mrs', ms: 'Ms', dr: 'Dr', scrooge: 'Scrooge', 't-shirt': 'T-shirt', 'x-ray': 'X-ray', ie: 'i.e.', eg: 'e.g.', 'u-turn': 'U-turn' }; if (own(UP, w)) return UP[w]; if (/ /.test(w)) w = w.replace(/\b(greek|joneses|mccoy|rubicon|rome|romans|abc|alice|larry|english|german|french|dutch|christmas|ponzi|swiss)\b/g, function (m) { return m === 'mccoy' ? 'McCoy' : m === 'abc' ? 'ABC' : m.charAt(0).toUpperCase() + m.slice(1); }).replace('makes jack a', 'makes Jack a').replace('a u-turn', 'a U-turn').replace('member of parliament', 'Member of Parliament').replace(/^pa system/, 'PA system').replace('global south', 'Global South').replace('the milky way', 'the Milky Way').replace('the grim reaper', 'the Grim Reaper').replace('the united kingdom', 'the United Kingdom').replace('the united nations', 'the United Nations').replace(/^user id$/, 'user ID').replace(/^vip /, 'VIP ').replace(/^3d /, '3D '); if (/^(black friday|boxing day|april fool's day|april fool|father's day|mother's day|easter bunny|prince charming|plan b|renaissance man|generation y|mr right)$/.test(w)) return w.replace(/(^| )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); if (/ /.test(w)) w = w.replace(/(^| )i(?=[ ']|$)/g, '$1I'); return CAP.test(w) ? w.charAt(0).toUpperCase() + w.slice(1) : w; }
  function dispE(w, pos) { if (w === 'pm' && pos === 'noun') return 'PM'; return disp(w); }
  /* tô chỗ đọc khác giữa các loại từ (graduate: /ˈɡrædʒ.u.ət/ ↔ /ˈɡrædʒ.u.eɪt/) */
  function ipaHtml(ipa, others) {
    var raw = String(ipa || ''), core = raw.replace(/^\/|\/$/g, ''), A = core.split('.'), M = A.map(function (x) { return x.split('').map(function () { return 0; }); });
    (others || []).forEach(function (o) {
      o = String(o || '').replace(/^\/|\/$/g, ''); if (!o || o === core) return;
      var B = o.split('.');
      A.forEach(function (a, i) {
        var j = A.length === B.length ? i : B.length - (A.length - i), b = j >= 0 ? B[j] : '';
        if (a === b) return;
        var p = 0, q = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
        while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
        for (var k = p; k < a.length - q; k++) M[i][k] = 1;
      });
    });
    var out = A.map(function (a, i) { var h = '', on = 0; a.split('').forEach(function (c, k) { if (M[i][k] && !on) { h += '<mark>'; on = 1; } if (!M[i][k] && on) { h += '</mark>'; on = 0; } h += esc(c); }); return h + (on ? '</mark>' : ''); }).join('.');
    return /^\//.test(raw) ? '/' + out + '/' : out;
  }
  function link(w) { return '?w=' + encodeURIComponent(w); }
  function pkeys(p) {
    var s = String(p || '').toLowerCase().replace(/\([^)]*\)/g, ' ').split(' / ')[0].replace(/\bsb\/sth\b|\bsth\/sb\b/g, 'sth').replace(/([a-z'’]+)(\/[a-z'’]+)+/g, '$1').replace(/[!?.,;:"…]/g, ' ').replace(/\bsb's\b/g, "someone's");
    return [norm(s.replace(/(\s(sb|sth))+\s*$/, '').replace(/\bsb\b/g, 'someone').replace(/\bsth\b/g, 'something')), norm(s.replace(/\b(sb|sth|someone's)\b/g, ' '))];
  }
  function toast(m) { var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200); }
  function norm(s) { return String(s || '').toLowerCase().trim().replace(/\s+/g, ' '); }
  var VKC = [], DKC = [], TONES = /[\u0300\u0301\u0303\u0309\u0323]/g;
  function vkey(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\p{L}\p{M}]+/gu, function (t) { var m = t.match(TONES) || []; return t.replace(TONES, '') + m.join(''); }); }
  function deaccent(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }

  /* ---------- nạp danh sách từ: chạy ngầm, trang không phải chờ (định dạng: tools/rich.js) ---------- */
  var readyP = null, fullP = null, CV = '';
  function getJson(u, o) { return fetch(u, o).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  // nhường máy cho thao tác của người dùng giữa các lát việc nặng
  var TASKS = [], CH = new MessageChannel();
  CH.port1.onmessage = function () { TASKS.shift()(); };
  function later(f) { TASKS.push(f); CH.port2.postMessage(0); }
  function fillCore(c) {
    var L = c.t.split('\n'), prev = '', k = 0;
    CV = c.v; RICH.length = 0;
    return new Promise(function (res) {
      (function slice() {
        for (var end = Math.min(L.length, k + 4000); k < end; k++) {
          var a = L[k].split('|');
          prev = prev.slice(0, parseInt(a[0].charAt(0), 36)) + a[0].slice(1);
          var old = own(HAS, prev) ? HAS[prev] : null, r = [prev, a[1], c.pos[a[2]], old ? old[3] : ''];
          if (a.length > 3) r.push(a[3]);
          if (a.length > 4) r.push(a[4]);
          RICH.push(r); HAS[prev] = r;
        }
        if (k < L.length) later(slice); else res();
      })();
    });
  }
  function loadForms() {
    return new Promise(function (res) { var s = document.createElement('script'); s.src = 'data/forms.js?v=13'; s.onload = s.onerror = res; document.head.appendChild(s); });
  }
  function whenReady() {
    return readyP || (readyP = Promise.all([getJson('data/core.json'), loadForms()]).then(function (x) { return fillCore(x[0]); }).then(function () { READY = true; arrived(); }).catch(function (e) { readyP = null; throw e; }));
  }
  var glossP = null;
  function getGloss() { if (!glossP) { glossP = getJson('data/nghia.json'); glossP.catch(function () { glossP = null; }); } return glossP; }
  function whenFull() {
    return fullP || (fullP = whenReady().then(getGloss).then(function (g) {
      if (g.v !== CV) { // web vừa được cập nhật giữa 2 lần tải: lấy bản mới rồi mở lại (một lần)
        if (!sessionStorage.getItem('md.lech')) { sessionStorage.setItem('md.lech', '1'); return Promise.all([getJson('data/core.json', { cache: 'reload' }), getJson('data/nghia.json', { cache: 'reload' })]).then(function () { location.reload(); throw 0; }); }
        throw 0;
      }
      glossP = null;
      var T = g.t.split('\n'); for (var i = 0; i < RICH.length; i++) RICH[i][3] = T[i] || '';
      FULL = true; arrived();
    }).catch(function (e) { fullP = null; throw e; }));
  }
  // dữ liệu vừa về: vẽ lại những chỗ đang chờ
  function arrived() {
    if (inp && document.activeElement === inp && inp.value) suggest();
    fillHome();
    if (FULL) [].forEach.call(main.querySelectorAll('li[data-g]'), function (li) {
      var a = li.getAttribute('data-g').split('|'), vi = synVi(a[0], a[1]); li.removeAttribute('data-g');
      if (vi) li.insertAdjacentHTML('beforeend', '<span>' + esc(vi) + '</span>');
    });
  }
  function loadFail() { main.innerHTML = '<div class="basic"><p>Chưa tải được danh sách từ. Kiểm tra mạng rồi tải lại trang nhé.</p></div>'; }

  /* ---------- dòng lẻ theo chữ đầu (data/goi-y/, data/hoc*.json): dùng khi chưa có cả danh sách ---------- */
  var SH = {}, SHP = {};
  function addRows(rows) { rows.forEach(function (r) { if (!own(HAS, r[0])) HAS[r[0]] = r; }); }
  function skey(p) { return p.replace(/[^a-z0-9]/g, function (c) { return '_' + c.charCodeAt(0).toString(16) + '_'; }).replace(/^(con|prn|aux|nul|com\d|lpt\d)$/, '$1_'); }
  function shardAt(url) {
    return SHP[url] || (SHP[url] = fetch(url).then(function (r) { if (r.status === 404) return { r: [] }; if (!r.ok) throw 0; return r.json(); }).then(function (j) { addRows(j.r); SH[url] = j; return j; }).catch(function (e) { delete SHP[url]; throw e; }));
  }
  function gurl(k) { return 'data/goi-y/' + skey(k) + '.json'; }
  // các dòng bắt đầu bằng q: {rows} nếu đã có, {need: url} nếu phải tải thêm
  function prefixRows(q) {
    var n = Math.min(2, q.length);
    for (;;) {
      var j = SH[gurl(q.slice(0, n))];
      if (!j) return { need: gurl(q.slice(0, n)) };
      if (j.s && q.length > n) { n++; continue; }
      return { rows: j.r };
    }
  }
  function rowFor(w) {
    return (function walk(n) { return shardAt(gurl(w.slice(0, n))).then(function (j) { if (j.s && w.length > n && !own(HAS, w)) return walk(n + 1); }); })(Math.min(2, w.length));
  }
  function needWords(ws) {
    var miss = ws.filter(function (w) { return w && !own(HAS, w); });
    if (miss.length > 150) return whenFull();
    return Promise.all(miss.map(rowFor));
  }

  function loadBasic() {
    if (BASIC) return Promise.resolve(BASIC);
    if (loadBasic.p) return loadBasic.p;
    return (loadBasic.p = new Promise(function (res) {
      var s = document.createElement('script'); s.src = 'data/basic.js?v=1';
      s.onload = function () { BASIC = window.MD_BASIC || { e: {}, f: {} }; BASIC.keys = Object.keys(BASIC.e); res(BASIC); };
      s.onerror = function () { BASIC = { e: {}, f: {}, keys: [] }; res(BASIC); };
      document.head.appendChild(s);
    }));
  }
  function lemma(q) { q = norm(q); if (HAS[q]) return q; var mf = (window.MD_FORMS || {})[q]; if (mf && HAS[mf]) return mf; var qd = q.replace(/\./g, ''); if (qd !== q && HAS[qd]) return qd; if (!BASIC) return q; var f = BASIC.f[q]; if (f && HAS[f]) return f; if (BASIC.e[q]) return q; return f || q; }

  /* ---------- phát âm ---------- */
  function say(w, rg, rate) {
    // phát âm nằm ở repo riêng: giọng Anh ở audio1, giọng Mỹ ở audio2, từ mới sau này (cả 2 giọng) ở audio3 vì 2 repo kia sắp đầy
    var f = encodeURIComponent(w) + '.mp3', d = rg === 'uk' ? 'uk/' : 'us/', r = rg === 'uk' ? 'audio1' : 'audio2',
      src = ['https://mangomint1805.github.io/' + r + '/' + d + f, 'https://mangomint1805.github.io/audio3/' + d + f,
        'https://raw.githubusercontent.com/mangomint1805/' + r + '/main/' + d + f, 'https://raw.githubusercontent.com/mangomint1805/audio3/main/' + d + f];
    (function next(i) {
      if (i < src.length) { var a = new Audio(src[i]); if (rate) a.defaultPlaybackRate = a.playbackRate = rate; a.play().catch(function () { next(i + 1); }); return; }
      try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(w.split('~')[0]); u.lang = rg === 'uk' ? 'en-GB' : 'en-US'; u.rate = rate || 0.85; speechSynthesis.speak(u); } catch (e) { toast('Máy này chưa phát âm được.'); }
    })(0);
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-say]'); if (b) say(b.getAttribute('data-say'), b.getAttribute('data-rg')); });

  /* ---------- tìm gần giống: gõ thiếu từ, khác đại từ, sai chính tả nhẹ ---------- */
  var STOPW = { a: 1, an: 1, the: 1, one: 1, "one's": 1, oneself: 1, yourself: 1, yourselves: 1, myself: 1, himself: 1, herself: 1, itself: 1, ourselves: 1, themselves: 1, someone: 1, "someone's": 1, somebody: 1, "somebody's": 1, something: 1, sb: 1, sth: 1, "sb's": 1, your: 1, my: 1, his: 1, her: 1, their: 1, our: 1, its: 1, you: 1, me: 1, him: 1, them: 1, us: 1 }, TOK = null, TOKK = null;
  function toks(s) { return s.toLowerCase().replace(/[’]/g, "'").split(/[\s\-\/,.!?]+/).filter(function (t) { return t && !STOPW[t]; }); }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p = [], q = [], c, i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { c = [i]; var lo = i; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], q[j - 2] + 1); if (c[j] < lo) lo = c[j]; } if (lo > max) return max + 1; q = p; p = c; }
    return p[b.length];
  }
  function tokMatch(w, t, last) {
    if (t === w) return 3;
    if (last && w.length >= 2 && t.indexOf(w) === 0) return 2;
    if (w.length >= 4 && t.length >= 4 && Math.abs(t.length - w.length) <= 3 && (t.indexOf(w) === 0 || w.indexOf(t) === 0)) return 2;
    if (w.length >= 4) { var m = w.length >= 7 ? 2 : 1, d = lev(w, t, m); if (d <= m) return 3 - d; }
    return 0;
  }
  // mỗi chữ cái một bit; sửa tối đa m lỗi thì chữ cái của w vắng trong t không thể quá m (lọc trước, khỏi tính lev)
  function mask(t) { var m = 0; for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i) - 97; m |= 1 << (c >= 0 && c < 26 ? c : 26); } return m; }
  function bits(x) { var n = 0; while (x) { x &= x - 1; n++; } return n; }
  var TOKM = null, TOKN = 0;
  function* nearGen(q, lim) {
    var qw = toks(q); if (!qw.length || !RICH.length) return [];
    if (!TOKK || TOKN !== RICH.length) {
      var T = Object.create(null), n = RICH.length;
      for (var k = 0; k < n; k++) { if (!(k % 1000)) yield; var tk = toks(RICH[k][0]); for (var j = 0; j < tk.length; j++) (T[tk[j]] || (T[tk[j]] = [])).push(k); }
      var keys = Object.keys(T), M = new Int32Array(keys.length);
      for (var x = 0; x < keys.length; x++) M[x] = mask(keys[x]);
      TOK = T; TOKK = keys; TOKM = M; TOKN = n;
    }
    var F = window.MD_FORMS || {}, hit = {};
    for (var wi = 0; wi < qw.length; wi++) {
      var w = qw[wi], alt = F[w] && F[w] !== w ? F[w] : '', last = wi === qw.length - 1, seenRow = {}, mw = mask(w), ma = mask(alt);
      var miss = w.length >= 4 ? (w.length >= 7 ? 2 : 1) : 0, amiss = alt.length >= 4 ? (alt.length >= 7 ? 2 : 1) : 0;
      for (var ti = 0; ti < TOKK.length; ti++) {
        if (!(ti % 2000)) yield;
        var t = TOKK[ti], tm = TOKM[ti], m = 0;
        // bỏ qua nhanh: không thể là trùng, tiền tố hay sai vài chữ
        if (bits(mw & ~tm) <= miss || w.indexOf(t) === 0) m = tokMatch(w, t, last);
        if (alt && (bits(ma & ~tm) <= amiss || alt.indexOf(t) === 0)) m = Math.max(m, tokMatch(alt, t, false));
        if (!m) continue;
        var L = TOK[t]; for (var y = 0; y < L.length; y++) { var i = L[y]; if (seenRow[i]) continue; seenRow[i] = 1; var h = hit[i] || (hit[i] = { n: 0, s: 0 }); h.n++; h.s += m; }
      }
    }
    var need = qw.length >= 3 ? qw.length - 1 : qw.length, res = [];
    Object.keys(hit).forEach(function (i) {
      var h = hit[i], r = RICH[i], hn = toks(r[0]).length || 1, n = Math.min(h.n, hn);
      if (n < need || qw.length === 1 && hn > 1) return;
      res.push({ i: +i, sc: n * 3 + h.s - Math.max(0, hn - n) * 1.5 + (n === hn ? 2 : 0) - r[0].length / 100, lv: '  A1A2B1B2C1C2'.indexOf(r[1]) });
    });
    return res.sort(function (a, b) { return b.sc - a.sc || a.lv - b.lv; }).slice(0, lim || 8).map(function (x) { return RICH[x.i]; });
  }
  function near(q, lim) { var g = nearGen(q, lim), r; do { r = g.next(); } while (!r.done); return r.value; }
  /* ---------- gợi ý khi gõ ---------- */
  var inp = document.getElementById('q'), sug = document.getElementById('sug'), SEL = -1, LIST = [], JOB = 0;
  function hideSug() { JOB++; sug.hidden = true; }
  function waitRow(t) { return '<li class="wait"><small>' + t + '</small></li>'; }
  function suggest() {
    var q = norm(inp.value); SEL = -1;
    var job = ++JOB;
    if (!q) { sug.hidden = true; return; }
    var vn = /[^\x00-\x7f]/.test(q) || q.indexOf(' ') > 0 && !HAS[q], viq = /[^\x00-\x7f]/.test(q), out = [], seen = {};
    var sv = showV();
    // chữ viết tắt lưu không dấu chấm (eg, ie, etc): gõ "e.g", "i.e." hay "etc." vẫn ra
    var qd = q.indexOf('.') >= 0 ? q.replace(/\./g, '') : q, rows = RICH;
    if (!FULL) {
      whenFull().catch(function () {}); // tải ngầm; xong thì arrived() gợi ý lại cho đủ
      var P = prefixRows(qd || q);
      if (P.need) {
        if (sug.hidden || !LIST.length) { LIST = []; sug.innerHTML = waitRow('Đang tìm…'); sug.hidden = false; }
        shardAt(P.need).then(function () { if (job === JOB && norm(inp.value) === q) suggest(); }, function () {});
        return;
      }
      rows = P.rows;
    }
    function add(w, info, full) { if (seen[w] || out.length >= 10 || !sv && bad(w)) return; seen[w] = 1; out.push([w, info, full]); }
    // gõ đúng một từ thô tục / miệt thị: vẫn hiện đầu danh sách (kèm nhãn), nhưng che nghĩa khi công tắc đang tắt
    var ex = HAS[q] ? q : (window.MD_FORMS || {})[q];
    if (ex && HAS[ex] && bad(ex)) { seen[ex] = 1; out.push([ex, sv ? HAS[ex][3] : 'Nghĩa đang ẩn, bấm để xem', 1]); }
    if (qd !== q && qd && HAS[qd]) add(qd, HAS[qd][3], 1);
    for (var i = 0; i < rows.length && out.length < 10; i++) { var r = rows[i]; if (r[0].indexOf(q) === 0 || qd !== q && qd.length > 1 && r[0].indexOf(qd) === 0) add(r[0], r[3], 1); }
    if (BASIC) { var L = lemma(q); if (L !== q && (HAS[L] || BASIC.e[L])) add(L, '← ' + q, !!HAS[L]); BASIC.keys.forEach(function (k) { if (out.length < 10 && k.indexOf(q) === 0) add(k, (BASIC.e[k][1][0] || ['', []])[1].slice(0, 2).join(', '), !!HAS[k]); }); }
    function item(o, i) { var vt = bad(o[0]) && (TAGV[rtag(o[0])] || TAGV[rtag((window.MD_FORMS || {})[o[0]])]); return '<li role="option" id="sg' + i + '" data-w="' + esc(o[0]) + '"><b>' + esc(disp(o[0])) + '</b>' + (vt ? '<span class="tagchip v' + (/miệt/.test(vt) ? ' slur' : '') + '">' + esc(vt) + '</span>' : '') + (o[2] ? '<span class="full" title="Có đủ nghĩa, ví dụ, cấu trúc và từ đi kèm">có ví dụ</span>' : '') + '<small>' + esc(o[1]) + '</small></li>'; }
    function paint(more) {
      var list = out.slice();
      if (vn && LR && viq) list.unshift([q, '', 0, 'vi']); else if (!more && LR && list.length < 4 && q.length > 2 && !HAS[q]) list.push([q, '', 0, 'vi']);
      LIST = list;
      sug.innerHTML = list.map(function (o, i) { if (o[3] === 'vi') return '<li role="option" id="sg' + i + '" data-vi="' + esc(o[0]) + '" class="tovi"><b>🔁 Tìm từ tiếng Anh có nghĩa “' + esc(o[0]) + '”</b></li>'; return item(o, i); }).join('') + (more && !out.length ? waitRow('Đang tìm thêm…') : '');
      sug.hidden = !sug.innerHTML;
    }
    var slowVi = out.length < 10 && (vn || out.length < 3), slowNear = out.length < 6 && q.length >= 4 && !viq;
    if (!slowVi && !slowNear) return paint(false);
    paint(true);
    if (FULL) runJob(job, slow(), function () { paint(false); });
    // việc nặng: dò nghĩa tiếng Việt và tìm gần giống, chia lát để ô gõ không đơ
    function* slow() {
      if (slowVi && out.length < 10 && (vn || out.length < 3)) {
        // khớp nghĩa tiếng Việt đúng dấu trước ("ngon" không ra "ngốn"); chỉ khi gõ không dấu mà không có nghĩa nào khớp đúng thì mới so kiểu bỏ dấu
        var vq = vkey(q), vre = new RegExp('(^|[^\\p{L}\\p{M}])' + vq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{M}])', 'u'), n0 = out.length, k, v;
        for (k = 0; k < RICH.length && out.length < 10; k++) {
          if (!(k % 500)) yield;
          // gõ không dấu: nghĩa phải chứa đúng chuỗi đó thì mới khớp được, khỏi tách dấu
          if (!viq && RICH[k][3].toLowerCase().indexOf(q) < 0) continue;
          v = VKC[k] || (VKC[k] = vkey(RICH[k][3]));
          if (v.indexOf(vq) >= 0 && vre.test(v)) add(RICH[k][0], RICH[k][3], 1);
        }
        var dq = deaccent(q);
        if (out.length === n0 && dq === q) for (k = 0; k < RICH.length && out.length < 10; k++) {
          if (!(k % 500)) yield;
          if ((DKC[k] || (DKC[k] = deaccent(RICH[k][3].toLowerCase()))).indexOf(dq) >= 0) add(RICH[k][0], RICH[k][3], 1);
        }
      }
      if (out.length < 6 && q.length >= 4 && !viq) (yield* nearGen(q, 8)).forEach(function (r) { add(r[0], r[3], 1); });
    }
  }
  function runJob(job, gen, done) {
    later(function step() {
      if (job !== JOB) return;
      var t = performance.now(), r;
      do { r = gen.next(); } while (!r.done && performance.now() - t < 12);
      if (r.done) done(); else later(step);
    });
  }
  if (inp) {
    inp.addEventListener('focus', function () { loadBasic().then(suggest); });
    inp.addEventListener('input', suggest);
    inp.addEventListener('keydown', function (e) {
      var n = LIST.length;
      if (e.key === 'ArrowDown' && n) { SEL = (SEL + 1) % n; paintSel(); e.preventDefault(); }
      else if (e.key === 'ArrowUp' && n) { SEL = (SEL - 1 + n) % n; paintSel(); e.preventDefault(); }
      else if (e.key === 'Escape') hideSug();
    });
    document.getElementById('sf').addEventListener('submit', function (e) {
      e.preventDefault(); var q = norm(inp.value);
      if (SEL >= 0 && LIST[SEL]) return LIST[SEL][3] === 'vi' ? goVi(LIST[SEL][0]) : go(LIST[SEL][0]);
      // chưa có danh sách từ: từ tiếng Anh thì mở thẳng, còn tiếng Việt thì chờ tải xong đã
      if (!READY) { if (!q) return; if (!/[^\x00-\x7f]/.test(q)) return go(q); return needWords([q]).then(function () { if (norm(inp.value) === q) { if (LR && !own(HAS, q)) goVi(q); else go(q); } }, loadFail); }
      if (LR && /[^\x00-\x7f]/.test(q) && !HAS[q]) return goVi(q);
      var w = LIST[0] && LIST[0][0] === q && LIST[0][3] !== 'vi' ? LIST[0][0] : q; if (w) go(w);
    });
    sug.addEventListener('mousedown', function (e) { var li = e.target.closest('li'); if (!li) return; e.preventDefault(); if (li.className === 'wait') return; if (li.hasAttribute('data-vi')) goVi(li.getAttribute('data-vi')); else go(li.getAttribute('data-w')); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.sbox')) hideSug(); });
  }
  function paintSel() { [].forEach.call(sug.children, function (li, i) { li.setAttribute('aria-selected', String(i === SEL)); }); if (SEL >= 0) inp.setAttribute('aria-activedescendant', 'sg' + SEL); }

  function go(w) { hideSug(); inp.blur(); history.pushState(null, '', link(w)); route(); window.scrollTo(0, 0); }
  var LAST = location.search;
  window.addEventListener('popstate', function () { if (location.search === LAST) return; route(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-jump]'); if (!a) return;
    var el = document.getElementById(a.getAttribute('data-jump')); if (!el) return;
    e.preventDefault(); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="?"]'); if (!a || e.metaKey || e.ctrlKey || a.target) return;
    e.preventDefault(); var h = a.getAttribute('href');
    if (/^\?w=/.test(h) && h.indexOf('&') < 0) return go(decodeURIComponent(h.slice(3)));
    hideSug(); history.pushState(null, '', h); route(); window.scrollTo(0, 0);
  });

  /* ---------- flashcard (dùng chung với web TOEIC/IELTS) ---------- */
  function cards() { return J('vocab.cards', {}) || {}; }
  function toggleCard(d, btn) {
    var C = cards();
    if (own(C, d.w)) { delete C[d.w]; btn.classList.remove('on'); btn.textContent = '☆ Lưu vào sổ từ'; toast('Đã bỏ khỏi sổ từ'); }
    else {
      C[d.w] = cardFrom(d);
      btn.classList.add('on'); btn.textContent = '★ Đã có trong sổ từ'; toast('Đã lưu vào sổ từ');
    }
    S('vocab.cards', C);
  }
  function cardFrom(d) { var s0 = d.entries[0].senses[0]; return { w: d.w, ipa: d.us || d.uk || '', m: d.entries.map(function (e) { return (POSS[e.pos] ? POSS[e.pos] + '. ' : '') + e.senses.filter(function (s) { return !VULG[s.tag]; }).slice(0, 3).map(function (s) { return s.vi; }).join('; '); }).join(' | '), ex: (s0.ex[0] || {}).en || '', src: 'Minto Dictionary', at: Date.now(), lv: 0 }; }
  function remember(w) { var r = J('md.recent', []).filter(function (x) { return x !== w; }); r.unshift(w); S('md.recent', r.slice(0, 20)); }

  /* ---------- hiển thị mục từ ---------- */
  // kiểu Cambridge: dòng "từ · loại từ · (NGHĨA CHÍNH)", bậc + ngữ pháp, định nghĩa đậm, ví dụ gạch đầu dòng, khung kem cấu trúc / từ đi kèm
  var SPK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function senseHtml(s, i, n, word, pos, rt) {
    var rootV = VULG[rt], tg = s.tag && !rootV && s.tag !== rt ? (VULG[s.tag] ? ' <span class="tagchip v' + (s.tag === 'slur' ? ' slur' : '') + '">' + esc(TAGV[s.tag]) + '</span>' : CHIP[s.tag] ? ' <span class="tagchip">' + CHIP[s.tag] + '</span>' : '') : '';
    var h = '<div class="sense' + (VULG[s.tag] ? ' vs' : '') + '"><div class="gw"><b class="hw">' + esc(word) + '</b> <i class="ps">' + esc(pos) + '</i>' + (s.gw ? ' <span class="g">(' + esc(s.gw) + ')</span>' : '') + tg + '</div><div class="sb">';
    var hide = VULG[s.tag] && !rootV && !showV();
    if (hide) h += vbtn(s.tag) + '<div class="vbody" hidden>';
    h += '<div class="dl">' + (s.lv ? '<span class="lvl ' + esc(s.lv) + '" title="Bậc CEFR">' + esc(s.lv) + '</span>' : '') + (s.gram ? '<span class="gram">' + esc(s.gram) + '</span>' : '') + '</div>';
    h += '<p class="def">' + esc(s.def) + ':</p><p class="vi">' + esc(s.vi) + '</p>';
    if (s.ex && s.ex.length) h += '<ul class="ex">' + s.ex.map(function (x) { return '<li><span class="en">' + esc(x.en) + '</span><span class="tr">' + esc(x.vi) + '</span></li>'; }).join('') + '</ul>';
    var more = '';
    if (s.pat && s.pat.length) more += '<h3>Cấu trúc</h3><div class="pat">' + s.pat.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('') + '</div>';
    if (s.col && s.col.length) more += '<h3>Từ hay đi kèm</h3>' + s.col.map(function (c) { return '<p class="col"><b>' + esc(c.t) + ':</b> <span>' + c.w.map(esc).join(' · ') + '</span></p>'; }).join('');
    if (more) h += '<details class="more" open><summary>Cấu trúc &amp; từ hay đi kèm</summary><div class="mb">' + more + '</div></details>';
    return h + (hide ? '</div>' : '') + '</div></div>';
  }
  function vbtn(t) { return '<button type="button" class="vreveal">Bấm để xem (' + (t === 'slur' ? 'từ miệt thị' : 'từ thô tục') + ')</button>'; }
  document.addEventListener('click', function (e) { var b = e.target.closest('.vreveal'); if (!b) return; var n = b.nextElementSibling; if (n) n.hidden = false; b.remove(); });
  function warnHtml(t) {
    var txt = { vulgar: 'Đây là từ thô tục, chửi thề. Nên hiểu khi nghe trong phim, nhạc, mạng xã hội, nhưng tránh nói với thầy cô, người lớn, khách hàng và không dùng trong bài thi.', 'very-vulgar': 'Đây là một trong những từ rất thô tục, có thể làm người nghe khó chịu hoặc bị xúc phạm. Chỉ cần hiểu khi gặp, không nên dùng.', slur: 'Đây là từ miệt thị, dùng để xúc phạm một nhóm người. Học viên chỉ cần nhận biết khi gặp, không bao giờ dùng. Phần ghi chú có từ trung tính nên dùng thay.' }[t];
    return '<div class="vwarn ' + (t === 'slur' ? 'slur' : t === 'very-vulgar' ? 'vv' : '') + '" role="note"><b>' + esc(TAGV[t]) + '</b><p>' + txt + (showV() ? '' : ' Nghĩa đang được ẩn: bấm nút bên dưới để xem, hoặc bật “Hiện từ thô tục” trong ⚙ Cài đặt.') + '</p></div>';
  }
  function hw(w) { var f = window.MD_FORMS || {}; return HAS[w] ? w : f[w] && HAS[f[w]] ? f[w] : ''; }
  function words(list) { return (list || []).map(function (x) { var w = x.replace(/\s*\(.*\)\s*$/, '').trim().toLowerCase(), k = hw(w) || hw(w.split('/')[0].trim()); return k ? '<a href="' + link(k) + '">' + esc(x) + '</a>' : '<span style="margin-right:8px">' + esc(x) + '</span>'; }).join(' '); }
  // 💡 Lưu ý: tách thành từng ý, tô chữ tiếng Anh trong ngoặc kép, phiên âm, chữ IN HOA, ✓ / ✗
  function noteInline(t, w) {
    var re = /(?<![\p{L}\p{N}])(["“'‘])([^"”“'’‘]{1,80}?)(["”'’])(?![\p{L}])|(\/[^\/\s][^\/]{0,40}\/)|(✓|✗|→)|(?<![\p{L}\-])(\p{Lu}{2,}(?:\s+\p{Lu}+(?![\p{Ll}]))*)(?![\p{L}\-])/gu, out = '', last = 0, m;
    while ((m = re.exec(t))) {
      out += hlw(esc(t.slice(last, m.index)), w); last = re.lastIndex;
      if (m[2] != null) out += '<q class="nq">' + hlw(esc(m[2]), w) + '</q>';
      else if (m[4]) out += '<span class="ipa">' + esc(m[4]) + '</span>';
      else if (m[5]) out += '<span class="mk ' + ({ '✓': 'ok', '✗': 'no', '→': 'ar' })[m[5]] + '">' + m[5] + '</span>';
      else if (m[6]) out += '<strong class="cap">' + esc(m[6]) + '</strong>';
    }
    return out + hlw(esc(t.slice(last)), w);
  }
  function hlw(h, w) { if (!w || w.length < 2) return h; var r = new RegExp('(^|[^A-Za-z])(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:s|es|d|ed|ing)?)(?![A-Za-z])', 'gi'); return h.replace(r, '$1<b class="hwi">$2</b>'); }
  function noteHtml(t, w) {
    // tách câu: ". " + chữ hoa, hoặc "; " ngoài ngoặc
    var parts = [], cur = '', depth = 0, q = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i]; cur += c;
      if (c === '(') depth++; else if (c === ')') depth = Math.max(0, depth - 1); else if (c === '"' || c === '“' || c === '”') q = !q;
      if (!depth && !q && (c === ';' || c === '.') && t[i + 1] === ' ' && (c === ';' || /[A-ZÀ-ỸĐ"“'‘]/.test(t[i + 2] || ''))) { parts.push(cur.replace(/[;.]$/, '').trim()); cur = ''; }
    }
    if (cur.trim()) parts.push(cur.trim().replace(/[;]$/, ''));
    var li = parts.map(function (x) {
      var m = x.match(/^([^:"“'(]{2,32}):\s+(.+)$/), lab = '';
      if (m && !/\//.test(m[1])) { lab = '<span class="nl">' + esc(m[1]) + '</span>'; x = m[2]; }
      return '<li>' + lab + noteInline(x.charAt(0).toUpperCase() + x.slice(1), w) + '</li>';
    });
    return '<aside class="note"><div class="nh">💡 Lưu ý</div>' + (li.length > 1 ? '<ul>' + li.join('') + '</ul>' : '<p>' + li[0].slice(4, -5) + '</p>') + '</aside>';
  }
  // dạng biến đổi (V2–V3, số nhiều, so sánh…) → các "chip" có nhãn, dễ thấy
  function formsHtml(s, pos) {
    function split(t, ch) { var out = [], dep = 0, cur = ''; for (var k = 0; k < t.length; k++) { var c = t.charAt(k); if (c === '(' || c === '[') dep++; else if ((c === ')' || c === ']') && dep) dep--; if (c === ch && !dep) { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out.map(function (x) { return x.trim(); }).filter(Boolean); }
    function val(t) { return '<b class="fv">' + esc(t).replace(/(^|\s)(\/[^\/\s][^\/]*\/)/g, '$1<span class="fipa">$2</span>').replace(/\(([^()]*)\)/g, '<span class="fn">($1)</span>').replace(/ (hoặc) /g, ' <span class="fn">$1</span> ') + '</b>'; }
    function chip(lab, t) { return '<span class="fchip">' + (lab ? '<span class="fl">' + esc(lab) + '</span>' : '') + val(t) + '</span>'; }
    var verb = /^(verb|phrasal verb|idiom|phrase)$/.test(pos), cmp = /^(adjective|adverb|determiner)$/.test(pos);
    var h = split(s, ';').map(function (seg) {
      var note = '', m = seg.match(/^(.*\S)\s*(\([^()]*\))$/);
      if (m && !/^\(/.test(seg)) { seg = m[1]; note = ' <span class="fnote">' + esc(m[2]) + '</span>'; }
      m = seg.match(/^([^:()\/]{1,30}):\s*(.+)$/);
      if (m) return chip(m[1].charAt(0).toUpperCase() + m[1].slice(1), m[2]) + note;
      var p = split(seg, ',');
      if (verb && p.length === 3) return chip('V2', p[0]) + chip('V3', p[1]) + chip('V-ing', p[2]) + note;
      if (verb && p.length === 2 && /ing\b/.test(p[1])) return chip('V2 / V3', p[0]) + chip('V-ing', p[1]) + note;
      if (cmp && p.length === 2) return chip('So sánh hơn', p[0]) + chip('So sánh nhất', p[1]) + note;
      if (/[đếư]|số|dạng|dùng/.test(seg)) return '<span class="ftag">' + esc(seg) + '</span>' + note;
      return chip('', seg) + note;
    }).join('');
    return '<div class="forms" aria-label="Dạng biến đổi">' + h + '</div>';
  }
  // đồng / trái nghĩa: mỗi từ một dòng kèm nghĩa tiếng Việt ngắn
  function synVi(k, pos) { // nghĩa đúng loại từ; không chắc loại từ nào thì không chú thích
    var r = HAS[k]; if (!r || VULG[r[4]] || !r[3]) return '';
    var P = String(r[2]).split(', '), V = String(r[3]).split('; '), at = P.indexOf(pos);
    return P.length === 1 ? V[0] : at >= 0 && P.length === V.length ? V[at] : '';
  }
  function glossList(list, pos) {
    return '<ul class="syl">' + (list || []).map(function (x) {
      var w = x.replace(/\s*\(.*\)\s*$/, '').trim().toLowerCase(), k = hw(w) || hw(w.split('/')[0].trim()), vi = k ? synVi(k, pos) : '';
      return '<li' + (k && !FULL ? ' data-g="' + esc(k + '|' + pos) + '"' : '') + '>' + (k ? '<a href="' + link(k) + '">' + esc(x) + '</a>' : '<b>' + esc(x) + '</b>') + (vi ? '<span>' + esc(vi) + '</span>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  /* ---------- phân biệt từ gần nghĩa + lỗi người Việt hay sai (data/xin/<chữ cái>.json) ---------- */
  var XIN = {};
  function shard(c) { return XIN[c] || (XIN[c] = fetch('data/xin/' + c + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return {}; })); }
  function xinOf(w) { return shard(/^[a-z]/.test(w) ? w.charAt(0) : '_').then(function (j) { return Object.prototype.hasOwnProperty.call(j, w) ? j[w] : {}; }); }
  // tô đỏ chữ thừa / sai, tô xanh chữ đúng: so từng từ giữa hai câu
  function diffHtml(a, b, cls) {
    var x = a.split(/\s+/), y = b.split(/\s+/), k = function (t) { return t.toLowerCase().replace(/[.,!?;:"“”]/g, ''); }, n = x.length, m = y.length, L = [], i, j;
    for (i = n; i >= 0; i--) { L[i] = []; for (j = m; j >= 0; j--) L[i][j] = i === n || j === m ? 0 : k(x[i]) === k(y[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]); }
    var out = []; i = 0; j = 0;
    while (i < n) { if (j < m && k(x[i]) === k(y[j])) { out.push(esc(x[i])); i++; j++; } else if (j >= m || L[i + 1][j] >= L[i][j + 1]) { out.push('<em class="' + cls + '">' + esc(x[i]) + '</em>'); i++; } else j++; }
    return out.join(' ').replace(new RegExp('</em> <em class="' + cls + '">', 'g'), ' ');
  }
  function loiHtml(list) {
    return '<section class="loi" id="loi"><h3>Người Việt hay sai</h3>' + list.map(function (m) {
      return '<div class="li1"><p class="sai"><i aria-label="Sai">✗</i><span>' + diffHtml(m.sai, m.dung, 'bad') + '</span></p><p class="dung"><i aria-label="Đúng">✓</i><span>' + diffHtml(m.dung, m.sai, 'good') + '</span></p><p class="why">' + esc(m.vi) + '</p></div>';
    }).join('') + '<p class="luyen"><a href="?p=loi">Luyện 10 câu đúng / sai →</a></p></section>';
  }
  function pbTitle(g) { return g.tu.map(function (t) { return disp(t.w); }).join(' / '); }
  function pbHtml(groups, me) {
    return groups.map(function (g, i) {
      return '<section class="pb" id="pb' + i + '"><h3>Phân biệt ' + esc(pbTitle(g)) + '</h3><p class="chung">' + esc(g.chung) + '</p>' + g.tu.map(function (t) {
        return '<div class="pbi' + (t.w === me ? ' me' : '') + '"><p class="pbw">' + (t.w === me ? '<b>' + esc(disp(t.w)) + '</b>' : '<a href="' + link(t.w) + '">' + esc(disp(t.w)) + '</a>') + '</p><p class="khi">' + esc(t.khi) + '</p><p class="pbx"><span class="en">' + esc(t.en) + '</span><span class="tr">' + esc(t.vi) + '</span></p></div>';
      }).join('') + (g.meo ? '<p class="meo"><b>Mẹo:</b> ' + esc(g.meo) + '</p>' : '') + '</section>';
    }).join('');
  }
  // đồng / trái nghĩa bổ sung cho mục từ chưa có
  function addSo(art, d, so) {
    var h = '';
    [['syn', 'Từ đồng nghĩa'], ['opp', 'Từ trái nghĩa']].forEach(function (k) { if (so[k[0]] && !(d[k[0]] && d[k[0]].length)) h += '<div class="box"><h3>' + k[1] + '</h3>' + glossList(so[k[0]], d.entries[0].pos) + '</div>'; });
    if (!h) return;
    var side = art.querySelector(':scope > .side'); if (!side) { side = document.createElement('div'); side.className = 'side'; art.appendChild(side); }
    side.insertAdjacentHTML('beforeend', h);
  }
  // chèn vào trang từ sau khi đã hiện mục từ (không chặn việc hiển thị)
  function addXin(d) {
    var art = main.querySelector('article'); if (!art || VULG[d.tag]) return;
    xinOf(d.w).then(function (x) {
      if (!art.isConnected) return;
      if (x.so) addSo(art, d, x.so);
      if (!(x.loi || x.pb || x.np)) return;
      var box = document.createElement('div'); box.className = 'xin';
      box.innerHTML = (x.pb ? pbHtml(x.pb, d.w) : '') + (x.loi ? loiHtml(x.loi) : '') + (x.np ? '<section class="loi" id="np"><h3>Ngữ pháp liên quan</h3>' + x.np.map(function (b) { return '<p class="li1"><a href="?p=ngu-phap&amp;b=' + esc(b[0]) + '">' + esc(b[1]) + ' →</a></p>'; }).join('') + '</section>' : '');
      art.insertBefore(box, art.querySelector(':scope > .note, :scope > .side'));
      var jump = '<p class="xjump">' + (x.pb || []).map(function (g, i) { return '<a href="#pb' + i + '" data-jump="pb' + i + '">⚖ ' + esc(pbTitle(g)) + '</a>'; }).join('') + (x.loi ? '<a href="#loi" data-jump="loi">✗ Lỗi hay sai</a>' : '') + (x.np ? '<a href="#np" data-jump="np">📐 Ngữ pháp</a>' : '') + '</p>';
      art.querySelector('.head').insertAdjacentHTML('beforeend', jump);
    });
  }
  // ô tách tiền tố / gốc / hậu tố (assets/goc.js)
  function addGoc(d) { if (window.MD_GOC && !VULG[d.tag]) window.MD_GOC({ art: main.querySelector('article'), w: d.w, has: HAS, esc: esc, link: link, disp: disp }); }
  /* ---------- trang ngữ pháp (?p=ngu-phap, ?p=ngu-phap&b=<id>) ---------- */
  var NP = null;
  function nguPhap(id) {
    var mine = location.search; if (inp) inp.value = '';
    main.innerHTML = '<p class="muted" style="margin-top:24px">Đang tải…</p>';
    (NP || (NP = fetch('data/xin/ngu-phap.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }))).then(function (all) {
      if (location.search !== mine) return;
      var b = all.filter(function (x) { return x.id === id; })[0], h;
      if (b) {
        document.title = b.ten + ' · Ngữ pháp · Minto Dictionary';
        h = '<article class="np"><p><a href="?p=ngu-phap">← Tất cả bài ngữ pháp</a></p><h1>' + esc(b.ten) + '</h1><p class="muted">' + esc(b.tom) + '</p>' +
          b.phan.map(function (p) { return '<section class="pb"><h3>' + esc(p.h) + '</h3><p>' + esc(p.p) + '</p>' + (p.ct ? '<div class="pat"><span>' + esc(p.ct) + '</span></div>' : '') + '<ul class="ex">' + p.ex.map(function (x) { return '<li><span class="en">' + esc(x.en) + '</span><span class="tr">' + esc(x.vi) + '</span></li>'; }).join('') + '</ul></section>'; }).join('') +
          (b.loi.length ? loiHtml(b.loi) : '') +
          (b.tu.length ? '<section class="sec"><h2>Từ liên quan</h2><div class="chips">' + b.tu.map(function (w) { return '<a href="' + link(w) + '">' + esc(disp(w)) + '</a>'; }).join('') + '</div></section>' : '') + '</article>';
      } else {
        document.title = 'Ngữ pháp · Minto Dictionary';
        var order = ['Thì', 'Động từ', 'Câu', 'Danh từ và mạo từ', 'Tính từ và trạng từ', 'Giới từ và liên từ'];
        all.forEach(function (x) { if (order.indexOf(x.nhom) < 0) order.push(x.nhom); });
        h = '<article class="np"><h1>Ngữ pháp</h1><p class="muted">' + all.length + ' bài ngắn, mỗi bài đọc vài phút, có lỗi người Việt hay mắc.</p>' + order.map(function (n) {
          var L = all.filter(function (x) { return x.nhom === n; });
          return L.length ? '<section class="sec"><h2>' + esc(n) + '</h2>' + L.map(function (x) { return '<a class="npi" href="?p=ngu-phap&amp;b=' + esc(x.id) + '"><b>' + esc(x.ten) + '</b><small>' + esc(x.tom) + '</small></a>'; }).join('') + '</section>' : '';
        }).join('') + '</article>';
      }
      main.innerHTML = h;
    }).catch(function () { NP = null; if (location.search === mine) main.innerHTML = '<div class="basic"><p>Chưa tải được bài ngữ pháp. Thử tải lại trang nhé.</p></div>'; });
  }
  /* ---------- trang luyện câu đúng / sai (?p=loi) ---------- */
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function loiQuiz() {
    var mine = location.search;
    document.title = 'Câu nào đúng? · Minto Dictionary'; if (inp) inp.value = '';
    main.innerHTML = '<p class="muted" style="margin-top:24px">Đang tải…</p>';
    fetch('data/xin/muc-luc.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (ml) {
      return Promise.all(mix(ml.loi.slice()).slice(0, 4).map(shard));
    }).then(function (all) {
      if (location.search !== mine) return;
      var pool = [];
      all.forEach(function (j) { Object.keys(j).forEach(function (w) { if (j[w].loi && !bad(w)) pool.push([w, j[w].loi[Math.floor(Math.random() * j[w].loi.length)]]); }); });
      var qs = mix(pool).slice(0, 10), i = 0, score = 0;
      if (!qs.length) throw 0;
      function show() {
        if (i >= qs.length) {
          main.innerHTML = '<section class="quiz2"><h1>Đúng ' + score + '/' + qs.length + '</h1><p>Xem lại các từ: ' + qs.map(function (q) { return '<a href="' + link(q[0]) + '">' + esc(disp(q[0])) + '</a>'; }).join(' · ') + '</p><p><button type="button" class="btn" id="again">Làm 10 câu khác</button> <a class="btn" href="./">Về trang chủ</a></p></section>';
          document.getElementById('again').onclick = loiQuiz; return;
        }
        var w = qs[i][0], m = qs[i][1], opts = mix([[m.dung, 1], [m.sai, 0]]);
        main.innerHTML = '<section class="quiz2"><p class="muted">Câu ' + (i + 1) + '/' + qs.length + ' · đúng ' + score + '</p><h1>Câu nào đúng?</h1>' + opts.map(function (o) { return '<button type="button" class="opt" data-ok="' + o[1] + '">' + esc(o[0]) + '</button>'; }).join('') + '<div id="fb" aria-live="polite"></div></section>';
        [].forEach.call(main.querySelectorAll('.opt'), function (b) {
          b.onclick = function () {
            var ok = b.getAttribute('data-ok') === '1'; if (ok) score++;
            [].forEach.call(main.querySelectorAll('.opt'), function (o) { o.disabled = true; var good = o.getAttribute('data-ok') === '1'; o.classList.add(good ? 'right' : 'wrong'); o.innerHTML = (good ? '✓ ' + diffHtml(m.dung, m.sai, 'good') : '✗ ' + diffHtml(m.sai, m.dung, 'bad')); });
            document.getElementById('fb').innerHTML = '<p class="res"><b>' + (ok ? 'Đúng rồi!' : 'Chưa đúng.') + '</b> ' + esc(m.vi) + '</p><p><a href="' + link(w) + '">Xem từ ' + esc(disp(w)) + '</a></p><p><button type="button" class="btn" id="next">' + (i + 1 < qs.length ? 'Câu tiếp →' : 'Xem kết quả') + '</button></p>';
            var nx = document.getElementById('next'); nx.onclick = function () { i++; show(); window.scrollTo(0, 0); }; nx.focus();
          };
        });
      }
      show();
    }).catch(function () { if (location.search === mine) main.innerHTML = '<div class="basic"><p>Chưa tải được câu luyện. Thử tải lại trang nhé.</p></div>'; });
  }

  function renderRich(d) {
    var saved = own(cards(), d.w), rv = VULG[d.tag] ? d.tag : '', slur = d.tag === 'slur', hideAll = rv && !showV();
    var stg = {}; d.entries.forEach(function (e) { e.senses.forEach(function (s) { if (VULG[s.tag]) stg[s.tag] = 1; }); });
    function alts(rg) { return [d[rg]].concat(d.entries.map(function (e) { return e[rg] || d[rg]; })); }
    var h = '<article><header class="head"><h1>' + esc(disp(d.w, 1)) + '</h1><p class="hpos">' + d.entries.map(function (e) { return esc(e.pos); }).filter(function (x, k, A) { return A.indexOf(x) === k; }).join(', ') + '</p><div class="prons">' +
      '<span class="pron"><span class="rg">UK</span>' + (slur ? '' : '<button class="say uk" type="button" data-say="' + esc(d.w) + '" data-rg="uk" aria-label="Nghe giọng Anh">' + SPK + '</button>') + '<span class="ipa">' + ipaHtml(d.uk, alts('uk')) + '</span></span>' +
      '<span class="pron"><span class="rg">US</span>' + (slur ? '' : '<button class="say" type="button" data-say="' + esc(d.w) + '" data-rg="us" aria-label="Nghe giọng Mỹ">' + SPK + '</button>') + '<span class="ipa">' + ipaHtml(d.us, alts('us')) + '</span></span>' +
      (d.lv ? '<span class="lvl ' + esc(d.lv) + '" title="Bậc CEFR (theo Oxford 5000 / CEFR-J)">' + esc(d.lv) + '</span>' : '<span class="lvl na" title="Từ/nghĩa này không có trong danh sách CEFR chuẩn (Oxford 5000, CEFR-J) nên chưa xếp mức">chưa xếp mức</span>') + '</div>' +
      (slur ? '' : '<div class="tools"><button class="btn' + (saved ? ' on' : '') + '" type="button" id="sv">' + (saved ? '★ Đã có trong sổ từ' : '☆ Lưu vào sổ từ') + '</button><a class="btn" href="?p=so-tu">📒 Sổ từ &amp; ôn tập</a></div>') + (LR && !rv ? LR.topicChips(d.w) : '') +
      (d.entries.length > 1 ? '<nav class="posnav" aria-label="Từ loại">' + d.entries.map(function (e, i) { return '<a href="#p' + i + '" data-jump="p' + i + '">' + esc(e.pos) + (d.entries.filter(function (x) { return x.pos === e.pos; }).length > 1 ? ' (' + esc(e.senses[0].gw.toLowerCase()) + ')' : '') + '</a>'; }).join('') + '</nav>' : '') + '</header>';
    if (rv) h += warnHtml(rv) + (hideAll ? vbtn(rv) + '<div class="vbody" hidden>' : '');
    else if (Object.keys(stg).length) h += '<p class="vmini">' + (stg.slur ? '🚫 Từ này có một nghĩa miệt thị, xúc phạm' : '⚠ Từ này có nghĩa thô tục') + ' (đánh dấu ở nghĩa đó' + (showV() ? '' : ', đang ẩn') + '). Không dùng nghĩa này với thầy cô, người lớn hay trong bài thi.</p>';
    // họ từ nằm ngay dưới đầu trang, trước phần nghĩa
    if (d.fam && d.fam.length) h += '<section class="fam" aria-label="Họ từ"><h2>Họ từ</h2><div class="links">' + words(d.fam) + '</div></section>';
    var multi = d.entries.some(function (e) { return e.uk; });
    d.entries.forEach(function (e, i) {
      h += '<section class="entry" id="p' + i + '"><div class="pos"><h2>' + esc(dispE(d.w, e.pos)) + '</h2><em>' + esc(e.pos) + '</em><span class="muted">(' + esc(POSV[e.pos] || e.pos) + ')</span>' + (CHIP[d.tag] ? '<span class="tagchip">' + CHIP[d.tag] + '</span>' : '') + '</div>';
      if (multi) h += '<div class="prons epron">' + ['uk', 'us'].map(function (rg) { return '<span class="pron"><span class="rg">' + rg.toUpperCase() + '</span><button class="say' + (rg === 'uk' ? ' uk' : '') + '" type="button" data-say="' + esc(e.uk ? d.w + '~' + i : d.w) + '" data-rg="' + rg + '" aria-label="Nghe ' + esc(e.pos) + (rg === 'uk' ? ' giọng Anh' : ' giọng Mỹ') + '">' + SPK + '</button><span class="ipa">' + ipaHtml(e[rg] || d[rg], alts(rg)) + '</span></span>'; }).join('') + '</div>';
      if (e.forms) h += formsHtml(e.forms, e.pos);
      h += e.senses.map(function (s, j) { return senseHtml(s, j, e.senses.length, dispE(d.w, e.pos), e.pos, d.tag); }).join('');
      if (e.phr && e.phr.length) h += '<h3 style="margin:18px 0 4px;font-size:18px">Cụm từ &amp; thành ngữ</h3>' + e.phr.map(function (p) { var k = pkeys(p.p).map(hw).filter(function (x) { return x && x !== d.w; })[0]; return '<div class="phr"><b>' + (k ? '<a href="' + link(k) + '">' + esc(p.p) + '</a>' : esc(p.p)) + '</b>' + (p.def ? '<span>' + esc(p.def) + '</span>' : '') + '<p class="vi">' + esc(p.vi) + '</p>' + (p.ex ? '<ul class="ex"><li><span class="en">' + esc(p.ex) + '</span></li></ul>' : '') + '</div>'; }).join('');
      h += '</section>';
    });
    if (d.note) h += noteHtml(d.note, d.w);
    var side = '';
    if (d.syn && d.syn.length) side += '<div class="box"><h3>Từ đồng nghĩa</h3>' + glossList(d.syn, d.entries[0].pos) + '</div>';
    if (d.opp && d.opp.length) side += '<div class="box"><h3>Từ trái nghĩa</h3>' + glossList(d.opp, d.entries[0].pos) + '</div>';
    if (side) h += '<div class="side">' + side + '</div>';
    main.innerHTML = h + (hideAll ? '</div>' : '') + '</article>';
    var sv = document.getElementById('sv'); if (sv) sv.onclick = function () { toggleCard(d, this); };
    if (window.mdPic) window.mdPic(d.w, main);
  }
  function renderBasic(w, b) {
    var POS = b[1], bt = bad(w) ? (VULG[rtag(w)] ? rtag(w) : rtag((window.MD_FORMS || {})[w])) : '';
    main.innerHTML = '<article><header class="head"><h1>' + esc(w) + '</h1><div class="prons"><span class="pron"><button class="say uk" type="button" data-say="' + esc(w) + '" data-rg="uk" aria-label="Nghe giọng Anh">' + SPK + '</button><span class="rg">UK</span></span><span class="pron"><button class="say" type="button" data-say="' + esc(w) + '" data-rg="us" aria-label="Nghe giọng Mỹ">' + SPK + '</button><span class="rg">US</span></span><span class="ipa">' + esc(b[0]) + '</span></div></header>' + (bt ? warnHtml(bt) + (showV() ? '' : vbtn(bt) + '<div class="vbody" hidden>') : '') +
      '<div class="basic">' + POS.map(function (p) { return '<p><em>' + esc(p[0]) + '</em> — ' + esc(p[1].join('; ')) + '</p>'; }).join('') + '</div>' + (bt && !showV() ? '</div>' : '') + '<p class="muted">Từ này hiện mới có nghĩa ngắn gọn, chưa có ví dụ. Khi gõ tìm, từ nào có nhãn <b>có ví dụ</b> là có đủ từng nghĩa, ví dụ kèm dịch, cấu trúc và từ hay đi kèm.</p></article>';
  }
  function renderMissing(w) {
    main.innerHTML = '<div class="basic"><p><b>' + esc(w) + '</b> chưa có trong từ điển.</p><p class="muted">Kiểm tra lại chính tả, hoặc thử dạng gốc của từ (ví dụ: went → go, children → child).</p><p id="mnear"></p><p id="mvi"></p></div>';
    var nr = /[^\x00-\x7f]/.test(w) ? [] : near(w, 6).filter(function (r) { return !bad(r[0]); });
    if (nr.length) document.getElementById('mnear').innerHTML = 'Có phải em muốn tìm: ' + nr.map(function (r) { return '<a href="' + link(r[0]) + '">' + esc(disp(r[0])) + '</a>'; }).join(' · ');
    // gõ tiếng Việt không dấu (huy bo, cuoc hop) → thử tra ngược Việt → Anh
    if (LR) LR.viHits(w, function (R) { var el = document.getElementById('mvi'); if (!el || !(R.words.length + R.idioms.length)) return; if (R.words.length && (/ /.test(w) && R.words[0].sc >= 80 || R.words[0].sc >= 100)) { history.replaceState(null, '', '?vi=' + encodeURIComponent(w)); return LR.vi(w); } el.innerHTML = 'Hay em muốn tra nghĩa tiếng Việt? <a href="?vi=' + encodeURIComponent(w) + '">Tìm từ tiếng Anh có nghĩa “' + esc(w) + '” →</a>'; });
  }
  function showWord(w) {
    w = norm(w); document.title = w + ' · Minto Dictionary'; if (inp) inp.value = w;
    main.innerHTML = '<p class="muted" style="margin-top:24px">Đang tải…</p>';
    var seq = SEQ, tryRich = function (x) { return fetch('data/w/' + encodeURIComponent(x) + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    // phần thêm cần danh sách từ: lỗi người Việt hay sai, tách từ
    function extras(d) { addXin(d); whenFull().then(function () { if (seq === SEQ) addGoc(d); }, function () {}); }
    if (!READY) {
      // chưa có danh sách từ: hiện mục từ ngay, có danh sách thì vẽ lại để gắn liên kết
      return tryRich(w).then(function (d) {
        if (seq !== SEQ) return;
        renderRich(d); remember(w);
        // để mục từ kịp hiện lên màn hình rồi mới nạp danh sách (xử lý 100.000 dòng làm máy khựng một nhịp)
        setTimeout(function () { whenReady().then(function () { if (seq === SEQ) { renderRich(d); extras(d); } }, function () {}); }, 60);
      }, function () { // dạng chia (went) hoặc từ chỉ có nghĩa ngắn: phải chờ danh sách
        whenReady().then(function () { if (seq === SEQ) showWord(w); }, function () { if (seq === SEQ) loadFail(); });
      });
    }
    ((window.MD_FORMS || {})[w] && !HAS[w] ? (history.replaceState(null, '', link(MD_FORMS[w])), w = MD_FORMS[w], tryRich(w)) : HAS[w] ? tryRich(w) : Promise.reject()).then(function (d) { if (seq !== SEQ) return; renderRich(d); extras(d); remember(w); }, function () {
      return loadBasic().then(function () {
        if (seq !== SEQ) return;
        var L = lemma(w);
        if (L !== w && HAS[L]) { history.replaceState(null, '', link(L)); return showWord(L); }
        var b = BASIC.e[L]; if (b) { renderBasic(L, b); remember(L); } else renderMissing(w);
      });
    });
  }

  /* ---------- trang chủ ---------- */
  function showHome() {
    document.title = 'Minto Dictionary · Từ điển Anh–Việt cho người học';
    if (inp) inp.value = '';
    var h = '<section class="hero"><h1>Từ điển Anh–Việt cho người học</h1><p>Mỗi từ có đủ các tầng nghĩa, ví dụ kèm bản dịch, cấu trúc câu (đi với to V hay V-ing…), từ hay đi kèm, họ từ và lỗi người Việt hay mắc. <span id="hcount">Hơn 100.000</span> từ thông dụng có đủ nghĩa, ví dụ và cấu trúc; hơn 8.000 từ khác có nghĩa ngắn gọn.</p></section>';
    h += '<section class="sec"><h2>Từ của hôm nay</h2><div class="wod" id="wodbox"><span class="w">…</span><p style="margin:4px 0 0" class="muted">Đang tải…</p></div></section>';
    if (LR) {
      var st = LR.stats(), qs = LR.quizState(), nT = (window.MD_TOEIC || []).length;
      h += '<section class="sec"><h2>Học từ mỗi ngày</h2><div class="learn">' +
        '<a class="lt" href="?p=quiz"><span class="li">⚡</span><b>Quiz hôm nay</b><small>' + (qs.done ? '✓ Đã làm: đúng ' + qs.score + '/' + qs.n : '5 câu · khoảng 1 phút') + (qs.streak ? ' · 🔥 ' + qs.streak + ' ngày' : '') + '</small></a>' +
        '<a class="lt" href="?p=loi"><span class="li">✍️</span><b>Câu nào đúng?</b><small>10 câu về lỗi người Việt hay sai, như discuss about, borrow / lend</small></a>' +
        '<a class="lt" href="?p=ngu-phap"><span class="li">📐</span><b>Ngữ pháp</b><small>Bài ngắn: thì, to V hay V-ing, mạo từ, giới từ…</small></a>' +
        '<a class="lt" href="?p=so-tu"><span class="li">📒</span><b>Sổ từ &amp; flashcard</b><small>' + (st.total ? st.total + ' từ · ' + (st.due ? st.due + ' từ cần ôn' : 'hôm nay ôn xong') : 'Lưu từ để ôn đúng lúc sắp quên') + '</small></a>' +
        '<a class="lt" href="?p=toeic"><span class="li">🎯</span><b>Từ vựng TOEIC</b><small>' + nT + ' chủ đề: văn phòng, du lịch, tài chính…</small></a>' +
        ((window.MD_LOP || []).length ? '<a class="lt" href="?p=lop"><span class="li">📘</span><b>Từ vựng theo bài học</b><small>Lớp TOEIC Pre và TOEIC A, từng bài một</small></a>' : '') +
        '<a class="lt" href="?p=bo"><span class="li">📝</span><b>Bộ từ cho lớp</b><small>Gửi link cho học viên, nghe – viết, chiếu lớp, in phiếu</small></a>' +
        '<a class="lt" href="?p=long"><span class="li">💬</span><b>Tiếng lóng</b><small>lowkey, sus, vibe, no cap… hiểu khi lướt mạng, xem phim</small></a>' +
        '<a class="lt" href="?p=viet-tat"><span class="li">🔤</span><b>Chữ viết tắt</b><small>ASAP, FYI, e.g., CEO trong email · LOL, BTW khi nhắn tin</small></a>' +
        '<a class="lt" href="?vi=' + encodeURIComponent('hủy bỏ') + '"><span class="li">🔁</span><b>Tra Việt → Anh</b><small>Gõ tiếng Việt, ví dụ “hủy bỏ”, ra các từ tiếng Anh và cách phân biệt</small></a>' +
        '</div></section>';
    }
    h += '<div id="hrec"></div>';
    h += '<p style="margin:28px 0 0"><a class="btn" href="cap-nhat.html">✨ Có gì mới</a></p>';
    h += '<footer>Nội dung mục từ do Minto English biên soạn. Nghĩa ngắn gọn cho các từ còn lại: en_vn_dic (MIT). Phiên âm bổ sung: CMU Pronouncing Dictionary.</footer>';
    main.innerHTML = h;
    fillHome();
  }
  // các phần của trang chủ cần danh sách từ; chỉ thay đúng chỗ đó, không đụng ô tìm kiếm đang gõ
  function fillHome() {
    var count = document.getElementById('hcount'); if (!count || !READY) return;
    count.textContent = RICH.length.toLocaleString('vi-VN');
    var rec = J('md.recent', []), C = cards(), saved = Object.keys(C).filter(function (k) { return C[k].src === 'Minto Dictionary'; }).slice(-30).reverse(), h = '';
    if (rec.length) h += '<section class="sec"><h2>Vừa tra</h2><div class="chips">' + rec.filter(function (w) { return !bad(w) || showV(); }).slice(0, 12).map(function (w) { return '<a href="' + link(w) + '">' + esc(disp(w)) + '</a>'; }).join('') + '</div></section>';
    if (saved.length) h += '<section class="sec"><h2>Trong sổ từ <a class="more" href="?p=so-tu">Xem &amp; ôn →</a></h2><div class="chips">' + saved.map(function (w) { return '<a href="' + link(w) + '">★ ' + esc(disp(w)) + '</a>'; }).join('') + '</div></section>';
    document.getElementById('hrec').innerHTML = h;
    var box = document.getElementById('wodbox'), wod = FULL && wodFor(Math.floor((Date.now() + 7 * 3600e3) / 864e5));
    if (wod) box.innerHTML = '<a class="w" href="' + link(wod[0]) + '">' + esc(disp(wod[0])) + '</a><p style="margin:4px 0 0"><em>' + esc(wod[2]) + '</em> — ' + esc(wod[3]) + '</p>';
  }

  function waiting(p, then) {
    var seq = SEQ; main.innerHTML = '<p class="muted" style="margin-top:24px">Đang tải…</p>';
    return p.then(function () { if (seq === SEQ) then(); }, function () { if (seq === SEQ) loadFail(); });
  }
  // trang chỉ cần dòng của một ít từ: trả về cách lấy đúng những dòng đó (khỏi chờ cả từ điển)
  function pageNeeds(P, p) {
    var find = function (L, id) { var x = (L || []).filter(function (x) { return x.id === id; })[0]; return x ? x.words : []; };
    var hoc = function () { return shardAt('data/hoc.json'); };
    if (p === 'toeic') return P.get('t') ? hoc : function () { return Promise.resolve(); };
    if (p === 'lop') return P.get('u') ? hoc : function () { return Promise.resolve(); };
    if (p === 'long' || p === 'viet-tat') return function () { return shardAt('data/hoc-tag.json'); };
    if (p === 'so-tu' || p === 'on-tap') return function () { return needWords(Object.keys(cards())); };
    if (/^(bo|nghe|chieu|in)$/.test(p)) {
      if (p !== 'bo' && (P.get('u') || P.get('tp'))) return hoc;
      if (p !== 'bo' && P.get('so')) return function () { return needWords(Object.keys(cards())); };
      if (P.get('w')) return function () { return needWords(P.get('w').split('~').map(norm).slice(0, 120)); };
    }
    return null;
  }
  // trả về Promise nếu còn đang chờ dữ liệu
  function route() {
    LAST = location.search; SEQ++; document.onkeydown = null; if (CL) CL.leave();
    var P = new URLSearchParams(location.search), w = P.get('w'), p = P.get('p'), v = P.get('vi');
    function show() { dispatch(P, w, p, v); }
    if (v) return show(); // tra Việt → Anh tự tải phần nó cần (learn.js)
    if (FULL) return show();
    var need = p ? pageNeeds(P, p) : null;
    if (need) return waiting(need(), show);
    if (p === 'loi' || p === 'ngu-phap') return READY ? show() : waiting(whenReady(), show);
    if (p === 'bo' || p === 'quiz') return waiting(whenFull(), show);
    return show();
  }
  function dispatch(P, w, p, v) {
    if (LR && v) return LR.vi(v);
    if (CL && p === 'bo') return CL.set(P);
    if (CL && p === 'nghe') return CL.dictation(P);
    if (CL && p === 'chieu') return CL.present(P);
    if (CL && p === 'in') return CL.sheet(P);
    if (p === 'loi') return loiQuiz();
    if (p === 'ngu-phap') return nguPhap(P.get('b'));
    if (LR && p === 'so-tu') return LR.notebook();
    if (LR && p === 'on-tap') return LR.review(!!P.get('them'));
    if (LR && p === 'quiz') return LR.quiz();
    if (LR && p === 'toeic') return LR.toeic(P.get('t'));
    if (LR && p === 'lop') return LR.lop(P.get('u'));
    if (LR && (p === 'long' || p === 'viet-tat')) return LR.tagList(p === 'long' ? 'slang' : 'abbr');
    if (w) showWord(w); else showHome();
  }
  function wodFor(day) { if (!RICH.length) return null; var i = (((day * 7919) % RICH.length) + RICH.length) % RICH.length, k = 0; while (badAny(RICH[i][0]) && k++ < RICH.length) i = (i + 1) % RICH.length; return RICH[i]; }
  function goVi(q) { hideSug(); inp.blur(); history.pushState(null, '', '?vi=' + encodeURIComponent(q)); route(); window.scrollTo(0, 0); }
  var LR = window.MD_LEARN ? window.MD_LEARN({ esc: esc, disp: disp, link: link, J: J, S: S, toast: toast, norm: norm, deaccent: deaccent, RICH: RICH, HAS: HAS, main: main, inp: inp, POSS: POSS, POSV: POSV, SPK: SPK, hw: hw, cards: cards, cardFrom: cardFrom, wod: wodFor, bad: bad, badAny: badAny, rtag: rtag, showV: showV, ready: whenReady, cv: function () { return CV; } }) : null;
  var CL = window.MD_CLASS && LR ? window.MD_CLASS({ esc: esc, disp: disp, link: link, J: J, S: S, toast: toast, norm: norm, RICH: RICH, HAS: HAS, main: main, inp: inp, SPK: SPK, cards: cards, bad: bad, showV: showV, say: say, route: function () { route(); } }, LR) : null;
  /* ---------- ⚙ Cài đặt: công tắc "Hiện từ thô tục" (mặc định tắt) ---------- */
  function settingsUi() {
    var nav = document.querySelector('.mnav .in'); if (!nav || document.querySelector('.stw')) return;
    var w = document.createElement('div'); w.className = 'stw';
    w.innerHTML = '<button type="button" class="stb" aria-haspopup="true" aria-expanded="false" aria-label="Cài đặt">⚙<span> Cài đặt</span></button><div class="stp" hidden><label class="sw"><input type="checkbox" id="vsw"><span><b>Hiện từ thô tục</b><small>Từ chửi thề, từ miệt thị luôn có khung cảnh báo. Khi tắt, nghĩa của chúng bị che, bấm mới xem được.</small></span></label></div>';
    var sk = nav.querySelector('.skw'); nav.insertBefore(w, sk ? sk.nextSibling : null);
    var b = w.querySelector('.stb'), p = w.querySelector('.stp'), c = w.querySelector('#vsw');
    c.checked = showV();
    function close() { p.hidden = true; b.setAttribute('aria-expanded', 'false'); }
    b.onclick = function (e) { e.stopPropagation(); p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); };
    c.onchange = function () { S('md.vulgar', c.checked); toast(c.checked ? 'Đã bật: hiện từ thô tục' : 'Đã tắt: từ thô tục bị che'); route(); };
    document.addEventListener('click', function (e) { if (!w.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', settingsUi); else settingsUi();
  var first = route(), P0 = new URLSearchParams(location.search);
  // trang từ tự nạp danh sách sau khi đã hiện mục từ; trang khác nạp ngầm sau khi đã hiện trang.
  // Tra Việt → Anh, câu sai, ngữ pháp chỉ cần phần nhẹ nên chưa tải phần nghĩa.
  if (!P0.get('w') && !P0.get('vi') && !/^(loi|ngu-phap)$/.test(P0.get('p') || '')) {
    var bg = function () { whenFull().catch(function () {}); };
    if (first) first.then(bg); else bg();
  }
})();
