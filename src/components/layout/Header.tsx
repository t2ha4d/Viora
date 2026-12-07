import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { useAuthStore } from '@/store/authStore'
import { useCartCount } from '@/store/cartStore'
import { cn } from '@/lib/cn'
import { authService } from '@/services'

const links = [
  { to: '/', label: 'Home', match: (p: string) => p === '/' },
  {
    to: '/collection',
    label: 'Collection',
    match: (p: string, q: URLSearchParams) => p === '/collection' && !q.get('gender'),
  },
  {
    to: '/collection?gender=women',
    label: 'Women',
    match: (p: string, q: URLSearchParams) => p === '/collection' && q.get('gender') === 'women',
  },
  {
    to: '/collection?gender=men',
    label: 'Men',
    match: (p: string, q: URLSearchParams) => p === '/collection' && q.get('gender') === 'men',
  },
  { to: '/brands', label: 'Brands', match: (p: string) => p.startsWith('/brands') },
]

const iconLink =
  'grid size-11 place-items-center rounded-full text-gold-500 transition-colors hover:bg-white/10'

export function Header() {
  // The menu is open only for the page it was opened on, so navigating closes it.
  const [openPath, setOpenPath] = useState<string | null>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const { pathname, search } = useLocation()
  const query = new URLSearchParams(search)
  const cartCount = useCartCount()
  const { user, signOut } = useAuthStore()
  // Includes the query, so choosing Women or Men while on the collection also closes it.
  const here = pathname + search
  const open = openPath === here

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenPath(null)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const closed = !open
  return (
    // A floating glass bar. The dark tint stays at 80% or more so gold text keeps its contrast
    // even when white content scrolls underneath.
    <header className="on-dark pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
      {/* The transition name sits here: on a parent it would stop the blur seeing the page. */}
      <div className="pointer-events-auto relative mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 rounded-full border border-white/15 bg-night-900/80 pl-5 pr-2 shadow-lg shadow-night-900/20 backdrop-blur-xl sm:h-16 sm:pl-7 sm:pr-3 [view-transition-name:site-header]">
        <Link to="/" aria-label="Viora, home" className="shrink-0">
          <Logo className="h-10 w-auto sm:h-12" />
        </Link>

        <nav
          id="primary-nav"
          aria-label="Primary"
          className={cn(
            'absolute inset-x-0 top-full mt-2 rounded-3xl border border-white/15 bg-night-900/95 p-3 shadow-xl backdrop-blur-xl lg:static lg:mt-0 lg:block lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none',
            closed ? 'hidden' : 'block',
          )}
        >
          <ul className="flex flex-col gap-1 lg:flex-row">
            {links.map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  aria-current={l.match(pathname, query) ? 'page' : undefined}
                  className={cn(
                    'block rounded-full px-4 py-3 text-sm font-medium tracking-wide transition-colors hover:bg-white/10 lg:py-2',
                    l.match(pathname, query) ? 'text-white' : 'text-gold-500 hover:text-gold-300',
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            {!user && (
              <li className="sm:hidden">
                <Link
                  to="/signup"
                  className="block rounded-full px-4 py-3 text-sm font-medium tracking-wide text-gold-500 hover:bg-white/10"
                >
                  Sign up
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <div className="flex items-center">
          <Link to="/collection#search" className={iconLink} aria-label="Search perfumes">
            <Search size={20} aria-hidden="true" />
          </Link>
          <Link
            to="/cart"
            className={cn(iconLink, 'relative')}
            aria-label={
              cartCount
                ? `Shopping cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`
                : 'Shopping cart'
            }
          >
            <ShoppingBag size={20} aria-hidden="true" />
            {cartCount > 0 && (
              <span
                key={cartCount}
                aria-hidden="true"
                className="animate-pop absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-gold-500 px-1 text-xs font-bold leading-5 text-night-900"
              >
                {cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <button
              type="button"
              className={iconLink}
              aria-label={`Log out ${user.name}`}
              title={`Log out ${user.name}`}
              onClick={() => {
                void authService.logout()
                signOut()
              }}
            >
              <LogOut size={20} aria-hidden="true" />
            </button>
          ) : (
            <>
              <Link to="/login" className={cn(iconLink, 'sm:hidden')} aria-label="Log in">
                <User size={20} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="ml-2 hidden rounded-full px-4 py-2 text-sm font-medium text-gold-100 transition-colors hover:bg-white/10 sm:block"
              >
                Log in
              </Link>
              <span className="ml-1 hidden sm:block">
                <ButtonLink to="/signup" size="sm" className="h-10 px-5">
                  Sign up
                </ButtonLink>
              </span>
            </>
          )}
          <button
            ref={toggleRef}
            type="button"
            className={cn(iconLink, 'lg:hidden')}
            aria-expanded={open}
            aria-controls="primary-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpenPath(open ? null : here)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}
