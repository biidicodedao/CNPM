const {
  BOOK_CATEGORIES,
  searchBooksInDb,
  getSuggestionsFromDb,
} = require('../repositories/bookRepository')

const VALID_SORTS = ['relevance', 'newest', 'price_asc', 'price_desc', 'rating_desc']

function parseOptionalNonNegativeInt(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === '') return null
  const num = Number(raw)
  if (!Number.isFinite(num)) return Number.NaN
  return Math.max(0, Math.round(num))
}

function parseCategoriesParam(rawCategory) {
  if (!rawCategory) return []
  const list = Array.isArray(rawCategory) ? rawCategory : [rawCategory]
  const parsed = list
    .flatMap((entry) => String(entry).split(','))
    .map((item) => item.trim())
    .filter((item) => BOOK_CATEGORIES.includes(item))

  return Array.from(new Set(parsed))
}

async function handleSearchBooks(req, res, next) {
  try {
    if (req.query.simulateError === 'true') {
      res.status(503).json({
        error:
          'Không thể kết nối tới máy chủ danh mục sách. Vui lòng kiểm tra kết nối mạng và thử lại.',
      })
      return
    }

    const minPrice = parseOptionalNonNegativeInt(req.query.minPrice)
    const maxPrice = parseOptionalNonNegativeInt(req.query.maxPrice)

    if (Number.isNaN(minPrice) || Number.isNaN(maxPrice)) {
      res.status(400).json({ error: 'Tham số khoảng giá không hợp lệ.' })
      return
    }

    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
      res.status(400).json({ error: 'Giá tối thiểu không được lớn hơn giá tối đa.' })
      return
    }

    let minRating = null
    if (req.query.minRating !== undefined && String(req.query.minRating).trim() !== '') {
      const parsedRating = Number(req.query.minRating)
      if (!Number.isFinite(parsedRating) || parsedRating < 0 || parsedRating > 5) {
        res.status(400).json({ error: 'Tham số đánh giá tối thiểu không hợp lệ.' })
        return
      }
      minRating = parsedRating
    }

    const rawPage = Number.parseInt(String(req.query.page ?? '1'), 10)
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1

    const rawPageSize = Number.parseInt(String(req.query.pageSize ?? '8'), 10)
    const pageSize = Number.isFinite(rawPageSize) && rawPageSize >= 1 ? rawPageSize : 8

    const rawSort = String(req.query.sort ?? 'relevance')
    const sort = VALID_SORTS.includes(rawSort) ? rawSort : 'relevance'

    const result = await searchBooksInDb({
      q: String(req.query.q ?? ''),
      categories: parseCategoriesParam(req.query.category),
      minPrice,
      maxPrice,
      minRating,
      inStock: req.query.inStock === 'true' || req.query.inStock === '1',
      sort,
      page,
      pageSize,
    })

    res.status(200).json(result)
  } catch (err) {
    next(err)
  }
}

async function handleGetSuggestions(req, res, next) {
  try {
    const q = String(req.query.q ?? '')
    const rawLimit = Number.parseInt(String(req.query.limit ?? '5'), 10)
    const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? rawLimit : 5

    const suggestions = await getSuggestionsFromDb(q, limit)
    res.status(200).json(suggestions)
  } catch (err) {
    next(err)
  }
}

module.exports = {
  handleSearchBooks,
  handleGetSuggestions,
}
