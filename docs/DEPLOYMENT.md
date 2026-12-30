# Git và phát hành Mobi

[Prototype_Mobi](https://github.com/lethanhdat2002296-cpu/Prototype_Mobi) · Nhánh main · Vercel prototypemobi · [Ứng dụng](https://prototypemobi.vercel.app/)

1. Kiểm tra `git remote get-url origin`, `git status -sb` và commit mới trên remote. Giữ nguyên thay đổi ngoài phạm vi, đặc biệt là phản hồi mới.
2. Chạy test theo bảng dưới. Khi phát hành code, chạy `node --test tests/*.test.js` rồi kiểm tra màn hình điện thoại và role tương ứng.
3. Trước khi push, kiểm tra `git diff --cached --stat` và `git diff --cached --check`. Khi được yêu cầu gom đợt, giữ code ở local cho tới đợt phát hành.
4. Vercel bỏ qua build khi mọi thay đổi từ lần deploy thành công gần nhất chỉ nằm trong file Markdown hoặc review-feedback.json (`ignoreCommand` trong [vercel.json](../vercel.json), tối đa 256 ký tự). Vẫn dùng tiền tố `[docs only] ` cho đợt chỉ có tài liệu để dễ nhận biết. Build bị bỏ qua vẫn tính vào giới hạn 100 deployment mỗi ngày của Vercel Hobby, nên gom commit và tránh đẩy liên tiếp.
5. Xác minh SHA trên Git và trạng thái Vercel. Với code, kiểm tra đúng bản production và đường dẫn tương ứng. Với tài liệu, kiểm tra production giữ bản trước.

| Thay đổi | Test |
|---|---|
| Hai bản HTML, Communication | [communication.test.js](../tests/communication.test.js) |
| Bản tin, GIRO | [sprint7.test.js](../tests/sprint7.test.js) |
| Bình luận tài liệu | [comment-review.test.js](../tests/comment-review.test.js) |
| Ghim, trạng thái review | [prototype-review.test.js](../tests/prototype-review.test.js) |

Khi thử cục bộ bằng máy chủ tĩnh, các rewrite của Vercel có thể không chạy. Kiểm tra tải tài nguyên /s7-app/ trước khi kết luận lỗi giao diện. Không lưu token hoặc dữ liệu thật trong Git.
