import { useEffect, useState } from 'react'

/**
 * Trì hoãn cập nhật giá trị sau một khoảng thời gian (mặc định 300ms)
 * để tránh gọi API liên tục trên từng phím gõ.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timerId = globalThis.setTimeout(() => {
      setDebouncedValue(value)
    }, Math.max(0, delayMs))

    return () => {
      globalThis.clearTimeout(timerId)
    }
  }, [value, delayMs])

  return debouncedValue
}
