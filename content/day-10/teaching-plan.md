# Ngày 10 — Từ PoC đến pilot (Gate 1)

Nguồn `day10-cohort5-slide-H210-v2.pdf`, 72 trang PDF. Thứ tự dưới đây đi từ tình huống và dữ liệu tới cơ chế, rồi tới việc tự làm để kiểm hiểu.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `delivery-stages` | 3–8 | Phân biệt PoC, bản mẫu, MVP, pilot và production trong một dự án. | Đồng nhất một bản demo chạy được với bằng chứng triển khai. | Dùng đề xuất mở LogiX cho 12 depot, rồi xác định câu hỏi của từng giai đoạn. | Gắn đúng mục đích và một bằng chứng vào mỗi giai đoạn. |
| `read-case-evidence` | 9–20, 22–33, 36–38 | Tách dữ kiện, giả thuyết và khoảng trống của một ca. | Dùng kết cục về sau làm căn cứ cho quyết định ban đầu. | Dùng thẻ Klarna theo trình tự đã biết, quyết gì, vì sao. Mở kết cục sau khi ghi quyết định. | Ghi hai dữ kiện có nguồn và một câu hỏi chưa có bằng chứng. |
| `production-gaps` | 40–53 | Chẩn đoán đủ bảy khoảng trống của PoC. | Đọc tỷ lệ theo case như bằng chứng nhân quả. | Dùng bảng bảy cột và so sánh chỉ số mô hình với công việc thực. | Nêu bằng chứng thiếu và người bổ sung cho hai khoảng trống. |
| `gate-one` | 55–61, 69–71 | Điền phiếu Gate 1 và chọn một trong bốn quyết định. | Đổi ngưỡng sau lần đo hoặc dùng trung bình che lỗi nhóm nhỏ. | Diễn lại trình tự chốt, ký, đo, quyết. Ví dụ bổ sung về một depot đạt ngưỡng. | Ghi đủ năm thành phần và chọn nhánh theo từng depot. |
| `staged-rollout` | 62–65 | Chọn cách mở và đặt đường lùi cho từng nấc. | Coi chạy ngầm và A/B đo được cùng một thứ. | Đọc sơ đồ trái sang phải, mũi tên lùi về hệ thống hiện tại; dùng tỷ lệ giả lập. | Vẽ hai nấc mở, tín hiệu đạt và thao tác lùi. |
| `monitor-drift` | 66–68 | Phân biệt trôi dữ liệu và trôi khái niệm từ dấu hiệu vận hành. | Cho rằng đầu vào ổn định thì chất lượng ổn định. | So ba nguồn tín hiệu rồi chỉ rõ đường đưa lỗi mới vào bộ thử. | Chọn tín hiệu đo và người có quyền dừng. |

## Thuật ngữ và phạm vi

Tình huống LogiX là giả định. Dùng Klarna như bài đọc hồ sơ có mốc công bố. Các trang 21–38 và 72 dành cho mở rộng. Trang 60 và 65 mô tả phạm vi bằng chứng khác nhau, nên đối chiếu rõ trong bài.
