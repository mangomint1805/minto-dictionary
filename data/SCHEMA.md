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
- `lv`: bậc CEFR thấp nhất của từ (A1–C2). Mỗi nghĩa có `lv` riêng.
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

## Mục nhiều chữ (phrasal verb, thành ngữ, cụm từ, danh từ ghép)
- Tên file = `w` = cụm viết thường, có dấu cách: `data/w/give up.json`, `data/w/keep an eye on.json`.
- Phrasal verb: bỏ hết `sb`, `sth` (give sth up → `give up`).
- Thành ngữ, cụm từ: bỏ phần trong ngoặc; `sb/sth` coi như `sth`; chọn từ đầu trong `a/b`; bỏ chỗ trống `sb`/`sth` ở cuối; `sb` ở giữa thành `someone`, `sth` ở giữa thành `something`, `sb's` thành `someone's` (keep an eye on sb/sth → `keep an eye on`, get on sb's nerves → `get on someone's nerves`, what makes sb tick → `what makes someone tick`). Mẫu đầy đủ ghi ở `pat`.
- `pos`: `phrasal verb`, `idiom`, `phrase` hoặc `noun` (danh từ ghép như eye contact). `uk`/`us` là phiên âm cả cụm.
- Trong khung "Cụm từ & thành ngữ" của một từ, cụm nào có trang riêng (theo quy tắc tên ở trên) thì tự thành liên kết.
