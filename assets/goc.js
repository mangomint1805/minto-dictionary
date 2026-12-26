/* Ô "Tách từ" trên trang từ: tiền tố + gốc + hậu tố kèm nghĩa (dữ liệu data/goc/, tạo bằng tools/build_goc.js) */
(function () {
  'use strict';
  var CACHE = {};
  function get(f) { return CACHE[f] || (CACHE[f] = fetch('data/goc/' + f + '.json?v=2').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { delete CACHE[f]; return {}; })); }
  function isAffix(t) { return /^[*-]|-$/.test(t); }
  function kind(t) { return t.charAt(0) === '*' ? ['root', 'gốc từ'] : t.charAt(0) === '-' ? ['suf', 'hậu tố'] : /-$/.test(t) ? ['pre', 'tiền tố'] : ['word', 'từ gốc']; }
  // mã → chữ hiển thị: *spect → spect, in2- → in-
  function shown(t) { return t.replace(/^\*/, '').replace(/\d/g, ''); }
  // o: { art, w, has, esc, link, disp }
  window.MD_GOC = function (o) {
    var art = o.art, w = o.w, esc = o.esc;
    if (!art) return;
    get(/^[a-z]/.test(w) ? w.charAt(0) : '_').then(function (sh) {
      var s = Object.prototype.hasOwnProperty.call(sh, w) ? sh[w] : '';
      if (!s || !art.isConnected) return;
      return get('hinh-vi').then(function (hv) {
        if (!art.isConnected || art.querySelector('.goc')) return;
        var parts = s.split(' ');
        var chips = parts.map(function (t) {
          var k = kind(t), mean, name;
          if (isAffix(t)) { mean = (hv[t] || [''])[0]; name = '<b>' + esc(shown(t)) + '</b>'; }
          else { var r = o.has[t]; mean = r ? String(r[3]).split('; ')[0] : ''; name = '<a href="' + o.link(t) + '"><b>' + esc(o.disp(t)) + '</b></a>'; }
          return '<li class="gp ' + k[0] + '"><small>' + k[1] + '</small>' + name + '<span>' + esc(mean) + '</span></li>';
        }).join('<li class="gplus" aria-hidden="true">+</li>');
        var more = parts.filter(function (t, i) { return isAffix(t) && parts.indexOf(t) === i; }).map(function (t) {
          var L = ((hv[t] || [0, []])[1]).filter(function (x) { return x !== w && o.has[x]; }).slice(0, 6);
          return L.length ? '<p><b>' + esc(shown(t)) + '</b> <i>(' + esc((hv[t] || [''])[0]) + ')</i>: ' + L.map(function (x) { return '<a href="' + o.link(x) + '">' + esc(o.disp(x)) + '</a>'; }).join(' · ') + '</p>' : '';
        }).join('');
        var box = document.createElement('section'); box.className = 'goc'; box.setAttribute('aria-label', 'Tách từ');
        box.innerHTML = '<h2>🧩 Tách từ</h2><ul class="gparts">' + chips + '</ul>' + (more ? '<details><summary>Từ khác cùng tiền tố, gốc, hậu tố</summary>' + more + '</details>' : '');
        var after = art.querySelector(':scope > .fam') || art.querySelector(':scope > .head');
        if (after) after.insertAdjacentElement('afterend', box);
      });
    });
  };
})();
