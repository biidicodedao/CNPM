import { useId } from 'react'
import type { Book } from '../types/book'

// Bảng 8 phối màu bìa sách nghệ thuật theo thiết kế Figma Make (Folio & Co.)
const PALETTES = [
  ['#232b37', '#fbf0d8', '#aebdcd', '#dfab66', '#ebe9e4'],
  ['#e7ad39', '#282516', '#835714', '#f6df94', '#f2ede3'],
  ['#163946', '#f4efe2', '#9cc7be', '#d2a561', '#e8efec'],
  ['#76372e', '#faeacb', '#e9be91', '#edb581', '#f0e9e5'],
  ['#d1e0dd', '#223734', '#3f6c67', '#be714b', '#e9eeeb'],
  ['#3d474f', '#fff0d0', '#d5a75e', '#8ea7aa', '#ebebe8'],
  ['#e9e2cb', '#352822', '#a84b34', '#5a6b50', '#efede6'],
  ['#414857', '#faf0de', '#d9ca95', '#a6b2aa', '#e9ebef'],
] as const

function getArtIndex(bookId: string): number {
  const numeric = Number.parseInt(bookId.replace(/\D/g, ''), 10)
  if (Number.isFinite(numeric) && numeric > 0) {
    return (numeric - 1) % PALETTES.length
  }
  return 0
}

function splitCoverLines(rawTitle: string): string[] {
  const mainTitle = rawTitle.split('(')[0].split(' - ')[0].trim()
  const words = mainTitle.split(/\s+/)
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length <= 14 || !current) {
      current = candidate
    } else {
      lines.push(current)
      current = word
      if (lines.length === 2) break
    }
  }
  if (current && lines.length < 3) {
    lines.push(current)
  }
  return lines
}

interface BookCoverProps {
  book: Book
  size?: 'thumb' | 'card' | 'modal'
}

// Bìa sách vector nghệ thuật không bao giờ lỗi ảnh hỏng
export default function BookCover({ book, size = 'card' }: BookCoverProps) {
  const patternId = useId()
  const art = getArtIndex(book.id)
  const [bg, ink, line, accent, mat] = PALETTES[art]
  const lines = splitCoverLines(book.title)
  const maxLen = Math.max(...lines.map((item) => item.length), 8)
  const fontSize = Math.min(art === 1 ? 20 : 18, Math.max(11, 132 / (maxLen * 0.58)))

  const containerClasses =
    size === 'thumb'
      ? 'flex h-14 w-10 items-center justify-center overflow-hidden rounded-[3px] p-0.5'
      : size === 'modal'
        ? 'flex min-h-[260px] items-center justify-center overflow-hidden rounded-lg p-5 sm:min-h-[320px]'
        : 'flex min-h-[208px] items-center justify-center overflow-hidden rounded-[5px] py-4 sm:min-h-[232px]'

  const svgClasses =
    size === 'thumb'
      ? 'aspect-[2/3] w-full rounded-[2px]'
      : size === 'modal'
        ? 'aspect-[2/3] w-[min(72%,176px)] rounded-r-[4px] rounded-l-[2px] drop-shadow-[4px_7px_8px_#1a1a1a38]'
        : 'aspect-[2/3] w-[min(62%,136px)] rounded-r-[3px] rounded-l-[2px] drop-shadow-[3px_5px_5px_#1a1a1a35] transition-transform duration-200 group-hover:scale-[1.03]'

  return (
    <div className={`relative ${containerClasses}`} style={{ backgroundColor: mat }}>
      <svg
        role="img"
        aria-label={`Bìa sách ${book.title}`}
        data-cover-url={book.coverUrl ? 'ready' : undefined}
        viewBox="0 0 144 216"
        className={svgClasses}
      >
        <defs>
          <pattern id={patternId} width="4" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 1h4M1 4h2" stroke={ink} opacity=".09" strokeWidth=".5" />
          </pattern>
        </defs>
        <path fill={bg} d="M0 0h144v216H0z" />
        <path fill={`url(#${patternId})`} d="M0 0h144v216H0z" />
        <path fill="#000" opacity=".22" d="M0 0h4v216H0z" />
        <path fill="#fff" opacity=".17" d="M5 0h.8v216H5z" />

        {art === 0 && (
          <g fill="none">
            {Array.from({ length: 11 }, (_, i) => (
              <ellipse
                key={i}
                cx="73"
                cy="138"
                rx={18 + i * 3}
                ry={9 + i * 2.1}
                transform={`rotate(${i * 12 - 24} 73 138)`}
                stroke={i % 4 === 0 ? accent : line}
                strokeWidth=".65"
                opacity={0.58 + i * 0.025}
              />
            ))}
            <circle cx="73" cy="138" r="4.5" fill={accent} />
          </g>
        )}

        {art === 1 && (
          <g stroke={line} fill="none" strokeWidth=".75">
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                d={`M${14 + i * 12} 177v-27l${58 - i * 7} -32 58 32v27`}
                opacity=".62"
              />
            ))}
            <path d="M15 178h114" />
          </g>
        )}

        {art === 2 && (
          <g fill="none" strokeWidth="1">
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                d={`M${24 + i * 4} ${124 - i * 2}l48 -25 46 24v40l-48 26-46-24z`}
                stroke={i % 3 === 0 ? accent : line}
                opacity=".72"
              />
            ))}
          </g>
        )}

        {art === 3 && (
          <g fill="none">
            <rect x="11" y="11" width="122" height="194" stroke={line} opacity=".5" />
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d={`M30 ${172 - i * 2}Q${38 + i * 3} ${96 + i * 4} 111 ${114 + i * 4}Q${91 - i * 2} ${172 - i * 2} 30 ${172 - i * 2}Z`}
                stroke={i % 4 === 0 ? accent : line}
                opacity=".78"
                strokeWidth=".7"
              />
            ))}
          </g>
        )}

        {art > 3 && (
          <g fill="none">
            {Array.from({ length: 10 }, (_, i) => (
              <rect
                key={i}
                x={42 + i * 2}
                y={108 + i * 2}
                width={58 - i * 2.4}
                height={58 - i * 2.4}
                rx={art === 5 ? 24 : 0}
                transform={`rotate(${i * (art - 1)} 72 138)`}
                stroke={i % 3 ? line : accent}
                opacity=".65"
                strokeWidth="1"
              />
            ))}
            <path d="M23 175h98M23 99h98" stroke={line} strokeWidth=".65" />
          </g>
        )}

        <text x="14" y="23" fill={ink} fontSize="5.4" fontFamily="Inter, sans-serif" letterSpacing=".8">
          {book.category.toUpperCase()}
        </text>
        {lines.map((part, index) => (
          <text
            key={`${part}-${index}`}
            x="14"
            y={45 + index * (fontSize * 1.08)}
            fill={ink}
            fontFamily={[0, 2, 3, 6].includes(art) ? 'Georgia, serif' : 'Inter, sans-serif'}
            fontWeight="700"
            fontSize={fontSize}
          >
            {part}
          </text>
        ))}
        <path d="M14 187h116" stroke={ink} opacity=".5" strokeWidth=".6" />
        <text x="14" y="199" fill={ink} fontSize="5.8" fontFamily="Inter, sans-serif" letterSpacing=".4">
          {book.author.split('&')[0].trim().slice(0, 22).toUpperCase()}
        </text>
      </svg>

      {size !== 'thumb' && book.stock === 0 && (
        <span className="absolute top-2.5 left-2.5 rounded bg-ink/85 px-2 py-0.5 text-[11px] font-semibold text-white">
          Hết hàng
        </span>
      )}
    </div>
  )
}
