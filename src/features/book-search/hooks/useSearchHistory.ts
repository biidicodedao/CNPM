import { useCallback, useState } from 'react'
import { normalizeVietnamese } from '../utils/normalizeVietnamese'

const STORAGE_KEY = 'folio_recent_book_searches'
const DEFAULT_HISTORY = ['Đắc Nhân Tâm', 'Clean Code', 'Nguyễn Nhật Ánh']

function readStoredHistory(maxItems: number): string[] {
  if (typeof window === 'undefined') return DEFAULT_HISTORY.slice(0, maxItems)
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_HISTORY.slice(0, maxItems)
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEFAULT_HISTORY.slice(0, maxItems)
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, maxItems)
  } catch {
    return DEFAULT_HISTORY.slice(0, maxItems)
  }
}

function writeStoredHistory(items: string[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Bỏ qua lỗi khi trình duyệt chặn localStorage
  }
}

/**
 * Lưu tối đa 5 từ khóa tìm kiếm gần nhất vào localStorage,
 * hỗ trợ thêm mới, xóa từng từ khóa và xóa toàn bộ lịch sử.
 */
export function useSearchHistory(maxItems = 5) {
  const [history, setHistory] = useState<string[]>(() => readStoredHistory(maxItems))

  const addHistoryItem = useCallback(
    (rawTerm: string) => {
      const cleaned = rawTerm.trim().replace(/\s+/g, ' ')
      if (!cleaned) return

      setHistory((prev) => {
        const normalizedTarget = normalizeVietnamese(cleaned)
        const deduplicated = prev.filter(
          (item) => normalizeVietnamese(item) !== normalizedTarget,
        )
        const next = [cleaned, ...deduplicated].slice(0, maxItems)
        writeStoredHistory(next)
        return next
      })
    },
    [maxItems],
  )

  const removeHistoryItem = useCallback((termToRemove: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item !== termToRemove)
      writeStoredHistory(next)
      return next
    })
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
    writeStoredHistory([])
  }, [])

  return {
    history,
    addHistoryItem,
    removeHistoryItem,
    clearHistory,
  }
}
