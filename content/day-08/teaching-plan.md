# Ngày 8 — Từ quy trình đến tác nhân

- **Nguồn** · `day08-cohort5-slide-H210.pdf`, 71 trang, dẫn theo số trang PDF.
- **Vấn đề trung tâm** · Ai kiểm soát bước tiếp theo và đâu là mức tự chủ thấp nhất vượt được cổng đo?
- **Tiên quyết** · Biết các mẫu workflow, vòng ReAct, trạng thái và công cụ. Chẩn đoán · Nếu tác vụ dừng ngay sau khi công cụ báo hoàn tiền thành công nhưng nhật ký chưa ghi, lần chạy tiếp nên làm gì?
- **Thứ tự** · Mức quyền → mẫu có đường cố định → đo lặp → khôi phục và idempotency → phối hợp → điểm chặn và thử nghiệm.

| ID mục | Trang PDF | Sau mục này Toản tự làm được gì? | Điểm dễ mắc | Cách dạy và minh họa | Bằng chứng đã hiểu |
| --- | --- | --- | --- | --- | --- |
| `autonomy-levels` | 3–14, 67–70 | Phân loại theo người chọn bước tiếp theo. | Nhầm dùng nhiều lần LLM với agent chủ động. | Đọc các cột của trang 8, tính lỗi cộng dồn và số phần lịch sử đọc lại. | Chỉ ra code, model và người quyết định tại từng bước. |
| `deterministic-workflow` | 15–26 | Dùng năm mẫu workflow với state, step, edge và gate. | Nhầm việc model chọn nhánh hữu hạn với tự do chọn luồng. | Đọc trang 16–22 rồi phân 8 xu minh họa cho tác vụ. | Dự đoán đường đi của ca vượt ngưỡng và tính tổng xu. |
| `repeated-reliability` | 27–36 | Tính tỷ lệ từng lần, ít nhất một lần và đúng mọi lần. | Dùng số trung bình để bảo đảm từng người sẽ nhận kết quả đúng. | So pass@k và pass^k, tính 0,9^8 và đọc đường liền/chấm của nguồn. | Điền quyết định có số lần chạy, chi phí và điều kiện xét lại. |
| `durable-workflow` | 37–48 | Mô phỏng replay và chặn tác dụng phụ bị ghi hai lần. | Cho rằng checkpoint bảo đảm hành động xảy ra đúng một lần. | Chạy tay ba thời điểm crash trên sổ giả lập rồi thêm khóa ổn định. | Đếm hành động và nêu ai bảo đảm idempotency. |
| `multi-agent-coordination` | 49–63 | Chia việc đọc, thiết kế brief/result và giữ một nơi ghi. | Cho rằng có nhiều worker thì mọi tác vụ tốt hơn. | Đọc sơ đồ bốn kiểu phối hợp và vẽ agent chính → investigator; so agent-as-tool với bàn giao. | Viết brief bốn mục và chỉ ra dữ kiện cần gửi về. |
| `autonomy-lab` | 64–71 | Đặt policy và chạy đối chứng theo cấu hình Lab 8. | Lấy phê duyệt từ lời model hoặc gọi bốn cấu hình lab là bốn mức trùng nhau. | Đọc agent → policy engine → tool, tách bốn cấu hình thử và diễn giải cổng đo. | Vẽ nhánh từ chối khi chưa có phê duyệt; tính số lượt báo cáo. |

## Thuật ngữ và phạm vi

- **Thuật ngữ** · Autonomy, control flow, workflow, state, node, gate, chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer, harness, pass@k, pass^k, activity, checkpoint, replay, idempotency key, investigator, handoff, brief, policy engine.
- **Phạm vi** · Phải học trang 7–22, 25–36, 39–47, 51–69. Nên biết ca minh họa 23–24, 50 và 62, và công cụ trang 48. Đọc thêm trang 28, 30, 38, 53–54, 58, 64 và 71 theo bối cảnh mà nguồn nêu, chưa kiểm các báo cáo vận hành bên ngoài. Các trang còn lại mở đầu hoặc chuyển phần.
- **Đối chiếu** · Các tỷ lệ 0,95^n và 0,9^8 giả định độc lập. Bốn cấu hình Lab 8 ở trang 66 là workflow, một agent, agent chính với investigator và swarm. Trình bày hoàn tiền bằng mô phỏng khôi phục và kiểm quyền, không dùng hệ thống thanh toán thật. Kết hợp checkpoint với khóa chống trùng còn phụ thuộc nhà thực thi, tham số và phạm vi hiệu lực của khóa.
