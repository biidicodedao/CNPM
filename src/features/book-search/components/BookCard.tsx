import { Plus, Star } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import type { Book, ViewMode } from '../types/book'
import { formatCurrency } from '../utils/formatCurrency'
import BookCover from './BookCover'
import HighlightText from './HighlightText'

interface BookCardProps {
  book: Book
  viewMode: ViewMode
  highlightQuery: string
  onSelectBook: (book: Book) => void
  onAddToCart: (book: Book) => void
}

// Thẻ hiển thị thông tin tóm tắt của 1 cuốn sách trong danh sách kết quả
export default function BookCard({
  book,
  viewMode,
  highlightQuery,
  onSelectBook,
  onAddToCart,
}: BookCardProps) {
  const isOutOfStock = book.stock <= 0

  return (
    <article
      onClick={() => onSelectBook(book)}
      className={`group min-w-0 cursor-pointer rounded-lg border border-line bg-white p-3 transition-all hover:border-[#a0bbb9] hover:shadow-[0_6px_20px_#0f4c5c12] ${
        viewMode === 'list'
          ? 'grid grid-cols-[104px_minmax(0,1fr)] gap-4 sm:grid-cols-[148px_minmax(0,1fr)] [&>div:first-child]:min-h-36'
          : 'flex flex-col'
      }`}
    >
      <BookCover book={book} size="card" />

      <div
        className={`flex min-w-0 flex-1 flex-col ${
          viewMode === 'grid' ? 'pt-3' : 'py-1 sm:pr-2'
        }`}
      >
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <Badge tone="neutral">{book.category}</Badge>
          {isOutOfStock ? (
            <Badge tone="danger">Hết hàng</Badge>
          ) : (
            <Badge tone="teal">Còn {book.stock} cuốn</Badge>
          )}
        </div>

        <h2
          title={book.title}
          className="line-clamp-2 text-base leading-[1.32] font-bold tracking-[-.015em] text-ink group-hover:text-accent"
        >
          <HighlightText text={book.title} highlight={highlightQuery} />
        </h2>

        <p title={book.author} className="mt-1 truncate text-sm text-muted">
          <HighlightText text={book.author} highlight={highlightQuery} />
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs tabular-nums">
          <Star className="size-4 fill-[#D97706] text-[#D97706]" />
          <span className="font-semibold text-ink">{book.rating.toFixed(1)}</span>
          <span className="text-muted">· {book.publishYear}</span>
          <span className="truncate text-muted">· {book.publisher}</span>
        </div>

        {viewMode === 'list' && (
          <p className="mt-2 line-clamp-2 text-sm text-[#4a5a6a]">{book.description}</p>
        )}

        <div
          className={`mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 ${
            viewMode === 'list' ? 'mt-3 sm:max-w-[360px]' : 'mt-3'
          }`}
        >
          <span className="text-[17px] font-bold tracking-[-.02em] text-ink tabular-nums">
            {formatCurrency(book.price)}
          </span>

          <Button
            variant="primary"
            size="sm"
            disabled={isOutOfStock}
            aria-label={
              isOutOfStock
                ? `${book.title} hiện đã hết hàng`
                : `Thêm ${book.title} vào giỏ sách`
            }
            onClick={(event) => {
              event.stopPropagation()
              onAddToCart(book)
            }}
          >
            {isOutOfStock ? (
              'Hết hàng'
            ) : (
              <>
                <Plus className="size-3.5" /> Thêm vào giỏ
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  )
}
