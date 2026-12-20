import { AlertTriangle } from 'lucide-react'

interface PriceRangeFilterProps {
  minPrice: number | null
  maxPrice: number | null
  priceRangeError: string | null
  onChangePriceRange: (min: number | null, max: number | null) => void
}

const PRICE_PRESETS: ReadonlyArray<{ label: string; min: number | null; max: number | null }> = [
  { label: 'Dưới 100k', min: null, max: 100000 },
  { label: '100k – 200k', min: 100000, max: 200000 },
  { label: 'Trên 200k', min: 200000, max: null },
]

function parsePriceInput(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const numeric = Number(trimmed)
  if (!Number.isFinite(numeric)) return null
  return Math.max(0, Math.round(numeric))
}

// Khối nhập khoảng giá minPrice - maxPrice kèm 3 mốc chọn nhanh và cảnh báo hợp lệ
export default function PriceRangeFilter({
  minPrice,
  maxPrice,
  priceRangeError,
  onChangePriceRange,
}: PriceRangeFilterProps) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="mb-1 block text-xs text-muted">Từ</span>
          <input
            type="number"
            min={0}
            step={10000}
            inputMode="numeric"
            aria-label="Giá tối thiểu"
            placeholder="0"
            value={minPrice ?? ''}
            onChange={(event) => onChangePriceRange(parsePriceInput(event.target.value), maxPrice)}
            className="h-10 w-full rounded-md border border-line bg-[#f7f9fa] px-2.5 text-sm tabular-nums focus:border-accent focus:bg-white focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-muted">Đến</span>
          <input
            type="number"
            min={0}
            step={10000}
            inputMode="numeric"
            aria-label="Giá tối đa"
            placeholder="500000"
            value={maxPrice ?? ''}
            onChange={(event) => onChangePriceRange(minPrice, parsePriceInput(event.target.value))}
            className="h-10 w-full rounded-md border border-line bg-[#f7f9fa] px-2.5 text-sm tabular-nums focus:border-accent focus:bg-white focus:outline-none"
          />
        </label>
      </div>

      {priceRangeError && (
        <p
          role="alert"
          className="mt-2 flex items-start gap-1.5 rounded-md border border-rose-200 bg-rose-50 p-2 text-xs font-medium text-rose-700"
        >
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
          <span>{priceRangeError}</span>
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {PRICE_PRESETS.map((preset) => {
          const isSelected = minPrice === preset.min && maxPrice === preset.max
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                isSelected
                  ? onChangePriceRange(null, null)
                  : onChangePriceRange(preset.min, preset.max)
              }
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                isSelected
                  ? 'border-accent bg-accent text-white'
                  : 'border-line bg-white text-ink hover:border-accent hover:bg-wash'
              }`}
            >
              {preset.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
