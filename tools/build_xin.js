// node tools/build_xin.js → data/xin/<chữ cái>.json = { từ: { loi:[…], pb:[…] } }
// Nguồn: tools/xin/loi/*.json  { "từ": [ { "sai", "dung", "vi" } ] }
//        tools/xin/pb/*.json   [ { "chung", "tu": [ { "w", "khi", "en", "vi" } ], "meo"? } ]
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const src = d => { const p = path.join(__dirname, 'xin', d); return fs.existsSync(p) ? fs.readdirSync(p).filter(f => f.endsWith('.json')).sort().map(f => [f, JSON.parse(fs.readFileSync(path.join(p, f), 'utf8'))]) : []; };
const has = w => fs.existsSync(path.join(R, 'data/w', w + '.json'));
const out = {}, err = [], seenG = new Set(), plain = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const at = w => { const c = /^[a-z]/.test(w) ? w[0] : '_'; const s = out[c] || (out[c] = {}); return s[w] || (s[w] = {}); };
const str = x => typeof x === 'string' && x.trim().length > 0;
let nl = 0, nw = 0, ng = 0;
for (const [f, d] of src('loi')) for (const [w, list] of Object.entries(d)) {
  if (!has(w)) { err.push(f + ': không có từ ' + w); continue; }
  for (const m of list) {
    if (!(str(m.sai) && str(m.dung) && str(m.vi)) || plain(m.sai) === plain(m.dung)) { err.push(f + ': ' + w + ': lỗi thiếu trường hoặc sai = đúng'); continue; }
    const e = at(w), L = e.loi || (e.loi = []);
    if (!L.length) nw++;
    if (L.length >= 3 || L.some(x => plain(x.sai) === plain(m.sai))) continue;
    L.push({ sai: m.sai.trim(), dung: m.dung.trim(), vi: m.vi.trim() }); nl++;
  }
}
for (const [f, d] of src('pb')) for (const g of d) {
  if (!(str(g.chung) && Array.isArray(g.tu) && g.tu.length >= 2 && g.tu.every(t => str(t.w) && str(t.khi) && str(t.en) && str(t.vi)))) { err.push(f + ': nhóm sai dạng ' + JSON.stringify(g).slice(0, 80)); continue; }
  const miss = g.tu.filter(t => !has(t.w)); if (miss.length) { err.push(f + ': không có từ ' + miss.map(t => t.w).join(', ')); continue; }
  const key = g.tu.map(t => t.w).sort().join('|'); if (seenG.has(key)) continue; seenG.add(key); ng++;
  const clean = { chung: g.chung, tu: g.tu.map(t => ({ w: t.w, khi: t.khi, en: t.en, vi: t.vi })) }; if (str(g.meo)) clean.meo = g.meo;
  for (const t of g.tu) { const e = at(t.w), P = e.pb || (e.pb = []); if (P.length < 3) P.push(clean); }
}
const dir = path.join(R, 'data/xin'); fs.mkdirSync(dir, { recursive: true });
// đồng / trái nghĩa bổ sung: tools/xin/so/*.json { "từ": { "syn": [...], "opp": [...] } } (web chỉ hiện khi mục từ chưa có)
let ns = 0;
for (const [f, d] of src('so')) for (const [w, v] of Object.entries(d)) {
  if (!has(w)) { err.push(f + ': không có từ ' + w); continue; }
  for (const k of ['syn', 'opp']) { const L = (v[k] || []).filter(x => str(x) && x.toLowerCase() !== w).slice(0, 4); if (L.length) { const e = at(w), so = e.so || (e.so = {}); if (!so[k]) { so[k] = L; ns++; } } }
}
// bài ngữ pháp: tools/xin/np/*.json → data/xin/ngu-phap.json; mỗi từ trong "tu" được gắn link tới bài (tối đa 3)
const np = [], ids = new Set();
for (const [f, d] of src('np')) for (const b of d) {
  if (!(str(b.id) && /^[a-z0-9-]+$/.test(b.id) && str(b.ten) && str(b.nhom) && str(b.tom) && Array.isArray(b.phan) && b.phan.every(p => str(p.h) && str(p.p) && Array.isArray(p.ex) && p.ex.every(x => str(x.en) && str(x.vi))))) { err.push(f + ': bài sai dạng ' + b.id); continue; }
  if (ids.has(b.id)) continue; ids.add(b.id);
  b.loi = (b.loi || []).filter(m => str(m.sai) && str(m.dung) && str(m.vi)); b.tu = (b.tu || []).filter(has);
  np.push(b);
  for (const w of b.tu) { const e = at(w), L = e.np || (e.np = []); if (L.length < 3) L.push([b.id, b.ten]); }
}
fs.writeFileSync(path.join(dir, 'ngu-phap.json'), JSON.stringify(np));
for (const c of Object.keys(out)) fs.writeFileSync(path.join(dir, c + '.json'), JSON.stringify(out[c]));
// danh sách chữ cái có lỗi hay sai (trang luyện ?p=loi)
fs.writeFileSync(path.join(dir, 'muc-luc.json'), JSON.stringify({ loi: Object.keys(out).filter(c => Object.values(out[c]).some(e => e.loi)).sort(), so: { tu: nw, cau: nl, nhom: ng } }));
if (err.length) console.log(err.slice(0, 40).join('\n') + '\n' + err.length + ' chỗ bị bỏ qua');
console.log('lỗi hay sai:', nl, 'câu /', nw, 'từ; phân biệt:', ng, 'nhóm; ngữ pháp:', np.length, 'bài; đồng/trái nghĩa thêm:', ns);
