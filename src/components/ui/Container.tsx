import type { ElementType, HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export function Container<T extends ElementType = 'div'>({
  as,
  className,
  ...props
}: { as?: T } & Omit<HTMLAttributes<HTMLElement>, 'as'>) {
  const Tag: ElementType = as ?? 'div'
  return (
    <Tag className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)} {...props} />
  )
}
