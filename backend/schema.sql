-- ==========================================================================
-- SCHEMA MÔ-ĐUN TÌM KIẾM SÁCH (02_BS5_SearchBook - Folio & Co.)
-- HỆ QUẢN TRỊ CSDL: PostgreSQL 14+ (Database: TIM_KIEM_SACH)
-- ==========================================================================

-- 1. Kích hoạt extension unaccent để bỏ dấu tiếng Việt
CREATE EXTENSION IF NOT EXISTS unaccent;

-- 2. Hàm chuẩn hóa chuỗi tiếng Việt (bỏ dấu + chuyển đ/Đ -> d + chữ thường + gộp khoảng trắng)
CREATE OR REPLACE FUNCTION vn_normalize(input_text text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
PARALLEL SAFE
AS $$
BEGIN
  RETURN trim(
    regexp_replace(
      lower(translate(public.unaccent(coalesce(input_text, '')), 'đĐ', 'dd')),
      '\s+',
      ' ',
      'g'
    )
  );
END;
$$;

-- 3. Bảng danh mục sách khớp 1-1 với model Book của Frontend
CREATE TABLE IF NOT EXISTS books (
  id VARCHAR(32) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(180) NOT NULL,
  isbn VARCHAR(32) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL,
  publisher VARCHAR(150) NOT NULL,
  publish_year INT NOT NULL CHECK (publish_year >= 1000 AND publish_year <= 2100),
  price INT NOT NULL CHECK (price >= 0),
  rating NUMERIC(2, 1) NOT NULL CHECK (rating >= 1.0 AND rating <= 5.0),
  cover_url TEXT NOT NULL,
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  description TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 4. Các chỉ mục (Indexes) tối ưu hóa tìm kiếm không dấu, lọc và sắp xếp
CREATE INDEX IF NOT EXISTS idx_books_title_norm ON books (vn_normalize(title));
CREATE INDEX IF NOT EXISTS idx_books_author_norm ON books (vn_normalize(author));
CREATE INDEX IF NOT EXISTS idx_books_category ON books (category);
CREATE INDEX IF NOT EXISTS idx_books_price ON books (price);
CREATE INDEX IF NOT EXISTS idx_books_rating ON books (rating DESC);
CREATE INDEX IF NOT EXISTS idx_books_publish_year ON books (publish_year DESC);
CREATE INDEX IF NOT EXISTS idx_books_stock ON books (stock);
