# Plan refactor devfolio

Bản này thay cho prompt gốc ngày 25/12/2026. Chỗ nào khác prompt gốc thì theo bản này.

## Điểm đã sửa so với prompt gốc

| Prompt gốc | Bản sửa | Lý do |
| --- | --- | --- |
| Nền trắng đen, không lấy cam làm màu chủ đạo | Cam và trắng là màu chính, chữ trên nền cam luôn trắng, dùng một tông cam duy nhất | Yêu cầu mới |
| Pace là dự án đầu tiên | ACCESSTRADE Global dẫn đầu ở mọi phần, Pace đi song song và nhẹ hơn | ACCESSTRADE là việc chính |
| Nav và hero có Résumé, một file CV dùng chung | Bỏ file CV và mọi link CV; thay bằng Experience và LinkedIn | CV đã cũ |
| Chỉ kể Pace như một dự án | Experience có hai công ty: ACCESSTRADE Global (từ 06/2026) và Pace Training (từ 08/2026) | Đang làm song song |
| CodeMentor không ghi rõ bối cảnh | Ghi là đồ án tốt nghiệp, nhóm hai người | Không phải công ty |
| Chatly có trạng thái gửi, nhận, đọc | Chỉ có Sent và Read | Trong code, `DELIVERED` có trong enum nhưng chưa nơi nào gán |
| Aurora có demo | Không gắn link demo | Tên miền không còn phân giải |
| Chatly kiểm tra link | Chỉ gắn link mã nguồn | Trang đang báo bảo trì vì backend không phản hồi |
| Link repo cũ của CodeHub, NatureGrain, SoleStore, HuongBien | Đổi sang tên repo hiện tại | Repo đã đổi tên |
| SoleStore dùng logo lấy từ web khác | Dùng logo và ảnh chụp từ chính repo | Ảnh cũ không thuộc dự án |
| `npm ci --legacy-peer-deps` | `npm ci` | Gỡ thư viện thừa thì hết xung đột peer |
| Không commit | Commit từng phần nhỏ trên nhánh `refactor/portfolio`, không push | Yêu cầu mới |

## Bố cục

1. **Hero**: tên, chức danh, hai công ty đang làm, bàn làm việc 3D trên nền cam, bốn phím chọn dự án.
2. **Selected work**: ACCESSTRADE cùng hàng với Pace, rồi CodeMentor, Chatly, mỗi dự án một cách trình bày và một trang case study riêng.
3. **Lab**: bốn mô phỏng chạy cục bộ, có Step, Replay, Reset.
4. **Experience**: ACCESSTRADE Global, Pace Training, IUH.
5. **Skills and projects**: bảng công nghệ lọc trực tiếp danh sách toàn bộ dự án.
6. **Profile** và **Contact**.

## Nguồn ảnh

| Dự án | Nguồn |
| --- | --- |
| ACCESSTRADE | Trang chủ công khai accesstrade.global |
| Pace (Active Fox, Ikizen Grand, Pace Training) | Trang App Store công khai và pace.training |
| CodeMentor | Trang chủ và các màn hình trên codementor.cloud |
| Chatly, NatureGrain, HuongBien | Ảnh trong repo công khai của dự án |
| NexaTech, Aurora, CodeHub, SoleStore | Chạy frontend từ repo rồi chụp, không có dữ liệu backend |
| Devfolio | Chụp từ chính trang này |

## Tiêu chí xong

- `npm run lint:check`, `npm test`, `npm run build`, `npm run test:e2e` đều qua.
- Không tràn ngang ở 320, 390, 768, 1024, 1440, 1920 px.
- Tắt WebGL hoặc bật giảm chuyển động vẫn đọc và thao tác được toàn bộ.
- Mọi dự án có ảnh và logo thật, mọi link trả về trang đúng.
