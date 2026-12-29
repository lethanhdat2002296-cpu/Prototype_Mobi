# Quy tắc liên màn hình

| Tình huống | Điều cần đối chiếu |
|---|---|
| Phụ huynh chuyển trẻ | Tải đúng hồ sơ, lớp, liên hệ, quyền ảnh và nội dung liên quan. Không để dữ liệu trẻ trước xuất hiện khi chuyển. |
| Giáo viên thao tác | Lớp được phân công quyết định danh sách trẻ. Soát lại quyền và đồng ý hình ảnh tại thời điểm gửi. |
| Xác minh người đón | Phân biệt liên hệ phụ huynh với quyền đón trẻ. Kiểm tra đúng trẻ và trạng thái đã duyệt. |
| Tải ảnh | Kiểm tra quyền tải trước khi xử lý PNG. Bật hình mờ không tự cấp quyền tải. |
| Thay đổi thông báo | Phân biệt nhận thông báo đẩy và đọc nội dung trong ứng dụng. Kiểm tra khoảng giờ yên lặng. |
| Trả bài cho giáo viên | Kiểm tra người đăng, lý do, lịch sử thay đổi và trạng thái sau khi gửi lại. |
| GIRO | Kiểm tra quốc gia, ủy quyền, hóa đơn và giao dịch đang xử lý. Thử thất bại, thử lại và chống thanh toán trùng. |

Dùng dữ liệu mô phỏng. Các kiểm tra giao diện không thay thế kiểm soát quyền và xử lý giao dịch thật trên máy chủ. Khi thay đổi rule, cập nhật ghi chú BBA và ca kiểm thử tương ứng.
