import os, json, re, sys
R = sys.argv[1]; new = [l.strip() for f in sys.argv[2:] for l in open(f) if l.strip()]
src = open(os.path.join(R,'data/forms.js')).read()
F = json.loads(src[src.index('=')+1:].rstrip().rstrip(';'))
W = {f[:-5] for f in os.listdir(os.path.join(R,'data/w'))}
def plural(w):
    if re.search(r'(s|x|z|ch|sh)$', w): return w+'es'
    if re.search(r'[^aeiou]y$', w): return w[:-1]+'ies'
    return w+'s'
def third(w): return w+'es' if w.endswith('o') else plural(w)
added = {}
BAD={"bes","dos","haves",'luggages','machineries','signages','plumbings','housekeepings','hospitalities','accountings','caterings','eligibilities','feasibilities','undergos'}
EXTRA={'remodeled':'remodel','remodeling':'remodel','enrols':'enroll','enrolment':'enrollment','enrolments':'enrollment','enrol':'enroll'}
for w in new:
    d = json.load(open(os.path.join(R,'data/w',w+'.json')))
    cand = set()
    for e in d['entries']:
        fm = e.get('forms') or ''
        if e['pos'] == 'noun':
            m = re.search(r'số nhiều:\s*([a-z\- ]+)', fm)
            if m: cand.add(m.group(1).strip())
            elif 'không' not in fm and not w.endswith('s'): cand.add(plural(w))
        if e['pos'] in ('verb', 'auxiliary verb', 'modal verb'):
            for seg in re.split(r'[,;:/()=]', fm):
                seg = seg.strip()
                if re.fullmatch(r'[a-z]{2,}', seg): cand.add(seg)
            if e['pos'] == 'verb': cand.add(third(w))
    for c in cand:
        if c != w and c not in W and c not in F and re.fullmatch(r'[a-z]{2,}', c) and c not in BAD:
            F[c] = w; added[c] = w
[F.setdefault(k,v) or added.setdefault(k,v) for k,v in EXTRA.items() if k not in W]
open(os.path.join(R,'data/forms.js'),'w').write('/* Tạo bởi tools/forms.py — dạng chia → từ gốc */\nwindow.MD_FORMS=' + json.dumps(F, separators=(',', ':'), ensure_ascii=False) + ';\n')
print(len(added)); print(sorted(added.items())[:400])
