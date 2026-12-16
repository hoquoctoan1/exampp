# Đặc tả web

## Vấn đề và kết quả học

Toản gặp thuật ngữ tiếng Anh có thể đọc nghĩa nhưng khó hình dung nó làm gì, xuất hiện ở bước nào và thuộc mảng kiến thức AI nào. Sau mỗi bài, người học cần tự diễn giải thuật ngữ, chỉ ra vị trí của nó trong một hệ thống và vận dụng nội dung bài vào tình huống mới.

Một PDF tương ứng một ngày. Bài tiếng Việt được soạn sẵn và lưu cùng code. Web đọc nội dung đã soạn và dùng backend để lưu ghi chú, nhận lượt nộp. Mục tiêu bản đầu là chạy trọn luồng với Ngày 1, sau đó bổ sung từng ngày từ PDF được cung cấp.

## Luồng học

| Thao tác | Kết quả nhìn thấy |
| --- | --- |
| Mở trang chủ | Danh sách Ngày 1–28. Chọn ngày đã có bài. Ngày thiếu PDF hoặc chưa có bài hiện trạng thái tương ứng. |
| Chọn một ngày | Tiêu đề, tổng quan, mục tiêu cụ thể, các mục theo thứ tự học, liên kết tới PDF nguồn và phần tự luận. |
| Đọc từng mục | Lời giảng dễ hiểu, minh họa gắn với ý đang học và liên kết về đúng trang PDF. |
| Bấm **Mở slide gốc của mục này**, **Slide gốc** trên thanh đầu trang, hoặc chữ “trang N” trong bài | Mở khung slide cạnh lời giảng, đúng trang, kèm các slide của mục. Lật bằng nút hoặc phím mũi tên, đổi sang mục khác hoặc toàn bộ slide, xem toàn màn hình, tách ra cửa sổ riêng. Khi cửa sổ riêng đang mở, các nút slide trong bài điều khiển cửa sổ đó. Trên màn hình hẹp, khung chiếm toàn bộ chiều rộng. |
| Bấm **A−** hoặc **A+** | Đổi cỡ chữ lời giảng, nhớ theo trình duyệt. |
| Rê chuột hoặc đưa tiêu điểm bàn phím vào thuật ngữ | Giải thích nhanh. Thiết bị cảm ứng truy cập qua thao tác nhấn. |
| Lướt bài khi khung hoặc cửa sổ slide đang mở | Slide tự chuyển theo đoạn đang đọc. Đoạn ghi “trang N” dùng đúng trang đó, đoạn không ghi dùng slide trong mục có chữ khớp nhất. Trang người học tự lật được giữ cho đến khi lướt sang đoạn khác. Bỏ chọn **Theo bài đọc** để slide đứng yên. |
| Bấm Thủy, Hỏa hoặc Mộc | Đổi màu toàn trang, logo và cảnh đầu trang (biển, lửa trận, rừng). Nhớ trên trình duyệt, các thẻ đang mở đổi theo. Màu mức đọc trên lịch không đổi. Máy bật giảm chuyển động thì cảnh đứng yên. |
| Mở trang chủ, hoặc xem lịch nhỏ cạnh bài | Lịch 4 tuần × 7 ngày, tựa bài nằm dưới ô ngày, trong ô có tối đa 3 thuật ngữ chính (Claude chọn trong content/key-terms.json). Ô tô màu từ lạnh sang nóng theo thời gian dừng đọc, không hiện số. Dấu ✓ là đã làm và chấm hết câu luyện tập. |
| Dừng đọc ở một khối | Sau 4 giây đứng yên trong tầm mắt, khối bắt đầu tích thời gian. Lướt qua thì không tính. Các khối cùng trên màn hình chia nhau thời gian theo lượng chữ. Khối nóng hẳn khi dừng lâu gấp 2,5 lần mức đọc thường. Rời thẻ, hoặc 90 giây không thao tác và không nghe đọc, thì ngừng tính. Đây là dấu hiệu gián tiếp, điểm luyện tập mới cho biết hiểu đúng hay chưa. |
| Bôi đen một đoạn rồi bấm **Nghe** | Giọng tiếng Việt chạy trên máy đọc đoạn đó. Thanh nhỏ ở góc dưới báo đang đọc câu mấy. **Esc** hoặc **Dừng** để thôi nghe, đọc xong thanh tự tắt. Chưa cài giọng thì báo cách cài. |
| Nhấp thuật ngữ | Giải thích của bài, sơ đồ ba bước tô đậm chỗ của thuật ngữ, hình slide gốc nói về thuật ngữ (bấm để xem lớn) và ví dụ. Biểu tượng cây bút mở ô **Cách hiểu của tôi** để ghi, lưu và sửa. Ghi chú đã lưu hiện sẵn dưới dạng chữ. Cạnh đó là **Hiểu sâu**. |
| Chọn **Hiểu sâu** | Mở khung bên phải với vị trí trong bản đồ kiến thức AI, vị trí trong luồng xử lý, sơ đồ và ví dụ. Trên màn hình hẹp, dùng khung toàn chiều rộng. Đóng khung quay về đúng vị trí đọc. |
| Bôi đen đoạn văn trong bài và chọn **Ghi chú** | Lưu ghi chú theo ngày và đoạn được chọn. Khi mở lại, xem và sửa ghi chú của đoạn đó. |
| Gõ câu tự luận và bấm **Nộp** | Bài trả lời của người học còn hiển thị cùng đáp án mẫu, cách suy luận và ý cần có. AI chấm từng ý Đạt hoặc Chưa đạt kèm lý do, điểm câu là số ý đạt trên tổng số ý. Người học sửa được kết quả từng ý. Khi AI lỗi, người học thử lại hoặc tự chấm. Câu rỗng chưa thể nộp. |
| Bấm **Làm lại** ở một câu | Mở ô trống cho lượt mới. Các lượt trước của câu vẫn xem lại được. |
| Làm và chấm xong mọi câu trong ngày | Hiện điểm của ngày, tính theo lượt mới nhất của từng câu, và mở nút **Làm lại cả ngày (reset)**. |
| Reset một ngày | Hỏi xác nhận rồi đưa mọi câu của ngày về ô trống. Bài làm và điểm lần trước nằm trong **Các lần làm trước**. Ghi chú và ngày khác giữ nguyên. |

## Triển khai

Tái sử dụng cấu trúc repo. Nếu repo trống, dùng HTML/CSS/JavaScript và backend cục bộ. Danh mục 28 ngày đọc dữ liệu theo hợp đồng. Ghi chú lưu qua backend theo định danh trình duyệt. Khóa ghi chú gồm ngày và ID thuật ngữ hoặc ID khối cùng đoạn được chọn. Khi lưu lỗi, giữ nội dung nhập và báo lỗi. Dùng URL theo ngày để mở lại đúng bài. API tải đề trả đề và ID. Sau lượt nộp hợp lệ mới trả đáp án. Bài làm lưu theo định danh trình duyệt, ngày, lần làm và câu hỏi. Bộ chấm gọi Claude Code đã đăng nhập trên máy, dùng tài khoản đó và không cần API key.

## Bảng kiểm trước khi viết và nghiệm thu

| Mã | Thao tác kiểm | Kết quả cần thấy |
| --- | --- | --- |
| T01 | Chọn Ngày 1, tải lại URL và chọn ngày thiếu bài | Ngày 1 mở đúng, ngày thiếu báo trạng thái rõ |
| T02 | Mở một dẫn nguồn từ bài có PDF tên tiếng Việt | Mở đúng PDF và vị trí trang khi trình đọc hỗ trợ |
| T03 | Mở một thuật ngữ bằng chuột, bàn phím và thao tác nhấn | Nhìn được giải thích và truy cập được ô ghi chú |
| T04 | Lưu cách hiểu, tải lại, sửa, tải lại lần nữa | Hiện đúng nội dung mới nhất dưới giải thích gốc |
| T05 | Bôi đen một đoạn, lưu ghi chú rồi mở lại | Ghi chú khớp ngày, khối và đoạn. Ngày khác độc lập |
| T06 | Mở và đóng Hiểu sâu ở màn hình rộng và hẹp | Sơ đồ và ví dụ đọc được, quay về đúng thuật ngữ |
| T07 | Nộp rỗng, sau đó nhập một câu trả lời và nộp | Chỉ sau lượt nộp hợp lệ mới hiện đáp án, câu đã nhập vẫn còn |
| T10 | Nộp câu đúng và câu thiếu ý, sửa kết quả một ý, làm lại, thử reset trước và sau khi chấm hết | Điểm khớp số ý đạt, lượt cũ còn, nút reset chỉ mở khi mọi câu đã có điểm, reset giữ bài cũ và ngày khác |
| T08 | So sánh bản PDF và dữ liệu bài, kiểm phản hồi tải đề | Trang nằm trong phạm vi PDF, ID duy nhất, thuật ngữ tham chiếu hợp lệ, ví dụ tính đúng và phản hồi tải đề chưa chứa đáp án |
| T11 | Mở slide ở từng mục, lật trang, toàn màn hình, tách cửa sổ riêng rồi bấm slide của mục khác, lướt bài khi bật và tắt **Theo bài đọc** | Đúng trang nguồn của mục, chỗ đang đọc không nhảy, cửa sổ riêng chuyển theo |
| T12 | Bôi đen vài câu, bấm Nghe, nhấn Esc giữa chừng, rồi nghe đến hết | Nghe được tiếng Việt, Esc dừng ngay và không đóng khung khác, đọc xong thanh tự tắt |
| T14 | Đổi Thủy, Hỏa, Mộc ở trang chủ rồi mở một bài và tải lại | Màu, logo, cảnh đầu trang đổi theo và được nhớ; nền luôn sáng kể cả khi máy ở chế độ tối; chữ đạt tương phản 4,5:1 |
| T13 | Lướt nhanh hết bài, rồi dừng lâu ở một mục và về lịch | Lướt nhanh không đổi màu, dừng lâu làm mục và ngày ấm lên, tải lại vẫn còn |
| T09 | Thêm một bài mới theo mẫu | Mở được qua danh mục, bài và ghi chú cũ vẫn đọc được |

Ở lượt đầu, tự động hóa kiểm dữ liệu nếu repo có lệnh kiểm hoặc cần tránh lỗi lặp lại khi thêm 27 ngày. Kiểm tương tác qua web để xác nhận hành vi thực tế. Khi báo hoàn thành, nêu rõ kiểm nào đã chạy và kết quả.
