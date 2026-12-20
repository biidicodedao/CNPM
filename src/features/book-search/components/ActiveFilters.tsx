import { X } from 'lucide-react'
import type { BookCategory } from '../types/book'
import { formatCurrency } from '../utils/formatCurrency'

interface ActiveFiltersProps {
  query: string
  categories: BookCategory[]
  minPrice: number | null
  maxPrice: number | null
  minRating: number | null
  inStock: boolean
  onClearQuery: () => void
  onRemoveCategory: (category: BookCategory) => void
  onClearPrice: () => void
  onClearRating: () => void
  onClearInStock: () => void
  onResetAll: () => void
}

function buildPriceLabel(minPrice: number | null, maxPrice: number | null): string {
  if (minPrice !== null && maxPrice !== null) {
    return `Giá: ${formatCurrency(minPrice)} – ${formatCurrency(maxPrice)}`
  }
  if (minPrice !== null) {
    return `Giá từ ${formatCurrency(minPrice)}`
  }
  return `Giá đến ${formatCurrency(maxPrice ?? 0)}`
}

// Danh sách thẻ chip hiển thị các bộ lọc đang áp dụng kèm nút xóa nhanh
export default function ActiveFilters({
  query,
  categories,
  minPrice,
  maxPrice,
  minRating,
  inStock,
  onClearQuery,
  onRemoveCategory,
  onClearPrice,
  onClearRating,
  onClearInStock,
  onResetAll,
}: ActiveFiltersProps) {
  const chips: Array<{ key: string; label: string; onRemove: () => void }> = []

  const trimmedQuery = query.trim()
  if (trimmedQuery) {
    chips.push({
      key: 'query',
      label: `Từ khóa: “${trimmedQuery}”`,
      onRemove: onClearQuery,
    })
  }

  for (const category of categories) {
    chips.push({
      key: `cat-${category}`,
      label: category,
      onRemove: () => onRemoveCategory(category),
    })
  }

  if (minPrice !== null || maxPrice !== null) {
    chips.push({
      key: 'price',
      label: buildPriceLabel(minPrice, maxPrice),
      onRemove: onClearPrice,
    })
  }

  if (minRating !== null) {
    chips.push({
      key: 'rating',
      label: `Từ ${minRating} sao`,
      onRemove: onClearRating,
    })
  }

  if (inStock) {
    chips.push({
      key: 'in-stock',
      label: 'Chỉ sách còn hàng',
      onRemove: onClearInStock,
    })
  }

  if (chips.length === 0) return null

  return (
    <div aria-label="Bộ lọc đang áp dụng" className="mb-4 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          aria-label={`Gỡ bộ lọc ${chip.label}`}
          onClick={chip.onRemove}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#cbdeda] bg-wash px-3 py-1 text-xs font-medium text-accent transition-colors hover:bg-[#dcece8]"
        >
          <span>{chip.label}</span>
          <X className="size-3.5" />
        </button>
      ))}

      <button
        type="button"
        onClick={onResetAll}
        className="min-h-9 rounded-full px-2.5 text-xs font-semibold text-muted underline-offset-2 hover:text-rose-700 hover:underline"
      >
        Xóa tất cả bộ lọc
      </button>
    </div>
  )
}
