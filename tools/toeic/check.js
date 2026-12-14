// Kiểm tra danh sách từ TOEIC theo chủ đề: mỗi dòng phải là headword có trong data/index.js,
// không trùng trong một file, mỗi từ xuất hiện tối đa ở 2 chủ đề.
// Chạy: node tools/toeic/check.js
const fs = require('fs');
const path = require('path');
global.window = {};
require(path.join(__dirname, '..', '..', 'data', 'index.js'));
const heads = new Set(window.MD_RICH.map(r => r[0]));
const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort();
const usage = new Map();
let errors = 0;
for (const f of files) {
  const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
  const seen = new Set();
  let n = 0;
  lines.forEach((raw, i) => {
    const w = raw.trim();
    if (!w || w.startsWith('#')) return;
    n++;
    if (raw !== w) { console.log(`${f}:${i + 1} khoảng trắng thừa: "${raw}"`); errors++; }
    if (!heads.has(w)) { console.log(`${f}:${i + 1} không có trong từ điển: ${w}`); errors++; }
    if (seen.has(w)) { console.log(`${f}:${i + 1} trùng lặp: ${w}`); errors++; }
    seen.add(w);
    if (!usage.has(w)) usage.set(w, []);
    usage.get(w).push(f.replace(/\.txt$/, ''));
  });
  console.log(`${f}: ${n} từ`);
}
for (const [w, t] of usage) if (t.length > 2) { console.log(`"${w}" xuất hiện ở ${t.length} chủ đề: ${t.join(', ')}`); errors++; }
console.log(errors ? `${errors} lỗi` : 'OK');
process.exit(errors ? 1 : 0);
