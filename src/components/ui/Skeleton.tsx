interface SkeletonProps {
  className?: string
}

// Khối khung xương tải dữ liệu (loading placeholder)
export default function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-[#e7ecef] ${className}`}
    />
  )
}
