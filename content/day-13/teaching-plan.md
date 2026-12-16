# Ngày 13 — Kinh tế triển khai và thiết kế pilot

Nguồn `phase1-k5-day13-slides.pdf`, 65 trang PDF. Thứ tự dưới đây đi từ tình huống và dữ liệu tới cơ chế, rồi tới việc tự làm để kiểm hiểu.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `cost-per-success` | 3–13, 24, 61 | Tính chi phí trên mỗi việc thành công từ nhật ký. | Chia hóa đơn token cho toàn bộ yêu cầu hoặc đếm lại tiền retry. | Tính lại bảng LogiX-VN, làm rõ định nghĩa thành công và mẫu số. | Tính 124,2 triệu chia 31.500 và giải thích cách đếm. |
| `retry-economics` | 14–22, 61–62 | So chi phí retry đồng đều và phân khúc khó. | Dùng xác suất trung bình cho lần thử sau trên các ca còn lại. | Tính số lần chạy và số việc đúng theo từng vòng, rồi so theo phân khúc. | Tính hai tỷ số và đề xuất cách định tuyến. |
| `business-case` | 24–29, 59, 65 | So tổng chi phí với cách cũ và cách tính phí của nhà cung cấp. | So giá theo ghế hoặc hóa đơn token với chi phí toàn quy trình. | Tính tiết kiệm, đọc định nghĩa việc giải quyết, lập một dòng độ nhạy. | Nêu chênh lệch và hai giả định ảnh hưởng quyết định. |
| `success-metrics` | 31–39 | Lập bảng ba tầng và đặt chỉ số an toàn. | Xem mức sử dụng hoặc so sánh trước–sau là tác động nhân quả. | Dùng bảng 4 tuần và chọn chỉ số chính trước khi chạy. | Gán nguồn cho từng chỉ số và tính chênh lệch điểm phần trăm. |
| `error-operations` | 41–48 | Phân loại lỗi và chỉ định cách khắc phục. | Gộp lỗi ngầm với giới hạn đã biết hoặc bỏ mẫu độc lập. | Dùng năm ca giả, so nhãn hai người rồi sửa định nghĩa. | Tính tỷ lệ đồng thuận và chỉ người phụ trách ca lỗi ngầm. |
| `pilot-plan` | 49–59, 62–65 | Viết phiếu pilot có đối chứng, thời hạn và điều kiện dừng. | Đọc chênh lệch 60→64% như kết luận, hoặc nhìn sớm rồi dừng vì thấy đẹp. | Tách giai đoạn mở an toàn 10–25–50% và thiết kế so sánh có kiểm soát. | Nêu đối tượng, ngẫu nhiên hóa, cỡ mẫu dự kiến, ngưỡng dừng và người quyết định. |

## Thuật ngữ và phạm vi

Dữ liệu LogiX-VN là minh họa. Giá nhà cung cấp và dự báo chỉ là bối cảnh; cỡ mẫu trang 54 là xấp xỉ của slide. Bài dùng phép tính kiểm chứng được và dữ liệu giả. Trang 64 là đọc thêm.
