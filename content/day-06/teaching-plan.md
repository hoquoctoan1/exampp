# Ngày 6 — Kỹ thuật dữ liệu cho tác nhân AI

- **Nguồn** · `n06-data-engineering.pdf`, 91 trang, xác nhận Ngày 6 trên trang bìa. Dẫn số trang thật, do chuỗi chân slide bỏ các trang chuyển mục.
- **Vấn đề trung tâm** · Làm sao để tác nhân chỉ đọc được phiên bản đúng và truy được câu trả lời về điều khoản cùng dữ liệu gốc?
- **Tiên quyết** · Biết quy trình, tác nhân, schema và đánh giá. Câu chẩn đoán · Bản chat đăng tháng 2/2026 chép lại chính sách 2024. Tại sao ngày đăng mới nhất vẫn trả lời sai cho giao dịch tháng 11/2025?
- **Thứ tự** · Từ lỗi lan truyền đến định danh và hiệu lực. Sau đó kiểm trích xuất, chặn lỗi trước công bố, chọn cách truy xuất, truy vết và đo chất lượng nhãn.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `data-cascade` | 2–16 | Lần ngược câu trả lời sai về dữ liệu nguồn. | Tin log thành công hoặc cho rằng thêm bản sao luôn tốt. | Đọc sơ đồ trang 13 từ chat đến khiếu nại, rồi theo bốn chốt ở trang 16. Tính xác suất minh họa 2/3. | Nêu tầng sinh lỗi và chốt ngăn lỗi. |
| `data-identity-pipeline` | 17–25 | Vẽ Raw → Clean → Serve và chọn khóa phiên bản. | Nhầm tên tệp hay ngày tải lên với định danh hoặc hiệu lực. | Mô phỏng hai lượt nạp, đóng hiệu lực v2024 và giữ lịch sử cùng hash byte gốc. | Chỉ đúng số dòng, bản áp dụng và trường cần lưu. |
| `extraction-quality` | 26–36, 78 | Phân biệt thiếu chữ, đọc sai thứ tự và sai mã hóa. | Thấy chuỗi có chữ hoặc không có ngoại lệ rồi cho là đúng. | Dùng scan, PDF hai cột, CP1258 và NFC. Dùng sổ sự kiện chuẩn để đo recall theo loại. | Nêu cách xác minh phần trích, tính recall trên mẫu nhỏ. |
| `data-contract-gate` | 37–44 | Viết kiểm tra có loại vi phạm và mức độ. | Nhầm hợp lệ về kiểu với nhất quán và đúng hiệu lực. | Đọc ba nhánh trang 41; dùng hai bản cùng is_current. Tính lỗi lọt trên mẫu gài lỗi. | Chọn nhánh cho lỗi nghiêm trọng và cảnh báo, chỉ ra dữ liệu cần sửa. |
| `storage-and-ranking` | 46–60 | Chọn kho theo câu hỏi, xếp hạng và lọc phiên bản đúng thứ tự. | Dùng vector cho mọi câu hỏi hoặc để bản cũ lọt trước RRF. | Dùng SQL có lọc, FTS, vector, ANN, RRF và đồ thị. Tính lại bảng RRF và thử SQLite. | Tính điểm, giải thích tại sao thứ hạng cao vẫn có thể sai hiệu lực. |
| `lineage-governance` | 61–68, 79–81 | Truy được câu trả lời về điều khoản, phiên bản và byte gốc. | Nhầm hash với bằng chứng nội dung chính xác, hoặc bỏ tên là đủ để bảo vệ dữ liệu. | Theo trang 63 từ câu trả lời tới raw; minh họa vai trò chỉ đọc và giảm trường nhạy cảm. | Vẽ đường truy vết, nêu nơi kiểm quyền và người chịu trách nhiệm. |
| `gold-set-kappa` | 69–76, 82–90 | Lập quy tắc nhãn và tính Cohen’s kappa từ bảng 2×2. | Nhầm 90% đồng ý với kappa 0,90 hoặc đọc một số đơn lẻ. | Tính hai bảng cùng 90%, xem biểu đồ độ lệch và khoảng bootstrap trong nguồn. | Nêu phép tính p_o, p_e, kappa và báo cáo số mẫu. |

## Thuật ngữ và phạm vi

- **Thuật ngữ** · Data cascade, corpus, raw/clean/serve, idempotency, khóa ghép, hash, hiệu lực, SCD Type 2, dedup, extraction, OCR, Unicode NFC, fact ledger, data contract/gate, SQL/FTS, embedding/ANN, RRF, lineage, quyền tối thiểu, định danh gián tiếp, gold set, kappa.
- **Phải học** · Trang 2–4, 8–14, 16, 18–24, 27–34, 38–44, 47–60, 62–65, 68, 70–76, 83–87. **Nên biết** · Mốc lịch sử ở trang 7, lựa chọn OCR ở 35 và 78, ví dụ bộ nhớ ở 81 và các kết nối trang 88. **Đọc thêm** · Phiên bản công cụ, nghiên cứu và benchmark ở 15, 25, 50–51, 66–67, 79–80, 89–90. Các trang khác mở mục hoặc nghỉ.
- **Kiểm tính toán** · Hai bản cũ trong ba bản là 2/3 dưới giả định chọn đều. RRF dùng hạng bắt đầu từ 1, lọc theo hiệu lực trước rồi đánh hạng lại trong ví dụ. Kappa của bảng 13/2/1/14 là 0,80; bảng 27/1/2/0 xấp xỉ −0,05. Khoảng bootstrap trang 75 là số minh họa được dẫn từ PDF.
- **Quy ước** · Đọc mốc thời gian theo hiệu lực nghiệp vụ. `is_current` chỉ phục vụ truy vấn hiện hành; câu hỏi quá khứ cần lịch sử đã được cấp quyền. Tách hash byte gốc khỏi hash nội dung đã chuẩn hóa. Ví dụ quyền riêng tư dùng để giảm dữ liệu, không dùng để xác định cá nhân. Các số đo OCR và benchmark là số trong nguồn, chưa chạy lại.
