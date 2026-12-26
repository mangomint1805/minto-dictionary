// node tools/build_goc.js → data/goc/<chữ cái>.json = { từ: "un- happy -ness" } + data/goc/hinh-vi.json = { mã: [nghĩa, [từ cùng loại]] }
// Nguồn: tools/goc/hinh-vi.txt (mã | nghĩa) và tools/goc/tach.txt (từ: phần1 phần2 …)
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
global.window = {}; require(path.join(R, 'data/index.js'));
const W = new Map(window.MD_RICH.map(r => [r[0], r])), M = new Map(), err = [];
const lines = f => fs.readFileSync(path.join(__dirname, 'goc', f), 'utf8').split('\n').filter(l => l.trim() && l[0] !== '#');
for (const l of lines('hinh-vi.txt')) { const [k, v] = l.split(' | '); M.set(k.trim(), v.trim()); }
const isAffix = t => /^[*-]|-$/.test(t), out = {}, ex = {};
const rank = r => { const i = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(r[1]); return i < 0 ? 6 : i; };
for (const l of lines('tach.txt')) {
  const i = l.indexOf(': '), w = l.slice(0, i), p = l.slice(i + 2).trim().split(/\s+/);
  if (i < 0 || !W.has(w) || p.length < 2 || !p.every(t => isAffix(t) ? M.has(t) : W.has(t))) { err.push(l); continue; }
  const c = /^[a-z]/.test(w) ? w[0] : '_'; (out[c] || (out[c] = {}))[w] = p.join(' ');
  if (!/vulgar|slur|slang/.test(W.get(w)[4] || '')) p.filter(isAffix).forEach(t => (ex[t] || (ex[t] = new Set())).add(w));
}
const dir = path.join(R, 'data/goc'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
for (const c of Object.keys(out)) fs.writeFileSync(path.join(dir, c + '.json'), JSON.stringify(out[c]));
const hv = {};
for (const [t, s] of Object.entries(ex)) hv[t] = [M.get(t), [...s].sort((a, b) => rank(W.get(a)) - rank(W.get(b)) || a.length - b.length || (a < b ? -1 : 1)).slice(0, 7)];
fs.writeFileSync(path.join(dir, 'hinh-vi.json'), JSON.stringify(hv));
if (err.length) console.log(err.slice(0, 30).join('\n') + '\n' + err.length + ' dòng bị bỏ qua');
console.log('từ có tách:', Object.values(out).reduce((n, o) => n + Object.keys(o).length, 0), '| mã đang dùng:', Object.keys(hv).length);
