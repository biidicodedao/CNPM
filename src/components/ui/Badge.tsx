import type { ReactNode } from 'react'

type BadgeTone = 'neutral' | 'teal' | 'warning' | 'danger' | 'success'

interface BadgeProps {
  tone?: BadgeTone
  children: ReactNode
  className?: string
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-[#eef1f3] text-[#455365]',
  teal: 'border border-[#cbdeda] bg-wash text-accent',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border border-rose-200',
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
}

// Nhãn hiển thị trạng thái hoặc thẻ thể loại dùng chung
export default function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
