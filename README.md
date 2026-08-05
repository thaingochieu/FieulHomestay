# Nhà của Fieul — Website Homestay

Website nhiều trang (HTML/CSS/JS thuần ở frontend) + API backend Node.js/Express/SQLite + Admin UI (React/React-admin).

## Cấu trúc dự án

```
FieulHomestay/
├── backend/
│   ├── server.js            # Điểm khởi động, mount API + serve frontend/admin tĩnh
│   ├── db/
│   │   ├── init.js          # Tạo bảng SQLite nếu chưa có (gồm cả admin_users)
│   │   └── seed.js          # Dữ liệu mẫu (phòng, tour, đặc sản, tài khoản admin)
│   ├── routes/
│   │   ├── auth.js          # Đăng nhập admin (JWT)
│   │   ├── rooms.js / tours.js / products.js  # Public GET + CRUD (cần token)
│   │   ├── orders.js        # Tạo đơn (public) + danh sách/chi tiết/đổi trạng thái (cần token)
│   │   └── payments.js
│   ├── middleware/
│   │   └── requireAdmin.js  # Xác thực JWT cho các route quản trị
│   ├── services/
│   │   └── paymentProvider.js  # Module thanh toán — hiện đang MOCK
│   └── data/                # File fieul.db tự tạo khi chạy lần đầu (không commit)
├── admin/                    # Admin UI — React + Vite + React-admin
│   ├── src/ (App.jsx, authProvider.js, dataProvider.js, resources/)
│   └── dist/                 # Build production, được server serve tại /admin
└── frontend/                  # Website khách hàng — vanilla HTML/CSS/JS, KHÔNG đổi
    ├── index.html, rooms.html, tours.html, products.html, cart.html, contact.html
    ├── partials/
    └── assets/ (css/styles.css, js/*.js)
```

## Chạy thử

```bash
cd D:\Projects\FieulHomestay
npm install
npm start
```

- Website khách hàng: **http://localhost:5210**
- Admin: **http://localhost:5210/admin** — đăng nhập `admin` / mật khẩu đặt ở biến môi trường `ADMIN_SEED_PASSWORD` khi seed lần đầu (mặc định `admin123` nếu không đặt biến môi trường).

> Cổng mặc định là **5210** (không dùng 3000/8080 vì máy có thể đang chạy sẵn dự án khác trên các cổng đó). Muốn đổi cổng: `$env:PORT=xxxx; npm start` (PowerShell).

Cơ sở dữ liệu SQLite (`backend/data/fieul.db`) tự tạo và nạp dữ liệu mẫu (3 phòng, 3 tour, 4 sản phẩm, 1 tài khoản admin) trong lần chạy đầu tiên.

### Sau khi sửa code trong `admin/`

Admin được build sẵn thành file tĩnh (`admin/dist`), server KHÔNG tự động build lại. Sau khi sửa code trong `admin/src`, phải build lại thủ công:

```bash
cd admin
npm run build
```

rồi mới thấy thay đổi ở `http://localhost:5210/admin`.

## Về phần thanh toán

Thanh toán hiện đang **mock**: `backend/services/paymentProvider.js` luôn trả về "thành công" (trừ COD thì để trạng thái "chờ thu tiền"). Khi tích hợp cổng thật (VNPay/MoMo/ZaloPay), chỉ cần sửa nội dung hàm `processPayment()` trong file này.

## API chính

| Method | Endpoint | Public? | Mô tả |
|---|---|---|---|
| GET | `/api/rooms`, `/api/tours`, `/api/products` (+ `/:id`) | Có | Website khách hàng dùng |
| POST | `/api/orders` | Có | Khách tự đặt phòng/tour/mua hàng |
| POST | `/api/payments/mock/:orderId` | Có | Khách tự thanh toán mock |
| POST/PUT/DELETE | `/api/rooms`, `/api/tours`, `/api/products` | **Cần token** | Admin quản lý nội dung |
| GET | `/api/orders`, `/api/orders/:id` | **Cần token** | Admin xem đơn hàng (dữ liệu khách hàng, không public) |
| PUT | `/api/orders/:id/status` | **Cần token** | Admin đổi trạng thái đơn |
| POST | `/api/admin/login`, `GET /api/admin/me` | Có (login) / Cần token (me) | Xác thực admin |

> Lưu ý: `POST /api/orders` public nhưng `GET /api/orders` cần token — đây là chủ đích (khách được tạo đơn, không được xem đơn của người khác), không phải thiếu nhất quán.

## Đã kiểm thử (05/08/2026)

Toàn bộ luồng dưới đây đã được test end-to-end và PASS:
- Website: tải đủ 6 trang, đặt phòng/tour, mua nhiều đặc sản (tính đúng tổng tiền), thanh toán mock, validate đơn thiếu thông tin bị từ chối.
- Admin: đăng nhập đúng/sai, CRUD đầy đủ cho phòng/tour/đặc sản (tạo → sửa → xoá mềm → xác nhận không còn hiện ở API public), tạo đơn thủ công (`source: admin_manual`), lọc đơn theo nguồn, đổi trạng thái đơn, chặn truy cập khi không có token.

**2 lỗi đã phát hiện và sửa trong quá trình test:**
1. `admin/src/dataProvider.js` thiếu header `Content-Type: application/json` khi gọi PUT/POST — khiến Sửa/Lưu báo thành công nhưng dữ liệu không đổi (lỗi âm thầm), Tạo mới thì báo lỗi 400. Đã sửa: luôn set `Content-Type` khi request có `body`.
2. `admin/vite.config.js` thiếu `base: '/admin/'` — khiến file JS/CSS build ra trỏ sai đường dẫn (`/assets/...` thay vì `/admin/assets/...`), làm toàn bộ giao diện admin không tải được trong trình duyệt dù API vẫn hoạt động bình thường. Đã sửa và build lại.

## Ghi chú

- Ảnh minh họa dùng SVG/CSS vẽ tay theo phong cách đã thống nhất, chưa dùng ảnh thật.
- Giỏ hàng đặc sản (website khách) lưu ở `localStorage` trình duyệt.
- Mạng xã hội (Facebook/Instagram) chưa triển khai — cần xin quyền Meta App trước, xem tài liệu kế hoạch riêng.
