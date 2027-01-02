"""Phát âm UK/US cho các từ có mục đầy đủ (Kokoro TTS). Chỉ tạo file còn thiếu.
Từ có phiên âm riêng theo loại từ (entries[i].uk/us, vd. record, present, tear) được đọc
THEO PHIÊN ÂM: file chung <từ>.mp3 theo phiên âm đầu file, và <từ>~<i>.mp3 cho mục i.
audio/ipa.json ghi phiên âm đã dùng; sửa phiên âm thì file tự được tạo lại.
Dùng: python3 tools/make_audio.py <thư_mục_model_kokoro>"""
import sys, os, json, re, subprocess, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = Kokoro(os.path.join(sys.argv[1], 'kokoro-v1.0.onnx'), os.path.join(sys.argv[1], 'voices-v1.0.bin'))
V = {'uk': ('bf_emma', 'en-gb'), 'us': ('af_heart', 'en-us')}
VOW = 'aeiouæɑɒɔəɚɛɜɪʊʌɐᵻ'

def phon(ipa, rg):
    """IPA kiểu từ điển (/rɪˈkɔːd/) → ký hiệu Kokoro (ɹɪkˈɔːd): dấu nhấn đặt ngay trước nguyên âm."""
    s = ipa.strip('/').split(',')[0].strip().replace('(r)', '').replace('ɝː', 'ɜː').replace('ɝ', 'ɜː').replace('ɫ', 'l').replace('.', '')
    if rg == 'uk': s = re.sub(r'(?<=[ːəɪʊ])r(?![aeiouæɑɒɔəɛɜɪʊʌ])', '', s)   # Anh-Anh không đọc r cuối âm tiết
    if rg == 'uk': s = s.replace('æ', 'a').replace('ɪə', 'iə')
    s = s.replace('r', 'ɹ').replace('g', 'ɡ').replace('dʒ', 'ʤ').replace('tʃ', 'ʧ')
    s = re.sub(r'e(?![əɪ])', 'ɛ', s)
    if 'ˈ' not in s: s = 'ˈ' + s
    out, pend = '', ''
    for ch in s:
        if ch in 'ˈˌ': pend = ch; continue
        if ch == '.': continue
        if pend and ch in VOW: out += pend; pend = ''
        out += ch
    return out.replace('ʤ', 'dʒ').replace('ʧ', 'tʃ')

def mp3(text, rg, out, is_ph):
    voice, lang = V[rg]
    s, sr = K.create(text, voice=voice, speed=0.9, lang=lang, is_phonemes=is_ph)
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name, s, sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', t.name, '-ac', '1', '-b:a', '48k', out], check=True)

MF = os.path.join(ROOT, 'audio', 'ipa.json')
# file mp3 nằm ở repo riêng: audio1 (uk) và audio2 (us); 2 repo đó gần đầy thì từ mới để vào audio3 (uk/, us/).
# File đã có trong audio3 (MD_AUDIO_MORE, mặc định ../audio3) không bị tạo lại vào audio1/audio2.
# Đặt MD_AUDIO_UK / MD_AUDIO_US trỏ tới thư mục uk/, us/ của 2 repo đó.
AD = {rg: os.environ.get('MD_AUDIO_' + rg.upper(), os.path.join(ROOT, 'audio', rg)) for rg in ('uk', 'us')}
for rg in AD:
    if not os.path.isdir(AD[rg]):
        sys.exit('Chưa có thư mục phát âm %s (%s). Clone github.com/mangomint1805/audio1 (uk) và audio2 (us), rồi đặt MD_AUDIO_UK=<audio1>/uk MD_AUDIO_US=<audio2>/us. Đẩy 2 repo đó lên trước repo chính.' % (rg, AD[rg]))
man = json.load(open(MF)) if os.path.exists(MF) else {}
words = sorted(f[:-5] for f in os.listdir(os.path.join(ROOT, 'data/w')) if f.endswith('.json'))
n = 0
for w in words:
    d = json.load(open(os.path.join(ROOT, 'data/w', w + '.json')))
    if d.get('tag') == 'slur': continue          # từ miệt thị: không làm phát âm
    # chữ viết tắt (ASAP, e.g., CEO…) đọc theo phiên âm, không đọc chữ "asap", "eg"
    het = any(e.get('uk') for e in d['entries']) or d.get('tag') == 'abbr'
    for rg in V:
        jobs = [(w, d[rg])] + [(w + '~' + str(i), e[rg]) for i, e in enumerate(d['entries']) if e.get(rg)]
        for name, ipa in jobs:
            out = os.path.join(AD[rg], name + '.mp3'); key = rg + '/' + name
            more = os.path.join(os.environ.get('MD_AUDIO_MORE', os.path.join(ROOT, '..', 'audio3')), rg, name + '.mp3')
            if not os.path.isfile(out) and os.path.isfile(more): out = more
            if het:
                p = phon(ipa, rg)
                if os.path.exists(out) and man.get(key) == p: continue
                mp3(p, rg, out, True); man[key] = p
            else:
                if os.path.exists(out): continue
                mp3(w, rg, out, False)
            n += 1
json.dump(dict(sorted(man.items())), open(MF, 'w'), ensure_ascii=False, indent=0)
print('tạo mới', n, 'file')
