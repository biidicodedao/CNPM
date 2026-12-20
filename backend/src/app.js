const express = require('express')
const bookRoutes = require('./routes/bookRoutes')

const app = express()

// Hỗ trợ CORS nhẹ nhàng cho môi trường phát triển mà không cần cài thêm thư viện ngoài
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    res.sendStatus(204)
    return
  }
  next()
})

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', message: 'Backend PostgreSQL đang hoạt động' })
})

app.use('/api/books', bookRoutes)

// Middleware xử lý lỗi tập trung
app.use((err, _req, res, _next) => {
  console.error('❌ Lỗi tại tầng API Backend:', err)
  res.status(500).json({
    error: 'Máy chủ gặp sự cố khi truy vấn cơ sở dữ liệu PostgreSQL.',
  })
})

module.exports = app
