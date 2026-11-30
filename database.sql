-- ==========================================================================
-- ĐỒ ÁN MÔN CÔNG NGHỆ PHẦN MỀM: MODULE TÌM KIẾM SÁCH (02_BS5_SearchBook)
-- HỆ QUẢN TRỊ CSDL: PostgreSQL 14+
-- DATABASE NAME: TIM_KIEM_SACH
-- ==========================================================================

-- 1. Kích hoạt extension hỗ trợ tìm kiếm tiếng Việt không dấu
CREATE EXTENSION IF NOT EXISTS unaccent;

-- 2. Bảng Thể loại (category)
CREATE TABLE IF NOT EXISTS category (
    category_id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL
);

-- 3. Bảng Tác giả (author)
CREATE TABLE IF NOT EXISTS author (
    author_id SERIAL PRIMARY KEY,
    author_name VARCHAR(150) NOT NULL
);

-- 4. Bảng Sách (book)
CREATE TABLE IF NOT EXISTS book (
    book_id SERIAL PRIMARY KEY,
    book_name VARCHAR(255) NOT NULL,
    author_id INT NOT NULL REFERENCES author(author_id) ON DELETE RESTRICT,
    category_id INT NOT NULL REFERENCES category(category_id) ON DELETE RESTRICT,
    publisher VARCHAR(150),
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    description TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 5. Tạo các Index tối ưu hiệu năng truy vấn
CREATE INDEX IF NOT EXISTS idx_book_author ON book(author_id);
CREATE INDEX IF NOT EXISTS idx_book_category ON book(category_id);
CREATE INDEX IF NOT EXISTS idx_book_price ON book(price);
