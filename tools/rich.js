// Danh sách từ cho web, tách 2 file để tải nhanh:
//   data/core.json  (tải trước): từ, bậc, từ loại, nhãn, cách viết. Dòng: <số chữ trùng từ trước, hệ 36><phần còn lại>|bậc|số từ loại[|nhãn[|cách viết]]
//   data/nghia.json (tải sau, chạy nền): nghĩa tiếng Việt ngắn, mỗi dòng một từ, cùng thứ tự.
//   data/goi-y/<chữ đầu>.json: các dòng đầy đủ theo 2 chữ đầu, để gợi ý ngay khi gõ mà chưa cần tải 2 file trên.
//     Nhóm quá MAX dòng thì {s:1, r: 30 dòng đầu} và chia tiếp theo chữ kế; nhóm 1 chữ chỉ giữ 30 dòng đầu.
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
  shards(rows);
}

const MAX = 800, TOP = 30;
// tên file: chữ a-z, số giữ nguyên, ký tự khác thành _<mã>_ (giống skey() trong assets/app.js)
// tên Windows cấm (con, aux, nul…) thêm _ ở cuối để clone về máy không lỗi
const skey = p => p.replace(/[^a-z0-9]/g, c => '_' + c.charCodeAt(0).toString(16) + '_').replace(/^(con|prn|aux|nul|com\d|lpt\d)$/, '$1_');
function shards(rows) {
  const out = new Map();
  const group = (list, n) => { const m = new Map(); for (const r of list) { if (r[0].length < n) continue; const k = r[0].slice(0, n); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };
  const top = (k, list) => { const t = list.slice(0, TOP), ex = list.find(r => r[0] === k); if (ex && !t.includes(ex)) t.push(ex); return t; };
  function emit(k, list) {
    if (list.length <= MAX || k.length >= 12) { out.set(skey(k) + '.json', { r: list }); return; }
    out.set(skey(k) + '.json', { s: 1, r: top(k, list) });
    for (const [k2, l2] of group(list, k.length + 1)) emit(k2, l2);
  }
  for (const [k, list] of group(rows, 1)) out.set(skey(k) + '.json', { r: top(k, list) });
  for (const [k, list] of group(rows, 2)) emit(k, list);
  const dir = path.join(D, 'goi-y');
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (!out.has(f)) fs.unlinkSync(path.join(dir, f));
  for (const [f, j] of out) {
    const s = JSON.stringify(j) + '\n', p = path.join(dir, f);
    if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) fs.writeFileSync(p, s);
  }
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

module.exports = { write, read, skey };
