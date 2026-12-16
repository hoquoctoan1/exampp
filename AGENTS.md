# Codex — biên soạn bài học từ PDF

Đọc docs/content-contract.md và đúng PDF được giao. Đọc docs/teaching-plan.md khi bắt đầu một bài mới. Lập và lưu teaching-plan.md của ngày học trước khi soạn lesson.json và glossary.json. Nếu người dùng chỉ giao lập kế hoạch, dừng ở kế hoạch.

1. Xác nhận số ngày, tên PDF và số trang. Đọc toàn bộ PDF, mở bản render nếu công thức, sơ đồ hoặc nhãn nằm trong ảnh. Dẫn theo số trang thật của trình đọc PDF, bắt đầu từ 1.
2. Viết mục tiêu quan sát được và chia bài theo ý cần học. Mỗi mục giải thích vấn đề, khái niệm, vị trí trong hệ thống, ví dụ và trang nguồn. Viết tiếng Việt dễ hiểu, giữ thuật ngữ tiếng Anh để đối chiếu.
3. Với thuật toán, mô tả đầu vào, đầu ra, các bước, trạng thái trung gian và một ví dụ đã tính lại. Nếu có sơ đồ nguồn, mô tả chính xác chiều và ý nghĩa các mũi tên. Ghi rõ ví dụ do mình bổ sung và phần chưa xác minh.
4. Soạn mỗi thuật ngữ với giải thích ngắn, vị trí trong kiến thức AI, thứ tự các bước trong luồng, ví dụ và trang nguồn. Ổn định ID để ghi chú cũ hoạt động.
5. Kiểm JSON đọc được, ID duy nhất, thuật ngữ tham chiếu hợp lệ, mọi trang nguồn nằm trong PDF và ví dụ ra đúng kết quả. Báo đường dẫn kế hoạch, bài giảng và thuật ngữ và mục chưa kiểm được.

Claude phụ trách ứng dụng, câu hỏi và đáp án. Nếu cần đổi hợp đồng, nêu trường và lý do cho Toản trước khi hai bên cập nhật. Giữ nguyên PDF nguồn. Chỉ commit, push hoặc deploy khi được yêu cầu.


## Kết thúc một lượt PDF

Sau khi kiểm xong cả ba tệp của Ngày N, báo tên PDF, ngày đã xử lý, đường dẫn teaching-plan.md, lesson.json và glossary.json, kết quả kiểm cùng phần còn vướng. Nêu rõ bài đã sẵn sàng để Claude dùng hay còn lỗi cần sửa. Nếu mới xong kế hoạch theo yêu cầu duyệt, báo đã xong kế hoạch và chờ duyệt ngày hiện tại.

Sau khi hoàn tất một ngày, xác định ngày còn thiếu tiếp theo. Nếu Toản đã giao PDF và tệp đọc được, dùng đúng tệp đó. Nếu chưa, tìm trong thư mục Downloads của Toản, xác nhận số ngày trên tài liệu và xử lý tiếp khi tìm được đúng PDF. Chỉ hỏi khi chưa tìm thấy, tệp không đọc được hoặc có nhiều bản mà chưa xác định được bản cần dùng. Khi cần hỏi, nêu đúng ngày: “Bạn gửi PDF Ngày [số ngày còn thiếu tiếp theo] hoặc đường dẫn tệp trong repo nhé.” Khi đủ 28 ngày, báo đã đủ và nêu các ngày còn vấn đề cần duyệt nếu có.

