# Thiết lập biểu mẫu báo cáo

1. Tạo Google Form có tên **ClubCompass – Báo cáo thông tin CLB chưa chính xác**.
2. Thêm ba câu bắt buộc là **Tên hoặc mã CLB** (trả lời ngắn), **Thông tin đang bị sai** và **Nội dung đề xuất chỉnh sửa** (đoạn văn). Thêm hai câu tùy chọn là **Nguồn xác minh** và **Ghi chú bổ sung**.
3. Trong cài đặt phản hồi, đặt thu email là **Không thu thập**. Khi chính sách tài khoản cho phép, dùng quyền người trả lời phù hợp với sinh viên tham gia thử nghiệm. Tắt chế độ giới hạn một phản hồi nếu muốn mở biểu mẫu mà không cần đăng nhập. Xuất bản biểu mẫu.
4. Sao chép liên kết dành cho người trả lời. Dùng URL trực tiếp kết thúc bằng `/viewform` nếu cần điền sẵn tên CLB.
5. Trong menu ba chấm, chọn **Pre-fill form**, nhập giá trị mẫu vào riêng trường CLB và lấy liên kết. Tìm khóa `entry.<dãy số>` có giá trị vừa nhập.
6. Đặt `VITE_REPORT_FORM_URL` bằng liên kết người trả lời và `VITE_REPORT_CLUB_ENTRY_ID` bằng khóa hoặc chỉ dãy số. URL rút gọn `forms.gle` mở biểu mẫu bình thường. Tính năng điền sẵn dùng URL trực tiếp của Google Forms.
7. Khởi động lại Vite khi chỉnh `.env.local`. Trên Vercel, cấu hình biến theo môi trường và deploy lại.
8. Từ một hồ sơ CLB, chọn **Báo cáo thông tin chưa chính xác** bằng trình duyệt riêng tư để xác nhận quyền truy cập. Kiểm tra tên CLB được điền đúng nếu đã bật tính năng.
9. Gửi phản hồi có nhãn **THỬ NGHIỆM**. Mở mục **Responses** của Google Forms và đối chiếu phản hồi, trường CLB và thời gian nhận.

Khi biến URL trống hoặc URL sai định dạng, giao diện hiển thị **Chức năng báo cáo đang được cấu hình**. Ứng dụng điền tên CLB qua URL và người dùng gửi phản hồi trên Google Forms.

[Trợ giúp Google · Xuất bản, chia sẻ và điền sẵn câu trả lời](https://support.google.com/docs/answer/2839588)
