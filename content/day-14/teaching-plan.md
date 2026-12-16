# Ngày 14 — Đo lường chất lượng RAG và tác nhân

Nguồn `Day 14.pdf`, 113 trang PDF. Đi từ tình huống quen thuộc đến cách làm, đối chiếu kết quả bằng một sản phẩm tự làm.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `metric-boundaries` | 7–24 | Chọn thước đo theo loại đầu ra và tính F1, WER, Kappa. | Nhầm ô trong hình trang 9 hoặc dùng độ giống để phát hiện phủ định. | Vẽ bảng nhãn đúng/dự đoán, so câu diễn đạt lại, tính trên dữ liệu nhỏ. | Tính chỉ số và chỉ rõ nó đo được gì. |
| `rag-generation-evaluation` | 26–37 | Tách độ bám căn cứ và độ đúng trọng tâm. | Dùng một điểm để kết luận mọi phát biểu đúng. | Lấy câu trả lời RAG giả, tách phát biểu rồi kiểm ba nhãn NLI. | Tính số phát biểu có căn cứ và chỉ phần nào lạc câu hỏi. |
| `ranked-retrieval-evaluation` | 38–42 | Tính độ phủ, AP/MAP và nDCG trên danh sách nhỏ. | Tính MAP chỉ từ số đoạn trả về hoặc trộn hai định nghĩa gain ở trang 42. | Dùng cùng gain cả tử và mẫu, so xếp đúng lên đầu với hạng dưới. | Tính tay AP và nDCG rồi quyết định sửa truy xuất hay sinh. |
| `benchmark-construction` | 43–47, 110 | Tạo một cấu trúc ca kiểm thử có dấu vết nguồn và duyệt nhãn. | Dùng dữ liệu sinh làm đáp án chuẩn mà bỏ xác minh. | Đi từ chunk có nguồn, tạo các biến thể và duyệt theo tiêu chí. | Viết ba ca có ID, kỳ vọng và nguồn kiểm. |
| `agent-trajectory-evaluation` | 49–67 | Đọc phiên ReAct và đếm lỗi công cụ. | Chỉ chấm câu cuối hoặc xem JSON hợp kiểu là đủ. | Xem vòng lặp trạng thái, hành động, kết quả và phiên nhiều lượt. | Nêu lượt gọi thừa, tham số thiếu căn cứ và điều kiện dừng. |
| `judge-bias-and-calibration` | 69–92 | Đánh giá giám khảo mô hình trên cặp đảo vị trí và ca đã có nhãn. | Bắt điểm số ở token cuối hoặc xem câu dài là tốt hơn. | Yêu cầu trích căn cứ ngắn và kết quả cấu trúc trong ví dụ độc lập; chạy cặp thuận/ngược. | Tính tỷ lệ bất nhất và cập nhật một lượt Elo. |
| `eval-release-cycle` | 94–111 | Ra quyết định phát hành từ chất lượng, độ trễ và chi phí. | Độ trễ token đầu và tốc độ sinh token bị gộp chung. | Đo TTFT/TPS trên timeline giả, chạy cổng chất lượng rồi phân cụm lỗi. | Tính hai số, quyết giữ bản hay tiếp tục và chọn một nhóm lỗi để sửa. |

## Thuật ngữ và phạm vi

Công thức nDCG dùng cùng gain ở DCG và IDCG. Các phần mô hình chuyên biệt và tài liệu tham khảo ở trang 89–91, 112 là đọc thêm. Ví dụ giám khảo trong bài là đánh giá đầu ra hệ thống AI, phục vụ mục tiêu học Ngày 14. [Thước đo Ragas](https://docs.ragas.io/en/latest/concepts/metrics/available_metrics/) · [Đo chất lượng xếp hạng, Stanford](https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-ranked-retrieval-results-1.html).
