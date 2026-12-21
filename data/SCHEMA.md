# Định dạng một mục từ (data/w/<từ>.json)

Nội dung TỰ VIẾT (không chép Cambridge/Oxford/Longman…). Định nghĩa tiếng Anh viết bằng từ đơn giản (mức B1),
nghĩa và ghi chú tiếng Việt viết cho học viên Việt Nam trình độ A2–B2. Ví dụ tự đặt, tự nhiên, Anh-Anh hoặc Anh-Mỹ đều được.

```json
{
  "w": "decision",
  "uk": "/dɪˈsɪʒ.ən/",
  "us": "/dɪˈsɪʒ.ən/",
  "lv": "B1",
  "entries": [
    {
      "pos": "noun",
      "forms": "số nhiều: decisions",
      "senses": [
        {
          "gw": "CHOICE",
          "lv": "B1",
          "gram": "[C]",
          "def": "a choice that you make after thinking about what to do",
          "vi": "quyết định",
          "ex": [
            { "en": "We need to make a decision by Friday.", "vi": "Chúng ta cần quyết định trước thứ Sáu." },
            { "en": "It was a difficult decision to leave my job.", "vi": "Nghỉ việc là một quyết định khó khăn." }
          ],
          "pat": ["decision to do sth", "decision about/on sth"],
          "col": [
            { "t": "Động từ + decision", "w": ["make", "take (Anh-Anh)", "reach", "come to", "change"] },
            { "t": "Tính từ + decision", "w": ["difficult", "final", "important", "wise"] }
          ]
        }
      ],
      "phr": [
        { "p": "a snap decision", "def": "a decision made very quickly", "vi": "quyết định vội", "ex": "Don't make a snap decision." }
      ]
    }
  ],
  "fam": ["decide (v)", "decisive (adj)", "indecisive (adj)"],
  "syn": ["choice", "judgement"],
  "opp": [],
  "note": "Lỗi hay gặp: KHÔNG nói \"do a decision\" → phải là make a decision."
}
```

Quy tắc
- `w`: từ gốc, chữ thường. `uk`, `us`: IPA có dấu chấm tách âm tiết như mẫu.
- `lv` (tuỳ chọn): bậc CEFR, CHỈ ghi khi có trong danh sách chuẩn `tools/cefr-ref.json` (Oxford 3000/5000, CEFR-J, Octanove C1–C2), KHÔNG đoán. Từ hoặc từ loại không có trong danh sách thì bỏ `lv` (web hiện "chưa xếp mức"). Danh sách chỉ cho bậc theo từ + từ loại, nên chỉ NGHĨA ĐẦU của từ loại đó ghi bậc chuẩn, các nghĩa sau không ghi `lv`. `lv` gốc = bậc thấp nhất trong danh sách. Thêm mục mới xong thì chạy `python3 tools/sua_lv.py <từ>` để tự ghi bậc đúng. Nghĩa có `tag` lóng / thô tục / miệt thị không bao giờ ghi `lv`. Sửa hàng loạt: `python3 tools/sua_lv.py`.
- `entries`: mỗi từ loại một mục (noun, verb, adjective, adverb, preposition, conjunction, pronoun, determiner, exclamation, phrasal verb, idiom = thành ngữ, phrase = cụm từ/cách nói).
- `uk`, `us` trong một mục (tuỳ chọn): chỉ ghi khi loại từ này ĐỌC KHÁC phiên âm chung (record: danh từ /ˈrek.ɔːd/, động từ /rɪˈkɔːd/; use: danh từ /juːs/). Từ đồng hình cùng loại từ nhưng khác cách đọc (tear: nước mắt /tɪər/ ≠ chỗ rách /teər/) thì tách thành hai mục cùng `pos`, mỗi mục có `uk`/`us` riêng. Phiên âm chung ở đầu file là của mục đầu tiên.
- `forms`: dạng biến đổi (động từ: "made, made, making"; tính từ: "bigger, biggest"; danh từ số nhiều bất quy tắc). Bỏ trống nếu không đặc biệt.
- `senses`: các tầng nghĩa từ phổ biến nhất → ít gặp. Từ thông dụng thường 2–6 nghĩa; chỉ giữ nghĩa học viên hay gặp.
  - `gw`: từ khoá chữ IN HOA, 1–3 từ, giúp phân biệt nghĩa (CHOICE, MONEY, IN SPORT…).
  - `gram`: mã ngữ pháp: danh từ [C] / [U] / [C or U] / [S] / [plural]; động từ [T] / [I] / [I or T]; tính từ "only before noun", "not before noun"; bỏ trống nếu không cần.
  - `ex`: 2–3 ví dụ, mỗi ví dụ có bản dịch tiếng Việt.
  - `pat`: cấu trúc đi kèm (rất quan trọng với động từ & tính từ): "want to do sth", "enjoy doing sth", "suggest that…", "be interested in sth", "make sb do sth", "+ two objects: give sb sth"…
  - `col`: kết hợp từ (collocation) theo nhóm. Danh từ: "Động từ + X", "Tính từ + X", "X + of/for…". Động từ: "X + trạng từ", "X + danh từ". Tính từ: "trạng từ + X", "X + giới từ". Mỗi nhóm 3–6 từ, chỉ ghi kết hợp thật sự phổ biến.
- `phr`: cụm từ / thành ngữ / phrasal verb thông dụng chứa từ này (0–5 cái), có nghĩa tiếng Việt và 1 ví dụ.
- `fam`: họ từ có ghi loại từ. `syn`, `opp`: 0–4 từ.
- `note`: tuỳ chọn — lỗi người Việt hay mắc, phân biệt với từ dễ nhầm (ví dụ say/tell, make/do).
- Viết JSON hợp lệ (nháy kép, không dấu phẩy thừa). Không thêm trường lạ.

## Từ thô tục, từ miệt thị, tiếng lóng, chữ viết tắt (trường `tag`, `show`)
- `tag` ở cấp gốc (tuỳ chọn) khi CẢ MỤC là loại từ đặc biệt: `"vulgar"` (thô tục: damn, crap), `"very-vulgar"` (rất thô tục: fuck, cunt), `"slur"` (từ miệt thị chủng tộc, giới tính, xu hướng tính dục, khuyết tật), `"slang"` (tiếng lóng: rizz, sus), `"abbr"` (chữ viết tắt: ASAP, CEO, LOL).
- `tag` trong một nghĩa (`senses[i].tag`, cùng các giá trị trên) khi chỉ NGHĨA ĐÓ là thô tục / lóng / viết tắt mà từ vẫn là từ thường (ass, screw, ghost, salty…). Nghĩa đó đặt SAU các nghĩa thường. Nghĩa lóng ghi `gram` là `"(tiếng lóng)"`.
- Mục có `tag` ở cấp gốc bắt buộc có `note` tiếng Việt:
  - thô tục: mạnh cỡ nào, ai dùng với ai, người nghe cảm thấy thế nào, nói thay bằng từ gì cho lịch sự (damn → darn, shit → shoot…);
  - tiếng lóng: dùng khi nào (bạn bè, mạng xã hội), KHÔNG dùng trong email công việc hay bài thi;
  - viết tắt: dạng đầy đủ, cách đọc (đọc từng chữ hay đọc thành từ), dùng ở đâu (trang trọng hay thân mật). Dạng đầy đủ và cách đọc ghi luôn ở `forms` của mục đầu: `"đầy đủ: as soon as possible; cách đọc: từng chữ A-S-A-P hoặc thành từ /ˈeɪ.sæp/"`.
- `slur` (từ miệt thị): chỉ có định nghĩa, giải thích vì sao xúc phạm và từ trung tính nên dùng thay. KHÔNG có `pat`, `col`, `phr`; ví dụ CHỈ là câu nói VỀ từ đó ("The word is considered deeply offensive." / "Từ này bị coi là cực kỳ xúc phạm."), không bao giờ dùng từ như câu bình thường. Không làm file phát âm.
- `show` (tuỳ chọn): cách viết khi hiển thị nếu khác `w` viết thường: `"ASAP"`, `"e.g."`, `"R&D"`, `"Inc."`, `"Re:"`, `"N/A"`.
- Tên file chữ viết tắt: chữ thường, BỎ dấu chấm, dấu hai chấm và dấu gạch chéo (theo các mục đã có `eg`, `ie`, `etc`): `data/w/asap.json`, `data/w/ps.json` (P.S.), `data/w/inc.json` (Inc.), `data/w/na.json` (N/A); dấu `&` giữ nguyên: `data/w/r&d.json`. Cách viết có dấu chấm (e.g., p.s., n/a, re:…) được thêm làm tên gọi khác trong `data/forms.js` để tra vẫn ra.

## Mục nhiều chữ (phrasal verb, thành ngữ, cụm từ, danh từ ghép)
- Tên file = `w` = cụm viết thường, có dấu cách: `data/w/give up.json`, `data/w/keep an eye on.json`.
- Phrasal verb: bỏ hết `sb`, `sth` (give sth up → `give up`).
- Thành ngữ, cụm từ: bỏ phần trong ngoặc; `sb/sth` coi như `sth`; chọn từ đầu trong `a/b`; bỏ chỗ trống `sb`/`sth` ở cuối; `sb` ở giữa thành `someone`, `sth` ở giữa thành `something`, `sb's` thành `someone's` (keep an eye on sb/sth → `keep an eye on`, get on sb's nerves → `get on someone's nerves`, what makes sb tick → `what makes someone tick`). Mẫu đầy đủ ghi ở `pat`.
- `pos`: `phrasal verb`, `idiom`, `phrase` hoặc `noun` (danh từ ghép như eye contact). `uk`/`us` là phiên âm cả cụm.
- Trong khung "Cụm từ & thành ngữ" của một từ, cụm nào có trang riêng (theo quy tắc tên ở trên) thì tự thành liên kết.
