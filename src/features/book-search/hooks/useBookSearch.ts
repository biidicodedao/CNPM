import { useCallback, useEffect, useMemo, useState } from 'react'
import { searchBooks } from '../api/bookApi'
import {
  BOOK_CATEGORIES,
  type Book,
  type BookCategory,
  type SearchStatus,
  type SortOption,
} from '../types/book'
import { buildSearchQueryString, parseSearchUrl } from '../utils/searchUrlParams'
import { useDebounce } from './useDebounce'

const DEFAULT_PAGE_SIZE = 8

const EMPTY_COUNTS: Record<BookCategory, number> = BOOK_CATEGORIES.reduce(
  (acc, category) => {
    acc[category] = 0
    return acc
  },
  {} as Record<BookCategory, number>,
)

/**
 * Hook trung tâm quản lý trạng thái tìm kiếm, lọc, sắp xếp, phân trang,
 * đồng bộ 2 chiều với URL Query String và điều phối AbortController.
 */
export function useBookSearch() {
  const initialUrlState = useMemo(
    () => parseSearchUrl(typeof window !== 'undefined' ? window.location.search : ''),
    [],
  )

  const [queryInput, setQueryInput] = useState<string>(initialUrlState.q)
  const debouncedQuery = useDebounce(queryInput, 300)

  const [categories, setCategories] = useState<BookCategory[]>(initialUrlState.categories)
  const [minPrice, setMinPriceState] = useState<number | null>(initialUrlState.minPrice)
  const [maxPrice, setMaxPriceState] = useState<number | null>(initialUrlState.maxPrice)
  const [minRating, setMinRatingState] = useState<number | null>(initialUrlState.minRating)
  const [inStock, setInStockState] = useState<boolean>(initialUrlState.inStock)
  const [sort, setSortState] = useState<SortOption>(initialUrlState.sort)
  const [page, setPageState] = useState<number>(initialUrlState.page)

  const [simulateError, setSimulateError] = useState<boolean>(false)
  const [retryCounter, setRetryCounter] = useState<number>(0)

  const [status, setStatus] = useState<SearchStatus>('loading')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [books, setBooks] = useState<Book[]>([])
  const [total, setTotal] = useState<number>(0)
  const [totalPages, setTotalPages] = useState<number>(1)
  const [categoryCounts, setCategoryCounts] = useState<Record<BookCategory, number>>(EMPTY_COUNTS)
  const [pageAdjustedFrom, setPageAdjustedFrom] = useState<number | null>(null)

  // Kiểm tra ràng buộc khoảng giá hợp lệ
  const priceRangeError =
    minPrice !== null && maxPrice !== null && minPrice > maxPrice
      ? 'Giá tối thiểu không được lớn hơn giá tối đa.'
      : null

  // Lắng nghe nút Back/Forward của trình duyệt
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseSearchUrl(window.location.search)
      setQueryInput(parsed.q)
      setCategories(parsed.categories)
      setMinPriceState(parsed.minPrice)
      setMaxPriceState(parsed.maxPrice)
      setMinRatingState(parsed.minRating)
      setInStockState(parsed.inStock)
      setSortState(parsed.sort)
      setPageState(parsed.page)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Đồng bộ toàn bộ trạng thái lên URL Query String
  useEffect(() => {
    if (typeof window === 'undefined') return
    const nextSearch = buildSearchQueryString({
      q: debouncedQuery,
      categories,
      minPrice,
      maxPrice,
      minRating,
      inStock,
      sort,
      page,
    })
    const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl)
    }
  }, [debouncedQuery, categories, minPrice, maxPrice, minRating, inStock, sort, page])

  // Gọi API tìm kiếm kèm AbortController để hủy request cũ
  useEffect(() => {
    if (priceRangeError) {
      setBooks([])
      setTotal(0)
      setTotalPages(1)
      setStatus('empty')
      return
    }

    const controller = new AbortController()
    setStatus('loading')
    setErrorMessage('')

    searchBooks(
      {
        q: debouncedQuery,
        categories,
        minPrice,
        maxPrice,
        minRating,
        inStock,
        sort,
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        simulateError,
      },
      controller.signal,
    )
      .then((response) => {
        setBooks(response.items)
        setTotal(response.total)
        setTotalPages(response.totalPages)
        setCategoryCounts(response.categoryCounts)

        if (page > response.totalPages) {
          setPageAdjustedFrom(page)
          setPageState(response.page)
        }

        setStatus(response.total === 0 ? 'empty' : 'success')
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
        const message =
          error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định khi tải sách.'
        setErrorMessage(message)
        setStatus('error')
      })

    return () => {
      controller.abort()
    }
  }, [
    debouncedQuery,
    categories,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    sort,
    page,
    simulateError,
    retryCounter,
    priceRangeError,
  ])

  const updateQuery = useCallback((nextQuery: string) => {
    setQueryInput(nextQuery)
    setPageState(1)
    setPageAdjustedFrom(null)
  }, [])

  const toggleCategory = useCallback((category: BookCategory) => {
    setCategories((prev) =>
      prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category],
    )
    setPageState(1)
    setPageAdjustedFrom(null)
  }, [])

  const setPriceRange = useCallback((nextMin: number | null, nextMax: number | null) => {
    setMinPriceState(nextMin !== null ? Math.max(0, Math.round(nextMin)) : null)
    setMaxPriceState(nextMax !== null ? Math.max(0, Math.round(nextMax)) : null)
    setPageState(1)
    setPageAdjustedFrom(null)
  }, [])

  const setMinRating = useCallback((rating: number | null) => {
    setMinRatingState(rating)
    setPageState(1)
    setPageAdjustedFrom(null)
  }, [])

  const setInStock = useCallback((checked: boolean) => {
    setInStockState(checked)
    setPageState(1)
    setPageAdjustedFrom(null)
  }, [])

  const setSort = useCallback((nextSort: SortOption) => {
    setSortState(nextSort)
    setPageState(1)
    setPageAdjustedFrom(null)
  }, [])

  const setPage = useCallback((nextPage: number) => {
    setPageState(Math.max(1, nextPage))
    setPageAdjustedFrom(null)
  }, [])

  // Reset toàn bộ trạng thái tìm kiếm và bộ lọc chỉ với 1 nút bấm
  const resetAllFilters = useCallback(() => {
    setQueryInput('')
    setCategories([])
    setMinPriceState(null)
    setMaxPriceState(null)
    setMinRatingState(null)
    setInStockState(false)
    setSortState('relevance')
    setPageState(1)
    setPageAdjustedFrom(null)
  }, [])

  const retry = useCallback(() => {
    if (simulateError) {
      setSimulateError(false)
    } else {
      setRetryCounter((prev) => prev + 1)
    }
  }, [simulateError])

  const activeFilterCount =
    (debouncedQuery.trim() ? 1 : 0) +
    categories.length +
    (minPrice !== null || maxPrice !== null ? 1 : 0) +
    (minRating !== null ? 1 : 0) +
    (inStock ? 1 : 0)

  return {
    queryInput,
    debouncedQuery,
    categories,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    sort,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    status,
    errorMessage,
    priceRangeError,
    books,
    total,
    totalPages,
    categoryCounts,
    activeFilterCount,
    simulateError,
    pageAdjustedFrom,
    updateQuery,
    toggleCategory,
    setPriceRange,
    setMinRating,
    setInStock,
    setSort,
    setPage,
    resetAllFilters,
    setSimulateError,
    retry,
    dismissPageNotice: () => setPageAdjustedFrom(null),
  }
}
