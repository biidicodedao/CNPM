import {
  BOOK_CATEGORIES,
  type BookCategory,
  type SortOption,
} from '../types/book'

const VALID_SORTS: readonly SortOption[] = [
  'relevance',
  'newest',
  'price_asc',
  'price_desc',
  'rating_desc',
]

export interface UrlFilterState {
  q: string
  categories: BookCategory[]
  minPrice: number | null
  maxPrice: number | null
  minRating: number | null
  inStock: boolean
  sort: SortOption
  page: number
}

function parseNonNegativeNumber(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null
  const parsed = Number(raw)
  if (!Number.isFinite(parsed)) return null
  return Math.max(0, Math.round(parsed))
}

function parseRating(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null
  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 5) return null
  return parsed
}

/**
 * Đọc và chuẩn hóa an toàn các tham số tìm kiếm từ URL Query String.
 * Chống lỗi khi người dùng truyền URL sai định dạng (?page=abc, ?minPrice=-50...).
 */
export function parseSearchUrl(search: string): UrlFilterState {
  const params = new URLSearchParams(search)

  const q = params.get('q') ?? ''

  const rawCategories = params
    .getAll('category')
    .flatMap((entry) => entry.split(','))
    .map((entry) => entry.trim())
    .filter(Boolean)

  const categories = Array.from(
    new Set(
      rawCategories.filter((cat): cat is BookCategory =>
        (BOOK_CATEGORIES as readonly string[]).includes(cat),
      ),
    ),
  )

  const minPrice = parseNonNegativeNumber(params.get('minPrice'))
  const maxPrice = parseNonNegativeNumber(params.get('maxPrice'))
  const minRating = parseRating(params.get('minRating'))
  const inStock = params.get('inStock') === 'true' || params.get('inStock') === '1'

  const rawSort = params.get('sort')
  const sort: SortOption =
    rawSort && (VALID_SORTS as readonly string[]).includes(rawSort)
      ? (rawSort as SortOption)
      : 'relevance'

  const rawPage = Number.parseInt(params.get('page') ?? '1', 10)
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1

  return {
    q,
    categories,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    sort,
    page,
  }
}

/**
 * Chuyển trạng thái bộ lọc thành chuỗi Query String gọn sạch để đồng bộ URL.
 */
export function buildSearchQueryString(state: UrlFilterState): string {
  const params = new URLSearchParams()

  const trimmedQuery = state.q.trim()
  if (trimmedQuery) params.set('q', trimmedQuery)
  if (state.categories.length > 0) params.set('category', state.categories.join(','))
  if (state.minPrice !== null) params.set('minPrice', String(state.minPrice))
  if (state.maxPrice !== null) params.set('maxPrice', String(state.maxPrice))
  if (state.minRating !== null) params.set('minRating', String(state.minRating))
  if (state.inStock) params.set('inStock', 'true')
  if (state.sort !== 'relevance') params.set('sort', state.sort)
  if (state.page > 1) params.set('page', String(state.page))

  const serialized = params.toString()
  return serialized ? `?${serialized}` : ''
}
