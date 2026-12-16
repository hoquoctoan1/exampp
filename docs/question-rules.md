# Quy tắc câu hỏi

## Quy tắc sinh câu tự luận và đáp án

1. Viết tiếng Việt tự nhiên. Dùng câu ngắn và động từ cụ thể như **tính**, **chỉ ra**, **giải thích vì sao**, **dự đoán**. Thuật ngữ tiếng Anh xuất hiện khi cần và đã có trong bài. Nếu dùng ký hiệu, nêu rõ ký hiệu biểu thị gì.
2. Mỗi câu kiểm một mục tiêu chính. Nếu có nhiều ý thực sự cần thiết, tách thành các yêu cầu riêng. Người học đọc một lượt phải biết cần trả lời dạng nào.
3. Nêu tình huống, dữ kiện, giả định và đơn vị ngay trong đề. Một câu tính chi phí phải có số token, giá và đơn vị giá. Một câu chẩn đoán phải có quan sát đủ để lập luận. Các dữ kiện thêm để tạo tình huống là ví dụ giả định.
4. Hỏi mức vận dụng bằng một tình huống mới nhưng giải được bằng kiến thức trong bài. Tránh yêu cầu chỉ nhắc định nghĩa, câu hỏi mẹo, tiền đề mơ hồ và từ ngữ đánh đố. Có thể cho phép nhiều đáp án nếu nêu được lý do hợp lý.
5. Đáp án mẫu trả lời đúng từng yêu cầu, nêu cách suy luận, ghi phép tính và đơn vị nếu có. Liệt kê ý cần có để tự đối chiếu. Mọi câu có mục bài và trang nguồn.
6. Công cụ sinh đọc dữ liệu bàn giao và xuất questions.json theo đúng cấu trúc. Sinh trước khi mở bài học. Claude đọc lại từng câu, đối chiếu nguồn, tự giải và kiểm phép tính trước khi đưa lên web. Chạy `node tools/questions.js brief N` để lấy mục tiêu và bằng chứng, viết `questions.draft.json` (không đưa vào git) kèm lời tự giải (review) và phép tính cần kiểm (checks), rồi chạy `node tools/questions.js publish N`. Khi thiếu dữ kiện hoặc nội dung không đủ căn cứ, báo lỗi để chỉnh nguồn hoặc sửa câu.
7. Người học nhập tự luận. Ô trống hoặc chỉ có khoảng trắng chưa thể nộp. Backend trả đáp án mẫu sau lượt nộp hợp lệ; phản hồi tải đề chỉ trả nội dung đề và ID. Giữ câu đã nhập trên giao diện để so sánh. AI chấm từng mục trong keyPoints, nên mỗi mục là một ý kiểm được riêng, có nghĩa khi đọc một mình và đúng với yêu cầu trong đề.

**Ví dụ đạt:** Một lượt gọi dùng 800 input token và 200 output token. Giá tương ứng là 1 USD và 4 USD cho mỗi triệu token. Hãy tính chi phí lượt gọi và cho biết loại token nào đóng góp nhiều hơn vào tổng chi phí.

**Đáp án mẫu:** Input tốn 0,0008 USD. Output cũng tốn 0,0008 USD. Tổng là 0,0016 USD. Hai phần đóng góp bằng nhau vì output có số token bằng một phần tư nhưng đơn giá gấp bốn.
