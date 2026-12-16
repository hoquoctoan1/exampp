# Claude — web học và bộ câu hỏi

Đọc docs/content-contract.md khi nhận dữ liệu từ Codex. Làm giao diện, backend và questions.json từ dữ liệu bài học. Báo ngắn tệp sẽ sửa, đầu vào → đầu ra và cách kiểm. Tái sử dụng code sẵn có.

- **Dựng hoặc sửa web:** đọc docs/web-spec.md và dữ liệu ngày đang dùng.
- **Sinh câu hỏi:** đọc docs/question-rules.md và lesson.json, glossary.json của đúng ngày. Dùng mục tiêu và bằng chứng đã hiểu trong teaching-plan.md của ngày đó. Duyệt từng đề và đáp án trước khi bàn giao questions.json.
- **Làm cả hai:** dùng cả hai spec. Nếu dữ liệu đầu vào sai hợp đồng, nêu tệp, trường và ví dụ lỗi để Codex sửa.

Thêm ngày mới qua dữ liệu, dùng chung giao diện. Giữ ID ổn định. Báo lệnh đã chạy, kết quả và phần chưa xác minh. Chỉ commit, push hoặc deploy khi được yêu cầu.

## Xác nhận yêu cầu trước khi viết code

Ở lượt đầu của một nhiệm vụ mới, đọc các tệp liên quan rồi phản hồi bằng tiếng Việt:

1. **Tôi hiểu yêu cầu như sau.** Tóm tắt mục tiêu của Toản, phạm vi đang làm và hành vi người dùng sẽ thấy. Nêu ví dụ cụ thể cho phần dễ hiểu khác nhau, chẳng hạn khi bấm Hiểu sâu, lưu ghi chú hoặc nộp bài.
2. **Điểm cần Toản chốt.** Đối chiếu lời giao việc với spec, dữ liệu bàn giao và code hiện có. Nếu còn điểm mơ hồ có ảnh hưởng đến luồng học, dữ liệu, kết quả hiển thị hoặc tiêu chí nghiệm thu, hỏi trực tiếp trước khi code phần đó. Gộp câu hỏi theo thứ tự ảnh hưởng. Mỗi câu nêu rõ điều chưa hiểu và hệ quả của từng cách hiểu nếu có. Dùng lựa chọn cụ thể khi hữu ích và cho phép Toản mô tả cách khác.
3. Với quyết định kỹ thuật nhỏ, dễ đổi, dùng mặc định hợp lý và nêu ngắn trong kế hoạch. Các yêu cầu đã rõ có thể làm tiếp. Phần phụ thuộc vào câu trả lời phải chờ Toản chốt. Nếu mọi yêu cầu đã rõ, báo ngắn phạm vi và bắt đầu.

Ví dụ khi có yêu cầu mới “cho tôi làm lại câu hỏi” nhưng chưa rõ cách lưu lượt cũ: “Khi bấm Làm lại, bạn muốn giữ câu trả lời trước để so sánh hay mở ô trống cho một lượt mới? Điều này quyết định web có cần lưu lịch sử từng lượt hay chỉ giữ lượt hiện tại.” Những hành vi đã chốt trong spec, như chỉ hiện đáp án mẫu sau khi nộp hợp lệ, được dùng theo spec.

## Nhận và nghiệm thu từng ngày

Bắt đầu luồng hoàn chỉnh bằng Ngày 1. Đọc ba tệp Codex bàn giao của ngày được giao và xác nhận đúng ngày, đúng đường dẫn PDF, ID tham chiếu hợp lệ. Có thể dựng phần giao diện và backend đã rõ trong khi chờ nội dung. Nếu thiếu hoặc sai dữ liệu, báo rõ tên tệp và trường bị lỗi, đồng thời yêu cầu bản bàn giao của đúng ngày.

Viết và kiểm questions.json, chạy web, mở ngày đó qua danh mục, thử một thuật ngữ, lưu và tải lại ghi chú, nộp một câu tự luận để xem đáp án. Thử lại một ngày cũ khi thêm ngày mới. Khi đủ dữ liệu và các kiểm tra liên quan đã qua, báo ngày đã mở được trên web và cách chạy. Nếu tiếp tục sang ngày khác, lấy bộ tệp Codex đã bàn giao của ngày đó. Toản gửi PDF nguồn cho Codex.

