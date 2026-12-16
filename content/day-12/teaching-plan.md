# Ngày 12 — Đưa tác nhân lên môi trường chạy thật

Nguồn `day12-deployment-dua-agent-len-cloud.pdf`, 81 trang PDF. Thứ tự dưới đây đi từ tình huống và dữ liệu tới cơ chế, rồi tới việc tự làm để kiểm hiểu.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `deployment-boundary` | 3–14, 28–39 | Chỉ ra tiến trình, cấu hình, bí mật và phụ thuộc nằm ở đâu. | Đặt khóa nhà cung cấp trong giao diện hoặc xem model là thư viện nội bộ. | Vẽ trình duyệt, backend, kho trạng thái và nhà cung cấp. | Vẽ đường từ client tới kết quả và ghi nơi giữ khóa. |
| `container-package` | 15–21, 70–73, 76–77 | Giải thích image, container, quá trình build và vai trò Compose. | Chép cấu hình chứa bí mật vào image hoặc đánh đồng image với container. | Mô tả gói tác nhân giả, cấu hình ngoài và bài kiểm địa phương. | Chọn thành phần nào thuộc build và thành phần nào truyền lúc chạy. |
| `long-running-agent` | 22–27 | Chọn đồng bộ, SSE hoặc tác vụ bất đồng bộ theo ngân sách thời gian. | Coi SSE tự làm công việc bền vững khi rớt kết nối. | So ba dòng thời gian, vẽ nhánh nhận job_id, tra trạng thái. | Chọn cách cho ba thời lượng và nêu dữ liệu cần lưu. |
| `protected-api` | 40–46, 67–69, 74 | Vẽ cổng API và tính dự toán trước khi gọi model. | Tưởng cảnh báo sau khi tiêu tiền là chặn trước. | Dùng yêu cầu giả qua xác thực, giới hạn tần suất, đầu vào và giới hạn chi. | Tính chi phí giả lập và chỉ đúng bước trả quyết định. |
| `operate-and-release` | 47–60, 71 | Tách ba kiểm tra sức khỏe, đặt cổng đánh giá và chuyển lưu lượng. | Dùng lỗi phụ thuộc để khởi động lại vô hạn. | Vẽ v1, v2, kiểm tra readiness, chuyển và làm cạn công việc đang xử lý. | Chỉ ra replica nào nhận tải và bản nào để quay lại. |
| `retry-and-recovery` | 62–69, 76–78 | Mô phỏng thực thi lại và bù trừ khi có tác dụng phụ. | Mỗi lần thử tạo một mã mới, hoặc xem replay là chống lặp mọi hệ thống. | Mô phỏng giữ chỗ giả với cùng một business key và journal. | Chứng minh số lần tạo tác dụng và ghi hành động bù trừ. |

## Thuật ngữ và phạm vi

Mốc thời gian, giá, tên nền tảng và lệnh trang 33–39, 53–58, 73 là tham khảo theo PDF. Dùng mô phỏng cục bộ, giữ yêu cầu lab đám mây ở phần đọc thêm. Không cần khóa thật.
