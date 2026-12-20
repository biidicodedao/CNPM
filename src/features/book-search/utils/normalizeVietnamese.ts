/**
 * Chuẩn hóa chuỗi tiếng Việt: bỏ dấu thanh & dấu phụ, chuyển đ/Đ -> d,
 * chuyển về chữ thường và gộp/cắt khoảng trắng thừa.
 */
export function normalizeVietnamese(input: string): string {
  if (!input) return ''

  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
}

/**
 * Chuẩn hóa mã ISBN bằng cách loại bỏ dấu gạch ngang và khoảng trắng.
 */
export function normalizeIsbn(input: string): string {
  return input.replace(/[-\s]/g, '').toLowerCase()
}
