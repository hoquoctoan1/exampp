# Ngày 7 — Truy xuất và kỹ thuật ngữ cảnh

- **Nguồn** · `DAY07-Lecture-Slide-H210-NTD.pdf`, 70 trang. Dẫn theo số trang PDF.
- **Vấn đề trung tâm** · Vì sao đoạn đúng có thể tồn tại nhưng không vào được câu trả lời?
- **Tiên quyết** · Corpus có ID, hiệu lực, quyền và phân loại lỗi như Ngày 6. Câu chẩn đoán · Chính sách đúng đã ở top 3, cần kiểm gì trước khi đổ lỗi cho mô hình?
- **Thứ tự** · Khung bốn thành phần → chuẩn bị kho → tìm và sắp hạng → đóng gói và đo → MCP, skill, memory → tích hợp.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `agent-context-map` | 1–12 | Định vị chỗ lấy tài liệu, dữ liệu đang chạy, quy trình và trạng thái. | Nhầm bốn thành phần cùng có tác dụng như một. | Dùng đơn R-204, đọc mũi tên vào và ra ở trang 6. | Chỉ ra phần cần cho mỗi dữ kiện còn thiếu. |
| `rag-build-index` | 13–18 | Chọn cách parse, chunk và gắn metadata để lập chỉ mục. | Chia mất điều kiện hoàn phí hoặc quên ACL và phiên bản. | Đọc hàng chuẩn bị trang 13; thử chunk theo điều khoản với header và ID. | Vẽ bước từ tài liệu đến index và xác định cách thay phiên bản. |
| `rag-ranking` | 19–26 | Tính một điểm BM25, cosine, RRF và chọn khi nào rerank. | Nhầm trộn thứ hạng với trộn điểm, hoặc coi rerank tìm lại được mục đã mất. | Dùng công thức gốc, tính tay bổ sung BM25 và cosine. Dùng bảng X/Y trang 21. | Nêu đầu vào, điểm trung gian và thứ hạng. |
| `rag-context-eval` | 24–32, 68 | Pack ngữ cảnh và chẩn đoán đoạn đúng mất ở đâu. | Thấy top-k đúng rồi cho rằng mô hình đã nhìn thấy. | Kiểm ACL ở tầng truy xuất, dùng budget 400 của demo và 800 của lab. Tính Hit@k, MRR. | Chỉ nguyên nhân theo kho, truy xuất, pack hay sinh. |
| `mcp-tool-design` | 34–43 | Vẽ host–client–server và viết giao diện tra đơn chỉ đọc. | Coi tool có kết nối là được phép đọc mọi đơn. | Đọc hình trang 37–38; nêu đầu vào/ra và kiểm quyền ở server và ứng dụng. | Giải thích ai thực thi, phạm vi quyền lấy từ đâu. |
| `agent-skills` | 44–53 | Mô tả skill khi dùng, cách tải dần và tài nguyên tùy bước. | Nhầm skill với công cụ hoặc nạp mọi tài nguyên từ đầu. | Học cấu trúc trang 47–49 và ca đúng/sai trang 51. | Viết mô tả và ba ca kiểm khớp phạm vi. |
| `agent-memory` | 54–62 | Thiết kế đọc/ghi theo người, thời điểm, hạn và nguồn. | Dùng memory cũ thay chính sách hiện hành hoặc trộn giữa khách. | Lần hai luồng ở trang 58 và giải xung đột theo loại dữ kiện. | Chỉ dữ kiện cần lưu, loại bỏ và kiểm lại. |
| `integrated-agent-eval` | 63–70 | Vẽ luồng đầy đủ và lập ca đủ dữ liệu, ca thiếu dữ liệu. | Đánh giá chỉ câu cuối và bỏ số liệu theo khâu. | Theo hai hàng trang 64, chia dev/test theo trang 68. | Ghi trace, xác định nguồn, quyền và điểm dừng. |

## Thuật ngữ và phạm vi

- **Thuật ngữ** · RAG, chunk/overlap, contextual header, index, BM25, cosine, RRF, rerank, ACL, context pack, Hit@k, MRR, faithfulness, MCP host/client/server, skill, memory, compaction.
- **Phạm vi** · Phải học 3–7, 10–32, 35–43, 45–53, 55–62, 64–68 và 70. Nên biết các nhóm kỹ thuật nâng cao ở trang 26. Trang 69 để đọc thêm; các trang còn lại mở phần, giới thiệu hoặc nghỉ.
- **Đối chiếu** · Demo trang 28 dùng 400 ký tự, lab dùng 800 gồm nhãn nguồn. Pre-filter chỉ đủ k nếu có đủ tài liệu hợp lệ và tìm được chúng. Hỗn hợp TF-IDF + BM25 vẫn là hai phương pháp từ khóa. Dạy bảo vệ quyền bằng ca nội bộ giả lập và đường từ chối. Chưa chạy MCP từ xa hoặc RAG trên tài liệu thật.
