# Báo cáo bàn giao ClubCompass

**Bチーム · かめチーム · ITSS2 · Đại học Bách khoa Hà Nội**

## 1. Tổng quan

ClubCompass là MVP giúp sinh viên khám phá cộng đồng, đối chiếu hoạt động và điều kiện tham gia, rồi chọn CLB để tìm hiểu sâu hơn. Hai điểm bắt đầu là danh mục và bài khảo sát định hướng.

## 2. Các chức năng

Sáu màn hình chính gồm trang chủ, danh mục, hồ sơ CLB, khảo sát, kết quả và so sánh. Danh mục có tìm kiếm không phân biệt dấu, bộ lọc kết hợp, sắp xếp và URL chia sẻ được. Hồ sơ có hoạt động, các ban, chi phí, lịch, tuyển thành viên, gallery, đánh giá và nguồn. Bảng so sánh chọn 2–3 CLB, thay và bỏ chọn, giữ lựa chọn qua lần tải lại, và có chế độ chỉ khác biệt. Nút báo cáo mở Google Forms khi có cấu hình.

## 3. Cấu trúc thực tế

Repository gồm `frontend` và `backend`. Trong `frontend`, `src/pages` chứa các màn hình, `src/components` chứa giao diện dùng chung, `src/services` xử lý nghiệp vụ, `src/data` chứa JSON, `src/contexts` quản lý trạng thái, `src/styles` và `src/index.css` định nghĩa giao diện. Ảnh nằm trong `public/images`, trình kiểm tra dữ liệu trong `scripts`, kiểm thử trong `tests` và tài liệu trong `docs`. `backend` chứa dịch vụ Node.js để kiểm tra kết nối với PostgreSQL Neon.

## 4. Công nghệ

React, Vite, TypeScript, Tailwind CSS, các primitive shadcn/ui với Radix, Lucide React, React Router, Sonner, React Hooks và Context API. Kiểm thử bằng Vitest và Playwright.

## 5. Tổ chức dữ liệu

Bộ dữ liệu có 10 hồ sơ minh họa, tám lĩnh vực, 16 câu hỏi và danh sách đánh giá rỗng. Hồ sơ sử dụng mã và slug ổn định, trường không biết dùng `null` hoặc mảng rỗng. Ảnh cover minh họa được ghi nguồn riêng trong gallery. Trình kiểm tra xác thực cấu trúc, enum, URL, tham chiếu và tags. [Từ điển dữ liệu](data-dictionary.md)

## 6. Khảo sát định hướng

Có bốn chặng, mỗi chặng bốn câu. Câu tình huống dùng lựa chọn một đáp án. Người dùng có thể chọn nhiều mục trong giới hạn hoặc dùng đáp án loại trừ. Ma trận lưu từng cặp ngày và buổi. Tiến độ, câu trả lời và kết quả lưu trong trình duyệt. Người dùng có thể xem lại, sửa câu trả lời, tính lại hoặc xác nhận xóa tiến độ.

## 7. Hoạt động của matching

Điểm mong muốn dùng sở thích, mục tiêu và trải nghiệm. Điểm điều kiện dùng lịch, thời gian, chi phí và cam kết. Q15 điều chỉnh trọng số. Phần thiếu dữ liệu được bỏ và phần còn lại được chuẩn hóa. Điểm tổng đi cùng checklist, lý do phù hợp, cảnh báo và thông tin còn thiếu. Q14 và Q16 điều chỉnh cách tổ chức đề xuất. [Công thức và ánh xạ câu hỏi](matching-rules.md)

## 8. Ví dụ tính điểm

Với bốn điểm 80, 90, 70 và 100, sinh viên ưu tiên điều kiện nhận điểm `80 × 0,20 + 90 × 0,20 + 70 × 0,15 + 100 × 0,45 = 89,5`. Giao diện hiển thị **90%**. Test logic kiểm tra phép tính này.

## 9. File chính

| File | Nội dung |
|---|---|
| [src/App.tsx](../src/App.tsx) | Routing và providers |
| [src/data/clubs.json](../src/data/clubs.json) | Hồ sơ CLB |
| [src/data/questions.json](../src/data/questions.json) | Câu hỏi và lựa chọn |
| [src/services/recommendation.service.ts](../src/services/recommendation.service.ts) | Matching, trạng thái tham gia và xếp hạng |
| [src/services/club.service.ts](../src/services/club.service.ts) | Tìm kiếm, lọc, sắp xếp |
| [src/pages/ComparisonPage.tsx](../src/pages/ComparisonPage.tsx) | Bảng so sánh |
| [scripts/validate-data.ts](../scripts/validate-data.ts) | Kiểm tra cấu trúc |
| [vercel.json](../vercel.json) | Build và routing production |

## 10. Kiểm thử

Xem [bảng kết quả kiểm thử thực tế](test-cases.md) để biết lệnh đã chạy và phạm vi kiểm chứng. Browser test chạy trên bản build production, với cấu hình desktop và mô phỏng điện thoại.

## 11. Chạy local

Trong thư mục `frontend`, chạy `npm ci`, sau đó `npm run dev` và mở địa chỉ Vite in ra. Trong môi trường bàn giao, ClubCompass dùng cổng 5176 do cổng mặc định 5173 đã được ứng dụng khác sử dụng.

## 12. Cập nhật hồ sơ CLB

Thu thập dữ liệu theo [mẫu CSV](data-collection-template.csv), xác minh nguồn, sửa `src/data/clubs.json`, sau đó chạy validate, test và build.

## 13. Cập nhật đánh giá

Chỉ thêm nhận xét vào `src/data/reviews.json` khi đã xác minh tư cách thành viên và đã có đồng ý công khai. Điền đúng mã CLB, ngày, vai trò, tên, nhận xét và rating. Giữ chứng từ xác minh ở nơi lưu riêng của nhóm.

## 14. Google Form

Cấu hình `VITE_REPORT_FORM_URL` và tùy chọn `VITE_REPORT_CLUB_ENTRY_ID`. Form dành cho người trả lời và dữ liệu gửi thật cần được xác nhận khi có biểu mẫu. [Hướng dẫn](google-form-setup.md)

## 15. Triển khai

Nhập repository vào Vercel và chọn framework Vite, **Root Directory** là `frontend`, build `npm run build` và đầu ra `dist`. Xem các bước cấu hình biến môi trường và kiểm tra từ URL phát hành trong [README](../README.md).

## 16. Giới hạn

Hồ sơ và ảnh hiện tại phục vụ demo. Điểm phản ánh dữ liệu hồ sơ và khai báo của sinh viên. Chưa biết lịch, phí hoặc yêu cầu thực tế dẫn đến trạng thái cần tìm hiểu. Câu trả lời khảo sát nằm trong bộ nhớ cục bộ của trình duyệt. Dữ liệu danh mục hiện được đọc từ JSON. Phạm vi kiểm thử mobile là mô phỏng trình duyệt.

## 17. Công việc phụ thuộc nguồn hoặc quyền truy cập

Cần dữ liệu CLB và đánh giá do nhóm thu thập để thay hồ sơ demo. Chưa có URL Google Forms thật để gửi và đối chiếu phản hồi. Chưa có kết nối tài khoản/dự án Vercel để phát hành và kiểm tra URL production. Phỏng vấn Solution Interview và đánh giá A/B là các hoạt động của nhóm.

## 18. Khác biệt với ClubMatch

Theo đặc tả, ClubMatch của Aチーム tập trung vào phân tích bản thân. ClubCompass của Bチーム tập trung vào duyệt danh mục, xác định mục tiêu, kiểm tra điều kiện thực tế và so sánh các lựa chọn. Các điểm nhận diện là danh mục theo phong cách cẩm nang đời sống sinh viên, khảo sát bốn chặng, ma trận lịch, trọng số theo ưu tiên và Match Checklist. Đây là đối chiếu định hướng từ đề bài. Việc đánh giá hai bản MVP trong task No.16 cần cả hai nhóm cung cấp sản phẩm và cùng kiểm chứng.
