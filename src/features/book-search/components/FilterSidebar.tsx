import type { ReactNode } from 'react'
import { ChevronDown, SlidersHorizontal, Star, X } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { BOOK_CATEGORIES, type BookCategory } from '../types/book'
import PriceRangeFilter from './PriceRangeFilter'

interface FilterSidebarProps {
  categories: BookCategory[]
  categoryCounts: Record<BookCategory, number>
  minPrice: number | null
  maxPrice: number | null
  priceRangeError: string | null
  minRating: number | null
  inStock: boolean
  isOpenMobile: boolean
  onCloseMobile: () => void
  onToggleCategory: (category: BookCategory) => void
  onChangePriceRange: (min: number | null, max: number | null) => void
  onChangeMinRating: (rating: number | null) => void
  onChangeInStock: (checked: boolean) => void
  onResetFilters: () => void
}

const RATING_OPTIONS: ReadonlyArray<{ label: string; value: number }> = [
  { label: 'Từ 4.5 sao', value: 4.5 },
  { label: 'Từ 4.0 sao', value: 4 },
  { label: 'Từ 3.0 sao', value: 3 },
]

function FacetSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group border-b border-line py-1">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-3">{children}</div>
    </details>
  )
}

// Bộ lọc đa tiêu chí: Sidebar bên trái trên Desktop và Drawer trên Mobile
export default function FilterSidebar({
  categories,
  categoryCounts,
  minPrice,
  maxPrice,
  priceRangeError,
  minRating,
  inStock,
  isOpenMobile,
  onCloseMobile,
  onToggleCategory,
  onChangePriceRange,
  onChangeMinRating,
  onChangeInStock,
  onResetFilters,
}: FilterSidebarProps) {
  const filterContent = (
    <>
      <div className="flex min-h-14 items-center justify-between gap-2 border-b border-line">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <SlidersHorizontal className="size-4 text-accent" /> Bộ lọc tìm kiếm
        </h2>
        <button
          type="button"
          onClick={onResetFilters}
          className="min-h-9 rounded px-1.5 text-sm font-semibold text-accent hover:underline"
        >
          Đặt lại
        </button>
      </div>

      <FacetSection title="Thể loại">
        <div className="space-y-0.5">
          {BOOK_CATEGORIES.map((category) => (
            <label
              key={category}
              className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded px-1 hover:bg-wash"
            >
              <input
                type="checkbox"
                checked={categories.includes(category)}
                onChange={() => onToggleCategory(category)}
                className="size-4 shrink-0 accent-accent"
              />
              <span className="min-w-0 flex-1 text-sm">{category}</span>
              <span className="rounded bg-[#eef1f3] px-1.5 py-0.5 text-xs font-medium text-muted tabular-nums">
                {categoryCounts[category]}
              </span>
            </label>
          ))}
        </div>
      </FacetSection>

      <FacetSection title="Khoảng giá (VNĐ)">
        <PriceRangeFilter
          minPrice={minPrice}
          maxPrice={maxPrice}
          priceRangeError={priceRangeError}
          onChangePriceRange={onChangePriceRange}
        />
      </FacetSection>

      <FacetSection title="Đánh giá tối thiểu">
        <div className="space-y-1">
          {RATING_OPTIONS.map((option) => {
            const checked = minRating === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={checked}
                onClick={() => onChangeMinRating(checked ? null : option.value)}
                className={`flex min-h-10 w-full items-center gap-2 rounded-md px-2 text-left text-sm transition-colors ${
                  checked ? 'bg-wash font-semibold text-accent' : 'hover:bg-wash'
                }`}
              >
                <Star className="size-4 fill-[#D97706] text-[#D97706]" />
                <span className="flex-1">{option.label}</span>
                {checked && <span className="text-xs font-bold text-accent">Đang chọn</span>}
              </button>
            )
          })}
        </div>
      </FacetSection>

      <label className="flex min-h-[56px] cursor-pointer items-center justify-between gap-2 font-semibold">
        <span>Chỉ hiện sách còn hàng</span>
        <input
          type="checkbox"
          role="switch"
          checked={inStock}
          onChange={(event) => onChangeInStock(event.target.checked)}
          className="peer sr-only"
        />
        <span className="relative h-6 w-11 rounded-full bg-[#74848d] transition-colors after:absolute after:top-[3px] after:left-[3px] after:size-[18px] after:rounded-full after:bg-white after:transition-transform peer-checked:bg-accent peer-checked:after:translate-x-5" />
      </label>
    </>
  )

  return (
    <>
      <aside
        aria-label="Bộ lọc sách trên máy tính"
        className="hidden self-start rounded-lg border border-line bg-white px-4 lg:block"
      >
        {filterContent}
      </aside>

      {isOpenMobile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bộ lọc tìm kiếm trên di động"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-[#102a32]/45"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-[min(88vw,340px)] flex-col bg-white px-4 pb-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line py-3">
              <span className="font-serif text-lg font-bold text-ink">Tùy chọn lọc</span>
              <button
                type="button"
                aria-label="Đóng bộ lọc"
                onClick={onCloseMobile}
                className="inline-flex size-10 items-center justify-center rounded-md hover:bg-wash"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pr-1">{filterContent}</div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
              <Button variant="secondary" onClick={onResetFilters}>
                Xóa tất cả
              </Button>
              <Button variant="primary" onClick={onCloseMobile}>
                Xem kết quả
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
