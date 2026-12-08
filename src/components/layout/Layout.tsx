import { lazy, Suspense, useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { useCartSync } from '@/hooks/useCartSync'
import { useSessionSync } from '@/hooks/useSessionSync'
import { useCartDrawer } from '@/store/cartDrawerStore'
import { BackToTop } from './BackToTop'
import { Footer } from './Footer'
import { Header } from './Header'

const CartDrawer = lazy(() =>
  import('@/components/cart/CartDrawer').then((module) => ({ default: module.CartDrawer })),
)

export function Layout() {
  const mainRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const drawerRequested = useCartDrawer((state) => state.requested)
  useSessionSync()
  useCartSync()

  // Move focus to the new page's content after client-side navigation, so keyboard and
  // screen reader users start at the top of the page instead of on the old link.
  useEffect(() => {
    // Compare paths (not "first render") so React StrictMode's double effect run is harmless.
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-gold-500 px-5 py-3 font-semibold text-night-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 pt-(--header-h) outline-none">
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
      {drawerRequested && (
        <Suspense fallback={null}>
          <CartDrawer />
        </Suspense>
      )}
      {/* Every directly loaded page has the key "default"; without the URL it would inherit the
          scroll position of whichever page was loaded directly before it. */}
      <ScrollRestoration
        getKey={({ key, pathname, search }) => (key === 'default' ? pathname + search : key)}
      />
    </div>
  )
}
