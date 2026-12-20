import { normalizeVietnamese } from '../utils/normalizeVietnamese'

interface HighlightTextProps {
  text: string
  highlight: string
}

function stripSingleChar(char: string): string {
  return char
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
}

/**
 * Tô sáng phần chuỗi khớp với từ khóa (hỗ trợ khớp cả khi người dùng gõ không dấu).
 */
export default function HighlightText({ text, highlight }: HighlightTextProps) {
  const normalizedTerm = normalizeVietnamese(highlight)
  if (!normalizedTerm || !text) {
    return <>{text}</>
  }

  const chars = Array.from(text)
  const normalizedChars = chars.map(stripSingleChar).join('')
  const matchStart = normalizedChars.indexOf(normalizedTerm)

  if (matchStart < 0) {
    return <>{text}</>
  }

  const matchEnd = matchStart + Array.from(normalizedTerm).length
  const before = chars.slice(0, matchStart).join('')
  const matched = chars.slice(matchStart, matchEnd).join('')
  const after = chars.slice(matchEnd).join('')

  return (
    <>
      {before}
      <mark className="rounded-xs bg-[#FEF08A] px-0.5 text-ink">{matched}</mark>
      {after}
    </>
  )
}
