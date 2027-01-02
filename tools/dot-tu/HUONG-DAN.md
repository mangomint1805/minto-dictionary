# Brief: write learner-dictionary entries (Minto Dictionary)

Repo root = the minto-dictionary clone. Do NOT call any mcp__hearthbot__ tools, do not git commit/push, do not install anything, do not edit any file except the new data/w/<word>.json files you create and your skip file.

Your chunk: a file of candidate words (given in your prompt). The candidates come from words seen in Cambridge exam texts, so some are NOT proper headwords.

1. Read data/SCHEMA.md carefully, and examples data/w/deadline.json, data/w/estimate.json (per-entry uk/us when POS pronounced differently), data/w/invoice.json.
2. For each candidate decide WRITE or SKIP.
   SKIP if: proper noun / name / place / nationality-only; abbreviation; misspelling or non-English; a plural, past tense, -ing or -s form whose base word already exists in data/w (check with ls) — if the base does NOT exist and is not in tools/dot-tu/ung-vien.txt, write the BASE word instead of the inflected form; too rare/technical to appear in a Cambridge learner's dictionary for A2–C2 learners.
   Before writing any file, check it does not already exist (other agents work in parallel). Never overwrite an existing file.
   Record skips in tools/dot-tu/bo-qua/<chunkname>.txt (local only, do not commit) as "word<TAB>reason" one per line.
3. For each WRITE, create data/w/<word>.json, 2-space indented, UTF-8:
   - Structure/quality like a Cambridge learner's dictionary entry (guide words in CAPS, CEFR per sense, grammar codes, patterns, collocations), but ALL wording your own — never copy definitions or examples from Cambridge, Oxford, Longman or any dictionary.
   - Readers: Vietnamese learners (A2–B2) preparing TOEIC/IELTS. Definitions in simple English. Vietnamese meanings natural, full diacritics. 2–3 examples per sense (1–2 for minor senses), natural, each with a natural Vietnamese translation.
   - All common parts of speech; only senses learners really meet (function words like the/and/for/would: cover the main uses clearly, max ~6 senses per POS).
   - IPA: British in "uk", American in "us", syllable dots as in examples; accurate. Per-entry uk/us only when that POS is pronounced differently.
   - "lv": honest CEFR estimate (English Vocabulary Profile style).
   - "forms": verbs "made, made, making"; nouns "số nhiều: …" or note uncountable; adjectives only if irregular/notable.
   - pat/col where useful; phr 0–3 real phrases; fam with (n)/(v)/(adj)/(adv); syn/opp 0–4.
   - "note" in Vietnamese when there is a real trap for Vietnamese learners.
   - Valid JSON, no extra fields.
4. Run: cd /home/claude/minto-dictionary && node tools/check.js <the words you wrote> — fix until OK.
5. Final message (short): check.js output line, number written, number skipped, and any doubts.

## Chia việc (11/12/2026)
- Ứng viên: `tools/dot-tu/ung-vien.txt` (4.692 từ trong đề Cambridge chưa có mục đầy đủ), chia 30 từ/nhóm: `tools/dot-tu/nhom/c000.txt` … `c156.txt`.
- Thread "Thêm từ mới" làm nhóm c000–c079; kênh minto-dictionary làm c080–c156.
- Mỗi lần đẩy: chỉ thêm `data/w/*.json` và `audio/uk|us/*.mp3` của mình, rồi CHẠY LẠI các file sinh tự động thay vì sửa tay:
  `node tools/build.js` (danh sách tìm kiếm trong data/, nhớ `git add -A data`), `python3 tools/add_forms.py . <file danh sách từ mới>` (data/forms.js), `python3 tools/make_audio.py <kokoro>` (audio/ipa.json).
- Bị xung đột khi rebase ở data/core.json, nghia.json, vi.json, hoc*.json, goi-y/, vi-s/ / data/forms.js / audio/ipa.json: lấy bản của main rồi chạy lại 3 lệnh trên.
- `cap-nhat.js`: chỉ thread "Thêm từ mới" sửa mục "Thêm từ thông dụng" ngày 11/12; bên kia nếu cần thì thêm mục riêng có id khác.
- Đợt mới của kênh minto-dictionary (11/12/2026, chiều): danh sách riêng `tools/dot-tu/ung-vien-kenh.txt` (2.628 từ thông dụng còn thiếu, ngoài `ung-vien.txt`), chia `tools/dot-tu/nhom-kenh/k000.txt` … `k087.txt`. Chỉ kênh minto-dictionary làm danh sách này; bên khác đừng viết các từ trong đó.
- Mốc 2 (11/12/2026, tối): thread "Thêm từ mới" lấy danh sách riêng `tools/dot-tu/ung-vien-thread.txt` (651 từ có trong câu ví dụ của từ điển mà chưa có mục, kể cả a, to, of, in, I…), đã loại các từ trong `ung-vien-kenh.txt`. Chia nhóm t000–t024. Chỉ thread làm danh sách này; bên khác đừng viết các từ trong đó.
- Mốc 2, phần thêm (11/12/2026, khuya): thread "Thêm từ mới" thêm 1.726 từ vào cuối `ung-vien-thread.txt` (từ thông dụng theo chủ đề: công việc, tiền bạc, công nghệ, học tập, nhà cửa, đồ ăn, sức khoẻ, cảm xúc, thiên nhiên…), chia nhóm u000–u061. Bên khác đừng viết các từ trong file này.
- Đợt họ từ của kênh minto-dictionary (11/12/2026, tối): `tools/dot-tu/ung-vien-ho.txt` (4.657 từ trong khung "Họ từ" chưa có trang riêng), chia `tools/dot-tu/nhom-ho/h000.txt` … `h173.txt`, đã bỏ các từ trùng với `ung-vien-thread.txt`. Chỉ kênh minto-dictionary làm danh sách này; bên khác đừng viết các từ trong đó.
- Đợt cụm từ của kênh minto-dictionary (11/12/2026, khuya): `tools/dot-tu/ung-vien-cum.txt` (753 phrasal verb, nhóm `tools/dot-tu/nhom-cum/p000.txt` … `p030.txt`; 3.959 thành ngữ, cách nói, danh từ ghép, nhóm `i000.txt` … `i158.txt`). Mỗi cụm là một file `data/w/<cụm có dấu cách>.json`. Chỉ kênh minto-dictionary làm danh sách này; bên khác đừng viết các cụm trong đó.
