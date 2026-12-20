import { ChevronDown, LayoutGrid, List, SlidersHorizontal, WifiOff } from 'lucide-react'
import type { SortOption, ViewMode } from '../types/book'

interface ResultsToolbarProps {
  total: number
  page: number
  pageSize: number
  activeQuery: string
  sort: SortOption
  viewMode: ViewMode
  activeFilterCount: number
  simulateError: boolean
  onChangeSort: (nextSort: SortOption) => void
  onChangeViewMode: (mode: ViewMode) => void
  onOpenMobileFilters: () => void
  onToggleSimulateError: () => void
}

const SORT_LABELS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: 'relevance', label: 'Liên quan nhất' },
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
  { value: 'rating_desc', label: 'Đánh giá cao nhất' },
]

// Thanh công cụ phía trên danh sách kết quả: tổng số sách, sắp xếp, đổi giao diện & nút lọc mobile
export default function ResultsToolbar({
  total,
  page,
  pageSize,
  activeQuery,
  sort,
  viewMode,
  activeFilterCount,
  simulateError,
  onChangeSort,
  onChangeViewMode,
  onOpenMobileFilters,
  onToggleSimulateError,
}: ResultsToolbarProps) {
  const startIndex = total > 0 ? (page - 1) * pageSize + 1 : 0
  const endIndex = Math.min(page * pageSize, total)
  const trimmedQuery = activeQuery.trim()

  return (
    <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileFilters}
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-line bg-white px-3.5 text-sm font-semibold hover:bg-wash lg:hidden"
        >
          <SlidersHorizontal className="size-4 text-accent" />
          <span>Bộ lọc{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
        </button>

        <p aria-live="polite" className="text-sm text-muted">
          Tìm thấy <strong className="font-bold text-ink tabular-nums">{total} cuốn sách</strong>
          {total > 0 && (
            <span className="hidden sm:inline">
              {' '}
              (hiển thị{' '}
              <strong className="font-semibold text-ink tabular-nums">
                {startIndex}–{endIndex}
              </strong>
              )
            </span>
          )}
          {trimmedQuery && (
            <>
              {' '}
              cho <span className="font-medium text-ink">“{trimmedQuery}”</span>
            </>
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          aria-pressed={simulateError}
          onClick={onToggleSimulateError}
          title="Bật/tắt giả lập sự cố mạng để kiểm tra trạng thái Error"
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors ${
            simulateError
              ? 'border-rose-300 bg-rose-50 text-rose-700'
              : 'border-line bg-white text-muted hover:border-accent hover:text-ink'
          }`}
        >
          <WifiOff className="size-3.5" />
          <span>{simulateError ? 'Đang giả lập lỗi' : 'Test lỗi mạng'}</span>
        </button>

        <label className="flex items-center gap-2 text-sm">
          <span className="hidden text-muted sm:inline">Sắp xếp</span>
          <span className="relative">
            <select
              aria-label="Sắp xếp kết quả"
              value={sort}
              onChange={(event) => onChangeSort(event.target.value as SortOption)}
              className="min-h-10 w-[170px] appearance-none rounded-md border border-line bg-white pr-8 pl-3 text-sm font-semibold text-ink focus:border-accent focus:outline-none"
            >
              {SORT_LABELS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted" />
          </span>
        </label>

        <div
          role="group"
          aria-label="Chế độ hiển thị kết quả"
          className="flex rounded-md border border-line bg-white p-0.5"
        >
          <button
            type="button"
            aria-label="Xem dạng lưới"
            aria-pressed={viewMode === 'grid'}
            onClick={() => onChangeViewMode('grid')}
            className={`inline-flex size-9 items-center justify-center rounded ${
              viewMode === 'grid' ? 'bg-[#e5efed] text-accent' : 'text-muted hover:bg-wash'
            }`}
          >
            <LayoutGrid className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Xem dạng danh sách"
            aria-pressed={viewMode === 'list'}
            onClick={() => onChangeViewMode('list')}
            className={`inline-flex size-9 items-center justify-center rounded ${
              viewMode === 'list' ? 'bg-[#e5efed] text-accent' : 'text-muted hover:bg-wash'
            }`}
          >
            <List className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
