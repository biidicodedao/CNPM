// Định nghĩa toàn bộ kiểu dữ liệu cho mô-đun Tìm kiếm sách

export const BOOK_CATEGORIES = [
  'Công nghệ thông tin',
  'Kinh tế',
  'Văn học',
  'Kỹ năng sống',
  'Khoa học',
  'Lịch sử',
] as const

export type BookCategory = (typeof BOOK_CATEGORIES)[number]

export interface Book {
  id: string
  title: string
  author: string
  isbn: string
  category: BookCategory
  publisher: string
  publishYear: number
  price: number
  rating: number
  coverUrl: string
  stock: number
  description: string
}

export type SortOption = 'relevance' | 'newest' | 'price_asc' | 'price_desc' | 'rating_desc'

export type SearchStatus = 'loading' | 'error' | 'empty' | 'success'

export type ViewMode = 'grid' | 'list'

export interface SearchParams {
  q: string
  categories: BookCategory[]
  minPrice: number | null
  maxPrice: number | null
  minRating: number | null
  inStock: boolean
  sort: SortOption
  page: number
  pageSize: number
  simulateError?: boolean
}

export interface SearchResponse {
  items: Book[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  categoryCounts: Record<BookCategory, number>
}

export interface SuggestionsResponse {
  books: Book[]
  authors: string[]
}

export interface CartItem {
  book: Book
  quantity: number
}
