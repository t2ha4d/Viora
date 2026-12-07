import type { ReactNode } from 'react'
import hero800 from '@/assets/home/hero-800.webp'
import { enterDelay } from '@/lib/motion'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="-mt-(--header-h) grid min-h-svh lg:grid-cols-2">
      <div className="on-dark relative hidden overflow-hidden bg-night-900 lg:block">
        <img
          src={hero800}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-linear-to-t from-night-900 via-night-900/30 to-transparent" />
        <p className="absolute inset-x-12 bottom-12 animate-fade-up font-display text-4xl leading-tight text-gold-300">
          A unique experience for every special moment.
        </p>
      </div>

      <div className="flex items-center justify-center px-4 pb-12 pt-[calc(var(--header-h)+2rem)] sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="animate-rise text-4xl sm:text-5xl">{title}</h1>
          <p className="mt-2 animate-fade-up text-neutral-700" style={enterDelay(1)}>
            {subtitle}
          </p>
          <div className="mt-8 animate-fade-up" style={enterDelay(2)}>
            {children}
          </div>
          <p className="mt-8 text-center text-sm text-neutral-700">{footer}</p>
        </div>
      </div>
    </div>
  )
}
