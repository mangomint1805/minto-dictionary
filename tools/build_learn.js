// node tools/build_learn.js → data/vi.js (tra ngược Việt → Anh) + data/toeic.js (nhãn chủ đề TOEIC)
// tools/build.js tự gọi file này sau khi làm data/index.js.
// Sửa nhãn TOEIC: thêm/bớt từ trong tools/toeic/<chủ đề>.txt (mỗi dòng một từ, dòng # là ghi chú), rồi chạy lại.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
global.window = {}; eval(fs.readFileSync(path.join(R, 'data/index.js'), 'utf8'));
const RICH = window.MD_RICH, IDX = {};
RICH.forEach((r, i) => { IDX[r[0]] = i; });

// ---- Việt → Anh: mỗi nghĩa một dòng [số thứ tự từ trong MD_RICH, mục, nghĩa, "nghĩa tiếng Việt"]
const D = path.join(R, 'data/w'), VI = [];
for (const r of RICH) {
  let d; try { d = JSON.parse(fs.readFileSync(path.join(D, r[0] + '.json'), 'utf8')); } catch (e) { continue; }
  d.entries.forEach((e, ei) => e.senses.forEach((s, si) => { if (s.vi) VI.push([IDX[r[0]], ei, si, s.vi]); }));
}
fs.writeFileSync(path.join(R, 'data/vi.js'), '/* Tạo bởi tools/build_learn.js — đừng sửa tay. [số thứ tự từ trong MD_RICH, mục, nghĩa, nghĩa tiếng Việt] */\nwindow.MD_VI=' + JSON.stringify(VI) + ';\n');

// ---- Nhãn TOEIC theo chủ đề (thứ tự hiện trên web)
const TOPICS = [
  ['van-phong', 'Văn phòng', '🗂️'], ['nhan-su', 'Tuyển dụng & nhân sự', '🧑‍💼'], ['tai-chinh', 'Tài chính & kế toán', '💰'],
  ['marketing', 'Marketing & bán hàng', '📣'], ['mua-sam', 'Mua sắm & chăm sóc khách hàng', '🛍️'], ['giao-hang', 'Đặt hàng & giao hàng', '📦'],
  ['san-xuat', 'Sản xuất & nhà máy', '🏭'], ['du-lich', 'Du lịch & khách sạn', '✈️'], ['an-uong', 'Nhà hàng & ăn uống', '🍽️'],
  ['hoi-hop', 'Hội họp & sự kiện', '📅'], ['hop-dong', 'Hợp đồng & pháp lý', '📝'], ['bat-dong-san', 'Nhà cửa & xây dựng', '🏠'],
  ['suc-khoe', 'Sức khoẻ & y tế', '🩺'], ['cong-nghe', 'Công nghệ & thiết bị', '💻'], ['giao-thong', 'Giao thông & đi lại', '🚌'],
  ['kinh-doanh', 'Kinh doanh & công ty', '🏢'], ['moi-truong', 'Môi trường & thời tiết', '🌿']
];
const T = path.join(__dirname, 'toeic'), out = [], miss = [];
for (const [id, name, icon] of TOPICS) {
  const f = path.join(T, id + '.txt'); if (!fs.existsSync(f)) continue;
  const words = [];
  fs.readFileSync(f, 'utf8').split('\n').map(x => x.trim().toLowerCase()).filter(x => x && x[0] !== '#').forEach(w => {
    if (IDX[w] === undefined) miss.push(id + ': ' + w); else if (!words.includes(w)) words.push(w);
  });
  out.push({ id, name, icon, words });
}
fs.writeFileSync(path.join(R, 'data/toeic.js'), '/* Tạo bởi tools/build_learn.js từ tools/toeic/*.txt — đừng sửa tay */\nwindow.MD_TOEIC=' + JSON.stringify(out) + ';\n');
if (miss.length) console.log('Nhãn TOEIC: chưa có trong từ điển (bỏ qua): ' + miss.join(', '));
console.log('vi', VI.length, '· toeic', out.length, 'chủ đề,', out.reduce((a, t) => a + t.words.length, 0), 'từ');
