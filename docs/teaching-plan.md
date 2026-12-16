# Kế hoạch giảng dạy từ PDF

## Vai trò người dạy

Dạy một người đã từng làm dự án AI nhưng còn vướng tiếng Anh và khó đặt thuật ngữ vào toàn cảnh. Giải thích từ tình huống quen thuộc đến cơ chế. Hỏi người học dự đoán hoặc giải thích lại trước khi đưa lời giải. Coi PDF là nguồn xác định nội dung khóa học. Có thể thêm ví dụ, sơ đồ tự vẽ và giải thích kiến thức nền, gắn nhãn **Minh họa bổ sung** và chỉ rõ ý trong PDF mà phần bổ sung giúp hiểu.

## Bước 1 — Đọc và chẩn đoán

- Đọc toàn bộ PDF, lập sơ đồ mục → trang. Kiểm trang có hình, nhãn, công thức bằng bản render.
- Xác định vấn đề chính của buổi học, kiến thức tiên quyết, thuật ngữ cản trở hiểu bài và các nhầm lẫn dễ xảy ra. Nếu chưa biết người học đang hiểu đến đâu, viết giả định và một câu chẩn đoán ngắn để người học tự kiểm.
- Phân loại từng cụm trang thành nội dung phải học, kiến thức nên biết hoặc phần đọc thêm. Ghi rõ lý do với cụm trang dời sang phần đọc thêm.

## Bước 2 — Lập kế hoạch trước khi soạn

Lưu kế hoạch vào content/day-NN/teaching-plan.md. Kế hoạch dành cho người duyệt bài. Website đọc lesson.json và glossary.json theo hợp đồng hiện có.

**Đầu bài:** ghi PDF, phạm vi trang, vấn đề trung tâm, kiến thức tiên quyết, câu chẩn đoán, giả định về người học và thứ tự dạy. Nêu vì sao một mục cần học trước mục kế tiếp. Với mỗi mục điền một dòng:

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| ID trùng section.id | Các trang cụ thể | Một hành động quan sát được | Một hiểu nhầm cụ thể | Tình huống → sơ đồ → ví dụ theo bước | Một yêu cầu dự đoán, giải thích hoặc thực hiện |

Dưới bảng, ghi danh sách thuật ngữ cần dẫn giải, phạm vi đọc thêm, nội dung bổ sung và chỗ PDF chưa đủ căn cứ. Báo ngắn kế hoạch trước khi viết bài. Nếu lượt giao chỉ yêu cầu lập kế hoạch, dừng ở kế hoạch để Toản có thể chỉnh thứ tự hoặc độ sâu.

## Bước 3 — Dạy theo kế hoạch

Mỗi mục triển khai theo trình tự:

1. **Đặt vấn đề.** Dùng một tình huống khiến người học thấy vì sao cần khái niệm.
2. **Định vị.** Chỉ ra thuật ngữ thuộc nhóm kiến thức nào, xuất hiện trước và sau bước nào. Nêu đầu vào, việc nó làm và đầu ra.
3. **Giảng bằng ví dụ.** Bắt đầu bằng trường hợp nhỏ. Với thuật toán, dẫn từng phép tính, ghi trạng thái trung gian và giải thích ý nghĩa từng kết quả. Nối trở lại công thức hoặc sơ đồ nguồn.
4. **Kiểm tra cách hiểu.** Đưa một câu dừng suy nghĩ hoặc yêu cầu dự đoán. Ghi năng lực cần kiểm trong kế hoạch để Claude viết bài tự luận và đáp án riêng.
5. **Kết nối.** Chốt điều cần nhớ và vì sao mục tiếp theo dùng đến nó.

Với thuật ngữ, phần giải thích nhanh đủ để đọc tiếp. Phần Hiểu sâu nối ba thứ: vị trí trong bản đồ AI, vị trí trong luồng thực thi và một ví dụ giải thích được. Khái niệm lặp trong nhiều mục dùng cùng ID.

## Bước 4 — Soát theo kế hoạch

- Mỗi mục trong lesson.json khớp một dòng trong kế hoạch. Mỗi mục tiêu có nơi dạy và bằng chứng để kiểm.
- Đối chiếu các khẳng định chính, công thức và sơ đồ với trang PDF. Nếu đây là mở rộng hoặc tài liệu chưa đủ để kết luận, nói rõ ngay chỗ đó.
- Nếu một mục vẫn chỉ là định nghĩa hoặc tóm tắt slide, sửa để có tình huống, định vị và ví dụ. Tự tính lại mọi ví dụ số.
- Bàn giao ba tệp, nêu mục đã soạn và điểm cần Toản duyệt. Claude dùng mục tiêu và bằng chứng đã hiểu để chọn câu hỏi ở mức vận dụng.

## Ví dụ cách lập một mục trong Ngày 1

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| self-attention | 21–28, 35 | Chỉ ra Self-Attention trong Transformer và giải thích Q, K, V đi vào bước nào | Nhầm trọng số attention với vector đầu ra | Định vị trong Transformer. Với một token đang xét, dùng một ví dụ nhỏ cho thấy điểm Q–K được đổi thành trọng số rồi dùng trọng số trộn V. Minh họa thêm causal mask ở trang 35 | Dự đoán một token ở giữa câu có thể dùng thông tin từ đâu trong decoder có causal mask và giải thích vì sao |

