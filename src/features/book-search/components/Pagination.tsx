import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (nextPage: number) => void
}

// Thanh điều hướng phân trang đồng bộ chuẩn thiết kế Folio & Co.
export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav
      aria-label="Phân trang danh sách sách"
      className="mt-7 flex flex-wrap items-center justify-center gap-2 border-t border-line pt-5"
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="flex min-h-11 items-center gap-1.5 rounded-md border border-line bg-white px-3 font-medium hover:border-accent disabled:cursor-not-allowed disabled:text-muted disabled:hover:border-line"
      >
        <ChevronLeft className="size-4" /> Trước
      </button>

      {pages.map((pageNumber) => {
        const isActive = pageNumber === currentPage
        return (
          <button
            key={pageNumber}
            type="button"
            aria-label={`Trang ${pageNumber}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onPageChange(pageNumber)}
            className={`min-h-11 min-w-11 rounded-md border font-semibold transition-colors ${
              isActive
                ? 'border-accent bg-accent text-white'
                : 'border-line bg-white hover:border-accent hover:bg-wash'
            }`}
          >
            {pageNumber}
          </button>
        )
      })}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="flex min-h-11 items-center gap-1.5 rounded-md border border-line bg-white px-3 font-medium hover:border-accent disabled:cursor-not-allowed disabled:text-muted disabled:hover:border-line"
      >
        Sau <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}
