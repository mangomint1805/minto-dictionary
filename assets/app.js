/* Minto Dictionary — tìm từ, hiện mục từ (data/w/<từ>.json), từ điển rút gọn dự phòng (data/basic.js) */
(function () {
  'use strict';
  var RICH = window.MD_RICH || [], HAS = {}, BASIC = null, main = document.getElementById('main');
  RICH.forEach(function (r) { HAS[r[0]] = r; });
  var POSV = { noun: 'danh từ', verb: 'động từ', adjective: 'tính từ', adverb: 'trạng từ', preposition: 'giới từ', conjunction: 'liên từ', pronoun: 'đại từ', determiner: 'từ hạn định', exclamation: 'thán từ', 'phrasal verb': 'cụm động từ', 'modal verb': 'động từ khuyết thiếu', 'auxiliary verb': 'trợ động từ', number: 'số từ', predeterminer: 'từ hạn định', idiom: 'thành ngữ', phrase: 'cụm từ' };
  var POSS = { noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv', preposition: 'prep', conjunction: 'conj', pronoun: 'pron' };

  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CAP = /^(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|english|british|american|german|french|chinese|japanese|vietnamese|england|china|japan|america|europe|european|asia|asian|africa|african|christmas|internet|alsatian|alzheimer's|americanization|antarctic|arctic|brit|britain|cantonese|celsius|christian|christianity|englishman|englishwoman|fahrenheit|highlander|impressionism|jewish|judaism|pilates|protestant)$/;
  function disp(w, d) { if (w === 'china' && d) return 'China / china'; var DUAL = { pm: ['p.m. / PM', 'p.m.'], god: ['God / god', 'god'], bible: ['Bible / bible', 'Bible'], mandarin: ['Mandarin / mandarin', 'mandarin'], scotch: ['Scotch / scotch', 'scotch'] }; if (DUAL[w]) return DUAL[w][d ? 0 : 1]; if (w === 'may' || w === 'march') return w; var UP = { ai: 'AI', abc: 'ABC', uv: 'UV', ufo: 'UFO', mc: 'MC', nda: 'NDA', noel: 'Noel', olympic: 'Olympic', olympian: 'Olympian', rv: 'RV', phd: 'PhD', gps: 'GPS', hq: 'HQ', icu: 'ICU', pc: 'PC', mp: 'MP', tv: 'TV', vip: 'VIP', atm: 'ATM', gp: 'GP', jew: 'Jew', cd: 'CD', i: 'I', suv: 'SUV', id: 'ID', iou: 'IOU', mr: 'Mr', mrs: 'Mrs', ms: 'Ms', dr: 'Dr', scrooge: 'Scrooge', 't-shirt': 'T-shirt', 'x-ray': 'X-ray', ie: 'i.e.', eg: 'e.g.', 'u-turn': 'U-turn' }; if (UP[w]) return UP[w]; if (/ /.test(w)) w = w.replace(/\b(greek|joneses|mccoy|rubicon|rome|romans|abc|alice|larry|english|german|french|dutch|christmas|ponzi|swiss)\b/g, function (m) { return m === 'mccoy' ? 'McCoy' : m === 'abc' ? 'ABC' : m.charAt(0).toUpperCase() + m.slice(1); }).replace('makes jack a', 'makes Jack a').replace('a u-turn', 'a U-turn').replace('member of parliament', 'Member of Parliament').replace(/^pa system/, 'PA system').replace('global south', 'Global South').replace('the milky way', 'the Milky Way').replace('the grim reaper', 'the Grim Reaper').replace('the united kingdom', 'the United Kingdom').replace('the united nations', 'the United Nations').replace(/^user id$/, 'user ID').replace(/^vip /, 'VIP ').replace(/^3d /, '3D '); if (/^(black friday|boxing day|april fool's day|april fool|father's day|mother's day|easter bunny|prince charming|plan b|renaissance man|generation y|mr right)$/.test(w)) return w.replace(/(^| )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); if (/ /.test(w)) w = w.replace(/(^| )i(?=[ ']|$)/g, '$1I'); return CAP.test(w) ? w.charAt(0).toUpperCase() + w.slice(1) : w; }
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
  function deaccent(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }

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
  function lemma(q) { q = norm(q); if (HAS[q]) return q; var mf = (window.MD_FORMS || {})[q]; if (mf && HAS[mf]) return mf; if (!BASIC) return q; var f = BASIC.f[q]; if (f && HAS[f]) return f; if (BASIC.e[q]) return q; return f || q; }

  /* ---------- phát âm ---------- */
  function say(w, rg) {
    var a = new Audio('audio/' + rg + '/' + encodeURIComponent(w) + '.mp3');
    a.play().catch(function () {
      try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(w.split('~')[0]); u.lang = rg === 'uk' ? 'en-GB' : 'en-US'; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) { toast('Máy này chưa phát âm được.'); }
    });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-say]'); if (b) say(b.getAttribute('data-say'), b.getAttribute('data-rg')); });

  /* ---------- gợi ý khi gõ ---------- */
  var inp = document.getElementById('q'), sug = document.getElementById('sug'), SEL = -1, LIST = [];
  function suggest() {
    var q = norm(inp.value); SEL = -1;
    if (!q) { sug.hidden = true; return; }
    var vn = /[^\x00-\x7f]/.test(q) || q.indexOf(' ') > 0 && !HAS[q], out = [], seen = {};
    function add(w, info, full) { if (seen[w] || out.length >= 10) return; seen[w] = 1; out.push([w, info, full]); }
    RICH.forEach(function (r) { if (r[0].indexOf(q) === 0) add(r[0], r[3], 1); });
    if (BASIC) { var L = lemma(q); if (L !== q && (HAS[L] || BASIC.e[L])) add(L, '← ' + q, !!HAS[L]); BASIC.keys.forEach(function (k) { if (out.length < 10 && k.indexOf(q) === 0) add(k, (BASIC.e[k][1][0] || ['', []])[1].slice(0, 2).join(', '), !!HAS[k]); }); }
    if (out.length < 10 && (vn || out.length < 3)) { var dq = deaccent(q); RICH.forEach(function (r) { if (deaccent(r[3].toLowerCase()).indexOf(dq) >= 0) add(r[0], r[3], 1); }); }
    LIST = out;
    sug.innerHTML = out.map(function (o, i) { return '<li role="option" id="sg' + i + '" data-w="' + esc(o[0]) + '"><b>' + esc(disp(o[0])) + '</b>' + (o[2] ? '<span class="full" title="Có đủ nghĩa, ví dụ, cấu trúc và từ đi kèm">có ví dụ</span>' : '') + '<small>' + esc(o[1]) + '</small></li>'; }).join('');
    sug.hidden = !out.length;
  }
  if (inp) {
    inp.addEventListener('focus', function () { loadBasic().then(suggest); });
    inp.addEventListener('input', suggest);
    inp.addEventListener('keydown', function (e) {
      var n = LIST.length;
      if (e.key === 'ArrowDown' && n) { SEL = (SEL + 1) % n; paintSel(); e.preventDefault(); }
      else if (e.key === 'ArrowUp' && n) { SEL = (SEL - 1 + n) % n; paintSel(); e.preventDefault(); }
      else if (e.key === 'Escape') sug.hidden = true;
    });
    document.getElementById('sf').addEventListener('submit', function (e) { e.preventDefault(); var w = SEL >= 0 ? LIST[SEL][0] : (LIST[0] && LIST[0][0] === norm(inp.value) ? LIST[0][0] : norm(inp.value)); if (w) go(w); });
    sug.addEventListener('mousedown', function (e) { var li = e.target.closest('li'); if (li) { e.preventDefault(); go(li.getAttribute('data-w')); } });
    document.addEventListener('click', function (e) { if (!e.target.closest('.sbox')) sug.hidden = true; });
  }
  function paintSel() { [].forEach.call(sug.children, function (li, i) { li.setAttribute('aria-selected', String(i === SEL)); }); if (SEL >= 0) inp.setAttribute('aria-activedescendant', 'sg' + SEL); }

  function go(w) { sug.hidden = true; inp.blur(); history.pushState(null, '', link(w)); route(); window.scrollTo(0, 0); }
  var LAST = location.search;
  window.addEventListener('popstate', function () { if (location.search === LAST) return; route(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-jump]'); if (!a) return;
    var el = document.getElementById(a.getAttribute('data-jump')); if (!el) return;
    e.preventDefault(); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  });
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="?w="]'); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(decodeURIComponent(a.getAttribute('href').slice(3))); } });

  /* ---------- flashcard (dùng chung với web TOEIC/IELTS) ---------- */
  function cards() { return J('vocab.cards', {}) || {}; }
  function toggleCard(d, btn) {
    var C = cards();
    if (C[d.w]) { delete C[d.w]; btn.classList.remove('on'); btn.textContent = '☆ Lưu flashcard'; }
    else {
      var s0 = d.entries[0].senses[0];
      C[d.w] = { w: d.w, ipa: d.us || d.uk || '', m: d.entries.map(function (e) { return (POSS[e.pos] ? POSS[e.pos] + '. ' : '') + e.senses.slice(0, 3).map(function (s) { return s.vi; }).join('; '); }).join(' | '), ex: (s0.ex[0] || {}).en || '', src: 'Minto Dictionary', at: Date.now(), lv: 0 };
      btn.classList.add('on'); btn.textContent = '★ Đã lưu'; toast('Đã lưu vào bộ flashcard');
    }
    S('vocab.cards', C);
  }
  function remember(w) { var r = J('md.recent', []).filter(function (x) { return x !== w; }); r.unshift(w); S('md.recent', r.slice(0, 20)); }

  /* ---------- hiển thị mục từ ---------- */
  // kiểu Cambridge: dòng "từ · loại từ · (NGHĨA CHÍNH)", bậc + ngữ pháp, định nghĩa đậm, ví dụ gạch đầu dòng, khung kem cấu trúc / từ đi kèm
  var SPK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function senseHtml(s, i, n, word, pos) {
    var h = '<div class="sense"><div class="gw"><b class="hw">' + esc(word) + '</b> <i class="ps">' + esc(pos) + '</i>' + (s.gw ? ' <span class="g">(' + esc(s.gw) + ')</span>' : '') + '</div><div class="sb">';
    h += '<div class="dl">' + (s.lv ? '<span class="lvl ' + esc(s.lv) + '" title="Bậc CEFR">' + esc(s.lv) + '</span>' : '') + (s.gram ? '<span class="gram">' + esc(s.gram) + '</span>' : '') + '</div>';
    h += '<p class="def">' + esc(s.def) + ':</p><p class="vi">' + esc(s.vi) + '</p>';
    if (s.ex && s.ex.length) h += '<ul class="ex">' + s.ex.map(function (x) { return '<li><span class="en">' + esc(x.en) + '</span><span class="tr">' + esc(x.vi) + '</span></li>'; }).join('') + '</ul>';
    var more = '';
    if (s.pat && s.pat.length) more += '<h3>Cấu trúc</h3><div class="pat">' + s.pat.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('') + '</div>';
    if (s.col && s.col.length) more += '<h3>Từ hay đi kèm</h3>' + s.col.map(function (c) { return '<p class="col"><b>' + esc(c.t) + ':</b> <span>' + c.w.map(esc).join(' · ') + '</span></p>'; }).join('');
    if (more) h += '<details class="more" open><summary>Cấu trúc &amp; từ hay đi kèm</summary><div class="mb">' + more + '</div></details>';
    return h + '</div></div>';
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
  function renderRich(d) {
    var saved = !!cards()[d.w];
    function alts(rg) { return [d[rg]].concat(d.entries.map(function (e) { return e[rg] || d[rg]; })); }
    var h = '<article><header class="head"><h1>' + esc(disp(d.w, 1)) + '</h1><p class="hpos">' + d.entries.map(function (e) { return esc(e.pos); }).filter(function (x, k, A) { return A.indexOf(x) === k; }).join(', ') + '</p><div class="prons">' +
      '<span class="pron"><span class="rg">UK</span><button class="say uk" type="button" data-say="' + esc(d.w) + '" data-rg="uk" aria-label="Nghe giọng Anh">' + SPK + '</button><span class="ipa">' + ipaHtml(d.uk, alts('uk')) + '</span></span>' +
      '<span class="pron"><span class="rg">US</span><button class="say" type="button" data-say="' + esc(d.w) + '" data-rg="us" aria-label="Nghe giọng Mỹ">' + SPK + '</button><span class="ipa">' + ipaHtml(d.us, alts('us')) + '</span></span>' +
      '<span class="lvl ' + esc(d.lv) + '" title="Bậc CEFR">' + esc(d.lv) + '</span></div>' +
      '<div class="tools"><button class="btn' + (saved ? ' on' : '') + '" type="button" id="sv">' + (saved ? '★ Đã lưu' : '☆ Lưu flashcard') + '</button><a class="btn" href="https://mangomint1805.github.io/cam/flashcards.html">🃏 Ôn flashcard</a></div>' +
      (d.entries.length > 1 ? '<nav class="posnav" aria-label="Từ loại">' + d.entries.map(function (e, i) { return '<a href="#p' + i + '" data-jump="p' + i + '">' + esc(e.pos) + (d.entries.filter(function (x) { return x.pos === e.pos; }).length > 1 ? ' (' + esc(e.senses[0].gw.toLowerCase()) + ')' : '') + '</a>'; }).join('') + '</nav>' : '') + '</header>';
    var multi = d.entries.some(function (e) { return e.uk; });
    d.entries.forEach(function (e, i) {
      h += '<section class="entry" id="p' + i + '"><div class="pos"><h2>' + esc(dispE(d.w, e.pos)) + '</h2><em>' + esc(e.pos) + '</em><span class="muted">(' + esc(POSV[e.pos] || e.pos) + ')</span>' + '</div>';
      if (multi) h += '<div class="prons epron">' + ['uk', 'us'].map(function (rg) { return '<span class="pron"><span class="rg">' + rg.toUpperCase() + '</span><button class="say' + (rg === 'uk' ? ' uk' : '') + '" type="button" data-say="' + esc(e.uk ? d.w + '~' + i : d.w) + '" data-rg="' + rg + '" aria-label="Nghe ' + esc(e.pos) + (rg === 'uk' ? ' giọng Anh' : ' giọng Mỹ') + '">' + SPK + '</button><span class="ipa">' + ipaHtml(e[rg] || d[rg], alts(rg)) + '</span></span>'; }).join('') + '</div>';
      if (e.forms) h += formsHtml(e.forms, e.pos);
      h += e.senses.map(function (s, j) { return senseHtml(s, j, e.senses.length, dispE(d.w, e.pos), e.pos); }).join('');
      if (e.phr && e.phr.length) h += '<h3 style="margin:18px 0 4px;font-size:18px">Cụm từ &amp; thành ngữ</h3>' + e.phr.map(function (p) { var k = pkeys(p.p).map(hw).filter(function (x) { return x && x !== d.w; })[0]; return '<div class="phr"><b>' + (k ? '<a href="' + link(k) + '">' + esc(p.p) + '</a>' : esc(p.p)) + '</b>' + (p.def ? '<span>' + esc(p.def) + '</span>' : '') + '<p class="vi">' + esc(p.vi) + '</p>' + (p.ex ? '<ul class="ex"><li><span class="en">' + esc(p.ex) + '</span></li></ul>' : '') + '</div>'; }).join('');
      h += '</section>';
    });
    if (d.note) h += noteHtml(d.note, d.w);
    var side = '';
    if (d.fam && d.fam.length) side += '<div class="box"><h3>Họ từ</h3><div class="links">' + words(d.fam) + '</div></div>';
    if (d.syn && d.syn.length) side += '<div class="box"><h3>Từ đồng nghĩa</h3><div class="links">' + words(d.syn) + '</div></div>';
    if (d.opp && d.opp.length) side += '<div class="box"><h3>Từ trái nghĩa</h3><div class="links">' + words(d.opp) + '</div></div>';
    if (side) h += '<div class="side">' + side + '</div>';
    main.innerHTML = h + '</article>';
    document.getElementById('sv').onclick = function () { toggleCard(d, this); };
  }
  function renderBasic(w, b) {
    var POS = b[1];
    main.innerHTML = '<article><header class="head"><h1>' + esc(w) + '</h1><div class="prons"><span class="pron"><button class="say uk" type="button" data-say="' + esc(w) + '" data-rg="uk" aria-label="Nghe giọng Anh">' + SPK + '</button><span class="rg">UK</span></span><span class="pron"><button class="say" type="button" data-say="' + esc(w) + '" data-rg="us" aria-label="Nghe giọng Mỹ">' + SPK + '</button><span class="rg">US</span></span><span class="ipa">' + esc(b[0]) + '</span></div></header>' +
      '<div class="basic">' + POS.map(function (p) { return '<p><em>' + esc(p[0]) + '</em> — ' + esc(p[1].join('; ')) + '</p>'; }).join('') + '</div><p class="muted">Từ này hiện mới có nghĩa ngắn gọn, chưa có ví dụ. Khi gõ tìm, từ nào có nhãn <b>có ví dụ</b> là có đủ từng nghĩa, ví dụ kèm dịch, cấu trúc và từ hay đi kèm.</p></article>';
  }
  function renderMissing(w) {
    main.innerHTML = '<div class="basic"><p><b>' + esc(w) + '</b> chưa có trong từ điển.</p><p class="muted">Kiểm tra lại chính tả, hoặc thử dạng gốc của từ (ví dụ: went → go, children → child).</p></div>';
  }
  function showWord(w) {
    w = norm(w); document.title = w + ' · Minto Dictionary'; if (inp) inp.value = w;
    main.innerHTML = '<p class="muted" style="margin-top:24px">Đang tải…</p>';
    var tryRich = function (x) { return fetch('data/w/' + encodeURIComponent(x) + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    ((window.MD_FORMS || {})[w] && !HAS[w] ? (history.replaceState(null, '', link(MD_FORMS[w])), w = MD_FORMS[w], tryRich(w)) : HAS[w] ? tryRich(w) : Promise.reject()).then(function (d) { renderRich(d); remember(w); }, function () {
      return loadBasic().then(function () {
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
    var day = Math.floor((Date.now() + 7 * 3600e3) / 864e5), wod = RICH.length ? RICH[(day * 7919) % RICH.length] : null;
    var rec = J('md.recent', []), C = cards(), saved = Object.keys(C).filter(function (k) { return C[k].src === 'Minto Dictionary'; }).slice(-30).reverse();
    var h = '<section class="hero"><h1>Từ điển Anh–Việt cho người học</h1><p>Mỗi từ có đủ các tầng nghĩa, ví dụ kèm bản dịch, cấu trúc câu (đi với to V hay V-ing…), từ hay đi kèm, họ từ và lỗi người Việt hay mắc. ' + RICH.length.toLocaleString('vi-VN') + ' từ thông dụng có đủ nghĩa, ví dụ và cấu trúc; hơn 8.000 từ khác có nghĩa ngắn gọn.</p></section>';
    if (wod) h += '<section class="sec"><h2>Từ của hôm nay</h2><div class="wod"><a class="w" href="' + link(wod[0]) + '">' + esc(disp(wod[0])) + '</a> <span class="lvl ' + wod[1] + '">' + wod[1] + '</span><p style="margin:4px 0 0"><em>' + esc(wod[2]) + '</em> — ' + esc(wod[3]) + '</p></div></section>';
    if (rec.length) h += '<section class="sec"><h2>Vừa tra</h2><div class="chips">' + rec.slice(0, 12).map(function (w) { return '<a href="' + link(w) + '">' + esc(disp(w)) + '</a>'; }).join('') + '</div></section>';
    if (saved.length) h += '<section class="sec"><h2>Đã lưu flashcard</h2><div class="chips">' + saved.map(function (w) { return '<a href="' + link(w) + '">★ ' + esc(disp(w)) + '</a>'; }).join('') + '</div></section>';
    var LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
    h += '<section class="sec"><h2>Xem theo bậc</h2><div class="letters" id="lvs">' + LV.map(function (l, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-l="' + l + '">' + l + '</button>'; }).join('') + '</div><div class="chips" id="lvw" style="margin-top:10px"></div></section>';
    h += '<p style="margin:28px 0 0"><a class="btn" href="cap-nhat.html">✨ Có gì mới</a></p>';
    h += '<footer>Nội dung mục từ do Minto English biên soạn. Nghĩa ngắn gọn cho các từ còn lại: en_vn_dic (MIT). Phiên âm bổ sung: CMU Pronouncing Dictionary.</footer>';
    main.innerHTML = h;
    function lv(l) { [].forEach.call(document.querySelectorAll('#lvs button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === l)); }); document.getElementById('lvw').innerHTML = RICH.filter(function (r) { return r[1] === l || (l === 'C1' && r[1] === 'C2'); }).map(function (r) { return '<a href="' + link(r[0]) + '">' + esc(disp(r[0])) + '</a>'; }).join('') || '<span class="muted">Chưa có từ.</span>'; }
    document.getElementById('lvs').onclick = function (e) { var b = e.target.closest('button'); if (b) lv(b.getAttribute('data-l')); };
    lv('A1');
  }

  function route() { LAST = location.search; var w = new URLSearchParams(location.search).get('w'); if (w) showWord(w); else showHome(); }
  route();
})();
