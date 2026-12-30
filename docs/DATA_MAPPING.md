# Dữ liệu và liên kết Web – Mobi

| Phạm vi | Khóa hoặc nguồn |
|---|---|
| Điều hướng | bba-sprint, bba-mobi-doc:<sprint>, bba-selected-child, bba-parent-tab |
| Người đưa đón | s6-pickup-v1 |
| Cài đặt liên lạc | s6-comms-settings-v1 |
| Bản tin | bba-s7-posts-v1 |
| Activity và album theo lớp của app | bba-s7-app-class-v1 |
| Checklist Template của Web (chỉ đọc) | bba114-checklists-v03-demo |
| Tệp ảnh và video | IndexedDB bba-s7-media |
| Thông báo gửi trả | bba-s7-notices-v1 |
| Tên người review | bba-review-name |
| Ghim và bình luận | [review-feedback.json](../review-feedback.json) qua [API](../api/feedback.js) |

## Chọn môi trường tái hiện

Mở trực tiếp tại [Mobi](https://prototypemobi.vercel.app/) hoặc mở [Parents App qua Web](https://prototypeweb-six.vercel.app/parents.html). Hai địa chỉ có origin khác nhau. Dù tên khóa giống nhau, localStorage và IndexedDB vẫn tách biệt. Khi thử luồng Web duyệt bài rồi Mobi nhận thông báo, mở cả hai trên tên miền Web, cùng hồ sơ trình duyệt.

[vercel.json](../vercel.json) định tuyến /s7-app/ về sprint7 của Mobi. /s7-web/, /sprint6/ và /language.js trỏ sang tài nguyên Web. Đường dẫn /parents.html dùng /mobile-feedback để gửi góp ý về Mobi. Khi mở trực tiếp từ index.html, kiểm tra /api/feedback.

## Dấu hiệu cần kiểm tra

- Thiếu ảnh dù còn bài đăng có thể do thiếu tệp trong IndexedDB. Kiểm tra đúng origin trước.
- Bản mẫu giữa hai repo có thể khác. Từ 30/12/2026, [media.js](../sprint7/media.js) giống bản Web (K1 · Sunflowers, K2 · Blossoms, N2 · Sunbeams). Bài đã lưu với tên K2 · Daisies được đọc thành K2 · Blossoms. Soát danh sách lớp và trẻ của cả hai trước khi kết luận lỗi quyền.
- Khi sửa dữ liệu mẫu, giữ khóa và bản ghi người dùng đã tạo. Thử cả dữ liệu ban đầu và dữ liệu lưu từ bản trước.
