// node tools/check.js [từ…]  → kiểm tra data/w/*.json (hoặc các từ chỉ định)
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '../data/w');
const files = process.argv.length > 2 ? process.argv.slice(2).map(w => w.endsWith('.json') ? w : path.join(D, w + '.json')) : fs.readdirSync(D).filter(f => f.endsWith('.json')).map(f => path.join(D, f));
const LV = /^(A1|A2|B1|B2|C1|C2)$/, POS = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'conjunction', 'pronoun', 'determiner', 'exclamation', 'phrasal verb', 'modal verb', 'auxiliary verb', 'number', 'predeterminer', 'idiom', 'phrase'];
const KEYS = ['w', 'uk', 'us', 'lv', 'entries', 'fam', 'syn', 'opp', 'note', 'tag', 'show'];
const TAGS = ['vulgar', 'very-vulgar', 'slur', 'slang', 'abbr'], SKEYS = ['gw', 'lv', 'gram', 'def', 'vi', 'ex', 'pat', 'col', 'tag'];
let bad = 0;
for (const f of files) {
  const E = []; let d;
  try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.log(path.basename(f), 'JSON lỗi:', e.message); bad++; continue; }
  const ok = (c, m) => { if (!c) E.push(m); };
  ok(path.basename(f) === d.w + '.json', 'tên file khác w');
  Object.keys(d).forEach(k => ok(KEYS.includes(k), 'trường lạ ' + k));
  ok(/^\/.+\/$/.test(d.uk || '') && /^\/.+\/$/.test(d.us || ''), 'thiếu IPA uk/us dạng /…/');
  if (d.lv !== undefined) ok(LV.test(d.lv), 'lv sai');
  ok(Array.isArray(d.entries) && d.entries.length, 'entries trống');
  if (d.tag !== undefined) { ok(TAGS.includes(d.tag), 'tag lạ ' + d.tag); ok(d.note, 'mục có tag cần note tiếng Việt'); }
  if (d.show !== undefined) ok(typeof d.show === 'string' && d.show && d.show.toLowerCase().replace(/[.:\/]/g, '') === d.w.replace(/[.:\/]/g, ''), 'show phải là cách viết khác của w');
  const slur = d.tag === 'slur';
  ['fam', 'syn', 'opp'].forEach(function (k) { if (d[k] !== undefined) ok(Array.isArray(d[k]), k + ' phải là mảng'); });
  (d.entries || []).forEach((e, i) => {
    ok(POS.includes(e.pos), 'pos lạ ' + e.pos);
    if (e.uk || e.us) ok(/^\/[^\/]+\/$/.test(e.uk || '') && /^\/[^\/]+\/$/.test(e.us || ''), e.pos + ': IPA riêng cần cả uk và us dạng /…/');
    ok(Array.isArray(e.senses) && e.senses.length, e.pos + ': senses trống');
    (e.senses || []).forEach((s, j) => {
      const w = e.pos + ' nghĩa ' + (j + 1);
      ok(s.gw && s.gw === s.gw.toUpperCase(), w + ': gw phải IN HOA'); if (s.lv !== undefined) ok(LV.test(s.lv), w + ': lv sai'); if (s.lv && ['slang', 'vulgar', 'very-vulgar', 'slur'].includes(s.tag)) E.push(w + ': nghĩa lóng/thô tục không ghi lv'); ok(s.def && s.vi, w + ': thiếu def/vi');
      ok(Array.isArray(s.ex) && s.ex.length >= 1 && s.ex.every(x => x.en && x.vi), w + ': ví dụ cần en + vi');
      if (s.col) ok(Array.isArray(s.col) && s.col.every(c => c.t && Array.isArray(c.w) && c.w.length), w + ': col sai dạng');
      if (s.pat) ok(Array.isArray(s.pat), w + ': pat phải là mảng');
      if (s.tag !== undefined) ok(TAGS.includes(s.tag), w + ': tag lạ ' + s.tag);
      Object.keys(s).forEach(k => ok(SKEYS.includes(k), w + ': trường lạ ' + k));
      if (slur || s.tag === 'slur') ok(!s.pat && !s.col, w + ': từ miệt thị không có pat/col');
    });
    (e.phr || []).forEach(p => ok(p.p && p.vi, e.pos + ': phr thiếu p/vi'));
    if (slur) ok(!e.phr || !e.phr.length, e.pos + ': từ miệt thị không có phr');
  });
  if (E.length) { bad++; console.log(path.basename(f) + ': ' + E.join('; ')); }
}
console.log(bad ? bad + '/' + files.length + ' file lỗi' : 'OK ' + files.length + ' từ'); process.exit(bad ? 1 : 0);
