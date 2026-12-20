# Mô-đun Tìm Kiếm Sách — Folio & Co. (`02_BS5_SearchBook`)

Hệ thống Full-stack hiện thực hoàn chỉnh mô-đun **"Tìm kiếm sách"** cho đồ án môn **Công nghệ phần mềm**, kết hợp giao diện **React 19 + TypeScript (`strict: true`) + Vite + Tailwind CSS v4** (thiết kế từ **Figma Make — Folio & Co.**) với **Backend Express + PostgreSQL (`TIM_KIEM_SACH` + `unaccent`)**.

> **Mã nhóm & Đề tài:** `02_BS5_SearchBook` (Nhóm 02)  
> **Giảng viên hướng dẫn:** TS. Vũ Thị Trà

---

## 👥 Phân công thành viên Nhóm 02

| STT | Họ và tên | MSSV | Nhánh Git phụ trách | Nhiệm vụ chính | Đóng góp |
| :-: | :--- | :-: | :--- | :--- | :-: |
| 1 | **Đinh Trịnh Ngọc Hưng** | `3120224065` | `feat/backend-search-api` | Trưởng nhóm, kiến trúc dự án, Express API, SQL CTE chấm điểm liên quan, lọc OR/AND & bảo mật | 100% |
| 2 | **Nguyễn Thị Kiều Trang** | `3120224153` | `feat/postgres-schema-and-utils` | Thiết kế CSDL PostgreSQL (`unaccent`, `vn_normalize`, indexes), seed 28 sách, Data Contract & `utils/` | 100% |
| 3 | **Lê Minh Quân** | `3120224116` | `feat/book-catalog-ui-modals` | Design System (`ui/`), Header, Hero, bìa sách SVG 8 bảng màu, `BookCard`, `BookGrid` (4 trạng thái), Modals | 100% |
| 4 | **Nguyễn Phạm Tiến Dũng** | `3120224032` | `feat/search-filters-url-sync` | `bookApi` (`fetch` + `AbortSignal`), Custom Hooks, đồng bộ URL Query String, `SearchBar`, `FilterSidebar`, `Pagination` | 100% |
| 5 | **Nguyễn Trần Thu Thắm** | `3120224128` | `test/vitest-api-and-docs` | Xử lý Edge Cases, 17 Unit Tests (Vitest) + 6 Integration Tests PostgreSQL, ESLint/Prettier & Tài liệu | 100% |

---

## 1. Danh sách tính năng chính

- **Tìm kiếm PostgreSQL tiếng Việt không dấu (`unaccent` + `vn_normalize`):** Tra cứu theo Tên sách, Tác giả, mã ISBN, Nhà xuất bản; hỗ trợ gõ không dấu (`"dac nhan tam"`, `"nguyen nhat anh"`), không phân biệt hoa/thường và escape an toàn ký tự đặc biệt (`%`, `_`, SQL Injection).
- **Chấm điểm độ liên quan trực tiếp trên SQL (`relevance_score`):**
  - Khớp chính xác ISBN: `+100`
  - Khớp đầu tên sách: `+50`
  - Chứa trong tên sách: `+30`
  - Chứa trong tác giả: `+20`
  - Chứa trong mô tả hoặc NXB: `+5`
- **Autocomplete thời gian thực (`GET /api/books/suggestions`):** Gợi ý tối đa 5 cuốn sách nhanh kèm bìa vector SVG, gợi ý tác giả, tô sáng từ khóa khớp, lưu tối đa 5 từ khóa gần nhất vào `localStorage` (xóa từng mục hoặc xóa tất cả), hỗ trợ `Ctrl + K`, `Enter`, `Esc`.
- **Bộ lọc đa tiêu chí (OR / AND):**
  - Thể loại chọn nhiều (**logic OR**, kèm số đếm trực tiếp theo từng thể loại từ PostgreSQL).
  - Khoảng giá `minPrice` – `maxPrice` (chặn giá âm, cảnh báo khi `minPrice > maxPrice`) kèm 3 nút chọn nhanh: *Dưới 100k*, *100k – 200k*, *Trên 200k*.
  - Đánh giá tối thiểu (`≥ 3.0 sao`, `≥ 4.0 sao`, `≥ 4.5 sao`) và công tắc *"Chỉ hiện sách còn hàng"*.
  - Kết hợp **logic AND** giữa các nhóm lọc; hỗ trợ thẻ chip `ActiveFilters` và reset 1 chạm.
- **Đồng bộ URL Query String & Chống Race Condition:** Đồng bộ `q`, `category`, `minPrice`, `maxPrice`, `minRating`, `inStock`, `sort`, `page` lên URL; dùng `Debounce 300ms` kết hợp `fetch` + `AbortSignal` hủy request cũ khi người dùng gõ/lọc liên tục.
- **Đủ 4 trạng thái UI:** `loading` (Skeleton), `error` (thông báo + nút *Thử lại* + nút *Test lỗi mạng*), `empty` (*Không tìm thấy sách phù hợp* + nút *Xóa bộ lọc*), `success` (Grid/List view + Modal chi tiết sách + khóa đặt mua khi `stock === 0`).

---

## 2. Cấu trúc thư mục

```text
├── backend/
│   ├── src/
│   │   ├── config/db.js              # Kết nối Pool tới PostgreSQL (TIM_KIEM_SACH)
│   │   ├── controllers/              # Kiểm tra tham số & điều phối HTTP response
│   │   ├── repositories/             # Truy vấn SQL CTE, vn_normalize, chấm điểm & phân trang
│   │   ├── routes/                   # GET /api/books/search & GET /api/books/suggestions
│   │   └── app.js                    # Khởi tạo Express app & xử lý lỗi tập trung
│   ├── test/api.test.js              # Integration tests gọi trực tiếp PostgreSQL API
│   ├── schema.sql                    # Khởi tạo extension unaccent, vn_normalize, bảng books & indexes
│   ├── seed.js                       # Tự tạo DB (nếu thiếu), tạo bảng & seed 28 cuốn sách
│   ├── server.js                     # Máy chủ Backend lắng nghe cổng 5000
│   └── startDev.js                   # Khởi chạy đồng thời Backend (5000) + Vite (5173)
├── src/
│   ├── components/ui/                # Button, Badge, Skeleton
│   ├── data/mockBooks.ts             # Bộ dữ liệu mẫu chuẩn cho Unit Tests
│   ├── features/book-search/
│   │   ├── api/bookApi.ts            # Gọi fetch thật tới /api/books/* kèm AbortSignal
│   │   ├── components/               # SearchBar, FilterSidebar, BookGrid, BookDetailModal...
│   │   ├── hooks/                    # useDebounce, useSearchHistory, useBookSearch
│   │   ├── types/book.ts             # Book, SearchParams, SearchResponse, SuggestionsResponse
│   │   └── utils/                    # normalizeVietnamese, calculateRelevance, formatCurrency...
│   ├── App.tsx                       # Chỉ lắp ráp BookSearchPage (tuân thủ AGENTS.md)
│   └── main.tsx
└── vite.config.ts                    # Cấu hình proxy /api -> http://localhost:5000 & Vitest
```

---

## 3. Sơ đồ luồng hoạt động (Sequence Diagram)

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant SB as SearchBar
    participant Hook as useBookSearch + useDebounce
    participant URL as Browser URL (History API)
    participant API as bookApi (fetch + AbortSignal)
    participant PG as Express + PostgreSQL (TIM_KIEM_SACH)
    participant Grid as BookGrid (UI)

    User->>SB: Gõ từ khóa (vd: "dac nhan tam")
    SB->>Hook: updateQuery("dac nhan tam") & reset page = 1
    Note over Hook: Chờ Debounce 300ms
    Hook->>URL: history.replaceState(?q=dac+nhan+tam)
    alt Có request cũ đang chạy
        Hook->>API: prevController.abort()
        API-->>Hook: Hủy request HTTP cũ (AbortError)
    end
    Hook->>Grid: status = "loading" (hiển thị 8 Skeleton)
    Hook->>API: fetch("/api/books/search?q=dac+nhan+tam...", { signal })
    API->>PG: Vite Proxy chuyển tiếp GET /api/books/search
    Note over PG: Chạy SQL CTE với vn_normalize(unaccent)<br/>tính điểm relevance, lọc OR/AND & phân trang
    PG-->>API: JSON SearchResponse (items, total, totalPages, categoryCounts)
    API-->>Hook: Trả kết quả đã kiểm tra kiểu
    Hook->>Grid: status = "success" | "empty"
    Grid-->>User: Render danh sách sách, tô sáng từ khóa & phân trang
```

---

## 4. Hướng dẫn cài đặt & chạy dự án

> **Lưu ý:** Dự án dùng `pnpm` làm trình quản lý gói duy nhất (có thể gọi qua `corepack pnpm` đi kèm Node.js >= 18).

1. **Cấu hình kết nối PostgreSQL:** Kiểm tra thông tin trong `backend/.env` (tạo từ `backend/.env.example`, mặc định database `TIM_KIEM_SACH`, cổng `5000`).
2. **Cài đặt thư viện & Khởi tạo dữ liệu PostgreSQL:**
   ```bash
   corepack pnpm install
   corepack pnpm --dir backend install
   corepack pnpm seed
   ```
3. **Khởi chạy đồng thời cả Backend PostgreSQL + Frontend Vite:**
   ```bash
   corepack pnpm dev
   ```
   - Giao diện Frontend: `http://localhost:5173` (đã proxy `/api` sang `http://localhost:5000`)
   - API Backend: `http://localhost:5000/api/books/search` & `http://localhost:5000/api/books/suggestions`
4. **Kiểm thử & Build Production:**
   ```bash
   corepack pnpm typecheck   # Kiểm tra TypeScript strict
   corepack pnpm test        # Chạy 17 Unit Tests (Vitest)
   corepack pnpm test:api    # Chạy 6 Integration Tests với PostgreSQL thật
   corepack pnpm build       # Build Production ra thư mục dist/
   ```
