import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'outline' | 'outline-light' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition-colors duration-(--motion-fast) disabled:pointer-events-none disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-gold-500 text-night-900 hover:bg-gold-300',
  outline: 'border border-gold-700 text-gold-800 hover:bg-gold-700 hover:text-white',
  'outline-light': 'border border-gold-500 text-gold-500 hover:bg-gold-500 hover:text-night-900',
  ghost: 'text-gold-800 hover:bg-gold-100',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-sm',
  lg: 'h-12 px-8 text-base',
}

export function buttonStyles(variant: ButtonVariant = 'primary', size: ButtonSize = 'md') {
  return cn(base, variants[variant], sizes[size])
}
