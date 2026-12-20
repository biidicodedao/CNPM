import { useEffect } from 'react'
import { Barcode, Building2, Calendar, Layers, ShoppingBag, Star, X } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import type { Book } from '../types/book'
import { formatCurrency } from '../utils/formatCurrency'
import BookCover from './BookCover'

interface BookDetailModalProps {
  book: Book | null
  onClose: () => void
  onAddToCart: (book: Book) => void
}

// Hộp thoại xem chi tiết thông tin sách; khóa nút đặt mua khi stock === 0
export default function BookDetailModal({
  book,
  onClose,
  onAddToCart,
}: BookDetailModalProps) {
  useEffect(() => {
    if (!book) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [book, onClose])

  if (!book) return null

  const isOutOfStock = book.stock <= 0

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102a32]/50 p-4"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-line bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral">{book.category}</Badge>
            {isOutOfStock ? (
              <Badge tone="danger">Hết hàng</Badge>
            ) : (
              <Badge tone="success">Còn {book.stock} cuốn trong kho</Badge>
            )}
          </div>
          <button
            type="button"
            aria-label="Đóng chi tiết sách"
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-md text-muted hover:bg-wash hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 sm:grid-cols-[210px_minmax(0,1fr)]">
          <BookCover book={book} size="modal" />

          <div className="flex flex-col">
            <h2
              id="book-detail-title"
              className="text-xl leading-snug font-bold tracking-tight text-ink sm:text-2xl"
            >
              {book.title}
            </h2>
            <p className="mt-1 text-base font-medium text-muted">{book.author}</p>

            <div className="mt-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-sm font-bold text-amber-800">
                <Star className="size-4 fill-[#D97706] text-[#D97706]" />
                {book.rating.toFixed(1)} / 5.0
              </span>
              <span className="text-xs text-muted">Đánh giá độc giả</span>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-2 rounded-lg bg-[#f7f9fa] p-3 text-xs sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Barcode className="size-4 shrink-0 text-accent" />
                <div>
                  <dt className="text-muted">Mã ISBN</dt>
                  <dd className="font-semibold text-ink tabular-nums">{book.isbn}</dd>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="size-4 shrink-0 text-accent" />
                <div>
                  <dt className="text-muted">Nhà xuất bản</dt>
                  <dd className="font-semibold text-ink">{book.publisher}</dd>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="size-4 shrink-0 text-accent" />
                <div>
                  <dt className="text-muted">Năm xuất bản</dt>
                  <dd className="font-semibold text-ink tabular-nums">{book.publishYear}</dd>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="size-4 shrink-0 text-accent" />
                <div>
                  <dt className="text-muted">Tình trạng</dt>
                  <dd className="font-semibold text-ink">
                    {isOutOfStock ? 'Tạm hết hàng' : `Sẵn sàng (${book.stock} cuốn)`}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-4">
              <h3 className="text-xs font-bold tracking-wide text-muted uppercase">
                Giới thiệu nội dung
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">{book.description}</p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <div>
                <span className="block text-xs text-muted">Giá bìa ưu đãi</span>
                <span className="text-2xl font-bold text-accent tabular-nums">
                  {formatCurrency(book.price)}
                </span>
              </div>

              <Button
                variant="primary"
                disabled={isOutOfStock}
                onClick={() => onAddToCart(book)}
              >
                <ShoppingBag className="size-4" />
                {isOutOfStock ? 'Hết hàng — Không thể đặt' : 'Thêm vào giỏ sách'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
