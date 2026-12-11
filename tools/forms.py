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
open(os.path.join(ROOT, 'data/forms.js'), 'w').write('/* Tạo bởi tools/forms.py — dạng chia → từ gốc */\nwindow.MD_FORMS=' + json.dumps(F, separators=(',', ':')) + ';\n')
print(len(F), F.get('went'), F.get('children'), F.get('made'))
