// node tools/build_learn.js → data/vi.js (tra ngược Việt → Anh) + data/toeic.js (nhãn chủ đề TOEIC)
// tools/build.js tự gọi file này sau khi làm data/core.json, data/nghia.json.
// Sửa nhãn TOEIC: thêm/bớt từ trong tools/toeic/<chủ đề>.txt (mỗi dòng một từ, dòng # là ghi chú), rồi chạy lại.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
global.window = {};
const RICH = require('./rich.js').read(), IDX = {}, VULG = ['vulgar', 'very-vulgar', 'slur'];
RICH.forEach((r, i) => { IDX[r[0]] = i; });
// từ thô tục / miệt thị (nhãn ở cả mục) không vào tra ngược, TOEIC, bài học
const BAD = w => IDX[w] !== undefined && VULG.includes(RICH[IDX[w]][4]);

// ---- Việt → Anh: mỗi nghĩa một dòng [số thứ tự từ trong MD_RICH, mục, nghĩa, "nghĩa tiếng Việt"]
const D = path.join(R, 'data/w'), VI = [], TG = { slang: [], abbr: [] };
for (const r of RICH) {
  let d; try { d = JSON.parse(fs.readFileSync(path.join(D, r[0] + '.json'), 'utf8')); } catch (e) { continue; }
  if (VULG.includes(d.tag)) continue;
  d.entries.forEach((e, ei) => e.senses.forEach((s, si) => { if (s.vi && !VULG.includes(s.tag)) VI.push([IDX[r[0]], ei, si, s.vi]); }));
  // trang Tiếng lóng / Viết tắt: [từ, nghĩa tiếng Việt của nghĩa lóng / viết tắt, cả mục có nhãn hay chỉ một nghĩa]
  for (const k of ['slang', 'abbr']) {
    if (d.tag === k) TG[k].push([d.w, r[3], 1]);
    else if (!VULG.includes(d.tag) && !d.entries.some(e => e.senses.some(s => s.tag === 'slur'))) { const s = [].concat(...d.entries.map(e => e.senses)).find(s => s.tag === k); if (s) TG[k].push([d.w, s.vi, 0]); }
  }
}
fs.writeFileSync(path.join(R, 'data/tags.js'), '/* Tạo bởi tools/build_learn.js — đừng sửa tay. Trang Tiếng lóng / Viết tắt: [từ, nghĩa, 1 = cả mục | 0 = một nghĩa] */\nwindow.MD_TAGS=' + JSON.stringify(TG) + ';\n');
// dòng đầy đủ của các từ trong trang Tiếng lóng / Viết tắt, để trang đó khỏi chờ cả từ điển
const pick = ws => JSON.stringify({ r: [...new Set(ws)].map(w => RICH[IDX[w]]).filter(Boolean) }) + '\n';
fs.writeFileSync(path.join(R, 'data/hoc-tag.json'), pick([...TG.slang, ...TG.abbr].map(x => x[0])));
// data/vi.json: mỗi dòng một từ "<cách từ trước mấy số, hệ 36>§mục§mục…", trong mục các nghĩa cách nhau bằng ¦ (nghĩa bỏ qua để trống)
{
  const by = new Map();
  for (const [i, ei, si, vi] of VI) {
    if (/[§¦\n]/.test(vi)) throw new Error('Nghĩa có ký tự § ¦ hoặc xuống dòng: ' + RICH[i][0]);
    if (!by.has(i)) by.set(i, []);
    const e = by.get(i); (e[ei] || (e[ei] = []))[si] = vi;
  }
  let prev = 0;
  const t = [...by].map(([i, e]) => { const d = (i - prev).toString(36); prev = i; return [d, ...Array.from(e, x => x ? Array.from(x, y => y || '').join('¦') : '')].join('§'); }).join('\n');
  const v = JSON.parse(fs.readFileSync(path.join(R, 'data/core.json'), 'utf8')).v;
  fs.writeFileSync(path.join(R, 'data/vi.json'), JSON.stringify({ v, t }) + '\n');
}
// data/vi-s/: chỉ mục nhỏ theo từng tiếng trong nghĩa (bỏ dấu), để tra Việt → Anh khỏi phải tải cả vi.json.
//   Dòng "từ|bậc|từ loại|mục|nghĩa số|nghĩa tiếng Việt[|cách viết]". Tiếng gặp từ BIG dòng trở lên có file riêng {t},
//   còn lại gom vào _<0–127>.json { tiếng: dòng }. _.json ghi số dòng của các tiếng có file riêng.
{
  const BIG = 200, { skey } = require('./rich.js');
  const bare = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 128, 0); // giống viHash() trong assets/learn.js
  const by = new Map();
  for (const [i, ei, si, vi] of VI) {
    const r = RICH[i];
    if ((r[0] + r[2] + vi + (r[5] || '')).includes('|')) throw new Error('Mục có ký tự |: ' + r[0]);
    const line = [r[0], r[1], r[2], ei, si, vi].join('|') + (r[5] ? '|' + r[5] : '');
    for (const k of new Set(bare(vi).match(/[a-z]+/g) || [])) { if (!by.has(k)) by.set(k, []); by.get(k).push(line); }
  }
  const out = new Map(), n = Object.create(null), small = [];
  for (const [k, L] of by) {
    if (L.length >= BIG) { n[k] = L.length; out.set(skey(k) + '.json', { t: L.join('\n') }); }
    else { const h = hash(k); (small[h] || (small[h] = Object.create(null)))[k] = L.join('\n'); }
  }
  small.forEach((o, h) => out.set('_' + h + '.json', o));
  out.set('_.json', { n });
  const dir = path.join(R, 'data/vi-s');
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (!out.has(f)) fs.unlinkSync(path.join(dir, f));
  for (const [f, j] of out) {
    const s = JSON.stringify(j) + '\n', p = path.join(dir, f);
    if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) fs.writeFileSync(p, s);
  }
}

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
    if (IDX[w] === undefined || BAD(w)) miss.push(id + ': ' + w); else if (!words.includes(w)) words.push(w);
  });
  out.push({ id, name, icon, words });
}
fs.writeFileSync(path.join(R, 'data/toeic.js'), '/* Tạo bởi tools/build_learn.js từ tools/toeic/*.txt — đừng sửa tay */\nwindow.MD_TOEIC=' + JSON.stringify(out) + ';\n');
if (miss.length) console.log('Nhãn TOEIC: chưa có trong từ điển (bỏ qua): ' + miss.join(', '));
console.log('lóng', TG.slang.length, '· viết tắt', TG.abbr.length, '· vi', VI.length, '· toeic', out.length, 'chủ đề,', out.reduce((a, t) => a + t.words.length, 0), 'từ');

// ---- Từ vựng theo bài học các lớp (tools/lop/units.json, tạo bởi tools/lop/extract.py) → data/lop.js
const UF = path.join(__dirname, 'lop/units.json');
if (fs.existsSync(UF)) {
  eval(fs.readFileSync(path.join(R, 'data/forms.js'), 'utf8'));
  const FORMS = window.MD_FORMS || {}, LVL = {}; RICH.forEach(r => { LVL[r[0]] = r[1] || ''; });
  const STOP = new Set('a an the to of for in on at by with from into onto up down out off over about be is are was were been being do does did sb sth sb\'s one\'s someone something somebody your my his her their our its this that these those and or not no as than so very more most some any each every all'.split(' '));
  const head = x => { const h = IDX[x] !== undefined ? x : (FORMS[x] && IDX[FORMS[x]] !== undefined ? FORMS[x] : null); return h && !BAD(h) ? h : null; };
  function map(raw) {
    let s = raw.toLowerCase().replace(/[’‘]/g, "'").replace(/\(.*?\)/g, ' ').split('=')[0].replace(/\b(somebody|someone)\b/g, 'sb').replace(/\bsomething\b/g, 'sth').replace(/[.;:!?]+$/g, '').replace(/\s+/g, ' ').trim();
    const out = [];
    for (let part of s.split(/\s*[\/,]\s*/)) {
      part = part.trim(); if (!part) continue;
      let h = head(part) || head(part.replace(/^(a|an|the|to|be) /, ''));
      if (!h) { const lem = part.split(' ').map(t => FORMS[t] || t).join(' '); h = head(lem); }
      if (h) { out.push(h); continue; }
      // cụm chưa có mục riêng: gắn vào các từ chính (bỏ từ bậc A1 cho khỏi nhiễu)
      // nếu mọi từ chính đều bậc A1 thì vẫn gắn vào chúng (watch TV → watch, tv)
      const ks = part.split(' ').filter(t => !STOP.has(t)).map(head).filter(Boolean), hard = ks.filter(k => !/^A1/.test(LVL[k]));
      (hard.length ? hard : ks).forEach(k => out.push(k));
    }
    return [...new Set(out)];
  }
  const NAMES = { pre: 'TOEIC Pre', a: 'TOEIC A', 'pre-cu': 'TOEIC Pre (giáo trình cũ)' };
  const units = JSON.parse(fs.readFileSync(UF, 'utf8')), LOP = []; let nm = 0, nmiss = [];
  for (const u of units) {
    const words = [], as = {};
    for (const raw of u.words) {
      const hs = map(raw); if (!hs.length) { nmiss.push(raw); continue; }
      hs.forEach(h => { if (!words.includes(h)) words.push(h); if (h !== raw.toLowerCase().trim()) as[h] = as[h] || raw; });
      nm++;
    }
    LOP.push({ id: u.id, course: u.course, cname: NAMES[u.course] || u.course, title: u.title, url: u.url, words, as });
  }
  fs.writeFileSync(path.join(R, 'data/lop.js'), '/* Tạo bởi tools/build_learn.js từ tools/lop/units.json — đừng sửa tay. as = cụm từ trong bài ứng với từ gốc */\nwindow.MD_LOP=' + JSON.stringify(LOP) + ';\n');
  console.log('lớp:', LOP.length, 'bài,', nm, 'mục khớp từ điển, chưa khớp', nmiss.length + (nmiss.length ? ' (' + nmiss.slice(0, 15).join(', ') + '…)' : ''));
}
// dòng đầy đủ của các từ trong chủ đề TOEIC và bài học (trang ?p=toeic&t=, ?p=lop&u=)
{
  const win = {}, load = f => { if (fs.existsSync(path.join(R, f))) new Function('window', fs.readFileSync(path.join(R, f), 'utf8'))(win); };
  load('data/toeic.js'); load('data/lop.js');
  fs.writeFileSync(path.join(R, 'data/hoc.json'), pick([].concat(...(win.MD_TOEIC || []).map(t => t.words), ...(win.MD_LOP || []).map(u => u.words))));
}
