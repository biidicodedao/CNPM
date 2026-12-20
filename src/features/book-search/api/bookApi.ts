import type {
  SearchParams,
  SearchResponse,
  SuggestionsResponse,
} from '../types/book'

interface ApiErrorPayload {
  error?: string
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const payload = (await response.json()) as ApiErrorPayload
    if (typeof payload.error === 'string' && payload.error.trim().length > 0) {
      return payload.error
    }
  } catch {
    // Bỏ qua lỗi parse JSON nếu phản hồi lỗi không phải định dạng JSON
  }
  return fallback
}

/**
 * Gọi API thật GET /api/books/search tới Backend PostgreSQL kèm AbortSignal
 * để tự động hủy request cũ khi người dùng gõ hoặc đổi bộ lọc liên tục.
 */
export async function searchBooks(
  params: SearchParams,
  signal?: AbortSignal,
): Promise<SearchResponse> {
  const query = new URLSearchParams()

  const trimmedKeyword = params.q.trim()
  if (trimmedKeyword) query.set('q', trimmedKeyword)
  if (params.categories.length > 0) query.set('category', params.categories.join(','))
  if (params.minPrice !== null) query.set('minPrice', String(params.minPrice))
  if (params.maxPrice !== null) query.set('maxPrice', String(params.maxPrice))
  if (params.minRating !== null) query.set('minRating', String(params.minRating))
  if (params.inStock) query.set('inStock', 'true')
  query.set('sort', params.sort)
  query.set('page', String(params.page))
  query.set('pageSize', String(params.pageSize))
  if (params.simulateError) query.set('simulateError', 'true')

  const response = await fetch(`/api/books/search?${query.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!response.ok) {
    const message = await parseErrorMessage(
      response,
      'Không thể tải danh sách sách từ máy chủ PostgreSQL. Vui lòng thử lại.',
    )
    throw new Error(message)
  }

  return (await response.json()) as SearchResponse
}

/**
 * Gọi API thật GET /api/books/suggestions để lấy tối đa 5 gợi ý sách nhanh
 * và danh sách tác giả khớp từ khóa từ PostgreSQL.
 */
export async function fetchBookSuggestions(
  rawQuery: string,
  limit = 5,
  signal?: AbortSignal,
): Promise<SuggestionsResponse> {
  const query = new URLSearchParams()
  const trimmed = rawQuery.trim()
  if (trimmed) query.set('q', trimmed)
  query.set('limit', String(limit))

  const response = await fetch(`/api/books/suggestions?${query.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!response.ok) {
    const message = await parseErrorMessage(response, 'Không thể tải gợi ý tìm kiếm.')
    throw new Error(message)
  }

  return (await response.json()) as SuggestionsResponse
}
