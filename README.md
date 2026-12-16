# exampp — học AI 28 ngày

Cần Node.js 24 trở lên. Không cần cài thêm thư viện.

```
npm start            # mở http://localhost:3000
npm run check        # kiểm dữ liệu mọi ngày trong content/
npm run check -- 1   # kiểm riêng Ngày 1
npm test             # kiểm tự động bằng dữ liệu giả
npm run setup:voice  # cài giọng đọc tiếng Việt, chỉ cần chạy một lần
```

Câu tự luận được chấm bằng Claude Code đã đăng nhập trên máy (bản cài riêng hoặc bản đi kèm extension VSCode). Mỗi lượt chấm gửi đề, đáp án mẫu và bài làm đến Claude và dùng hạn mức của tài khoản đó. Nếu máy để Claude ở chỗ khác, đặt biến `EXAMPP_CLAUDE` là đường dẫn tới tệp chạy.

Nút **Nghe** dùng [Piper](https://github.com/OHF-Voice/piper1-gpl) chạy ngay trên máy, chữ không được gửi ra ngoài. Lệnh cài cần Python 3.9 trở lên, tải khoảng 100 MB vào thư mục `tts/`. Giọng `vi_VN-vais1000-medium` lấy từ [piper-voices](https://huggingface.co/rhasspy/piper-voices), huấn luyện trên bộ VAIS-1000 (CC BY 4.0).

Soạn câu hỏi: `node tools/questions.js brief N`, viết `content/day-NN/questions.draft.json`, rồi `node tools/questions.js publish N`.

Thêm một ngày: đặt PDF vào `materials/`, đặt `teaching-plan.md`, `lesson.json`, `glossary.json` và `questions.json` vào `content/day-NN/`, chạy `npm run check -- N` rồi tải lại trang. Cấu trúc dữ liệu nằm trong [docs/content-contract.md](docs/content-contract.md).

Ghi chú và bài làm nằm trong `data/notes.db` trên máy và không được đưa vào git. Mỗi trình duyệt có dữ liệu riêng.
