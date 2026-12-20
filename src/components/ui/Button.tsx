import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white hover:bg-[#123c47] disabled:bg-[#eef0f1] disabled:text-muted',
  secondary:
    'border border-line bg-white text-ink hover:border-accent hover:bg-wash disabled:text-muted disabled:hover:border-line disabled:hover:bg-white',
  ghost: 'bg-transparent text-ink hover:bg-wash disabled:text-muted',
  danger: 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 py-1.5 text-xs font-semibold rounded-md',
  md: 'min-h-11 px-3.5 py-2 text-sm font-semibold rounded-md',
  icon: 'size-11 shrink-0 rounded-md',
}

// Nút bấm dùng chung tuân thủ bảng màu Folio & Co.
export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 transition-colors disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
