const pool = require('../config/db')

const BOOK_CATEGORIES = [
  'Công nghệ thông tin',
  'Kinh tế',
  'Văn học',
  'Kỹ năng sống',
  'Khoa học',
  'Lịch sử',
]

function normalizeVietnameseJs(input) {
  if (!input) return ''
  return String(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
}

function normalizeIsbnJs(input) {
  return String(input || '')
    .replace(/[-\s]/g, '')
    .toLowerCase()
}

function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&')
}

function mapRowToBook(row) {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    isbn: row.isbn,
    category: row.category,
    publisher: row.publisher,
    publishYear: Number(row.publish_year),
    price: Number(row.price),
    rating: Number(row.rating),
    coverUrl: row.cover_url,
    stock: Number(row.stock),
    description: row.description,
  }
}

const SORT_CLAUSE_MAP = {
  relevance: 'relevance_score DESC, rating DESC, publish_year DESC, id ASC',
  newest: 'publish_year DESC, rating DESC, id ASC',
  price_asc: 'price ASC, id ASC',
  price_desc: 'price DESC, id ASC',
  rating_desc: 'rating DESC, publish_year DESC, id ASC',
}

/**
 * Truy vấn tìm kiếm, chấm điểm liên quan, lọc OR/AND, sắp xếp và phân trang trực tiếp trên PostgreSQL.
 */
async function searchBooksInDb({
  q = '',
  categories = [],
  minPrice = null,
  maxPrice = null,
  minRating = null,
  inStock = false,
  sort = 'relevance',
  page = 1,
  pageSize = 8,
}) {
  const normQuery = normalizeVietnameseJs(q)
  const escapedLike = escapeLikePattern(normQuery)
  const cleanIsbn = normalizeIsbnJs(q.trim())
  const isPartialIsbnDigits = /^\d{4,}$/.test(cleanIsbn)
  const escapedIsbnLike = escapeLikePattern(cleanIsbn)

  const hasKeyword = normQuery.length > 0
  const values = [
    cleanIsbn, // $1: ISBN chuẩn hóa
    `${escapedLike}%`, // $2: khớp đầu tên sách (+50)
    `%${escapedLike}%`, // $3: chứa trong tên sách / tác giả / mô tả / NXB
    isPartialIsbnDigits, // $4: cờ cho phép tìm một phần mã ISBN >= 4 chữ số
    `%${escapedIsbnLike}%`, // $5: pattern LIKE cho một phần ISBN
    hasKeyword, // $6: cờ có từ khóa tìm kiếm hay không
  ]

  let paramIndex = 7
  const preCategoryConditions = []

  if (hasKeyword) {
    preCategoryConditions.push('s.relevance_score > 0')
  }

  if (minPrice !== null) {
    preCategoryConditions.push(`s.price >= $${paramIndex}`)
    values.push(minPrice)
    paramIndex += 1
  }

  if (maxPrice !== null) {
    preCategoryConditions.push(`s.price <= $${paramIndex}`)
    values.push(maxPrice)
    paramIndex += 1
  }

  if (minRating !== null) {
    preCategoryConditions.push(`s.rating >= $${paramIndex}`)
    values.push(minRating)
    paramIndex += 1
  }

  if (inStock) {
    preCategoryConditions.push('s.stock > 0')
  }

  const preWhereSql =
    preCategoryConditions.length > 0 ? `WHERE ${preCategoryConditions.join(' AND ')}` : ''

  const baseCteSql = `
    WITH scored AS (
      SELECT
        b.*,
        (
          CASE WHEN $1 <> '' AND regexp_replace(lower(b.isbn), '[-\\s]', '', 'g') = $1 THEN 100 ELSE 0 END +
          CASE WHEN $6::boolean AND vn_normalize(b.title) LIKE $2 ESCAPE '\\' THEN 50 ELSE 0 END +
          CASE WHEN $6::boolean AND vn_normalize(b.title) LIKE $3 ESCAPE '\\' THEN 30 ELSE 0 END +
          CASE WHEN $6::boolean AND vn_normalize(b.author) LIKE $3 ESCAPE '\\' THEN 20 ELSE 0 END +
          CASE WHEN $6::boolean AND (
            vn_normalize(b.description) LIKE $3 ESCAPE '\\' OR
            vn_normalize(b.publisher) LIKE $3 ESCAPE '\\'
          ) THEN 5 ELSE 0 END +
          CASE WHEN $4::boolean
            AND regexp_replace(lower(b.isbn), '[-\\s]', '', 'g') <> $1
            AND regexp_replace(lower(b.isbn), '[-\\s]', '', 'g') LIKE $5 ESCAPE '\\'
          THEN 40 ELSE 0 END
        ) AS relevance_score
      FROM books b
    ),
    pre_category AS (
      SELECT * FROM scored s
      ${preWhereSql}
    )
  `

  // 1. Đếm số lượng sách theo từng thể loại (trước khi lọc nhóm category để hỗ trợ chọn nhiều OR)
  const countsResult = await pool.query(
    `${baseCteSql} SELECT category, COUNT(*)::int AS count FROM pre_category GROUP BY category`,
    values,
  )

  const categoryCounts = BOOK_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = 0
    return acc
  }, {})

  for (const row of countsResult.rows) {
    if (Object.prototype.hasOwnProperty.call(categoryCounts, row.category)) {
      categoryCounts[row.category] = row.count
    }
  }

  // 2. Lọc theo danh sách thể loại (logic OR bằng ANY)
  const dataValues = [...values]
  let categoryFilterSql = ''
  if (categories.length > 0) {
    categoryFilterSql = `WHERE category = ANY($${paramIndex}::text[])`
    dataValues.push(categories)
    paramIndex += 1
  }

  const countFinalResult = await pool.query(
    `${baseCteSql} SELECT COUNT(*)::int AS total FROM pre_category ${categoryFilterSql}`,
    dataValues,
  )

  const total = countFinalResult.rows[0]?.total ?? 0
  const safePageSize = Math.min(Math.max(1, pageSize), 50)
  const totalPages = Math.max(1, Math.ceil(total / safePageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const offset = (safePage - 1) * safePageSize

  const orderByClause = SORT_CLAUSE_MAP[sort] || SORT_CLAUSE_MAP.relevance

  const itemsValues = [...dataValues, safePageSize, offset]
  const limitParam = `$${paramIndex}`
  const offsetParam = `$${paramIndex + 1}`

  const itemsResult = await pool.query(
    `
    ${baseCteSql}
    SELECT *
    FROM pre_category
    ${categoryFilterSql}
    ORDER BY ${orderByClause}
    LIMIT ${limitParam} OFFSET ${offsetParam}
    `,
    itemsValues,
  )

  return {
    items: itemsResult.rows.map(mapRowToBook),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
    categoryCounts,
  }
}

/**
 * Truy vấn gợi ý nhanh cho ô Autocomplete (tối đa limit cuốn sách + tối đa 3 tác giả khớp).
 */
async function getSuggestionsFromDb(rawQuery = '', limit = 5) {
  const safeLimit = Math.min(Math.max(1, limit), 10)
  const normQuery = normalizeVietnameseJs(rawQuery)

  if (!normQuery) {
    const topBooksRes = await pool.query(
      'SELECT * FROM books ORDER BY rating DESC, publish_year DESC LIMIT $1',
      [safeLimit],
    )
    const topAuthorsRes = await pool.query(
      'SELECT author FROM books GROUP BY author ORDER BY MAX(rating) DESC LIMIT 3',
    )
    return {
      books: topBooksRes.rows.map(mapRowToBook),
      authors: topAuthorsRes.rows.map((r) => r.author),
    }
  }

  const searchRes = await searchBooksInDb({
    q: rawQuery,
    sort: 'relevance',
    page: 1,
    pageSize: safeLimit,
  })

  const escapedLike = `%${escapeLikePattern(normQuery)}%`
  const authorsRes = await pool.query(
    `
    SELECT DISTINCT author
    FROM books
    WHERE vn_normalize(author) LIKE $1 ESCAPE '\\'
    ORDER BY author ASC
    LIMIT 3
    `,
    [escapedLike],
  )

  return {
    books: searchRes.items,
    authors: authorsRes.rows.map((r) => r.author),
  }
}

module.exports = {
  BOOK_CATEGORIES,
  searchBooksInDb,
  getSuggestionsFromDb,
}
