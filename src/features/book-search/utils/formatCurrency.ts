const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

/**
 * Định dạng số tiền sang chuẩn tiền tệ Việt Nam Đồng (VNĐ).
 */
export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return vndFormatter.format(0)
  return vndFormatter.format(Math.max(0, Math.round(amount)))
}
