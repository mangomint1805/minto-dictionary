/* Phong cách Minto English (Xoài · Hành baro · Thiên thần · Băng hoại).
   Dùng chung khóa mt.skin với web IELTS, TOEIC, bài học: chọn ở web nào thì web này cũng đổi theo. */
(function () {
  var SK = [['', 'Xoài', '#a8691a'], ['idol', 'Hành baro', 'linear-gradient(135deg,#39c5bb 60%,#e12885)'], ['y2k', 'Thiên thần', 'linear-gradient(135deg,#ffb7d5,#c9a7ff 55%,#9ad8ff)'], ['scifi', 'Băng hoại', 'linear-gradient(135deg,#141d42 55%,#f2c14e)']];
  var d = document.documentElement;
  function get() { try { var v = JSON.parse(localStorage.getItem('mt.skin') || '""'); return SK.some(function (k) { return k[0] === v; }) ? v : ''; } catch (e) { return ''; } }
  function font() { if (document.getElementById('mt-skinfont')) return; var l = document.createElement('link'); l.id = 'mt-skinfont'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=DotGothic16&family=Rajdhani:wght@700&family=M+PLUS+Rounded+1c:wght@800&display=swap'; document.head.appendChild(l); }
  function apply(v) {
    if (v) { d.setAttribute('data-skin', v); font(); } else d.removeAttribute('data-skin');
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = v === 'scifi' ? '#070d1f' : v === 'idol' ? '#f2fbfa' : v === 'y2k' ? '#fff5fb' : '#faf8f4';
    [].forEach.call(document.querySelectorAll('.skp button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === v)); });
    var n = document.querySelector('.skb small'); if (n) n.textContent = SK.filter(function (k) { return k[0] === v; })[0][1];
  }
  apply(get());
  function ui() {
    var nav = document.querySelector('.mnav .in'); if (!nav || document.querySelector('.skb')) return;
    var w = document.createElement('div'); w.className = 'skw';
    w.innerHTML = '<button type="button" class="skb" aria-haspopup="true" aria-expanded="false" aria-label="Đổi phong cách"><i aria-hidden="true"></i><small></small></button>' +
      '<div class="skp" hidden role="menu" aria-label="Phong cách">' + SK.map(function (k) { return '<button type="button" role="menuitemradio" data-k="' + k[0] + '"><i style="background:' + k[2] + '" aria-hidden="true"></i>' + k[1] + '</button>'; }).join('') + '</div>';
    var links = nav.querySelector('.mlinks'); nav.insertBefore(w, links ? links.nextSibling : null);
    var b = w.querySelector('.skb'), p = w.querySelector('.skp');
    function close() { p.hidden = true; b.setAttribute('aria-expanded', 'false'); }
    b.onclick = function (e) { e.stopPropagation(); p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); };
    p.onclick = function (e) { var t = e.target.closest('button'); if (!t) return; var v = t.getAttribute('data-k'); try { localStorage.setItem('mt.skin', JSON.stringify(v)); } catch (x) {} apply(v); close(); };
    document.addEventListener('click', function (e) { if (!w.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    apply(get());
  }
  window.addEventListener('storage', function (e) { if (e.key === 'mt.skin') apply(get()); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ui); else ui();
})();
