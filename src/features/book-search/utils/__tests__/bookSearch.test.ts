import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockBooks } from '../../../../data/mockBooks'
import { fetchBookSuggestions, searchBooks } from '../../api/bookApi'
import type { Book, SearchParams } from '../../types/book'
import { calculateRelevance } from '../calculateRelevance'
import { filterAndSortBooks } from '../filterAndSortBooks'
import { formatCurrency } from '../formatCurrency'
import { normalizeVietnamese } from '../normalizeVietnamese'
import { buildSearchQueryString, parseSearchUrl } from '../searchUrlParams'

const baseParams: SearchParams = {
  q: '',
  categories: [],
  minPrice: null,
  maxPrice: null,
  minRating: null,
  inStock: false,
  sort: 'relevance',
  page: 1,
  pageSize: 8,
}

describe('normalizeVietnamese', () => {
  it('bỏ dấu tiếng Việt, chuyển đ/Đ thành d, hạ chữ thường và gộp khoảng trắng thừa', () => {
    expect(normalizeVietnamese('   Đắc   Nhân   Tâm  ')).toBe('dac nhan tam')
    expect(normalizeVietnamese('TuỔi TrẺ ĐÁNG Giá Bao Nhiêu')).toBe('tuoi tre dang gia bao nhieu')
  })

  it('xử lý chuỗi toàn khoảng trắng và ký tự đặc biệt an toàn', () => {
    expect(normalizeVietnamese('     ')).toBe('')
    expect(normalizeVietnamese('  !@#$%^&*()  ')).toBe('!@#$%^&*()')
  })
})

describe('calculateRelevance', () => {
  const sampleBook: Book = {
    id: 'test-1',
    title: 'Đắc Nhân Tâm',
    author: 'Dale Carnegie',
    isbn: '978-604-58-8912-1',
    category: 'Kỹ năng sống',
    publisher: 'NXB Tổng Hợp TP.HCM',
    publishYear: 2021,
    price: 86000,
    rating: 4.7,
    coverUrl: 'data:image/svg+xml;utf8,<svg></svg>',
    stock: 10,
    description: 'Nghệ thuật ứng xử và thu phục lòng người kinh điển.',
  }

  it('cộng +100 điểm khi khớp chính xác mã ISBN (có hoặc không có dấu gạch ngang)', () => {
    expect(calculateRelevance(sampleBook, '978-604-58-8912-1')).toBe(100)
    expect(calculateRelevance(sampleBook, '9786045889121')).toBe(100)
  })

  it('cộng +50 (khớp đầu tên sách) và +30 (chứa trong tên sách) = 80 điểm kể cả gõ không dấu', () => {
    expect(calculateRelevance(sampleBook, 'dac nhan')).toBe(80)
  })

  it('cộng +30 điểm khi từ khóa nằm giữa tên sách (không khớp đầu)', () => {
    expect(calculateRelevance(sampleBook, 'nhan tam')).toBe(30)
  })

  it('cộng +20 điểm khi khớp tên tác giả và +5 điểm khi khớp mô tả hoặc NXB', () => {
    expect(calculateRelevance(sampleBook, 'carnegie')).toBe(20)
    expect(calculateRelevance(sampleBook, 'tong hop')).toBe(5)
    expect(calculateRelevance(sampleBook, 'thu phuc long nguoi')).toBe(5)
  })

  it('trả về 0 khi từ khóa rỗng hoặc toàn khoảng trắng', () => {
    expect(calculateRelevance(sampleBook, '   ')).toBe(0)
  })
})

describe('formatCurrency', () => {
  it('định dạng đúng mệnh giá VNĐ', () => {
    const formatted = formatCurrency(159000)
    expect(formatted).toContain('159.000')
  })
})

describe('filterAndSortBooks & Edge Cases', () => {
  it('có ít nhất 24 cuốn sách mẫu và ít nhất 3-4 cuốn hết hàng (stock === 0)', () => {
    expect(mockBooks.length).toBeGreaterThanOrEqual(24)
    const outOfStockCount = mockBooks.filter((book) => book.stock === 0).length
    expect(outOfStockCount).toBeGreaterThanOrEqual(4)
  })

  it('tìm kiếm không dấu và không phân biệt hoa thường', () => {
    const res = filterAndSortBooks(mockBooks, { ...baseParams, q: '  NHA GIA KIM  ' })
    expect(res.total).toBe(1)
    expect(res.items[0].title).toBe('Nhà Giả Kim')
  })

  it('từ khóa toàn khoảng trắng trả về toàn bộ danh mục sách, ký tự đặc biệt trả về rỗng an toàn', () => {
    const allRes = filterAndSortBooks(mockBooks, { ...baseParams, q: '    ' })
    expect(allRes.total).toBe(mockBooks.length)

    const specialRes = filterAndSortBooks(mockBooks, { ...baseParams, q: '!@#$%^&*()' })
    expect(specialRes.total).toBe(0)
    expect(specialRes.items).toEqual([])
  })

  it('áp dụng logic OR trong cùng nhóm Thể loại và logic AND giữa các nhóm lọc khác nhau', () => {
    const res = filterAndSortBooks(mockBooks, {
      ...baseParams,
      categories: ['Văn học', 'Lịch sử'],
      minPrice: 60000,
      maxPrice: 150000,
      minRating: 4.5,
      inStock: true,
      pageSize: 50,
    })

    expect(res.total).toBeGreaterThan(0)
    for (const book of res.items) {
      expect(['Văn học', 'Lịch sử']).toContain(book.category)
      expect(book.price).toBeGreaterThanOrEqual(60000)
      expect(book.price).toBeLessThanOrEqual(150000)
      expect(book.rating).toBeGreaterThanOrEqual(4.5)
      expect(book.stock).toBeGreaterThan(0)
    }
  })

  it('sắp xếp đúng theo giá tăng dần, giá giảm dần, mới nhất và đánh giá cao nhất', () => {
    const asc = filterAndSortBooks(mockBooks, { ...baseParams, sort: 'price_asc', pageSize: 30 })
    const ascPrices = asc.items.map((b) => b.price)
    expect(ascPrices).toEqual([...ascPrices].sort((a, b) => a - b))

    const desc = filterAndSortBooks(mockBooks, { ...baseParams, sort: 'price_desc', pageSize: 30 })
    const descPrices = desc.items.map((b) => b.price)
    expect(descPrices).toEqual([...descPrices].sort((a, b) => b - a))

    const newest = filterAndSortBooks(mockBooks, { ...baseParams, sort: 'newest', pageSize: 30 })
    const years = newest.items.map((b) => b.publishYear)
    expect(years).toEqual([...years].sort((a, b) => b - a))

    const topRated = filterAndSortBooks(mockBooks, {
      ...baseParams,
      sort: 'rating_desc',
      pageSize: 30,
    })
    const ratings = topRated.items.map((b) => b.rating)
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a))
  })

  it('tự động điều chỉnh an toàn khi page vượt quá tổng số trang (?page=999)', () => {
    const res = filterAndSortBooks(mockBooks, { ...baseParams, page: 999, pageSize: 8 })
    expect(res.page).toBe(res.totalPages)
    expect(res.items.length).toBeGreaterThan(0)
  })
})

describe('parseSearchUrl & searchBooks AbortController', () => {
  it('chuẩn hóa an toàn URL lỗi (?page=-5, ?minPrice=-100, sort lạ)', () => {
    const parsed = parseSearchUrl(
      '?q=clean&category=Văn học,InvalidCat&minPrice=-500&maxPrice=200000&sort=unknown&page=-5',
    )
    expect(parsed.categories).toEqual(['Văn học'])
    expect(parsed.minPrice).toBe(0)
    expect(parsed.maxPrice).toBe(200000)
    expect(parsed.sort).toBe('relevance')
    expect(parsed.page).toBe(1)

    const qs = buildSearchQueryString(parsed)
    expect(qs).toContain('q=clean')
    expect(qs).not.toContain('page=')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('gọi fetch thật tới /api/books/search kèm query string và hủy bằng AbortSignal', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation((_input: RequestInfo | URL, init?: RequestInit) => {
        return new Promise<Response>((_resolve, reject) => {
          if (init?.signal?.aborted) {
            reject(new DOMException('Aborted', 'AbortError'))
            return
          }
          init?.signal?.addEventListener(
            'abort',
            () => reject(new DOMException('Aborted', 'AbortError')),
            { once: true },
          )
        })
      })

    const controller = new AbortController()
    const promise = searchBooks(
      { ...baseParams, q: 'dac nhan tam', categories: ['Kỹ năng sống', 'Văn học'], inStock: true },
      controller.signal,
    )

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const requestedUrl = String(fetchSpy.mock.calls[0][0])
    expect(requestedUrl).toContain('/api/books/search?')
    expect(requestedUrl).toContain('q=dac+nhan+tam')
    expect(requestedUrl).toContain('inStock=true')

    controller.abort()
    await expect(promise).rejects.toThrow()
  })

  it('gọi fetch thật tới /api/books/suggestions kèm tham số q và limit', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ books: [mockBooks[0]], authors: ['Robert C. Martin'] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const data = await fetchBookSuggestions('clean', 5)
    expect(data.books).toHaveLength(1)
    expect(data.authors).toContain('Robert C. Martin')
  })
})
