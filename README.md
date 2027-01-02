# Minto Dictionary

Từ điển Anh–Việt cho người học của Minto English: https://mangomint1805.github.io/minto-dictionary/

- Mục từ đầy đủ (`data/w/<từ>.json`, định dạng ở `data/SCHEMA.md`): từng tầng nghĩa có từ khoá, bậc CEFR, định nghĩa tiếng Anh + nghĩa tiếng Việt, ví dụ có dịch, cấu trúc câu, từ hay đi kèm, cụm từ, họ từ, đồng/trái nghĩa, lỗi hay gặp. Nội dung do Minto English tự biên soạn.
- Từ chưa có mục đầy đủ: nghĩa ngắn gọn từ `data/basic.js` (en_vn_dic, MIT; phiên âm bổ sung từ CMU Pronouncing Dictionary).
- Phân biệt từ gần nghĩa và lỗi người Việt hay sai: nguồn ở `tools/xin/pb/*.json`, `tools/xin/loi/*.json`; sửa xong chạy `node tools/build_xin.js` để tạo `data/xin/`. Trang luyện câu đúng/sai: `?p=loi`. Bài ngữ pháp: `tools/xin/np/*.json`, trang `?p=ngu-phap`.
- Phát âm UK/US (Kokoro TTS) nằm ở 2 repo riêng: giọng Anh ở `mangomint1805/audio1` (`uk/<từ>.mp3`), giọng Mỹ ở `mangomint1805/audio2` (`us/<từ>.mp3`); (repo `audio3` chứa thêm khi 2 repo này gần đầy) thiếu file thì dùng giọng đọc của trình duyệt. `audio/ipa.json` vẫn ở đây.
- Sổ từ lưu vào `vocab.cards` — dùng chung với web TOEIC / IELTS (cùng tên miền). Lịch ôn (lặp lại ngắt quãng) ở `md.srs`, quiz hằng ngày ở `md.quiz`. Trang: `?p=so-tu`, `?p=on-tap`, `?p=quiz`, `?p=toeic`, `?vi=<tiếng Việt>` (code ở `assets/learn.js`).
- Nhãn TOEIC theo chủ đề: mỗi chủ đề một file `tools/toeic/<chủ đề>.txt` (mỗi dòng một từ). Sửa xong chạy `node tools/build_learn.js` (hoặc `node tools/build.js`) để cập nhật `data/toeic.js`; `node tools/toeic/check.js` để kiểm tra.
- Tra ngược Việt → Anh dùng chỉ mục nhỏ `data/vi-s/`, chỉ khi chưa chắc đủ kết quả mới tải `data/vi.json` (tạo tự động khi chạy `node tools/build.js`).

## Tải nhanh
Trang không chờ danh sách từ mới hiện: trang từ lấy thẳng `data/w/<từ>.json`, rồi web tải ngầm `data/core.json` (từ, bậc, từ loại: để gợi ý và gắn liên kết) và sau đó `data/nghia.json` (nghĩa ngắn). Định dạng ở `tools/rich.js`, bên đọc ở `assets/app.js`. Trong `app.js`, chỗ nào cần danh sách từ thì chờ `whenReady()`; cần nghĩa ngắn (`r[3]`) thì chờ `whenFull()`. Đừng nạp lại danh sách bằng thẻ `<script>` trong `index.html`. Gợi ý khi gõ và các trang chỉ cần vài chục từ (bộ từ, bài học, chủ đề TOEIC) lấy dòng từ `data/goi-y/` và `data/hoc*.json`, không chờ cả danh sách. Việc nặng khi gõ (tìm gần giống, dò nghĩa tiếng Việt) chạy từng lát để ô gõ không đơ.

## Dùng trên lớp
Bộ từ cho lớp (`?p=bo`, gửi bằng link `?p=bo&n=<tên>&w=a~b~c`), nghe – viết (`?p=nghe`), chiếu lớp (`?p=chieu`), in phiếu (`?p=in`). Ba trang sau nhận `w=` (bộ từ), `u=` (bài học), `tp=` (chủ đề TOEIC) hoặc `so=1` (sổ từ). Code ở `assets/class.js`, `assets/class.css`.

## Tách tiền tố, gốc, hậu tố
Ô 🧩 Tách từ trên trang từ lấy từ `tools/goc/tach.txt` (mỗi dòng `từ: phần1 phần2 …`) và bảng nghĩa `tools/goc/hinh-vi.txt`. Chỉ tách khi đúng cấu tạo từ (không tách kiểu uncle = un + cle). Sửa xong chạy `node tools/build_goc.js` để tạo lại `data/goc/`.

## Thêm / sửa từ
1. Viết `data/w/<từ>.json` theo `data/SCHEMA.md`, chạy `node tools/check.js`.
2. `node tools/build.js` → cập nhật danh sách tìm kiếm trong `data/` (`core.json`, `nghia.json`, `goi-y/`, `vi.json`, `vi-s/`, `hoc*.json`); commit bằng `git add -A data` để không sót file mới.
3. Clone audio1, audio2 rồi chạy `MD_AUDIO_UK=<audio1>/uk MD_AUDIO_US=<audio2>/us python3 tools/make_audio.py <thư_mục_model_kokoro>` → phát âm cho từ mới; đẩy audio1, audio2 lên trước repo chính.
4. Thêm mục vào `cap-nhat.js`.

## Hình minh hoạ
Những từ hợp với hình vẽ có hình `pics/<mã>.svg` (Twemoji của Twitter và cộng đồng, giấy phép CC BY 4.0, github.com/jdecked/twemoji), danh sách ở `data/pic.js`, hiển thị bởi `assets/pic.js`.

GitHub Pages: Settings → Pages → Branch `main`, folder `/ (root)`.


## Từ vựng theo bài học các lớp
`python3 tools/lop/extract.py <summary-new> <summary-old>` đọc Bảng từ vựng trong các trang tóm tắt bài (lớp TOEIC Pre, TOEIC A, Pre giáo trình cũ) → `tools/lop/units.json`; `node tools/build.js` tạo `data/lop.js` (trang `?p=lop`, nhãn 📘 Lớp học ở trang từ). Bài tóm tắt thêm từ mới thì chạy lại 2 lệnh này.

Bậc CEFR: chỉ ghi khi từ có trong danh sách chuẩn, không đoán. Nguồn (chỉ lấy từ + từ loại + bậc, `tools/cefr-ref.json`): Oxford 3000 và Oxford 5000 (Oxford University Press); CEFR-J Wordlist 1.5 và Octanove Vocabulary Profile C1/C2 (CC BY-SA 4.0, github.com/openlanguageprofiles/olp-en-cefrj). Từ không có trong các danh sách này hiện "chưa xếp mức".
