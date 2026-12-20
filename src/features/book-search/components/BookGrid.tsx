import { AlertCircle, RotateCcw, SearchX } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Skeleton from '../../../components/ui/Skeleton'
import type { Book, SearchStatus, ViewMode } from '../types/book'
import BookCard from './BookCard'

interface BookGridProps {
  status: SearchStatus
  books: Book[]
  pageSize: number
  viewMode: ViewMode
  highlightQuery: string
  errorMessage: string
  priceRangeError: string | null
  onRetry: () => void
  onResetFilters: () => void
  onSelectBook: (book: Book) => void
  onAddToCart: (book: Book) => void
}

// Lưới hiển thị sách xử lý đủ 4 trạng thái: loading, error, empty, success
export default function BookGrid({
  status,
  books,
  pageSize,
  viewMode,
  highlightQuery,
  errorMessage,
  priceRangeError,
  onRetry,
  onResetFilters,
  onSelectBook,
  onAddToCart,
}: BookGridProps) {
  const gridLayoutClass =
    viewMode === 'grid'
      ? 'grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
      : 'grid-cols-1'

  if (status === 'loading') {
    return (
      <div
        aria-busy="true"
        aria-label="Đang tải danh sách sách"
        className={`grid gap-4 xl:gap-6 ${gridLayoutClass}`}
      >
        {Array.from({ length: pageSize }, (_, index) => (
          <div
            key={index}
            className="flex flex-col rounded-lg border border-line bg-white p-3"
          >
            <Skeleton className="h-[220px] w-full" />
            <div className="mt-3 flex gap-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="mt-2.5 h-5 w-4/5" />
            <Skeleton className="mt-2 h-4 w-1/2" />
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-9 w-28" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div
        role="alert"
        className="rounded-lg border border-rose-200 bg-white px-4 py-14 text-center"
      >
        <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-rose-50 text-rose-600">
          <AlertCircle className="size-6" />
        </div>
        <h2 className="text-xl font-bold text-ink">Không thể tải dữ liệu sách</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          {errorMessage || 'Đã xảy ra sự cố kết nối tạm thời. Vui lòng thử lại sau giây lát.'}
        </p>
        <Button variant="primary" onClick={onRetry} className="mt-5">
          <RotateCcw className="size-4" /> Thử lại
        </Button>
      </div>
    )
  }

  if (status === 'empty') {
    return (
      <div className="rounded-lg border border-line bg-white px-4 py-16 text-center">
        <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-wash text-accent">
          <SearchX className="size-6" />
        </div>
        <h2 className="text-xl font-bold text-ink">Không tìm thấy sách phù hợp</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          {priceRangeError
            ? priceRangeError
            : 'Hãy thử đổi từ khóa tìm kiếm khác hoặc gỡ bớt các điều kiện lọc hiện tại.'}
        </p>
        <Button variant="primary" onClick={onResetFilters} className="mt-5">
          Xóa bộ lọc
        </Button>
      </div>
    )
  }

  return (
    <div className={`grid gap-4 xl:gap-6 ${gridLayoutClass}`}>
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          viewMode={viewMode}
          highlightQuery={highlightQuery}
          onSelectBook={onSelectBook}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  )
}
