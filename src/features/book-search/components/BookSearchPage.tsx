import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Info } from 'lucide-react'
import { useBookSearch } from '../hooks/useBookSearch'
import { useSearchHistory } from '../hooks/useSearchHistory'
import type { Book, CartItem, ViewMode } from '../types/book'
import ActiveFilters from './ActiveFilters'
import BookDetailModal from './BookDetailModal'
import BookGrid from './BookGrid'
import BookSearchHeader from './BookSearchHeader'
import CartModal from './CartModal'
import FilterSidebar from './FilterSidebar'
import Pagination from './Pagination'
import ResultsToolbar from './ResultsToolbar'
import SearchHero from './SearchHero'

// Trang hoàn chỉnh lắp ráp các thành phần của mô-đun Tìm kiếm sách
export default function BookSearchPage() {
  const search = useBookSearch()
  const { history, addHistoryItem, removeHistoryItem, clearHistory } = useSearchHistory(5)

  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [cartMap, setCartMap] = useState<Record<string, CartItem>>({})
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const resultsSectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const cartItems = useMemo<CartItem[]>(
    () => Object.values(cartMap).filter((entry) => entry.quantity > 0),
    [cartMap],
  )

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  )

  function handleSubmitSearch(term: string) {
    const cleaned = term.trim()
    search.updateQuery(cleaned)
    if (cleaned) {
      addHistoryItem(cleaned)
    }
  }

  function handleUpdateCart(book: Book, delta: number) {
    if (book.stock <= 0) return
    setCartMap((prev) => {
      const current = prev[book.id]?.quantity ?? 0
      const next = Math.min(book.stock, Math.max(0, current + delta))
      if (next === 0) {
        const clone = { ...prev }
        delete clone[book.id]
        return clone
      }
      return { ...prev, [book.id]: { book, quantity: next } }
    })
    if (delta > 0 && !isCartOpen) {
      setToastMessage(`Đã thêm “${book.title}” vào giỏ sách.`)
    }
  }

  function handleChangePage(nextPage: number) {
    search.setPage(nextPage)
    resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <BookSearchHeader
        queryValue={search.queryInput}
        history={history}
        cartCount={cartCount}
        onQueryChange={search.updateQuery}
        onSubmitSearch={handleSubmitSearch}
        onSelectBook={setSelectedBook}
        onRemoveHistoryItem={removeHistoryItem}
        onClearHistory={clearHistory}
        onResetAll={search.resetAllFilters}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <SearchHero
          activeQuery={search.debouncedQuery}
          onResetSearch={search.resetAllFilters}
        />

        <div className="mx-auto grid w-full max-w-[1280px] gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[268px_minmax(0,1fr)] xl:w-[calc(100%-96px)] xl:px-0">
          <FilterSidebar
            categories={search.categories}
            categoryCounts={search.categoryCounts}
            minPrice={search.minPrice}
            maxPrice={search.maxPrice}
            priceRangeError={search.priceRangeError}
            minRating={search.minRating}
            inStock={search.inStock}
            isOpenMobile={mobileFiltersOpen}
            onCloseMobile={() => setMobileFiltersOpen(false)}
            onToggleCategory={search.toggleCategory}
            onChangePriceRange={search.setPriceRange}
            onChangeMinRating={search.setMinRating}
            onChangeInStock={search.setInStock}
            onResetFilters={search.resetAllFilters}
          />

          <div ref={resultsSectionRef} className="min-w-0 scroll-mt-24">
            {search.pageAdjustedFrom !== null && (
              <div
                role="status"
                className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#cbdeda] bg-wash px-3.5 py-2.5 text-xs text-accent"
              >
                <span className="flex items-center gap-2 font-medium">
                  <Info className="size-4 shrink-0" />
                  Trang {search.pageAdjustedFrom} vượt quá tổng số trang nên đã tự điều chỉnh về
                  trang hợp lệ.
                </span>
                <button
                  type="button"
                  onClick={() => handleChangePage(1)}
                  className="font-bold underline hover:text-ink"
                >
                  Về trang 1
                </button>
              </div>
            )}

            <ResultsToolbar
              total={search.total}
              page={search.page}
              pageSize={search.pageSize}
              activeQuery={search.debouncedQuery}
              sort={search.sort}
              viewMode={viewMode}
              activeFilterCount={search.activeFilterCount}
              simulateError={search.simulateError}
              onChangeSort={search.setSort}
              onChangeViewMode={setViewMode}
              onOpenMobileFilters={() => setMobileFiltersOpen(true)}
              onToggleSimulateError={() => search.setSimulateError(!search.simulateError)}
            />

            <ActiveFilters
              query={search.debouncedQuery}
              categories={search.categories}
              minPrice={search.minPrice}
              maxPrice={search.maxPrice}
              minRating={search.minRating}
              inStock={search.inStock}
              onClearQuery={() => search.updateQuery('')}
              onRemoveCategory={search.toggleCategory}
              onClearPrice={() => search.setPriceRange(null, null)}
              onClearRating={() => search.setMinRating(null)}
              onClearInStock={() => search.setInStock(false)}
              onResetAll={search.resetAllFilters}
            />

            <BookGrid
              status={search.status}
              books={search.books}
              pageSize={search.pageSize}
              viewMode={viewMode}
              highlightQuery={search.debouncedQuery}
              errorMessage={search.errorMessage}
              priceRangeError={search.priceRangeError}
              onRetry={search.retry}
              onResetFilters={search.resetAllFilters}
              onSelectBook={setSelectedBook}
              onAddToCart={(book) => handleUpdateCart(book, 1)}
            />

            {search.status === 'success' && (
              <Pagination
                currentPage={search.page}
                totalPages={search.totalPages}
                onPageChange={handleChangePage}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="mt-6 border-t border-line bg-white">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-muted sm:px-6 xl:w-[calc(100%-96px)] xl:px-0">
          <span className="font-serif text-lg font-bold text-ink">Folio &amp; Co.</span>
          <span>Hiệu sách trực tuyến độc lập · Đồ án Công nghệ phần mềm (Giá tính bằng VNĐ)</span>
        </div>
      </footer>

      <BookDetailModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onAddToCart={(book) => handleUpdateCart(book, 1)}
      />

      <CartModal
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCart}
      />

      <div
        aria-live="polite"
        className={`fixed right-4 bottom-4 z-40 max-w-[calc(100%-32px)] sm:right-8 sm:bottom-8 ${
          toastMessage
            ? 'flex items-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-white shadow-lg'
            : 'sr-only'
        }`}
      >
        {toastMessage && (
          <>
            <Check className="size-4 shrink-0" />
            <span>{toastMessage}</span>
          </>
        )}
      </div>
    </div>
  )
}
