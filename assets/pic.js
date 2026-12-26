/* Hình minh hoạ cho từ cụ thể (data/pic.js, pics/<mã>.svg) */
window.mdPic = function (w, root) {
  if (!window.MD_PIC || !Object.prototype.hasOwnProperty.call(window.MD_PIC, w)) return;
  var head = root.querySelector('header.head .prons');
  if (!head) return;
  var v = window.MD_PIC[w], cap = '';
  if (typeof v !== 'string') { cap = v[1]; v = v[0]; }
  var f = document.createElement('figure'), img = document.createElement('img'), c = document.createElement('figcaption'), a = document.createElement('a');
  f.style.cssText = 'margin:14px 0 4px;width:132px;text-align:center';
  img.src = 'pics/' + v + '.svg';
  img.alt = 'Hình minh hoạ: ' + (cap || w);
  img.width = img.height = 112;
  c.style.cssText = 'font-size:11px;opacity:.65;margin-top:4px';
  a.href = 'https://github.com/jdecked/twemoji';
  a.target = '_blank'; a.rel = 'noopener';
  a.textContent = 'Twemoji · CC BY 4.0';
  c.appendChild(a); f.appendChild(img);
  if (cap) { var t = document.createElement('div'); t.textContent = cap; t.style.cssText = 'font-size:14px;margin-top:4px'; f.appendChild(t); }
  f.appendChild(c);
  head.parentNode.insertBefore(f, head.nextSibling);
};
