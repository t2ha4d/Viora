import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { Container } from '@/components/ui/Container'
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
  const open = openPath === pathname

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

  return (
    <header className="on-dark sticky top-0 z-40 bg-night-900/95 backdrop-blur [view-transition-name:site-header]">
      <Container className="flex h-16 items-center justify-between gap-4 sm:h-20">
        <Link to="/" aria-label="Viora, home" className="shrink-0">
          <Logo className="h-11 w-auto sm:h-14" />
        </Link>

        <nav
          id="primary-nav"
          aria-label="Primary"
          className={cn(
            'absolute inset-x-0 top-full border-t border-white/10 bg-night-900 px-4 py-4 md:static md:block md:border-0 md:bg-transparent md:p-0',
            open ? 'block' : 'hidden',
          )}
        >
          <ul className="flex flex-col gap-1 md:flex-row md:gap-2">
            {links.map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  aria-current={l.match(pathname, query) ? 'page' : undefined}
                  className={cn(
                    'block rounded-full px-4 py-3 text-sm font-medium tracking-wide transition-colors md:py-2',
                    l.match(pathname, query) ? 'text-white' : 'text-gold-500 hover:text-gold-300',
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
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
            <Link to="/login" className={iconLink} aria-label="Log in">
              <User size={20} aria-hidden="true" />
            </Link>
          )}
          <button
            ref={toggleRef}
            type="button"
            className={cn(iconLink, 'md:hidden')}
            aria-expanded={open}
            aria-controls="primary-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpenPath(open ? null : pathname)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </Container>
    </header>
  )
}
