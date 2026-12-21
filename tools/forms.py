"""Tạo data/forms.js: dạng chia (went, children, bigger…) → từ gốc có mục đầy đủ. Cần: pip install lemminflect"""
import os, json
from lemminflect import getAllInflections, getAllInflectionsOOV
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
words = sorted(f[:-5] for f in os.listdir(os.path.join(ROOT, 'data/w')) if f.endswith('.json'))
W = set(words); F = {}
for w in words:
    for forms in getAllInflections(w).values():
        for f in forms:
            f = f.lower()
            if f != w and f not in W and f not in F: F[f] = w
# Cách viết Anh-Mỹ / biến thể → từ gốc đã có (thêm tay)
ALIAS = {'checkup': 'check-up', 'counselor': 'counsellor', 'fulfill': 'fulfil', 'labor': 'labour', 'passerby': 'passer-by', 'fund-raising': 'fundraising', 'kindhearted': 'kind-hearted', 'nontransferable': 'non-transferable', 'abridgment': 'abridgement', 'multi-storey': 'multistory', 'legroom': 'leg room', 'disembowl': 'disembowel'}
# Chữ viết tắt có dấu chấm / gạch chéo (tên file bỏ dấu) và cách viết khác của từ thô tục → mục đã có
ALIAS.update({'e.g.': 'eg', 'i.e.': 'ie', 'etc.': 'etc', 're:': 're', 'p.s.': 'ps', 'n/a': 'na', 'attn.': 'attn', 'attn:': 'attn', 'fwd:': 'fwd', 'fw:': 'fwd', 'encl.': 'encl', 'enc.': 'encl', 'inc.': 'inc', 'ltd.': 'ltd', 'co.': 'co', 'corp.': 'corp', 'dept.': 'dept', 'ave.': 'ave', 'st.': 'st', 'rd.': 'rd', 'approx.': 'approx', 'min.': 'min', 'max.': 'max', 'no.': 'no', 'vs.': 'vs', 'v.': 'vs', 'ref.': 'ref', 'tel.': 'tel', 'ext.': 'ext', 'qty.': 'qty', 'pp.': 'pp', 'p.o.': 'po', 'd.o.b.': 'dob', 'plz': 'pls', 'a.k.a.': 'aka', 'mr.': 'mr', 'mrs.': 'mrs', 'ms.': 'ms', 'dr.': 'dr', 'g.o.a.t.': 'goat', 'fucker': 'fuck', 'fuckers': 'fuck', 'motherfucking': 'motherfucker', 'tit': 'tits', 'ho': 'hoe', 'douche': 'douchebag', 'skanky': 'skank', 'fuckin': 'fucking', 'effing': 'freaking', 'friggin': 'frigging', 'freakin': 'freaking', 'goddamned': 'goddamn', 'goddammit': 'goddamn', 'dammit': 'damn', 'damnit': 'damn', 'a-hole': 'asshole', 'bs': 'bullshit', 'omfg': 'omg', 'lmao': 'lol', 'lmfao': 'lol', 'rofl': 'lol', 'thanx': 'thx'})
# Cách viết Anh–Mỹ của từ đã có (color → colour, realised → realize), tạo từ lần quét độ phủ 21/12
ALIAS.update(json.load(open(os.path.join(ROOT, 'tools/variants.json'))))
for a, b in ALIAS.items():
    if a not in W and b in W: F[a] = b
open(os.path.join(ROOT, 'data/forms.js'), 'w').write('/* Tạo bởi tools/forms.py — dạng chia → từ gốc */\nwindow.MD_FORMS=' + json.dumps(F, separators=(',', ':')) + ';\n')
print(len(F), F.get('went'), F.get('children'), F.get('made'))
