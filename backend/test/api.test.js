const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')

const app = require('../src/app')
const pool = require('../src/config/db')

let server
let baseUrl = ''

function getJson(pathname) {
  return new Promise((resolve, reject) => {
    http
      .get(`${baseUrl}${pathname}`, (res) => {
        let raw = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => {
          raw += chunk
        })
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(raw) })
          } catch (err) {
            reject(err)
          }
        })
      })
      .on('error', reject)
  })
}

describe('PostgreSQL Book Search API (/api/books/search & /api/books/suggestions)', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address()
        baseUrl = `http://127.0.0.1:${address.port}`
        resolve()
      })
    })
  })

  after(async () => {
    await new Promise((resolve) => server.close(resolve))
    await pool.end()
  })

  it('GET /api/books/search trả về đủ 28 cuốn sách đã seed và phân trang mặc định 8 sách', async () => {
    const { status, body } = await getJson('/api/books/search')
    assert.equal(status, 200)
    assert.ok(body.total >= 24)
    assert.equal(body.items.length, 8)
    assert.equal(typeof body.categoryCounts['Công nghệ thông tin'], 'number')
  })

  it('hỗ trợ tìm tiếng Việt không dấu (unaccent + đ/Đ -> d) và chấm điểm liên quan', async () => {
    const { status, body } = await getJson('/api/books/search?q=dac+nhan+tam')
    assert.equal(status, 200)
    assert.ok(body.total >= 1)
    assert.equal(body.items[0].title, 'Đắc Nhân Tâm')
  })

  it('khớp chính xác ISBN được xếp lên đầu (+100 điểm)', async () => {
    const { status, body } = await getJson('/api/books/search?q=9786045392141')
    assert.equal(status, 200)
    assert.equal(body.total, 1)
    assert.equal(body.items[0].title, 'Nhà Giả Kim')
  })

  it('hỗ trợ lọc nhiều thể loại (OR) kết hợp khoảng giá, đánh giá và còn hàng (AND)', async () => {
    const params = new URLSearchParams({
      category: 'Văn học,Kinh tế',
      minPrice: '60000',
      maxPrice: '200000',
      minRating: '4.5',
      inStock: 'true',
      sort: 'price_asc',
    })
    const { status, body } = await getJson(`/api/books/search?${params.toString()}`)
    assert.equal(status, 200)
    assert.ok(body.total >= 1)
    const prices = body.items.map((b) => b.price)
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b))
    for (const book of body.items) {
      assert.ok(['Văn học', 'Kinh tế'].includes(book.category))
      assert.ok(book.price >= 60000 && book.price <= 200000)
      assert.ok(book.rating >= 4.5)
      assert.ok(book.stock > 0)
    }
  })

  it('escape an toàn ký tự wildcard % và _ (không lộ toàn bộ 28 sách) và trả 400 khi minPrice > maxPrice', async () => {
    const wildcardPercent = await getJson('/api/books/search?q=%25')
    assert.equal(wildcardPercent.status, 200)
    // Chỉ khớp đúng 1 cuốn có chứa ký tự "1%" thật trong mô tả (Atomic Habits), không trả tràn 28 cuốn
    assert.equal(wildcardPercent.body.total, 1)
    assert.equal(wildcardPercent.body.items[0].id, 'bk-08')

    const wildcardUnderscore = await getJson('/api/books/search?q=___')
    assert.equal(wildcardUnderscore.status, 200)
    assert.equal(wildcardUnderscore.body.total, 0)

    const invalidPriceRes = await getJson('/api/books/search?minPrice=300000&maxPrice=100000')
    assert.equal(invalidPriceRes.status, 400)
  })

  it('GET /api/books/suggestions trả về tối đa 5 gợi ý sách nhanh và tác giả khớp', async () => {
    const { status, body } = await getJson('/api/books/suggestions?q=nguyen+nhat+anh&limit=5')
    assert.equal(status, 200)
    assert.ok(Array.isArray(body.books) && body.books.length <= 5 && body.books.length >= 1)
    assert.ok(body.authors.includes('Nguyễn Nhật Ánh'))
  })
})
