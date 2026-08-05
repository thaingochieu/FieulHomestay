# Hướng dẫn Deploy lên Vercel + Turso

Dự án đã được refactor để hỗ trợ hoàn toàn môi trường serverless (Vercel/Netlify) bằng cách chuyển từ `better-sqlite3` (đồng bộ) sang `@libsql/client` (bất đồng bộ, hỗ trợ Turso).

## 1. Chuẩn bị Turso Database

1. Truy cập [Turso](https://turso.tech) và tạo tài khoản.
2. Cài đặt Turso CLI (tùy chọn) hoặc tạo database trực tiếp trên dashboard.
3. Tạo một database mới, ví dụ: `fieul-homestay`.
4. Lấy **Database URL** (dạng `libsql://<tên-db>.turso.io`).
5. Tạo **Auth Token** cho database này (Settings > Auth Tokens > Generate).

## 2. Cấu hình Vercel

1. Đẩy code lên GitHub/GitLab/Bitbucket.
2. Truy cập [Vercel](https://vercel.com) và tạo Project mới từ repository.
3. Trong phần **Environment Variables**, thêm các biến sau:
   - `JWT_SECRET`: Chuỗi ngẫu nhiên dài (ví dụ: `openssl rand -hex 32`)
   - `ADMIN_SEED_PASSWORD`: Mật khẩu admin mặc định
   - `TURSO_DATABASE_URL`: URL từ bước 1
   - `TURSO_AUTH_TOKEN`: Token từ bước 1
   - `CORS_ORIGIN`: Domain production của bạn (ví dụ: `https://fieul-homestay.vercel.app`)

4. Trong phần **Build & Development Settings**:
   - **Build Command**: `npm run vercel-build`
   - **Output Directory**: `public` (Vercel sẽ tự động serve static files từ đây)
   - **Install Command**: `npm install`

5. Nhấn **Deploy**.

## 3. Cấu trúc hoạt động trên Vercel

- `vercel.json` cấu hình để mọi request `/api/*` được chuyển đến `api/index.js` (Serverless Function).
- Các file tĩnh (`frontend/`, `admin/dist/`) được copy vào thư mục `public/` trong quá trình build nhờ script `scripts/copy-static.js`.
- Database initialization (`initDb()`) được thực hiện **lazy** (chỉ chạy khi có request đầu tiên) để tránh timeout trên cold start của serverless.

## 4. Local Development

Để chạy local với cấu hình giống production:

```bash
# 1. Copy file .env.example thành .env và điền thông tin Turso (hoặc để trống để dùng local SQLite)
cp .env.example .env

# 2. Nếu muốn dùng local SQLite thay vì Turso, chỉ cần bỏ trống TURSO_DATABASE_URL và TURSO_AUTH_TOKEN
# Hệ thống sẽ tự động fallback về file local.sqlite

# 3. Cài đặt dependencies
npm install

# 4. Build admin UI (nếu chưa có)
npm run build:admin

# 5. Chạy server
npm run dev
```

## 5. Lưu ý quan trọng

- **Không commit file `.env`** lên repository.
- Thư mục `public/` được thêm vào `.gitignore` vì nó chỉ được tạo ra trong quá trình build.
- Nếu bạn thay đổi schema database, hãy cập nhật `backend/db/init.js`. Turso sẽ tự động áp dụng `CREATE TABLE IF NOT EXISTS`.
- Để reset dữ liệu seed, bạn có thể xóa các bảng trong Turso dashboard hoặc tạo database mới.
