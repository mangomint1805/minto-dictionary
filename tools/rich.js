// Danh sách từ cho web, tách 2 file để tải nhanh:
//   data/core.json  (tải trước): từ, bậc, từ loại, nhãn, cách viết. Dòng: <số chữ trùng từ trước, hệ 36><phần còn lại>|bậc|số từ loại[|nhãn[|cách viết]]
//   data/nghia.json (tải sau, chạy nền): nghĩa tiếng Việt ngắn, mỗi dòng một từ, cùng thứ tự.
// v = mã phiên bản chung, web dùng để không ghép nhầm 2 file lệch nhau. Bên đọc trên web: assets/app.js.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), D = path.join(__dirname, '..', 'data');

function write(rows) {
  const pos = [], at = new Map(), lines = [], vi = [];
  let prev = '';
  for (const r of rows) {
    const [w, lv, p, v, ...rest] = r;
    if (/[|\n]/.test(w + rest.join('')) || /\n/.test(v)) throw new Error('Mục có ký tự | hoặc xuống dòng: ' + w);
    if (!at.has(p)) { at.set(p, pos.length); pos.push(p); }
    let i = 0; while (i < 35 && i < prev.length && i < w.length && prev[i] === w[i]) i++;
    prev = w;
    lines.push([i.toString(36) + w.slice(i), lv, at.get(p), ...rest].join('|'));
    vi.push(v);
  }
  const t = lines.join('\n'), g = vi.join('\n');
  const v = crypto.createHash('md5').update(JSON.stringify(pos) + t + '\0' + g).digest('hex').slice(0, 10);
  fs.writeFileSync(path.join(D, 'core.json'), JSON.stringify({ v, pos, t }) + '\n');
  fs.writeFileSync(path.join(D, 'nghia.json'), JSON.stringify({ v, t: g }) + '\n');
}

// trả về [[từ, bậc, từ loại, nghĩa, nhãn?, cách viết?], …]
function read() {
  const c = JSON.parse(fs.readFileSync(path.join(D, 'core.json'), 'utf8'));
  const g = JSON.parse(fs.readFileSync(path.join(D, 'nghia.json'), 'utf8'));
  if (c.v !== g.v) throw new Error('core.json và nghia.json lệch nhau, chạy lại node tools/build.js');
  const vi = g.t.split('\n');
  let prev = '';
  return c.t.split('\n').map((line, k) => {
    const a = line.split('|');
    prev = prev.slice(0, parseInt(a[0][0], 36)) + a[0].slice(1);
    return [prev, a[1], c.pos[a[2]], vi[k], ...a.slice(3)];
  });
}

module.exports = { write, read };
