const path = require('node:path')
require('dotenv').config({ path: path.join(__dirname, '.env') })

const app = require('./src/app')
const pool = require('./src/config/db')

const PORT = Number.parseInt(process.env.PORT || '5000', 10)

async function startServer() {
  try {
    await pool.query('SELECT 1')
    console.log('✅ Đã kết nối cơ sở dữ liệu PostgreSQL (TIM_KIEM_SACH)')
    app.listen(PORT, () => {
      console.log(`🚀 Backend API đang lắng nghe tại http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('❌ Không thể kết nối PostgreSQL khi khởi động Backend:', err.message)
    process.exit(1)
  }
}

startServer()
