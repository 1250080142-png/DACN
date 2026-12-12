# Hệ thống Quản lý & Bán Sách Trực Tuyến (Bookstore VN)

Dự án Đồ Án Chuyên Ngành gồm 2 thành phần:
- `backend/`: API Server xây dựng bằng Django 6 + Django REST Framework + SimpleJWT + drf-spectacular.
- `frontend/`: Giao diện Web SPA xây dựng bằng React 19 + Vite + Ant Design 6.

---

## Yêu cầu môi trường
- **Python** >= 3.11 (khuyến nghị 3.12+)
- **Node.js** >= 18 và `npm`
- **PostgreSQL** (hoặc bật chế độ SQLite để chạy nhanh không cần cài PostgreSQL)

---

## 1. Hướng dẫn chạy Backend (`backend/`)

Mở terminal tại thư mục `backend`:

```bash
cd backend
python -m venv venv
```

Kích hoạt môi trường ảo:
- **Windows (PowerShell/CMD)**: `venv\Scripts\activate`
- **macOS / Linux**: `source venv/bin/activate`

Cài đặt thư viện:
```bash
pip install -r requirements.txt
```

### Cấu hình cơ sở dữ liệu
Sao chép `backend/.env.example` thành `backend/.env` và chọn **1 trong 2 cách**:

- **Cách A — Chạy nhanh bằng SQLite (không cần cài PostgreSQL)**:
  Mở `backend/.env` và đặt:
  ```env
  USE_SQLITE=1
  ```
- **Cách B — Dùng PostgreSQL (mặc định)**:
  Tạo database tên `tmdt_sach` trong pgAdmin/PostgreSQL và cập nhật thông tin kết nối trong `backend/.env`:
  ```env
  USE_SQLITE=0
  DB_NAME=tmdt_sach
  DB_USER=postgres
  DB_PASSWORD=123
  DB_HOST=localhost
  DB_PORT=5432
  ```

### Tạo bảng, khởi tạo dữ liệu mẫu và chạy server
```bash
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

Backend mặc định chạy tại: `http://127.0.0.1:8000` (Swagger API docs: `http://127.0.0.1:8000/api/docs/`).

---

## 2. Hướng dẫn chạy Frontend (`frontend/`)

Mở terminal thứ hai tại thư mục `frontend`:

```bash
cd frontend
npm install
npm run dev
```

Frontend mặc định chạy tại: `http://127.0.0.1:5173` (hoặc `http://localhost:5173`).

---

## 3. Tài khoản demo sau khi chạy `seed_data`

| Vai trò | Tên đăng nhập | Mật khẩu | Đường dẫn sau đăng nhập |
| --- | --- | --- | --- |
| Quản trị viên (Admin) | `admin` | `admin123` | `/admin` |
| Nhân viên bán hàng (POS) | `nhanvien01` | `nhanvien123` | `/staff` |
| Khách hàng | `khachhang01` | `khachhang123` | `/` |
