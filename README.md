# TestFlow

Ứng dụng web quản lý ca kiểm thử và theo dõi kết quả kiểm thử hồi quy.
Bài tập lớn học phần Đồ án chuyên ngành CNPM – Trường Đại học Công nghệ Đông Á.
Sinh viên: Trần Đức Trường (20233802). GVHD: ThS. Mai Văn Linh.

Công nghệ: React + TypeScript (frontend), NestJS + Prisma (backend), PostgreSQL.

## Cài đặt và chạy

Chỉ cần cài Node.js 22 trở lên. Không cần cài PostgreSQL vì dự án dùng PostgreSQL nhúng.

Cách nhanh: bấm đúp `CHAY_TESTFLOW.bat` (hoặc chạy `npm start` trong thư mục này).
Lần đầu sẽ hơi lâu vì phải cài thư viện. Sau đó trình duyệt tự mở http://localhost:5173.
Muốn nạp lại dữ liệu mẫu từ đầu thì chạy `npm run start:seed`.

Chạy thủ công (3 cửa sổ):

```
cd backend   -> npm install, copy .env.example .env, npm run db:start
cd backend   -> npm run db:deploy, npm run db:seed, npm run start:dev
cd frontend  -> npm install, npm run dev
```

Tài liệu API (Swagger): http://localhost:3000/api/docs

## Tài khoản demo

- Admin: admin@testflow.local / Admin@123
- Tester: tester@testflow.local / Tester@123

## Kiểm thử

- `cd backend && npm test`: unit test
- `cd backend && npm run test:e2e`: kiểm thử API (cần CSDL đang chạy)
- `cd e2e && npm test`: kiểm thử giao diện bằng Playwright (cần chạy cả ứng dụng)
