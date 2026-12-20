import type { Book } from '../types/book'
import { normalizeIsbn, normalizeVietnamese } from './normalizeVietnamese'

/**
 * Tính điểm độ liên quan của cuốn sách với từ khóa tìm kiếm:
 * - Khớp chính xác ISBN: +100
 * - Khớp đầu tên sách: +50
 * - Chứa trong tên sách: +30
 * - Chứa trong tác giả: +20
 * - Chứa trong mô tả hoặc NXB: +5
 */
export function calculateRelevance(book: Book, rawQuery: string): number {
  const normalizedQuery = normalizeVietnamese(rawQuery)
  if (!normalizedQuery) return 0

  let score = 0

  const cleanQueryIsbn = normalizeIsbn(rawQuery.trim())
  const cleanBookIsbn = normalizeIsbn(book.isbn)
  if (cleanQueryIsbn.length > 0 && cleanBookIsbn === cleanQueryIsbn) {
    score += 100
  }

  const normalizedTitle = normalizeVietnamese(book.title)
  if (normalizedTitle.startsWith(normalizedQuery)) {
    score += 50
  }
  if (normalizedTitle.includes(normalizedQuery)) {
    score += 30
  }

  const normalizedAuthor = normalizeVietnamese(book.author)
  if (normalizedAuthor.includes(normalizedQuery)) {
    score += 20
  }

  const normalizedDescription = normalizeVietnamese(book.description)
  const normalizedPublisher = normalizeVietnamese(book.publisher)
  if (
    normalizedDescription.includes(normalizedQuery) ||
    normalizedPublisher.includes(normalizedQuery)
  ) {
    score += 5
  }

  return score
}
