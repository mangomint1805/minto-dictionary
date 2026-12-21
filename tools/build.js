// node tools/build.js → data/index.js (danh sách từ có mục đầy đủ) + data/basic.js (từ điển rút gọn en_vn_dic, MIT)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const D = path.join(R, 'data/w'), rich = [], VULG = ['vulgar', 'very-vulgar', 'slur'];
const ONLY = process.env.ONLY ? new Set(fs.readFileSync(process.env.ONLY, 'utf8').split('\n').filter(Boolean)) : null;
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json') && (!ONLY || ONLY.has(f))).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
  const vi = d.entries.map(e => (e.senses.find(s => !VULG.includes(s.tag)) || e.senses[0]).vi).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).join('; ');
  const row = [d.w, d.lv || '', d.entries.map(e => e.pos).join(', '), vi];
  // phần tử thứ 5: nhãn (vulgar, very-vulgar, slur, slang, abbr); "+slang,vulgar" = chỉ vài nghĩa có nhãn. Phần tử thứ 6: cách viết khi hiển thị (ASAP, e.g.)
  const st = [...new Set([].concat(...d.entries.map(e => e.senses.map(s => s.tag).filter(Boolean))))];
  const tag = d.tag || (st.length ? '+' + st.join(',') : '');
  if (tag || d.show) row.push(tag);
  if (d.show) row.push(d.show);
  rich.push(row);
}
fs.writeFileSync(path.join(R, 'data/index.js'), '/* Tạo bởi tools/build.js — đừng sửa tay */\nwindow.MD_RICH=' + JSON.stringify(rich) + ';\n');
const src = process.env.BASIC_SRC || path.join(R, '../mangomint1805/cam/shared/dict.js');
if (fs.existsSync(src)) {
  global.window = {}; eval(fs.readFileSync(src, 'utf8'));
  fs.writeFileSync(path.join(R, 'data/basic.js'), '/* Từ điển Anh–Việt rút gọn. Nguồn: en_vn_dic (MIT, github.com/mduccc/en_vn_dic) + bổ sung; phiên âm thiếu lấy từ CMU Pronouncing Dictionary. */\nwindow.MD_BASIC=' + JSON.stringify(window.CAMWORDS) + ';\n');
}
console.log('rich', rich.length);
require('./build_learn.js');
