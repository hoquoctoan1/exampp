# Ngày 16 — Kiến trúc tác nhân nâng cao và lớp điều phối

Nguồn `2-day16-advanced-agent-architectures.pdf`, 77 trang PDF. Tự làm lại ví dụ bằng dữ liệu và công cụ giả lập.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `react-diagnosis` | 3–9, 68–69 | Tìm lỗi đầu tiên và chọn mức kiến trúc đủ dùng. | Dùng nhiều agent hoặc tự sửa cho mọi lỗi. | Đọc trace nhầm tệp, phân biệt thiếu dữ kiện, lặp và sai nhánh. | Đánh dấu bước sai đầu và gắn thay đổi có thể đo. |
| `reflexion-loop` | 10–18, 71–74 | Mô phỏng vòng thử, đánh giá, rút bài học, thử lại. | Nhầm phản hồi bằng chữ với huấn luyện model hoặc retry y nguyên. | Vẽ máy trạng thái, tính số lần thử và giữ bài học có hành động. | Tự lần hai lượt và ghi điều kiện kết thúc. |
| `search-and-skills` | 19–33 | Chọn giữa tìm nhiều nhánh, chấm từng bước và tích lũy kỹ năng. | Xem điểm nghiên cứu là mức đảm bảo cho mọi tác vụ. | Dùng ba trạng thái giả, một kỹ năng và kiểm hồi quy khi đổi cấu hình. | Nêu số nhánh, điều kiện hoàn tác và ca giữ lại. |
| `plan-act-verify` | 34–37, 53–56 | Tách kế hoạch, tác vụ, kiểm và chọn phần độc lập để giao. | Giao việc theo vai mà chưa vẽ phụ thuộc. | Đọc vòng replan và mũi tên giao việc, trả tóm tắt. | Ghi đầu ra từng pha và tính chi phí điều phối tối thiểu. |
| `harness-hooks` | 38–47, 57–61 | Sắp sáu điểm móc và chặn lặp trong trình thực thi. | Dùng chỉ dẫn lời thay kiểm quyền hoặc kỳ vọng một đánh giá sau model chặn mọi tác dụng. | Bỏ qua công cụ thật, dùng trace mô phỏng nhận/cho phép/từ chối. | Chỉ chính xác hook và lý do chặn tại lần lặp giả. |
| `context-budget` | 48–52 | Giảm tải ngữ cảnh mà giữ các ràng buộc và nguồn. | Chờ đầy mới cắt hoặc coi bản tóm tắt là đầy đủ tuyệt đối. | Dùng giới hạn token giả và tách nén nghĩa với loại dữ liệu theo luật. | Tính tổng trước/sau và kiểm trường quan trọng còn tồn tại. |
| `grounded-architecture-eval` | 62–74 | Kiểm lỗi trích dẫn và so hiệu năng hai cấu hình. | Thấy có link là chấm đúng hoặc dùng độ đúng cuối làm bằng chứng duy nhất. | Kiểm tồn tại, đoạn có hỗ trợ, quyền và chi phí cùng trace. | Chấm ví dụ giả từng phát biểu và đóng bảng so theo cùng mẫu. |

## Thuật ngữ và phạm vi

Nguồn là Track 3; số trang dẫn theo tệp. Trang 68 và 72 mô tả hướng Agent Arena, trang 71 và 73 mô tả đối chiếu HotpotQA, bài dùng mô phỏng có bằng chứng. Các điểm số nghiên cứu do PDF dẫn ở trang 9, 14, 20, 30, 39, 49, 63 và 67 là đọc thêm.
