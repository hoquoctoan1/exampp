# Ngày 9 — Hệ nhiều tác nhân và kết nối hệ thống

- **Nguồn** · `day09-multi-agent-mcp-a2a-v3.pdf`, 79 trang. Dẫn theo trình đọc PDF; chân slide đếm riêng.
- **Vấn đề trung tâm** · Khi tách một tác nhân thành nhiều vai, giữ luồng, quyền và dấu vết thế nào để dễ kiểm tra?
- **Tiên quyết** · RAG và MCP ở Ngày 7, kết hợp với chọn mức tự chủ và phục hồi Ngày 8. Câu chẩn đoán · Worker tra đơn timeout, worker lấy điều khoản trả đúng. Supervisor có thể trả phần nào?
- **Thứ tự** · Nhận diện điểm nghẽn → chọn mẫu → quyền ghi state → giao thức và hợp đồng → router → trace và kiểm lab.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `single-agent-limits` | 2–15 | Nêu dấu hiệu cần phân vai và chọn giới hạn cần giải quyết. | Đổi số agent trước khi biết điểm nghẽn. | Dùng ngân sách context 24.000 suy từ ví dụ trang 11 và sơ đồ trách nhiệm. | Chỉ ra bước nào có thể độc lập và phép đo để so với baseline. |
| `multi-agent-patterns` | 16–21 | Phân biệt pipeline, tranh biện, điều phối và phân cấp. | Nhầm hội tụ nhiều ý kiến với chuỗi không rẽ. | Theo mũi tên trang 19–20, áp vào bốn nhiệm vụ nhỏ. | Vẽ hướng dữ liệu và chọn mẫu theo phụ thuộc. |
| `supervisor-shared-state` | 22–29, 72 | Phân vai và gán quyền ghi state. | Nhiều worker ghi đè cùng trường hoặc supervisor tự làm hết. | Theo cây trang 23, dùng owner từng trường và kết quả đơn/điều khoản. | Nêu schema tối thiểu, mức quyền và trạng thái sau mỗi bước. |
| `mcp-discovery` | 30–37, 73 | Theo dõi khám phá rồi gọi một tool chỉ đọc. | Nhầm biết tool với quyền thực thi. | Đọc client → server → các khả năng và trace tools/list với tools/call. | Chỉ tên, schema, nơi kiểm quyền, dữ liệu trả lại. |
| `agent-message-contract` | 38–44 | Phác hợp đồng giao việc và chọn đồng bộ hay bất đồng bộ. | Coi schema nghiệp vụ minh họa là đặc tả A2A bắt buộc. | Tách task, context, expected_output, lọc dữ liệu và kiểm phản hồi. | Nêu các trường cần thiết và xử lý output sai schema. |
| `multi-agent-routing` | 45–52, 72 | Lần qua graph có nhánh và dừng, tránh gọi lặp. | Để cờ need_tool luôn bật hoặc ghi đè trace. | Đọc sơ đồ trang 49, mô phỏng router đánh dấu hoàn tất và chốt duyệt. | Ghi thứ tự nút, thay đổi state và lý do kết thúc. |
| `multi-agent-observability` | 53–62 | Lần lỗi từ trace, so chi phí và đường dự phòng. | Nhìn câu trả lời cuối rồi quy sai cho bước tổng hợp. | Đọc vòng trang 57; minh họa hai nhánh 400/600 ms, timeout và dữ liệu còn thiếu. | Ghi trace thất bại cùng phạm vi có thể trả lời. |
| `day09-lab` | 6, 63–79 | Vẽ blueprint có kết nối, trace và ca lỗi cục bộ. | Lẫn roadmap in trong slide với thứ tự tài liệu thực tế. | Dùng kỹ năng RAG Ngày 7 và điều phối Ngày 8 để tách 2–3 worker. | Nêu các tệp/đầu ra của lab và chứng minh đường đi ở một ca. |

## Thuật ngữ và phạm vi

- **Thuật ngữ** · Supervisor, worker, phân cấp, pipeline, tranh biện, state, message passing, MCP discovery, A2A, Agent Card, task, artifact, trust boundary, conditional edge, observability, timeout, partial failure.
- **Phạm vi** · Phải học trang 5–6, 9–12, 14–29, 31–44, 46–52, 54–62, 65–67 và 70–77. Các trang khác mở bài, chuyển phần hoặc đọc thêm.
- **Đối chiếu** · Roadmap trang 3 và mô tả artifact ở trang 8/29 thuộc bản trình tự trong slide. Bài này dùng nội dung Ngày 7–8 thực tế của repo. Trang 49 là sơ đồ khái quát: đọc mũi tên đúng hướng, rồi làm rõ điều kiện chạy đủ worker ở bản mô phỏng. Trace thực hành dùng các trường trang 55, giữ ngữ cảnh tóm tắt và nhật ký có kiểm phạm vi. Schema ba trường trang 41 là hợp đồng nghiệp vụ, còn giao thức A2A có cấu trúc riêng.
- **Mức xác minh** · Dùng kết quả giả lập để kiểm cách route, timeout và quyền. Chưa chạy kết nối sản xuất. Đối chiếu [kiến trúc MCP](https://modelcontextprotocol.io/docs/learn/architecture) và [khái niệm A2A](https://a2a-protocol.org/latest/topics/key-concepts/).
