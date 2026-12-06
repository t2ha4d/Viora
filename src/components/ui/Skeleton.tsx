import { cn } from '@/lib/cn'

/** Decorative loading placeholder; announce loading state separately with role="status". */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-gold-300/40', className)} />
  )
}

export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden rounded-2xl border border-gold-300/70 bg-white"
    >
      <Skeleton className="aspect-square rounded-none" />
      <div className="space-y-2 border-t border-gold-300/50 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="mt-4 h-4 w-full" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex">
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  )
}
