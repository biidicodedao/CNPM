import { BookOpen, ShoppingBag } from 'lucide-react'
import type { Book } from '../types/book'
import SearchBar from './SearchBar'

interface BookSearchHeaderProps {
  queryValue: string
  history: string[]
  cartCount: number
  onQueryChange: (value: string) => void
  onSubmitSearch: (term: string) => void
  onSelectBook: (book: Book) => void
  onRemoveHistoryItem: (term: string) => void
  onClearHistory: () => void
  onResetAll: () => void
  onOpenCart: () => void
}

// Thanh Header cố định phía trên chứa thương hiệu Folio & Co., ô tìm kiếm và giỏ sách
export default function BookSearchHeader({
  queryValue,
  history,
  cartCount,
  onQueryChange,
  onSubmitSearch,
  onSelectBook,
  onRemoveHistoryItem,
  onClearHistory,
  onResetAll,
  onOpenCart,
}: BookSearchHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-xs">
      <div className="mx-auto grid min-h-[76px] w-full max-w-[1280px] grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-2.5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)_220px] xl:w-[calc(100%-96px)] xl:px-0">
        <button
          type="button"
          aria-label="Folio & Co. — Xem toàn bộ sách"
          onClick={onResetAll}
          className="flex min-h-11 w-fit items-center gap-2.5 rounded text-ink"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-accent text-white">
            <BookOpen className="size-5" />
          </span>
          <span className="font-serif text-[23px] font-bold tracking-[-.04em]">Folio &amp; Co.</span>
        </button>

        <SearchBar
          value={queryValue}
          history={history}
          onChange={onQueryChange}
          onSubmitSearch={onSubmitSearch}
          onSelectBook={onSelectBook}
          onRemoveHistoryItem={onRemoveHistoryItem}
          onClearHistory={onClearHistory}
        />

        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Giỏ sách, ${cartCount} cuốn`}
          className="col-start-2 row-start-1 flex min-h-11 items-center gap-2 rounded-md px-2.5 font-semibold hover:bg-wash sm:col-start-3 sm:justify-self-end"
        >
          <ShoppingBag className="size-5 text-accent" />
          <span>Giỏ sách</span>
          <span className="min-w-6 rounded-full bg-wash px-1.5 py-0.5 text-center text-xs font-bold text-accent tabular-nums">
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  )
}
