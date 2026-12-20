import { ChevronRight } from 'lucide-react'

interface SearchHeroProps {
  activeQuery: string
  onResetSearch: () => void
}

function ShelfArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 330 176" className="h-[176px] w-[330px] text-[#39717a]">
      <defs>
        <pattern id="shelf-dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".8" fill="#54848a" opacity=".26" />
        </pattern>
      </defs>
      <rect x="13" y="5" width="303" height="155" fill="url(#shelf-dots)" />
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
        <path d="M11 143h309M36 149h266M57 156h222" opacity=".45" />
        <rect x="85" y="37" width="35" height="105" rx="2" fill="#e0eeeb" />
        <path d="M88 48h29M88 130h29M100 59v54m5-54v46" />
        <rect x="123" y="21" width="27" height="121" rx="2" fill="#e9f3f0" />
        <path d="M125 31h23m-23 5h23m-23 92h23m-23 5h23m-11-86v56" />
        <rect x="153" y="44" width="45" height="98" rx="2" fill="#d5e8e3" />
        <path d="M157 52h37v81h-37zM163 58h25M163 127h25" />
        <path d="m175.5 68 12 24-12 24-12-24zM175.5 68v48m-12-24h24" />
        <g transform="rotate(-16 227 141)">
          <rect x="207" y="51" width="30" height="90" rx="2" fill="#e6f0ec" />
          <path d="M210 60h24m-24 71h24m-12-58v41m-5-36v31m10-31v31" />
        </g>
        <path d="M58 62v16m-8-8h16m207-34v18m-9-9h18m-27 42v10m-5-5h10" opacity=".65" />
        <circle cx="70" cy="104" r="2" />
        <circle cx="285" cy="108" r="2" />
      </g>
    </svg>
  )
}

// Khối banner tiêu đề đầu trang theo thiết kế Folio & Co.
export default function SearchHero({ activeQuery, onResetSearch }: SearchHeroProps) {
  const cleanQuery = activeQuery.trim()

  return (
    <section className="relative overflow-hidden border-b border-[#d9e7e5] bg-[#eaf3f1]">
      <div className="mx-auto flex min-h-[196px] w-full max-w-[1280px] items-center justify-between gap-4 px-4 py-6 sm:px-6 xl:w-[calc(100%-96px)] xl:px-0">
        <div className="min-w-0 md:max-w-[calc(100%-330px)]">
          <nav aria-label="Điều hướng phân cấp" className="mb-3 flex items-center gap-1.5 text-muted">
            <button
              type="button"
              onClick={onResetSearch}
              className="-my-2 min-h-10 rounded text-accent hover:underline"
            >
              Hiệu sách
            </button>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span aria-current="page">Tìm kiếm sách</span>
          </nav>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[.13em] text-accent uppercase">
            <span className="h-px w-5 bg-accent" /> Danh mục sách trực tuyến
          </div>
          <h1 className="text-[clamp(1.85rem,3.6vw,2.75rem)] leading-[1.15] font-bold tracking-[-.04em] break-words">
            {cleanQuery ? (
              <>
                Kết quả cho <span className="text-accent">“{cleanQuery}”</span>
              </>
            ) : (
              'Khám phá kho sách chọn lọc'
            )}
          </h1>
          <p className="mt-2 text-[15px] text-[#4d666a]">
            Tra cứu nhanh theo tên sách, tác giả, mã ISBN hoặc nhà xuất bản — hỗ trợ gõ tiếng Việt không dấu.
          </p>
        </div>
        <div className="pointer-events-none absolute right-4 bottom-1 hidden md:block xl:right-12">
          <ShelfArt />
        </div>
      </div>
    </section>
  )
}
