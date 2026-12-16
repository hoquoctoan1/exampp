# Hợp đồng dữ liệu

Một PDF tương ứng một ngày từ 1 đến 28. Mặc định lưu PDF trong materials/ và ba tệp JSON UTF-8 trong content/day-NN/. Dùng cùng giá trị day, số nguyên từ 1 đến 28. ID là chuỗi ổn định, duy nhất trong phạm vi tương ứng. sourcePdf là đường dẫn tương đối từ gốc repo. sourcePages là số trang thật theo trình đọc PDF, bắt đầu từ 1.

| Chủ sở hữu | Tệp | Trường |
| --- | --- | --- |
| Codex | lesson.json | day, title, sourcePdf, overview, objectives[], sections[]. Mỗi section có id, title, blocks[], sourcePages[], termIds[]. Mỗi block có id, type, text. type thuộc paragraph, flow, workedExample. Hai loại sau bổ sung steps[] theo thứ tự. |
| Codex | glossary.json | day, terms[]. Mỗi term có id, label, quickExplanation, knowledgePath[], flowSteps[], example, sourcePages[]. |
| Claude | questions.json | day, questions[]. Mỗi câu có id, prompt, sampleAnswer, keyPoints[], sectionIds[], sourcePages[]. |

termIds trỏ đến id trong terms. sectionIds trỏ đến id trong sections. Claude dùng lesson.json và glossary.json để viết questions.json. Giữ ID cũ khi sửa lời giảng. Nếu thay hợp đồng, cập nhật tệp này và các chỗ đọc, ghi liên quan. PDF gốc giữ nguyên.

Codex bàn giao thêm teaching-plan.md trong cùng thư mục ngày. Đây là kế hoạch để Toản duyệt và để Claude chọn mục tiêu cho câu tự luận. Web đọc ba tệp JSON.

## Quy ước để web và công cụ đọc đúng dữ liệu của Codex

- `id` của block duy nhất trong cả ngày, vì ghi chú của người học gắn theo ngày và ID khối.
- Trong `flowSteps`, có một bước nhắc đúng tên đứng đầu `label` (phần trước dấu ngoặc), để sơ đồ Hiểu sâu tô đậm đúng vị trí thuật ngữ.
- Bảng trong teaching-plan.md giữ sáu cột như mẫu ở docs/teaching-plan.md, ID mục đặt trong dấu `` ` ``. Công cụ soạn câu hỏi đọc cột mục tiêu, điểm dễ mắc và bằng chứng từ bảng này.
- Sau khi bàn giao, chạy `npm run check -- N`. Lệnh báo tệp và trường bị lỗi. `questions.json: chưa có` là bình thường ở bước này.

## Luyện tập và chấm bài — Claude phụ trách, đã làm

Codex không viết câu hỏi, đáp án, tiêu chí chấm, điểm số hay mã chấm bài, và không thêm các trường này vào lesson.json hoặc glossary.json. Phần Codex đóng góp là mục tiêu và cột **Bằng chứng đã hiểu** trong teaching-plan.md. Claude dựa vào đó để viết câu hỏi.

1. **Tiêu chí chấm** là `keyPoints[]` trong questions.json. Mỗi phần tử là một ý kiểm được riêng.
2. **Nộp bài:** web lưu câu trả lời thành một lượt mới rồi mới trả đáp án mẫu. Câu rỗng không được nhận.
3. **Chấm:** backend gọi Claude Code đã đăng nhập trên máy, xét từng ý Đạt hoặc Chưa đạt kèm lý do. Người học sửa được kết quả từng ý, AI không ghi đè ý đã sửa. Khi AI lỗi, người học thử lại hoặc tự chấm.
4. **Điểm câu** là số ý đạt trên tổng số ý. **Điểm ngày** cộng các ý của lượt mới nhất ở từng câu, hiện khi mọi câu đã có điểm.
5. **Làm lại** một câu tạo lượt mới. **Reset** cả ngày chỉ mở khi mọi câu đã có điểm, đưa các câu về ô trống và giữ bài cũ để xem lại. Ghi chú và ngày khác không đổi.

| Việc | Tệp |
| --- | --- |
| Gọi AI chấm | lib/grader.js |
| Lưu lượt làm, điểm và reset | lib/attempts.js, server.js |
| Giao diện luyện tập | public/practice.js |
| Soạn và xuất câu hỏi | tools/questions.js |
| Bài làm và điểm của người học | data/notes.db, nằm ngoài git, không sửa tay |

Đề, đáp án mẫu và các ý được chép vào từng lượt nộp, nên sửa questions.json không làm đổi điểm cũ. Giữ nguyên `id` của câu hỏi và của mục khi sửa bài.
