# ClubCompass

ClubCompass là la bàn câu lạc bộ sinh viên của **Bチーム · かめチーム**, môn ITSS2 tại Đại học Bách khoa Hà Nội. Thông tin CLB thường nằm rải rác và khó đối chiếu. MVP giúp sinh viên tìm hiểu các cộng đồng theo cùng một cấu trúc, xác định mong muốn, kiểm tra điều kiện tham gia và chọn CLB để tìm hiểu tiếp.

## Chức năng

| Đường dẫn | Màn hình | Chức năng |
|---|---|---|
| `/` | Trang chủ | Tìm nhanh, duyệt tám lĩnh vực và khám phá theo nhu cầu |
| `/explore` | Danh mục | Tìm tiếng Việt có hoặc không dấu, lọc kết hợp qua URL, sắp xếp |
| `/clubs/:slug` | Hồ sơ | Hoạt động, các ban, lịch, chi phí, tuyển thành viên, ảnh/video, đánh giá, nguồn và báo cáo |
| `/orientation` | Khảo sát | 16 câu qua bốn chặng, câu tình huống, ma trận lịch, xem lại và tiếp tục từ tiến độ đã lưu |
| `/recommendations` | Đề xuất | Điểm theo ưu tiên, checklist, đề xuất chính, cân nhắc và khám phá thêm |
| `/compare` | So sánh | Chọn và thay 2–3 CLB, cuộn bảng trên di động, chỉ hiển thị khác biệt |

## Chạy trên máy

Cần Node.js 22.12 trở lên và npm. Các lệnh dưới đây chạy từ thư mục `frontend`.

```sh
npm ci
npm run dev
```

Mở http://localhost:5173. Trên Windows PowerShell, dùng `npm.cmd` nếu hệ thống chặn `npm.ps1`.

```sh
npm run typecheck
npm run lint
npm run test
npm run validate:data
npm run build
npm run preview
```

Kiểm thử trình duyệt dùng bản production trong `dist/`. Chạy `npx playwright install chromium` rồi chạy `npm run test:e2e`. Có thể chọn Chrome đã cài bằng biến môi trường `CLUBCOMPASS_BROWSER_CHANNEL=chrome`. Hai bộ cấu hình chạy ở kích thước máy tính và mô phỏng điện thoại.

## Kiến trúc

React, Vite, TypeScript, Tailwind CSS, các primitive shadcn/ui dùng Radix, Lucide, React Router, Sonner, Context API, Vitest và Playwright.

```text
src/
  components/       Layout, CLB cards, checklist, Button, Sheet
  contexts/         Khảo sát và so sánh lưu bằng localStorage
  data/             clubs.json, categories.json, questions.json, reviews.json
  pages/            Sáu màn hình chính
  services/         Danh mục, bộ lọc, matching, so sánh, đánh giá và báo cáo
  styles/           Kiểu trình bày theo nhóm màn hình
  types.ts          Kiểu dữ liệu dùng chung
  utils/            Tìm kiếm, định dạng và lưu trạng thái
public/images/      Ảnh minh họa cục bộ
scripts/           Kiểm tra cấu trúc dữ liệu
tests/             Kiểm thử logic và trình duyệt
docs/              Dữ liệu, matching, kiểm thử, demo và báo cáo
```

Services đọc dữ liệu JSON tập trung. Matching chạy trong trình duyệt. Context lưu câu trả lời, tiến độ, kết quả và mã CLB đã chọn trong localStorage. Khi mở lại, ứng dụng kiểm tra dữ liệu khảo sát và tính lại điểm theo danh mục hiện tại.

## Cập nhật hồ sơ và đánh giá

1. Thu thập và đối chiếu thông tin theo [mẫu CSV](docs/data-collection-template.csv) và [từ điển dữ liệu](docs/data-dictionary.md).
2. Cập nhật `src/data/clubs.json`, giữ `id` và `slug` ổn định để các liên kết và lượt chọn đã lưu còn hoạt động. Thêm URL, ngày và thuộc tính matching khi có căn cứ. Dùng `null` cho số liệu hoặc mốc thời gian chưa có.
3. Đưa vào `src/data/reviews.json` những đánh giá đã xác minh và có đồng ý công khai. Giữ hồ sơ xác minh, thông tin liên hệ và bản chưa đồng ý ở nơi lưu riêng của nhóm. Đặt đúng `clubId`, ngày, vai trò và rating nguyên từ 1–5. Service kiểm tra lại điều kiện trước khi đưa vào giao diện và tính điểm trung bình.
4. Chạy `npm run validate:data`, `npm run test` và `npm run build` trước khi triển khai.

10 hồ sơ đi kèm là dữ liệu minh họa. Ảnh hero được tạo bằng imagegen. Ảnh cover CLB là ảnh minh họa Unsplash lưu cục bộ. Đường dẫn gốc của từng ảnh cover được ghi trong gallery để nhóm có thể tra cứu. Có thể thay ảnh với `coverImageUrl` và `gallery`. [Ghi chú nguồn ảnh](docs/visual-assets.md)

## Báo cáo thông tin

Sao chép `.env.example` thành `.env.local`. Điền `VITE_REPORT_FORM_URL` và ID trường CLB nếu muốn điền sẵn. Khởi động lại Vite khi thay biến môi trường. Biến `VITE_*` được công khai trong bundle nên chỉ chứa cấu hình công khai. Xem [hướng dẫn Google Form](docs/google-form-setup.md).

## Triển khai Vercel

1. Đưa mã nguồn lên repository Git mà dự án Vercel được quyền đọc. Trong Vercel, tạo dự án và nhập repository đó.
2. Chọn framework **Vite**, **Root Directory** là `frontend`, build `npm run build` và output `dist`. Quy tắc chuyển đường dẫn SPA về `index.html` nằm trong `frontend/vercel.json`.
3. Nếu có Google Form, thêm hai biến `VITE_REPORT_*` trong **Settings → Environment Variables** cho môi trường dùng để thử hoặc phát hành. Deploy lại sau khi thêm hoặc sửa biến.
4. Mở URL phát hành, kiểm tra các màn hình, tải lại trực tiếp một hồ sơ, hoàn thành khảo sát, so sánh 2–3 CLB và thử bộ lọc trên điện thoại. Chạy thử báo cáo khi biểu mẫu thật đã sẵn sàng.

[Vercel · Vite và SPA routing](https://vercel.com/docs/frameworks/frontend/vite)

## Tài liệu

- [Quy tắc matching](docs/matching-rules.md)
- [Kết quả kiểm thử](docs/test-cases.md)
- [Kịch bản demo 5–7 phút](docs/demo-script.md)
- [Báo cáo bàn giao](docs/final-report.md)

## Nhóm và giới hạn

Bチーム gồm Ngô Thanh Thảo, Nguyễn Ngọc Sơn, Nguyễn Đức Thịnh và Nguyễn Minh Tiệp.

Ứng dụng sử dụng danh mục JSON cho Solution Interview. Dịch vụ Node.js trong `backend` kiểm tra kết nối PostgreSQL Neon và có cấu hình môi trường riêng. [Cấu hình backend và Neon](../README.md)

Các kết quả dựa trên hồ sơ và câu trả lời, với trạng thái riêng cho điều kiện chưa đủ thông tin. Dữ liệu CLB thật, đánh giá được thu thập, biểu mẫu Google thật và kiểm thử sau phát hành cần được bổ sung khi nhóm có nguồn và quyền truy cập. Đánh giá hai MVP là hoạt động của nhóm sau khi có cả hai sản phẩm.
