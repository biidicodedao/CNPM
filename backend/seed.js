const fs = require('node:fs')
const path = require('node:path')
const { Client } = require('pg')
require('dotenv').config({ path: path.join(__dirname, '.env') })

const COVER_PALETTES = [
  ['#232b37', '#fbf0d8', '#dfab66'],
  ['#e7ad39', '#282516', '#835714'],
  ['#163946', '#f4efe2', '#d2a561'],
  ['#76372e', '#faeacb', '#edb581'],
  ['#d1e0dd', '#223734', '#be714b'],
  ['#3d474f', '#fff0d0', '#d5a75e'],
  ['#e9e2cb', '#352822', '#a84b34'],
  ['#414857', '#faf0de', '#d9ca95'],
]

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildCoverDataUrl(title, author, category, index) {
  const [bg, ink, accent] = COVER_PALETTES[index % COVER_PALETTES.length]
  const shortTitle = escapeXml(title.slice(0, 26))
  const shortAuthor = escapeXml(author.slice(0, 24).toUpperCase())
  const shortCat = escapeXml(category.toUpperCase())
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 216"><rect width="144" height="216" fill="${bg}"/><rect width="5" height="216" fill="#000" opacity="0.22"/><circle cx="74" cy="134" r="34" fill="none" stroke="${accent}" stroke-width="1.2" opacity="0.75"/><text x="14" y="24" fill="${ink}" font-size="6" font-family="sans-serif">${shortCat}</text><text x="14" y="54" fill="${ink}" font-size="11" font-weight="700" font-family="Georgia,serif">${shortTitle}</text><line x1="14" y1="186" x2="130" y2="186" stroke="${ink}" stroke-width="0.6" opacity="0.5"/><text x="14" y="199" fill="${ink}" font-size="6.5" font-family="sans-serif">${shortAuthor}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const BOOKS_SEED = [
  {
    id: 'bk-01',
    title: 'Clean Code - Mã Sạch Và Con Đường Trở Thành Nghệ Nhân Phần Mềm',
    author: 'Robert C. Martin',
    isbn: '978-604-1-18901-0',
    category: 'Công nghệ thông tin',
    publisher: 'NXB Dân Trí',
    publishYear: 2022,
    price: 265000,
    rating: 4.8,
    stock: 18,
    description:
      'Cẩm nang kinh điển giúp lập trình viên rèn luyện tư duy viết mã sạch, dễ đọc, dễ bảo trì và áp dụng thực hành tái cấu trúc chuyên nghiệp.',
  },
  {
    id: 'bk-02',
    title: 'Thiết Kế Hệ Thống Dữ Liệu Lớn (Designing Data-Intensive Applications)',
    author: 'Martin Kleppmann',
    isbn: '978-604-1-20411-9',
    category: 'Công nghệ thông tin',
    publisher: 'NXB Khoa Học & Kỹ Thuật',
    publishYear: 2023,
    price: 345000,
    rating: 4.9,
    stock: 0,
    description:
      'Phân tích sâu sắc nền tảng kiến trúc hệ thống phân tán, cơ sở dữ liệu, hàng đợi thông điệp và xử lý luồng dữ liệu quy mô lớn.',
  },
  {
    id: 'bk-03',
    title: 'Lập Trình Viên Thực Dụng (The Pragmatic Programmer)',
    author: 'David Thomas & Andrew Hunt',
    isbn: '978-604-1-19502-8',
    category: 'Công nghệ thông tin',
    publisher: 'NXB Thế Giới',
    publishYear: 2021,
    price: 235000,
    rating: 4.7,
    stock: 12,
    description:
      'Tổng hợp những nguyên lý vượt thời gian như DRY, Orthogonality, tự động hóa kiểm thử và phát triển sự nghiệp kỹ sư phần mềm.',
  },
  {
    id: 'bk-04',
    title: 'Kiến Trúc Phần Mềm Tinh Gọn (Clean Architecture)',
    author: 'Robert C. Martin',
    isbn: '978-604-1-21008-0',
    category: 'Công nghệ thông tin',
    publisher: 'NXB Dân Trí',
    publishYear: 2023,
    price: 249000,
    rating: 4.6,
    stock: 9,
    description:
      'Hướng dẫn tổ chức ranh giới mô-đun, nguyên lý SOLID và tách biệt nghiệp vụ cốt lõi khỏi framework, giao diện hay cơ sở dữ liệu.',
  },
  {
    id: 'bk-05',
    title: 'Giải Thuật Và Cấu Trúc Dữ Liệu Hiện Đại',
    author: 'Jay Wengrow',
    isbn: '978-604-1-22319-6',
    category: 'Công nghệ thông tin',
    publisher: 'NXB Thông Tin & Truyền Thông',
    publishYear: 2024,
    price: 189000,
    rating: 4.5,
    stock: 25,
    description:
      'Trình bày trực quan độ phức tạp Big-O, bảng băm, cây nhị phân và đồ thị với các ví dụ thực tiễn dễ hiểu cho kỹ sư frontend và backend.',
  },
  {
    id: 'bk-06',
    title: 'Đắc Nhân Tâm',
    author: 'Dale Carnegie',
    isbn: '978-604-58-8912-1',
    category: 'Kỹ năng sống',
    publisher: 'NXB Tổng Hợp TP.HCM',
    publishYear: 2021,
    price: 86000,
    rating: 4.7,
    stock: 42,
    description:
      'Nghệ thuật ứng xử, lắng nghe chân thành và thu phục lòng người giúp xây dựng mối quan hệ bền vững trong công việc và cuộc sống.',
  },
  {
    id: 'bk-07',
    title: 'Tuổi Trẻ Đáng Giá Bao Nhiêu',
    author: 'Rosie Nguyễn',
    isbn: '978-604-53-7102-3',
    category: 'Kỹ năng sống',
    publisher: 'NXB Hội Nhà Văn',
    publishYear: 2020,
    price: 90000,
    rating: 4.3,
    stock: 19,
    description:
      'Lời tâm tình truyền cảm hứng cho người trẻ trên hành trình tự học, đi trải nghiệm thế giới và khám phá bản sắc cá nhân.',
  },
  {
    id: 'bk-08',
    title: 'Thói Quen Nguyên Tử (Atomic Habits)',
    author: 'James Clear',
    isbn: '978-604-77-9410-2',
    category: 'Kỹ năng sống',
    publisher: 'NXB Thế Giới',
    publishYear: 2023,
    price: 159000,
    rating: 4.9,
    stock: 30,
    description:
      'Phương pháp khoa học xây dựng thói quen tốt mỗi ngày chỉ với thay đổi 1% nhỏ bé nhưng tạo nên bước ngoặt dài hạn vượt bậc.',
  },
  {
    id: 'bk-09',
    title: 'Hiểu Về Trái Tim',
    author: 'Minh Niệm',
    isbn: '978-604-58-6341-1',
    category: 'Kỹ năng sống',
    publisher: 'NXB Tổng Hợp TP.HCM',
    publishYear: 2019,
    price: 138000,
    rating: 4.8,
    stock: 14,
    description:
      'Năm mươi bài chiêm nghiệm sâu lắng về hạnh phúc, khổ đau, giận hờn và lòng biết ơn giúp chữa lành tâm hồn giữa nhịp sống bận rộn.',
  },
  {
    id: 'bk-10',
    title: 'Cà Phê Cùng Tony',
    author: 'Tony Buổi Sáng',
    isbn: '978-604-1-09821-3',
    category: 'Kỹ năng sống',
    publisher: 'NXB Trẻ',
    publishYear: 2018,
    price: 95000,
    rating: 3.9,
    stock: 8,
    description:
      'Những câu chuyện dí dỏm, thực tế khơi dậy tinh thần dấn thân, tác phong chuyên nghiệp và khát vọng vươn ra biển lớn của thanh niên Việt.',
  },
  {
    id: 'bk-11',
    title: 'Nhà Giả Kim',
    author: 'Paulo Coelho',
    isbn: '978-604-53-9214-1',
    category: 'Văn học',
    publisher: 'NXB Hội Nhà Văn',
    publishYear: 2020,
    price: 79000,
    rating: 4.7,
    stock: 0,
    description:
      'Hành trình phiêu lưu vượt sa mạc của chàng chăn cừu Santiago đi tìm kho báu và lắng nghe tiếng nói vận mệnh từ trái tim mình.',
  },
  {
    id: 'bk-12',
    title: 'Mắt Biếc',
    author: 'Nguyễn Nhật Ánh',
    isbn: '978-604-1-14520-7',
    category: 'Văn học',
    publisher: 'NXB Trẻ',
    publishYear: 2021,
    price: 110000,
    rating: 4.6,
    stock: 22,
    description:
      'Câu chuyện tình đơn phương trong trẻo mà day dứt của Ngạn dành cho Hà Lan gắn liền với làng Đo Đo bình yên xứ Quảng.',
  },
  {
    id: 'bk-13',
    title: 'Dế Mèn Phiêu Lưu Ký',
    author: 'Tô Hoài',
    isbn: '978-604-2-23110-7',
    category: 'Văn học',
    publisher: 'NXB Kim Đồng',
    publishYear: 2022,
    price: 65000,
    rating: 4.8,
    stock: 35,
    description:
      'Tác phẩm văn học thiếu nhi kinh điển của Việt Nam kể về chuyến chu du đầy bài học trưởng thành và tình bạn của chú Dế Mèn.',
  },
  {
    id: 'bk-14',
    title: 'Rừng Na Uy',
    author: 'Haruki Murakami',
    isbn: '978-604-53-8119-0',
    category: 'Văn học',
    publisher: 'NXB Hội Nhà Văn',
    publishYear: 2021,
    price: 145000,
    rating: 4.2,
    stock: 11,
    description:
      'Tiểu thuyết giàu chất thơ và hoài niệm về tuổi trưởng thành, tình yêu và nỗi cô đơn của Toru Watanabe tại Tokyo cuối thập niên 1960.',
  },
  {
    id: 'bk-15',
    title: 'Tư Duy Nhanh Và Chậm (Thinking, Fast and Slow)',
    author: 'Daniel Kahneman',
    isbn: '978-604-77-8105-8',
    category: 'Kinh tế',
    publisher: 'NXB Thế Giới',
    publishYear: 2022,
    price: 279000,
    rating: 4.7,
    stock: 0,
    description:
      'Công trình đạt giải Nobel Kinh tế giải mã hai hệ thống tư duy chi phối phán đoán, thiên kiến nhận thức và quyết định tài chính của con người.',
  },
  {
    id: 'bk-16',
    title: 'Tâm Lý Học Về Tiền',
    author: 'Morgan Housel',
    isbn: '978-604-34-1820-0',
    category: 'Kinh tế',
    publisher: 'NXB Dân Trí',
    publishYear: 2023,
    price: 168000,
    rating: 4.8,
    stock: 27,
    description:
      'Mười chín câu chuyện sắc sảo chứng minh quản lý tài chính thành công phụ thuộc vào hành vi và sự kỷ luật hơn là công thức phức tạp.',
  },
  {
    id: 'bk-17',
    title: 'Từ Tốt Đến Vĩ Đại (Good to Great)',
    author: 'Jim Collins',
    isbn: '978-604-1-17632-4',
    category: 'Kinh tế',
    publisher: 'NXB Trẻ',
    publishYear: 2020,
    price: 175000,
    rating: 4.4,
    stock: 15,
    description:
      'Nghiên cứu thực nghiệm về khả năng lãnh đạo cấp độ 5, văn hóa kỷ luật và khái niệm con nhím đưa doanh nghiệp bứt phá bền vững.',
  },
  {
    id: 'bk-18',
    title: 'Khởi Nghiệp Tinh Gọn (The Lean Startup)',
    author: 'Eric Ries',
    isbn: '978-604-1-15904-4',
    category: 'Kinh tế',
    publisher: 'NXB Trẻ',
    publishYear: 2019,
    price: 155000,
    rating: 3.6,
    stock: 6,
    description:
      'Phương pháp xây dựng sản phẩm khả dụng tối thiểu (MVP), đo lường thực tế và xoay trục linh hoạt để giảm thiểu rủi ro khởi nghiệp.',
  },
  {
    id: 'bk-19',
    title: 'Lược Sử Thời Gian',
    author: 'Stephen Hawking',
    isbn: '978-604-1-16209-9',
    category: 'Khoa học',
    publisher: 'NXB Trẻ',
    publishYear: 2022,
    price: 125000,
    rating: 4.7,
    stock: 17,
    description:
      'Chuyến du hành hấp dẫn khám phá vụ nổ Big Bang, hố đen, không-thời gian và khát vọng tìm kiếm lý thuyết thống nhất vạn vật.',
  },
  {
    id: 'bk-20',
    title: 'Vũ Trụ Trong Vỏ Hạt Dẻ',
    author: 'Stephen Hawking',
    isbn: '978-604-1-19844-9',
    category: 'Khoa học',
    publisher: 'NXB Trẻ',
    publishYear: 2023,
    price: 215000,
    rating: 4.6,
    stock: 10,
    description:
      'Tiếp nối Lược Sử Thời Gian với minh họa sinh động về thuyết tương đối, cơ học lượng tử, lý thuyết dây và du hành thời gian.',
  },
  {
    id: 'bk-21',
    title: 'Vì Sao Chúng Ta Ngủ (Why We Sleep)',
    author: 'Matthew Walker',
    isbn: '978-604-99-5102-2',
    category: 'Khoa học',
    publisher: 'NXB Lao Động',
    publishYear: 2024,
    price: 229000,
    rating: 4.8,
    stock: 13,
    description:
      'Khám phá khoa học thần kinh hiện đại về vai trò quyết định của giấc ngủ đối với trí nhớ, hệ miễn dịch, cảm xúc và tuổi thọ.',
  },
  {
    id: 'bk-22',
    title: 'Sapiens: Lược Sử Loài Người',
    author: 'Yuval Noah Harari',
    isbn: '978-604-77-6521-8',
    category: 'Lịch sử',
    publisher: 'NXB Tri Thức',
    publishYear: 2021,
    price: 255000,
    rating: 4.9,
    stock: 0,
    description:
      'Bức tranh toàn cảnh về ba cuộc cách mạng Nhận thức, Nông nghiệp và Khoa học đã định hình xã hội loài người từ thời tiền sử đến hiện đại.',
  },
  {
    id: 'bk-23',
    title: 'Búp Sen Xanh',
    author: 'Sơn Tùng',
    isbn: '978-604-2-25901-9',
    category: 'Lịch sử',
    publisher: 'NXB Kim Đồng',
    publishYear: 2023,
    price: 98000,
    rating: 4.9,
    stock: 28,
    description:
      'Tiểu thuyết lịch sử xúc động khắc họa thời niên thiếu và hành trình ra đi tìm đường cứu nước của Chủ tịch Hồ Chí Minh.',
  },
  {
    id: 'bk-24',
    title: 'Đại Việt Sử Ký Toàn Thư (Bản Tinh Tuyển)',
    author: 'Ngô Sĩ Liên & Các Sử Thần Triều Lê',
    isbn: '978-604-34-8910-1',
    category: 'Lịch sử',
    publisher: 'NXB Văn Học',
    publishYear: 2024,
    price: 320000,
    rating: 3.4,
    stock: 5,
    description:
      'Ấn bản lược tuyển có chú giải hiện đại bộ quốc sử đồ sộ ghi chép tiến trình dựng nước và giữ nước từ thời Hồng Bàng đến triều Hậu Lê.',
  },
  {
    id: 'bk-25',
    title: 'Tái Cấu Trúc Mã Nguồn (Refactoring)',
    author: 'Martin Fowler',
    isbn: '978-604-1-24510-5',
    category: 'Công nghệ thông tin',
    publisher: 'NXB Khoa Học & Kỹ Thuật',
    publishYear: 2024,
    price: 295000,
    rating: 4.8,
    stock: 16,
    description:
      'Danh mục các kỹ thuật cải tiến thiết kế mã nguồn từng bước nhỏ an toàn mà không làm thay đổi hành vi bên ngoài của phần mềm.',
  },
  {
    id: 'bk-26',
    title: 'Cho Tôi Xin Một Vé Đi Tuổi Thơ',
    author: 'Nguyễn Nhật Ánh',
    isbn: '978-604-1-15288-5',
    category: 'Văn học',
    publisher: 'NXB Trẻ',
    publishYear: 2022,
    price: 88000,
    rating: 4.7,
    stock: 24,
    description:
      'Chuyến tàu quay ngược về thế giới hồn nhiên của cu Mùi, Hải cò, Tí sún với những ước mơ giản dị làm rung động mọi thế hệ độc giả.',
  },
  {
    id: 'bk-27',
    title: 'Cha Giàu Cha Nghèo',
    author: 'Robert T. Kiyosaki',
    isbn: '978-604-1-13902-2',
    category: 'Kinh tế',
    publisher: 'NXB Trẻ',
    publishYear: 2021,
    price: 115000,
    rating: 4.5,
    stock: 0,
    description:
      'Bài học vỡ lòng về tư duy tài chính cá nhân, phân biệt tài sản với tiêu sản và cách xây dựng dòng tiền bền vững.',
  },
  {
    id: 'bk-28',
    title: 'Gen: Lịch Sử Và Tương Lai Của Nhân Loại',
    author: 'Siddhartha Mukherjee',
    isbn: '978-604-77-9981-7',
    category: 'Khoa học',
    publisher: 'NXB Dân Trí',
    publishYear: 2023,
    price: 310000,
    rating: 4.8,
    stock: 9,
    description:
      'Biên niên sử cuốn hút về di truyền học từ vườn đậu của Mendel đến công nghệ chỉnh sửa bộ gen CRISPR mở ra kỷ nguyên y học mới.',
  },
]

async function ensureDatabaseExists() {
  const dbName = process.env.DB_NAME || 'TIM_KIEM_SACH'
  const adminClient = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number.parseInt(process.env.DB_PORT || '5432', 10),
    database: 'postgres',
    user: process.env.DB_USER || 'postgres',
    password: String(process.env.DB_PASSWORD || ''),
  })

  try {
    await adminClient.connect()
    const check = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName])
    if (check.rowCount === 0) {
      const safeName = dbName.replace(/"/g, '""')
      await adminClient.query(`CREATE DATABASE "${safeName}"`)
      console.log(`✅ Đã tự động tạo database "${dbName}".`)
    }
  } finally {
    await adminClient.end()
  }
}

async function seedBooks() {
  await ensureDatabaseExists()
  const pool = require('./src/config/db')
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
    await client.query(schemaSql)

    for (let i = 0; i < BOOKS_SEED.length; i += 1) {
      const book = BOOKS_SEED[i]
      const coverUrl = buildCoverDataUrl(book.title, book.author, book.category, i)

      await client.query(
        `
        INSERT INTO books (
          id, title, author, isbn, category, publisher,
          publish_year, price, rating, cover_url, stock, description
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          author = EXCLUDED.author,
          isbn = EXCLUDED.isbn,
          category = EXCLUDED.category,
          publisher = EXCLUDED.publisher,
          publish_year = EXCLUDED.publish_year,
          price = EXCLUDED.price,
          rating = EXCLUDED.rating,
          cover_url = EXCLUDED.cover_url,
          stock = EXCLUDED.stock,
          description = EXCLUDED.description;
        `,
        [
          book.id,
          book.title,
          book.author,
          book.isbn,
          book.category,
          book.publisher,
          book.publishYear,
          book.price,
          book.rating,
          coverUrl,
          book.stock,
          book.description,
        ],
      )
    }

    await client.query('COMMIT')
    console.log(`✅ Đã khởi tạo bảng books (unaccent) và nạp thành công ${BOOKS_SEED.length} cuốn sách vào PostgreSQL!`)
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('❌ Lỗi khi khởi tạo và seed dữ liệu:', err)
    process.exitCode = 1
  } finally {
    client.release()
    await pool.end()
  }
}

seedBooks()
