import { useEffect } from 'react'
import { Minus, Plus, ShoppingBag, X } from 'lucide-react'
import Button from '../../../components/ui/Button'
import type { Book, CartItem } from '../types/book'
import { formatCurrency } from '../utils/formatCurrency'

interface CartModalProps {
  isOpen: boolean
  items: CartItem[]
  onClose: () => void
  onUpdateQuantity: (book: Book, delta: number) => void
}

// Hộp thoại giỏ sách trong phiên duyệt hiện tại theo thiết kế Folio & Co.
export default function CartModal({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
}: CartModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.book.price * item.quantity, 0)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102a32]/45 p-4"
    >
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-line bg-white p-5 text-ink shadow-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 id="cart-modal-title" className="flex items-center gap-2 text-xl font-bold">
            <ShoppingBag className="size-5 text-accent" />
            Giỏ sách của bạn <span className="text-sm font-normal text-muted">({totalCount})</span>
          </h2>
          <button
            type="button"
            aria-label="Đóng giỏ sách"
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-md hover:bg-wash"
          >
            <X className="size-5" />
          </button>
        </div>

        {items.length > 0 ? (
          <>
            <ul className="divide-y divide-line">
              {items.map(({ book, quantity }) => (
                <li
                  key={book.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{book.title}</p>
                    <p className="text-xs text-muted tabular-nums">
                      {formatCurrency(book.price)} · Tồn kho: {book.stock}
                    </p>
                  </div>
                  <div className="flex items-center rounded-md border border-line">
                    <button
                      type="button"
                      aria-label={`Giảm một cuốn ${book.title}`}
                      onClick={() => onUpdateQuantity(book, -1)}
                      className="inline-flex size-9 items-center justify-center hover:bg-wash"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="min-w-7 text-center text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= book.stock}
                      aria-label={`Thêm một cuốn ${book.title}`}
                      onClick={() => onUpdateQuantity(book, 1)}
                      className="inline-flex size-9 items-center justify-center hover:bg-wash disabled:cursor-not-allowed disabled:text-muted"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t border-line pt-4 text-base font-bold">
              <span>Tạm tính</span>
              <span className="text-accent tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            <p className="mt-1.5 text-xs text-muted">
              Giỏ sách được lưu tạm trong phiên tra cứu hiện tại để hỗ trợ trải nghiệm chọn sách.
            </p>
          </>
        ) : (
          <p className="py-8 text-center text-sm text-muted">
            Giỏ sách của bạn đang trống. Hãy chọn một cuốn sách yêu thích từ danh mục!
          </p>
        )}

        <Button variant="primary" onClick={onClose} className="mt-5 w-full">
          Tiếp tục khám phá sách
        </Button>
      </div>
    </div>
  )
}
