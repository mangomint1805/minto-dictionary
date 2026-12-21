"""Sửa bậc CEFR theo danh sách chuẩn (tools/cefr-ref.json). KHÔNG đoán bậc.
cefr-ref.json: {từ: {từ loại: [bậc, nguồn]}}; nguồn ox = Oxford 3000/5000 (Oxford University Press),
cj = CEFR-J Wordlist 1.5, oc = Octanove Vocabulary Profile C1/C2 (CC BY-SA 4.0, github.com/openlanguageprofiles/olp-en-cefrj).
Chỉ lấy từ + từ loại + bậc, không lấy định nghĩa.
Quy tắc (anh Minto chốt 21/12: không có nguồn thì không để bậc):
- Danh sách chuẩn cho bậc theo TỪ + TỪ LOẠI, không theo từng nghĩa. Nên chỉ nghĩa đầu tiên (không phải nghĩa lóng/thô tục)
  của từ loại có trong danh sách được ghi bậc chuẩn; các nghĩa khác bỏ `lv` (web hiện "chưa xếp mức").
- Nghĩa có tag slang / vulgar / very-vulgar / slur và mục từ miệt thị: không bao giờ ghi bậc.
- `lv` gốc = bậc thấp nhất của các từ loại có trong danh sách; không có thì bỏ.
Dùng: python3 tools/sua_lv.py [từ…]   (không ghi từ = chạy hết data/w)"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = json.load(open(os.path.join(R, 'tools/cefr-ref.json')))
D = os.path.join(R, 'data/w'); BAD = {'slang', 'vulgar', 'very-vulgar', 'slur'}
ORD = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
EQ = [{'modal verb', 'auxiliary verb'}, {'determiner', 'predeterminer', 'number'}]

def ref_lv(w, pos, ref):
    if pos in ref: return ref[pos][0]
    for g in EQ:
        if pos in g:
            l = [ref[p][0] for p in g if p in ref]
            if l: return min(l, key=ORD.index)
    if ' ' in w and pos in ('phrasal verb', 'idiom', 'phrase', 'noun', 'verb', 'adjective', 'adverb', 'preposition', 'exclamation') and len(ref) == 1:
        return list(ref.values())[0][0]   # cụm nhiều chữ: danh sách ghi một từ loại cho cả cụm
    return None

def fix(d):
    ref = REF.get(d['w'], {}); slur = d.get('tag') == 'slur'; done = set(); roots = []
    for e in d['entries']:
        lv = None if slur else ref_lv(d['w'], e['pos'], ref)
        for s in e['senses']:
            ok = lv and s.get('tag') not in BAD and e['pos'] not in done
            if ok:
                s['lv'] = lv; done.add(e['pos']); roots.append(lv)
            elif 'lv' in s: del s['lv']
        if lv and e['pos'] not in done: roots.append(lv)   # từ loại có nguồn nhưng mọi nghĩa là lóng: vẫn tính bậc gốc
    new = min(roots, key=ORD.index) if roots else None
    if new is None: d.pop('lv', None); return d
    if 'lv' in d: d['lv'] = new; return d
    return {k: v for k, v in [('w', d['w']), ('uk', d['uk']), ('us', d['us']), ('lv', new)] + [(k, v) for k, v in d.items() if k not in ('w', 'uk', 'us')]}

if __name__ == '__main__':
    files = [w + '.json' for w in sys.argv[1:]] or sorted(f for f in os.listdir(D) if f.endswith('.json'))
    n = 0
    for f in files:
        p = os.path.join(D, f); d = json.load(open(p)); old = json.dumps(d, ensure_ascii=False)
        d = fix(d)
        if json.dumps(d, ensure_ascii=False) != old:
            open(p, 'w').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n'); n += 1
    print('sửa', n, '/', len(files), 'file')
