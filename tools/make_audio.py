"""Phát âm UK/US cho các từ có mục đầy đủ (Kokoro TTS). Chỉ tạo file còn thiếu.
Dùng: python3 tools/make_audio.py <thư_mục_model_kokoro>"""
import sys, os, json, subprocess, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = Kokoro(os.path.join(sys.argv[1], 'kokoro-v1.0.onnx'), os.path.join(sys.argv[1], 'voices-v1.0.bin'))
V = {'uk': ('bf_emma', 'en-gb'), 'us': ('af_heart', 'en-us')}
words = sorted(f[:-5] for f in os.listdir(os.path.join(ROOT, 'data/w')) if f.endswith('.json'))
n = 0
for w in words:
    for rg, (voice, lang) in V.items():
        out = os.path.join(ROOT, 'audio', rg, w + '.mp3')
        if os.path.exists(out): continue
        s, sr = K.create(w, voice=voice, speed=0.9, lang=lang)
        with tempfile.NamedTemporaryFile(suffix='.wav') as t:
            sf.write(t.name, s, sr)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', t.name, '-ac', '1', '-b:a', '48k', out], check=True)
        n += 1
print('tạo mới', n, 'file')
