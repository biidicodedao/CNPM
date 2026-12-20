import { Clock, Trash2, User, X } from 'lucide-react'
import type { Book } from '../types/book'
import { formatCurrency } from '../utils/formatCurrency'
import BookCover from './BookCover'
import HighlightText from './HighlightText'

interface SearchSuggestionsDropdownProps {
  queryValue: string
  history: string[]
  matchingAuthors: string[]
  quickBooks: Book[]
  onPickKeyword: (term: string) => void
  onPickBook: (book: Book) => void
  onRemoveHistoryItem: (term: string) => void
  onClearHistory: () => void
}

// Bảng gợi ý xổ xuống: hiển thị lịch sử tìm kiếm, tác giả khớp và tối đa 5 gợi ý sách nhanh
export default function SearchSuggestionsDropdown({
  queryValue,
  history,
  matchingAuthors,
  quickBooks,
  onPickKeyword,
  onPickBook,
  onRemoveHistoryItem,
  onClearHistory,
}: SearchSuggestionsDropdownProps) {
  return (
    <div
      id="search-autocomplete-panel"
      aria-label="Gợi ý và lịch sử tìm kiếm"
      className="absolute inset-x-0 top-[calc(100%+8px)] z-40 max-h-[min(70vh,540px)] overflow-auto rounded-xl border border-line bg-white p-4 shadow-[0_12px_32px_#1a33331a] sm:p-5"
    >
      {history.length > 0 && (
        <section aria-label="Lịch sử tìm kiếm gần đây" className="mb-3 border-b border-line pb-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted uppercase">
              <Clock className="size-3.5" /> Lịch sử tìm kiếm
            </h2>
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-semibold text-muted hover:bg-wash hover:text-rose-700"
            >
              <Trash2 className="size-3" /> Xóa tất cả
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((term) => (
              <span
                key={term}
                className="inline-flex items-center gap-1 rounded-full bg-wash py-1 pr-1.5 pl-3 text-xs font-medium text-accent"
              >
                <button
                  type="button"
                  onClick={() => onPickKeyword(term)}
                  className="hover:underline"
                >
                  {term}
                </button>
                <button
                  type="button"
                  aria-label={`Xóa lịch sử ${term}`}
                  onClick={() => onRemoveHistoryItem(term)}
                  className="grid size-5 place-items-center rounded-full text-muted hover:bg-[#d6e8e4] hover:text-ink"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        </section>
      )}

      {matchingAuthors.length > 0 && (
        <section aria-label="Tác giả phù hợp" className="mb-3 border-b border-line pb-3">
          <h2 className="mb-1.5 text-xs font-bold tracking-wide text-muted uppercase">
            Tác giả gợi ý
          </h2>
          <div className="flex flex-wrap gap-2">
            {matchingAuthors.map((author) => (
              <button
                key={author}
                type="button"
                onClick={() => onPickKeyword(author)}
                className="flex min-h-9 items-center gap-2 rounded-md px-2 py-1 text-left text-sm hover:bg-wash"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#deebe7] text-accent">
                  <User className="size-3.5" />
                </span>
                <span className="font-medium">
                  <HighlightText text={author} highlight={queryValue} />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section aria-label="Gợi ý sách nhanh">
        <h2 className="mb-1.5 text-xs font-bold tracking-wide text-muted uppercase">
          {queryValue.trim() ? 'Gợi ý nhanh (tối đa 5 sách)' : 'Sách nổi bật'}
        </h2>
        {quickBooks.length > 0 ? (
          <div className="divide-y divide-line/60">
            {quickBooks.map((book) => (
              <button
                key={book.id}
                type="button"
                onClick={() => onPickBook(book)}
                className="flex w-full items-center gap-3 rounded-md px-1.5 py-2 text-left hover:bg-wash"
              >
                <BookCover book={book} size="thumb" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">
                    <HighlightText text={book.title} highlight={queryValue} />
                  </span>
                  <span className="block truncate text-xs text-muted">
                    <HighlightText text={book.author} highlight={queryValue} /> ·{' '}
                    <HighlightText text={book.publisher} highlight={queryValue} />
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-semibold text-accent tabular-nums">
                    {formatCurrency(book.price)}
                  </span>
                  {book.stock === 0 && (
                    <span className="text-[11px] font-medium text-rose-600">Hết hàng</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="py-3 text-sm text-muted">
            Không có gợi ý khớp với “{queryValue.trim()}”. Nhấn Enter để xem toàn bộ kết quả lọc.
          </p>
        )}
      </section>
    </div>
  )
}
