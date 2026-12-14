// node tools/build.js → data/index.js (danh sách từ có mục đầy đủ) + data/basic.js (từ điển rút gọn en_vn_dic, MIT)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const D = path.join(R, 'data/w'), rich = [];
const ONLY = process.env.ONLY ? new Set(fs.readFileSync(process.env.ONLY, 'utf8').split('\n').filter(Boolean)) : null;
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json') && (!ONLY || ONLY.has(f))).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
  const vi = d.entries.map(e => e.senses[0].vi).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).join('; ');
  rich.push([d.w, d.lv, d.entries.map(e => e.pos).join(', '), vi]);
}
fs.writeFileSync(path.join(R, 'data/index.js'), '/* Tạo bởi tools/build.js — đừng sửa tay */\nwindow.MD_RICH=' + JSON.stringify(rich) + ';\n');
const src = process.env.BASIC_SRC || path.join(R, '../mangomint1805/cam/shared/dict.js');
if (fs.existsSync(src)) {
  global.window = {}; eval(fs.readFileSync(src, 'utf8'));
  fs.writeFileSync(path.join(R, 'data/basic.js'), '/* Từ điển Anh–Việt rút gọn. Nguồn: en_vn_dic (MIT, github.com/mduccc/en_vn_dic) + bổ sung; phiên âm thiếu lấy từ CMU Pronouncing Dictionary. */\nwindow.MD_BASIC=' + JSON.stringify(window.CAMWORDS) + ';\n');
}
console.log('rich', rich.length);
require('./build_learn.js');
