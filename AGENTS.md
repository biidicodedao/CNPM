# AGENTS.md - Quy tắc phát triển Mô-đun Tìm kiếm Sách

## 1. Bối cảnh & Tech Stack

- Framework: React + TypeScript + Vite.
- Package Manager: `pnpm` (KHÔNG dùng `npm` hoặc `yarn` để tránh xung đột `pnpm-lock.yaml`).
- Nguồn gốc: Export từ Figma Make.

## 2. Nguyên tắc Kiến trúc (Architecture Rules)

- TUYỆT ĐỐI KHÔNG viết thêm code mới trực tiếp vào `src/App.tsx`. Mọi tính năng mới phải nằm trong `src/features/book-search/`.
- Tách biệt rõ 3 lớp: UI (`components/`), Logic/State (`hooks/`), và Dữ liệu/API (`api/`).
- Giữ nguyên cấu trúc và các file trong `.figma/` trừ khi được yêu cầu rõ ràng.

## 3. Quy tắc TypeScript & Code Style

- Không dùng kiểu `any`. Luôn định nghĩa rõ interface/type trong `src/features/book-search/types/`.
- Tên biến, hàm, component, file viết bằng tiếng Anh (PascalCase cho component, camelCase cho hàm/biến).
- Comment và text hiển thị cho người dùng (UI copy) viết bằng tiếng Việt tự nhiên.
- Mỗi component chỉ đảm nhận 1 nhiệm vụ chính và không nên vượt quá 250 dòng code.

## 4. Quy tắc về UX & Chức năng Tìm kiếm

- Mọi thao tác gọi API/tìm kiếm phải xử lý đủ 4 trạng thái: `loading`, `error`, `empty`, `success`.
- Ô tìm kiếm bắt buộc có `debounce` tối thiểu 300ms.
- Trạng thái tìm kiếm và bộ lọc phải có khả năng reset về mặc định chỉ với 1 nút bấm.

## 5. Quy tắc an toàn khi AI sửa code

- Không tự ý cài thêm thư viện mới nếu chưa hỏi người dùng.
- Trước khi kết thúc tác vụ, luôn kiểm tra lỗi TypeScript và build (`pnpm build` hoặc `tsc --noEmit`).
- Khi sửa bug hoặc refactor, chỉ sửa đúng phạm vi được yêu cầu, không xóa nhầm code/style hiện có của các phần khác.
