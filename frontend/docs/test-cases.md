# Kết quả kiểm thử ClubCompass

Kiểm thử trong workspace Windows với Node.js 22, dữ liệu demo và Chrome. Bộ trình duyệt chạy trực tiếp trên bản production Vite Preview. Cấu hình desktop dùng viewport máy tính, cấu hình mobile mô phỏng Pixel 7.

| ID | Chức năng | Đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|---|
| T01 | TypeScript | `npm run typecheck` | Kiểm tra kiểu chạy thành công | Mã thoát 0 | Đạt |
| T02 | ESLint | `npm run lint` | Không có lỗi hoặc cảnh báo ESLint | Mã thoát 0 | Đạt |
| T03 | Dữ liệu | `npm run validate:data` | Mã, slug, enum, tham chiếu, URL, ngày, media và tags hợp lệ | 10 CLB, 8 lĩnh vực, 16 câu hỏi, 0 đánh giá | Đạt |
| T04 | Vitest | `npm run test` | Tất cả test logic chạy qua | 41/41, 4 tệp | Đạt |
| T05 | Tìm kiếm, lọc, sắp xếp | Có dấu, không dấu, viết tắt, lĩnh vực, lịch ngày/buổi, phí, cam kết, dữ liệu thiếu | Kết quả đúng điều kiện, dữ liệu thiếu xếp cuối | Các ca trong `tests/unit/search.test.ts` chạy qua | Đạt |
| T06 | Matching | Hồ sơ công nghệ, ngoại ngữ và kết bạn, nhiều lĩnh vực, ưu tiên, ngân sách, giờ, lịch, người mới, dữ liệu thiếu, hòa điểm | Điểm xác định, giải thích từ hồ sơ, giới hạn và xung đột được giữ nguyên | 23/23 ca matching, gồm công thức 89,5 và lịch theo cặp | Đạt |
| T07 | Phục hồi khảo sát | Dữ liệu lệch phiên bản, câu trả lời lỗi hoặc loại trừ | Khôi phục tiến độ hợp lệ, tính lại kết quả khi đủ dữ liệu | Test phục hồi, giới hạn, loại trừ và kiểm tra câu bắt buộc chạy qua | Đạt |
| T08 | So sánh | Mã trùng hoặc sai, số lượng 1–3, lựa chọn thứ tư, phí 0 và giá trị thiếu | Lựa chọn hợp lệ, hàng chỉ khác biệt giữ dữ liệu thiếu | Các ca trong `tests/unit/comparison.test.ts` chạy qua | Đạt |
| T09 | Đánh giá | Test fixture có đánh giá thiếu xác minh, thiếu consent, ngày hoặc điểm sai | Chỉ dữ liệu đủ điều kiện được tổng hợp | Test lọc, tổng hợp, sắp theo ngày và hồ sơ không có đánh giá chạy qua | Đạt |
| T10 | Báo cáo | URL trống, sai miền, URL chỉnh sửa, URL trực tiếp có entry, URL rút gọn | Có thông báo khi thiếu cấu hình, đúng cú pháp điền sẵn khi có entry | URL và trạng thái dự phòng được kiểm tra bằng test logic và Chrome | Đạt |
| T11 | Build | `npm run build` | Sinh bản phát hành trong `dist` | Vite build thành công | Đạt |
| T12 | Luồng danh mục → so sánh | Chrome, desktop và mobile | Tìm, lọc, mở hồ sơ, tải lại, chọn/thay/bỏ CLB, bật khác biệt | Cả hai cấu hình chạy qua, bảng mobile cuộn ngang | Đạt |
| T13 | Luồng khảo sát → kết quả | Chrome, desktop và mobile | Lỗi bắt buộc, giới hạn, lịch, giữ tiến độ, tính và tính lại, checklist, xem hồ sơ, so sánh và đặt lại | Cả hai cấu hình chạy qua | Đạt |
| T14 | Luồng hồ sơ → báo cáo | Chrome, desktop và mobile | Nhãn minh họa, trạng thái đánh giá và nguồn thiếu, báo cáo chưa cấu hình, route sai | Cả hai cấu hình chạy qua | Đạt |
| T15 | Gửi Google Form thật | Cần URL người trả lời và quyền kiểm tra phản hồi | Gửi nhận thành công, tên CLB đúng | Chưa có URL biểu mẫu | Chưa thể xác minh |
| T16 | Production Vercel | Cần quyền tài khoản và dự án | Kiểm tra URL phát hành, deep link, refresh và các luồng | Bản build local đã kiểm tra. Chưa có bản Vercel để kiểm tra. | Chưa thể xác minh |
| T17 | Dữ liệu ngoài đời và A/B | Dữ liệu, consent, xác minh và hai MVP | Xác nhận thông tin CLB và đánh giá với nguồn gốc, đánh giá hai MVP | Môi trường hiện tại dùng dữ liệu minh họa. Nhóm cần thực hiện khi có đầu vào. | Chưa thực hiện |

## Chạy lại

Chạy từ thư mục `frontend`.

```sh
npm run typecheck
npm run lint
npm run test
npm run validate:data
npm run build
npx playwright install chromium
npm run test:e2e
```

Để dùng bản Chrome sẵn có, đặt `CLUBCOMPASS_BROWSER_CHANNEL=chrome` trước lệnh Playwright. Bộ trình duyệt dùng cổng 4177 và mặc định khởi tạo Vite Preview. Trong phiên kiểm thử Windows này, sáu lượt chạy cuối dùng bản Preview đã khởi động để tránh kẹt ở bước dừng tiến trình Playwright. Có thể chạy lại theo cách đó bằng npm run preview -- --host 127.0.0.1 --port 4177 và đặt CLUBCOMPASS_REUSE_PREVIEW=1 khi chạy npm run test:e2e.
