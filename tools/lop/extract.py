"""Lấy "Bảng từ vựng" trong các trang tóm tắt bài học (repo summary-new, summary-old) → tools/lop/units.json.
Dùng: python3 tools/lop/extract.py <thư_mục_summary-new> <thư_mục_summary-old>   (cần: pip install bs4)
Sau đó chạy node tools/build.js để tạo data/lop.js."""
import re, sys, os, json, glob
from bs4 import BeautifulSoup
NEW, OLD = sys.argv[1], sys.argv[2]
POS = re.compile(r'\s*\((n|v|adj|adv|phr|prep|conj|n/v|v/n|pron|phr\.? ?v|np|n\.p|v\.p|phrasal v)\)\s*$', re.I)
def words(f):
    s = BeautifulSoup(open(f, encoding='utf-8'), 'html.parser'); doc = s.select_one('.doc') or s
    h2s = doc.find_all('h2')
    h = [x for x in h2s if re.search('Bảng từ vựng|Vocabulary Sheet', x.text, re.I)] or [x for x in h2s if re.search('Vocabulary|Từ vựng', x.text, re.I)][-1:]
    out = []
    if h:
        a = h[0].parent if h[0].parent.name == 'summary' else h[0]; el = a.find_next_sibling()
        while el is not None and el.name != 'h2':
            for t in ([el] if el.name == 'table' else el.find_all('table')):
                if 'no-fc' in (t.get('class') or []): continue
                for tr in t.find_all('tr'):
                    td = tr.find_all(['td', 'th'])
                    if len(td) < 2: continue
                    w = re.sub(r'\s+', ' ', td[0].get_text(' ')).strip()
                    w = POS.sub('', re.sub(r'^\d+[.)]?\s*', '', w)).strip()
                    if w and w.lower() not in ('english', 'từ vựng', 'word', 'vocabulary') and w not in out: out.append(w)
            el = el.find_next_sibling()
    t = (s.find('h1') or s.find('title')).get_text(' ').strip()
    return re.sub(r'\s+', ' ', t), out
U = []
for course, root, base, sub in [('pre', NEW, 'summary-new', ''), ('a', NEW, 'summary-new', 'a/'), ('pre-cu', OLD, 'summary-old', '')]:
    for sk in ('listening', 'reading'):
        for f in sorted(glob.glob(os.path.join(root, 'docs', sub + sk, 'unit-*.html'))):
            title, ws = words(f)
            if not ws: continue
            n = int(re.search(r'unit-(\d+)', f).group(1))
            U.append({'id': course + '-' + sk[0] + str(n), 'course': course, 'skill': sk, 'unit': n, 'title': title,
                      'url': 'https://mangomint1805.github.io/' + base + '/' + sub + sk + '/' + os.path.basename(f), 'words': ws})
json.dump(U, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'units.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(U), 'bài,', sum(len(u['words']) for u in U), 'mục')
