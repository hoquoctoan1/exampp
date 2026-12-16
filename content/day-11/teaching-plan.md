# Ngày 11 — Rào chắn, người duyệt và AI có trách nhiệm

Nguồn `day11_K4.pdf`, 116 trang PDF. Thứ tự dưới đây đi từ tình huống và dữ liệu tới cơ chế, rồi tới việc tự làm để kiểm hiểu.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `safety-map` | 3–20, 83–85, 87 | Xếp rủi ro theo điểm phát sinh và người bị ảnh hưởng. | Đồng nhất an toàn, căn chỉnh và trách nhiệm. | Dùng trợ lý chính sách, từ câu trả lời sai tới hành động vượt quyền. | Nêu rủi ro, tác hại và lớp kiểm soát tương ứng. |
| `defense-layers` | 21–51 | Vẽ đường xử lý đầu vào, mô hình và đầu ra. | Tin một bộ phát hiện có thể thay kiểm tra quyền. | Đọc sơ đồ đường đi và nhánh chặn. Dùng tài liệu giả chỉ gắn nhãn không tin cậy. | Chỉ vị trí chặn và chứng minh công cụ vẫn bị từ chối. |
| `safety-regression` | 52–56, 111–113 | Lập bộ kiểm thử hồi quy an toàn bằng tín hiệu giả. | Chỉ đo chặn đúng và bỏ qua yêu cầu hợp lệ bị chặn. | So quyết định kỳ vọng với log thực tế trong mô phỏng. | Tính riêng hai loại sai lệch và giữ ca hồi quy. |
| `human-routing` | 58–65, 71–74 | Chọn tự động, duyệt sau, duyệt trước hoặc người quyết định. | Để độ tự tin của mô hình quyết định tác vụ khó hoàn tác. | Dùng ma trận tác động và khả năng hoàn tác với bản nháp thông báo. | Cho một hành động, chọn nhánh và cung cấp bằng chứng cho người duyệt. |
| `durable-approval` | 66–70, 75–81 | Mô phỏng chờ, hết hạn, duyệt lặp và ghi nhật ký. | Cho rằng điểm lưu tự bảo đảm tác dụng phụ chỉ xảy ra một lần. | Lấy id đề xuất, trạng thái bền vững và một tác vụ giả có khóa chống lặp. | Mô tả so sánh trạng thái khi nhận đồng thời hai sự kiện. |
| `responsible-ship` | 82–87, 88–109, 112 | Đo chênh lệch theo nhóm và điền thẻ hệ thống. | Dùng điểm trung bình hoặc chỉ danh sách rào chắn để kết luận công bằng. | Tính hai thước đo trên dữ liệu tổng hợp, lập hồ sơ tác động. | Tính chênh lệch và gắn chủ sở hữu với một việc cần xử lý. |

## Thuật ngữ và phạm vi

Dẫn trang PDF vật lý. Các bảng hãng, framework và pháp lý ở trang 50, 66–69, 88–101 là đọc thêm theo bối cảnh tài liệu, bài thực hành dùng mô phỏng và không dựa vào luật hay phiên bản hiện hành. Các ca kiểm thử dùng dữ liệu giả.
