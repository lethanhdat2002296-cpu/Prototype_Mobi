# Mục lục Prototype_Mobi

[Prototype Mobi](https://prototypemobi.vercel.app/) có hai trải nghiệm cho giáo viên và phụ huynh. Mở theo `?doc=<id>`. Tìm `const DOCS` trong [index.html](../index.html) để tra sprint, màn hình, thứ tự tài liệu và nhóm comment.

| Sprint | Task | ID mở trực tiếp | Ghi chú |
|---|---|---|---|
| 5 | BBA-145, 146, 148–151 | mobi-145, mobi-146, mobi-148, mobi-149, mobi-150, mobi-151 | [Trẻ, sinh hoạt và cổng](S5/README.md) |
| 6 | BBA-169, 181, 182 | mobi-pickup | [Người đưa đón](S6/BBA-169-181-182.md) |
| 6 | BBA-180 | mobi-180 | [Liên lạc](S6/BBA-180.md) |
| 7 | BBA-235 | mobi-235 | [Bản tin giáo viên](S7/BBA-235.md) |
| 7 | BBA-233 | mobi-233 | [GIRO phụ huynh](S7/BBA-233.md) |

## Chọn file cần đọc

- HTML chứa khung mô phỏng, điều hướng, S5, S6, Panel US, review và xuất HTML. [Bản độc lập](../BBA_Mobile_148_151_Prototype.html) phải khớp bản chính.
- S7 dùng [mobile.js](../sprint7/mobile.js), [mobile.css](../sprint7/mobile.css) và [media.js](../sprint7/media.js). Mỗi task có nguồn FRS riêng.
- [API phản hồi](../api/feedback.js) xử lý [dữ liệu review](../review-feedback.json). Khi có giao việc theo comment, lấy phiên bản mới nhất trước khi sửa. Phân biệt ghim trên prototype với góp ý trong tài liệu và trạng thái hoàn thành.
- [Quy tắc chung](BUSINESS_RULES.md) · [Mapping](DATA_MAPPING.md) · [Kiểm thử và Git](DEPLOYMENT.md).

Mốc đối chiếu ban đầu là commit `8d429f2`. Chỉ ghi sprint có trong DOCS. BBA-209 của Web không thuộc danh sách màn Mobi này.
