import {
  BOOK_CATEGORIES,
  type Book,
  type BookCategory,
  type SearchParams,
  type SearchResponse,
} from '../types/book'
import { calculateRelevance } from './calculateRelevance'
import { normalizeIsbn, normalizeVietnamese } from './normalizeVietnamese'

/**
 * Kiểm tra sách có khớp từ khóa tìm kiếm (hỗ trợ cả gõ một phần mã ISBN >= 4 chữ số).
 */
export function matchesSearchQuery(book: Book, rawQuery: string): { matched: boolean; score: number } {
  const normalizedQuery = normalizeVietnamese(rawQuery)
  if (!normalizedQuery) {
    return { matched: true, score: 0 }
  }

  const score = calculateRelevance(book, rawQuery)
  if (score > 0) {
    return { matched: true, score }
  }

  const cleanIsbnQuery = normalizeIsbn(rawQuery.trim())
  if (/^\d{4,}$/.test(cleanIsbnQuery) && normalizeIsbn(book.isbn).includes(cleanIsbnQuery)) {
    return { matched: true, score: 40 }
  }

  return { matched: false, score: 0 }
}

/**
 * Lọc, tính số lượng theo từng thể loại, sắp xếp và phân trang danh sách sách.
 * - Trong cùng nhóm Thể loại: logic OR
 * - Giữa các nhóm lọc khác nhau (Từ khóa, Thể loại, Giá, Đánh giá, Tồn kho): logic AND
 */
export function filterAndSortBooks(books: readonly Book[], params: SearchParams): SearchResponse {
  const { q, categories, minPrice, maxPrice, minRating, inStock, sort, page, pageSize } = params

  // Bước 1: Lọc theo từ khóa, khoảng giá, đánh giá và tồn kho (chưa áp lọc thể loại để tính badge đếm)
  const preCategoryMatches: Array<{ book: Book; score: number }> = []

  for (const book of books) {
    const { matched, score } = matchesSearchQuery(book, q)
    if (!matched) continue

    if (minPrice !== null && book.price < minPrice) continue
    if (maxPrice !== null && book.price > maxPrice) continue
    if (minRating !== null && book.rating < minRating) continue
    if (inStock && book.stock <= 0) continue

    preCategoryMatches.push({ book, score })
  }

  // Tính số lượng sách cho từng thể loại (giúp người dùng biết chọn thêm OR sẽ có bao nhiêu sách)
  const categoryCounts = BOOK_CATEGORIES.reduce(
    (acc, category) => {
      acc[category] = 0
      return acc
    },
    {} as Record<BookCategory, number>,
  )

  for (const entry of preCategoryMatches) {
    categoryCounts[entry.book.category] += 1
  }

  // Bước 2: Lọc theo nhóm thể loại (OR)
  const filteredEntries =
    categories.length === 0
      ? preCategoryMatches
      : preCategoryMatches.filter((entry) => categories.includes(entry.book.category))

  // Bước 3: Sắp xếp kết quả
  const hasKeyword = normalizeVietnamese(q).length > 0
  const sortedEntries = [...filteredEntries].sort((a, b) => {
    switch (sort) {
      case 'newest':
        return b.book.publishYear - a.book.publishYear || b.book.rating - a.book.rating
      case 'price_asc':
        return a.book.price - b.book.price
      case 'price_desc':
        return b.book.price - a.book.price
      case 'rating_desc':
        return b.book.rating - a.book.rating || b.book.publishYear - a.book.publishYear
      case 'relevance':
      default:
        if (hasKeyword && b.score !== a.score) {
          return b.score - a.score
        }
        return b.book.rating - a.book.rating || b.book.publishYear - a.book.publishYear
    }
  })

  // Bước 4: Phân trang an toàn
  const safePageSize = Math.max(1, pageSize)
  const total = sortedEntries.length
  const totalPages = Math.max(1, Math.ceil(total / safePageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const offset = (safePage - 1) * safePageSize

  const items = sortedEntries.slice(offset, offset + safePageSize).map((entry) => entry.book)

  return {
    items,
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
    categoryCounts,
  }
}
