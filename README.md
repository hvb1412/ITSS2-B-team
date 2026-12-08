# ClubCompass · ITSS2-B-team

| Thư mục | Nội dung |
|---|---|
| [`frontend/`](frontend/) | Website React/Vite, dữ liệu demo, kiểm thử và cấu hình Vercel |
| [`backend/`](backend/) | Dịch vụ Node.js và cấu hình kết nối PostgreSQL Neon |

## Chạy frontend

Từ thư mục `ITSS2-B-team`, dùng Node.js 22.12 trở lên.

```sh
cd frontend
npm ci
npm run dev
```

Mở URL Vite in ra. Trên Windows PowerShell, dùng `npm.cmd` nếu chính sách hệ thống chặn `npm.ps1`. Danh mục hiện lấy dữ liệu JSON trong frontend nên có thể demo ngay khi chưa cấu hình Neon. [Tài liệu frontend](frontend/README.md)

## Cấu hình PostgreSQL Neon

Mở `backend/.env` và dán chuỗi kết nối lấy từ mục **Connect** trong Neon vào `DATABASE_URL`. Nếu clone mới, tạo `backend/.env` từ [`.env.example`](backend/.env.example). Giữ nguyên tham số TLS trong URL Neon. Git bỏ qua tệp `.env` thật. [Hướng dẫn kết nối Neon](https://neon.com/docs/connect/connect-from-any-app)

```dotenv
PORT=3001
DATABASE_URL=
```

Trong một terminal mở ở `ITSS2-B-team`:

```sh
cd backend
npm ci
npm run db:check
npm run dev
```

`db:check` chạy `SELECT 1` và trả trạng thái `connected` khi kết nối được. Backend local có hai đường dẫn là `http://127.0.0.1:3001/health` để kiểm tra tiến trình và `http://127.0.0.1:3001/health/db` để kiểm tra PostgreSQL. Khởi động lại backend sau khi thay `.env`.

## Triển khai frontend

Trong dự án Vercel, chọn **Root Directory** là `frontend`. Cấu hình build và SPA routing nằm trong [`frontend/vercel.json`](frontend/vercel.json). [Thiết lập Root Directory trên Vercel](https://vercel.com/docs/monorepos)
