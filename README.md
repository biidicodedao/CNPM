# 02_BS5_SearchBook — Module Tìm Kiếm Sách Trong Cửa Hàng Bán Sách Trực Tuyến

> **Đồ án môn Công nghệ phần mềm**  
> **Mã nhóm & Đề tài:** `02_BS5_SearchBook` (Nhóm 02)  
> **Giảng viên hướng dẫn:** TS. Vũ Thị Trà

---

## 👥 Thành viên Nhóm 02

| STT | Họ và tên                 |    MSSV    | Vai trò                    | Nhiệm vụ chính                                                                                                                            | Đóng góp |
| :-: | :------------------------ | :--------: | :------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- | :------: |
|  1  | **Đinh Trịnh Ngọc Hưng**  | 3120224065 | Trưởng nhóm / Backend Lead | Quản lý chung, kiến trúc phân tầng Backend (Repository - Service - Controller - Route), thuật toán tìm kiếm & bảo mật chống SQL Injection |   100%   |
|  2  | **Nguyễn Thị Kiều Trang** | 3120224153 | Database Designer / Dev    | Thiết kế CSDL chuẩn 3NF, cấu hình PostgreSQL `unaccent`, viết script & dữ liệu mẫu (40 sách, 25 tác giả, 7 thể loại)                      |   100%   |
|  3  | **Lê Minh Quân**          | 3120224116 | Frontend Lead Developer    | Xây dựng ứng dụng React 18, giao diện UI, các component `SearchBar`, `BookList`, `BookCard`, `Pagination`                                 |   100%   |
|  4  | **Nguyễn Phạm Tiến Dũng** | 3120224032 | Frontend & API Integration | Xây dựng `FilterBar` (lọc thể loại, tác giả, giá, sắp xếp), kết nối API (`bookApi.js`), tối ưu UX                                         |   100%   |
|  5  | **Nguyễn Trần Thu Thắm**  | 3120224128 | Business Analyst & QA      | Đặc tả User Stories & Acceptance Criteria, thiết kế bộ 66 Test Cases, kiểm thử và biên soạn báo cáo                                       |   100%   |

---

## ✨ Tính năng chính

- **Tìm kiếm từ khóa thông minh:** Tìm kiếm theo tên sách; hỗ trợ **tiếng Việt không dấu** (`unaccent`) và **không phân biệt chữ hoa/thường** (`ILIKE`), có escape ký tự đặc biệt (`%`, `_`).
- **Lọc đa tiêu chí:** Lọc theo thể loại (`category`), tác giả (`author`), và khoảng giá (`minPrice`, `maxPrice`).
- **Sắp xếp linh hoạt:** Theo giá tăng/giảm dần (`price_asc`, `price_desc`) và theo tên sách A–Z / Z–A (`name_asc`, `name_desc`).
- **Phân trang dữ liệu (Pagination):** Hỗ trợ tham số `page`, `limit` trả về đầy đủ metadata (`total`, `totalPages`).
- **Bảo mật ứng dụng:** Sử dụng Parameterized Queries (`$1, $2...`) và Sort Whitelist để ngăn chặn hoàn toàn lỗ hổng SQL Injection.
- **Giao diện trực quan:** Hiển thị ảnh bìa sách thực tế, xử lý tốt các trạng thái Loading, Empty State và Error State.

---

## 🛠️ Công nghệ sử dụng

- **Frontend:** React 18, Vite, Vanilla CSS
- **Backend:** Node.js, Express (v5), `pg` (node-postgres)
- **Database:** PostgreSQL (kèm extension `unaccent`)
- **Kiểm thử tự động:** Python Standard Library `unittest` (66 test cases) & Node.js Test Runner `node:test` (31 test cases)

---

## 📂 Cấu trúc thư mục

```text
CNPM/
├── backend/
│   ├── src/
│   │   ├── config/          # Kết nối PostgreSQL (db.js)
│   │   ├── controllers/     # Tiếp nhận request & trả response (book.controller.js)
│   │   ├── middlewares/     # Xử lý lỗi tập trung (errorHandler.js)
│   │   ├── repositories/    # Truy vấn SQL thuần & Parameterized Queries (book.repository.js)
│   │   ├── routes/          # Định tuyến API (book.routes.js)
│   │   ├── services/        # Xử lý nghiệp vụ & phân trang (book.service.js)
│   │   └── app.js           # Cấu hình Express app
│   ├── test/
│   │   └── book.test.js     # 31 Unit Tests bằng Node.js Test Runner
│   ├── .env.example         # Mẫu biến môi trường kết nối CSDL
│   └── server.js            # Khởi chạy Backend server (Port 5000)
├── frontend/
│   ├── src/
│   │   ├── components/      # SearchBar, FilterBar, BookList, BookCard, Pagination, EmptyState, ErrorState
│   │   ├── pages/           # SearchPage.jsx
│   │   ├── services/        # bookApi.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── tests/
│   └── test_book_search.py  # 66 Integration/API Test Cases bằng Python unittest
├── BAO_CAO_CNPM.md          # Tài liệu báo cáo phân tích, thiết kế & kết quả kiểm thử
├── database.sql             # Script SQL định nghĩa bảng & index (tự động chạy khi seed)
├── seed_books.js            # Script tự động tạo DB, bảng & nạp 40 sách, 25 tác giả, 7 thể loại
├── start.js                 # Script khởi chạy đồng thời Backend & Frontend trong 1 terminal
└── package.json
```

---

## 🚀 Hướng dẫn cài đặt & chạy dự án (Chỉ 3 bước)

### Yêu cầu môi trường

- **Node.js** (>= 18)
- **PostgreSQL** (>= 14) _(đang chạy dịch vụ)_
- **Python** (>= 3.8, tùy chọn nếu muốn chạy bộ kiểm thử `unittest`)

### Bước 1: Cấu hình mật khẩu PostgreSQL

Mở file `backend/.env` (hoặc tạo mới từ `backend/.env.example`) và cập nhật thông tin tài khoản PostgreSQL trên máy của bạn:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=TIM_KIEM_SACH
DB_USER=postgres
DB_PASSWORD=mat_khau_postgres_cua_ban
PORT=5000
```

_(Không cần tạo database hay chạy SQL thủ công trong pgAdmin — script ở Bước 2 sẽ tự động làm hết!)_

### Bước 2: Cài đặt thư viện & Khởi tạo dữ liệu mẫu

Mở Terminal / CMD tại thư mục gốc của dự án và chạy lần lượt 2 lệnh:

```bash
npm run setup
npm run seed
```

> Lệnh `npm run seed` sẽ tự động kiểm tra và tạo database `TIM_KIEM_SACH` (nếu chưa có), kích hoạt `unaccent`, tạo 3 bảng (`category`, `author`, `book`), tạo index và nạp sẵn **40 cuốn sách, 25 tác giả, 7 thể loại**.

### Bước 3: Khởi chạy ứng dụng

```bash
npm start
```

Lệnh này sẽ khởi chạy đồng thời cả **Backend** (`http://localhost:5000`) và **Frontend** (`http://localhost:5173`).  
Mở trình duyệt và truy cập: **http://localhost:5173** để sử dụng ứng dụng.

---

## 📡 API Endpoints

| Method | Endpoint                | Mô tả                                                                                                                                |
| :----: | :---------------------- | :----------------------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/health`           | Kiểm tra trạng thái hoạt động của server                                                                                             |
| `GET`  | `/api/books/search`     | Tìm kiếm, lọc, sắp xếp và phân trang danh sách sách (`q`, `category`, `author`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`) |
| `GET`  | `/api/books/categories` | Lấy danh sách toàn bộ thể loại                                                                                                       |
| `GET`  | `/api/books/authors`    | Lấy danh sách toàn bộ tác giả                                                                                                        |

---

## 🧪 Chạy kiểm thử tự động (Automated Tests)

- **Chạy 31 Unit Tests (Node.js `node:test`):**
  ```bash
  npm test
  ```
- **Chạy 66 Integration/API Tests (Python `unittest`)** _(yêu cầu Backend server đang chạy tại cổng `5000`)_:
  ```bash
  npm run test:python
  ```

---

## 📄 Tài liệu báo cáo

Xem chi tiết đặc tả yêu cầu, biểu đồ UML, thiết kế CSDL, tài liệu API và báo cáo kết quả 66 Test Cases tại file [`BAO_CAO_CNPM.md`](./BAO_CAO_CNPM.md).
