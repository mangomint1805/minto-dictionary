"""Sửa bậc CEFR theo danh sách chuẩn (tools/cefr-ref.json).
cefr-ref.json: {từ: {từ loại: [bậc, nguồn]}}; nguồn ox = Oxford 3000/5000 (Oxford University Press),
cj = CEFR-J Wordlist 1.5, oc = Octanove Vocabulary Profile C1/C2 (CC BY-SA 4.0, github.com/openlanguageprofiles/olp-en-cefrj).
Chỉ lấy từ + từ loại + bậc, không lấy định nghĩa.
Quy tắc: nghĩa lóng / thô tục / miệt thị không ghi bậc; từ hoặc từ loại không có trong danh sách chuẩn thì bỏ bậc (web hiện "chưa xếp mức").
Dùng: python3 tools/sua_lv.py tags   (đợt 1: chỉ mục/nghĩa có nhãn slang, vulgar, very-vulgar, slur, abbr)"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = json.load(open(os.path.join(R, 'tools/cefr-ref.json')))
D = os.path.join(R, 'data/w'); BAD = {'slang', 'vulgar', 'very-vulgar', 'slur'}; TAGS = BAD | {'abbr'}
ORD = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
mode = sys.argv[1] if len(sys.argv) > 1 else 'tags'
n = {'files': 0, 'sense_lv_bo': 0, 'sense_lv_theo_chuan': 0, 'goc_bo': 0, 'goc_theo_chuan': 0}
for f in sorted(os.listdir(D)):
    p = os.path.join(D, f); d = json.load(open(p)); old = json.dumps(d, ensure_ascii=False)
    rt = d.get('tag'); ref = REF.get(d['w'], {})
    if mode == 'tags' and rt not in TAGS and not any(s.get('tag') in TAGS for e in d['entries'] for s in e['senses']): continue
    for e in d['entries']:
        for s in e['senses']:
            t = s.get('tag') or rt
            if t not in TAGS: continue
            if t in BAD and 'lv' in s and s.get('tag'): del s['lv']; n['sense_lv_bo'] += 1; continue
            if e['pos'] in ref and t != 'slur':
                if s.get('lv') != ref[e['pos']][0]: s['lv'] = ref[e['pos']][0]; n['sense_lv_theo_chuan'] += 1
            elif 'lv' in s: del s['lv']; n['sense_lv_bo'] += 1
    lvs = [s['lv'] for e in d['entries'] for s in e['senses'] if s.get('lv')]
    if rt in TAGS:
        rl = [ref[e['pos']][0] for e in d['entries'] if e['pos'] in ref] if rt != 'slur' else []
        new = min(rl, key=ORD.index) if rl else None
    else:
        new = min(lvs, key=ORD.index) if lvs else None
    if new is None:
        if 'lv' in d: del d['lv']; n['goc_bo'] += 1
    elif d.get('lv') != new:
        if 'lv' in d: d['lv'] = new
        else: d = {k: v for k, v in [('w', d['w']), ('uk', d['uk']), ('us', d['us']), ('lv', new)] + [(k, v) for k, v in d.items() if k not in ('w', 'uk', 'us')]}
        n['goc_theo_chuan'] += 1
    if json.dumps(d, ensure_ascii=False) != old:
        open(p, 'w').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n'); n['files'] += 1
print(n)
