import type { ReactNode } from 'react'
import { GoldBackdrop } from '@/components/ui/GoldBackdrop'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="on-dark relative -mt-(--header-h) min-h-svh overflow-hidden bg-night-900 text-ivory">
      <GoldBackdrop />
      <div className="relative mx-auto grid min-h-svh max-w-7xl items-center px-4 pb-12 pt-[calc(var(--header-h)+1.5rem)] sm:px-8 lg:grid-cols-2 lg:gap-16">
        <p className="hidden max-w-md animate-fade-up font-display text-5xl leading-tight text-gold-300 lg:block">
          A unique experience for every special moment.
        </p>

        {/* Blur only from tablets up: behind a moving scene it is costly on phones. */}
        <div className="mx-auto w-full max-w-md animate-fade-up rounded-3xl border border-white/20 bg-night-800/80 p-6 shadow-2xl shadow-black/40 sm:bg-white/10 sm:p-8 sm:backdrop-blur-xl">
          <h1 className="text-4xl text-white sm:text-5xl">{title}</h1>
          <p className="mt-2 text-gold-100">{subtitle}</p>
          <p className="mt-5 rounded-xl border border-gold-300/60 bg-gold-500/15 p-3 text-sm text-gold-100">
            <strong className="font-semibold text-gold-300">Demo project.</strong> Do not use a real
            password. Make one up just for this site.
          </p>
          <div className="mt-7">{children}</div>
          <p className="mt-7 text-center text-sm text-gold-100">{footer}</p>
        </div>
      </div>
    </div>
  )
}
