# Ngày 17 — Bộ nhớ cho tác nhân AI

Nguồn `K5 - Day18 - Track 3 - Memory-systems-for-agents.pdf`, 42 trang PDF. Tự làm lại ví dụ bằng dữ liệu và công cụ giả lập.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `memory-boundary` | 3–14, 19 | Phân biệt dữ liệu giữ trong phiên, hồ sơ bền vững, kinh nghiệm, tri thức. | Đồng nhất context window, bộ nhớ bền vững và mọi lớp ngữ cảnh. | Vẽ bốn loại bộ nhớ và luồng buffer, tóm tắt, lưu. | Phân loại bốn dữ kiện và chọn kho cùng vòng đời. |
| `memory-read-write` | 14, 16–22, 25–26, 36 | Viết luồng nhớ qua phiên có ghi, đọc, cập nhật và xóa. | Ghi mọi lời thoại thành sở thích hoặc dùng chung ID qua người dùng. | Dùng bản ghi giả có tenant/user, consent, phiên bản và TTL. | Lần ba phiên, kiểm ghi đè đúng và cô lập người khác. |
| `budgeted-memory-context` | 8–9, 27–30 | Cấp ngân sách cho ngữ cảnh và giữ thứ cần nhớ khi nén. | Tin dữ liệu truy xuất có quyền như cấu hình hoặc tóm tắt thay bản gốc. | Tính tay ngân sách và đọc pipeline nén bốn bước. | Kiểm ràng buộc, bản ghi nguồn và tổng token sau nén. |
| `background-and-compiled-knowledge` | 31–34 | Chọn việc nền có phạm vi và khi nào cần kho tri thức biên soạn. | Để việc nền tự gửi hoặc để bản biên soạn thay nguồn gốc. | Vẽ đường trigger → kiểm quyền → lập nháp cùng wiki có nguồn. | Đưa một duyệt nháp và một luồng cập nhật tri thức vào sơ đồ. |
| `memory-evaluation` | 35–42 | So cấu hình không nhớ và có nhớ bằng ca qua phiên. | Dùng bộ nhớ mới cho người khác hoặc ghi kết quả bench giả thành kết quả thật. | Dùng ba phiên và bộ ca cô lập, xung đột, hết hạn. | Tính cả hit, lỗi lẫn người và tỷ lệ đọc đúng sau cập nhật. |

## Thuật ngữ và phạm vi

Tên tệp ghi Day18 nhưng cả bìa, lab và kết bài xác nhận Ngày 17. PDF Ngày 16 trang 75 ghi rõ Ngày 17 học Memory Systems for Agents. Framework và pháp lý ở trang 20–24 là đọc thêm theo tài liệu; ví dụ mô phỏng cục bộ.
