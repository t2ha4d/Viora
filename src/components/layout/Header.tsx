import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Check, LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { useAuthStore } from '@/store/authStore'
import { useCartCount } from '@/store/cartStore'
import { settleCart } from '@/store/cartSync'
import { useSurfaceTone } from '@/hooks/useSurfaceTone'
import { cn } from '@/lib/cn'
import { authService } from '@/services'

const links = [
  { to: '/', label: 'Home', match: (p: string) => p === '/' },
  { to: '/collection', label: 'Collection', match: (p: string) => p === '/collection' },
  { to: '/brands', label: 'Brands', match: (p: string) => p.startsWith('/brands') },
]

// Items of the phone menu share the shape of the drop-down list's options.
const menuItem =
  'flex min-h-11 items-center justify-between gap-3 rounded-2xl px-4 text-sm font-medium tracking-wide transition-colors hover:bg-white/10 group-data-[tone=light]/bar:hover:bg-night-900/10 lg:min-h-0 lg:rounded-full lg:py-2'

const iconLink =
  'grid size-11 place-items-center rounded-full text-gold-500 transition-colors hover:bg-white/10 group-data-[tone=light]/bar:text-night-900 group-data-[tone=light]/bar:hover:bg-night-900/10'

export function Header() {
  // The menu is open only for the page it was opened on, so navigating closes it.
  const [openPath, setOpenPath] = useState<string | null>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const tone = useSurfaceTone(barRef)
  const { pathname, search } = useLocation()
  const cartCount = useCartCount()
  const { user, signOut } = useAuthStore()
  // Includes the query, so a link that only changes the filters also closes it.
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
    const onPointer = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpenPath(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    // A floating glass bar that follows the page: navy over dark sections, white with navy text
    // over light ones. Both tints are strong enough to keep contrast over whatever scrolls by.
    <header
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5',
        tone === 'dark' && 'on-dark',
      )}
    >
      {/* The transition name sits here: on a parent it would stop the blur seeing the page. */}
      <div
        ref={barRef}
        data-tone={tone}
        className="group/bar pointer-events-auto relative mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 rounded-full border border-white/15 bg-night-900/80 pl-5 pr-2 shadow-lg shadow-night-900/20 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-(--motion-base) [&_a]:duration-(--motion-base) [&_button]:duration-(--motion-base) data-[tone=light]:border-night-900/10 data-[tone=light]:bg-white/80 data-[tone=light]:shadow-night-900/10 sm:h-16 sm:pl-7 sm:pr-3 [view-transition-name:site-header]"
      >
        <Link to="/" aria-label="Viora, home" className="shrink-0">
          {/* The gold artwork is deepened on the white glass so its lettering stays readable. */}
          <Logo className="h-10 w-auto transition-[filter] duration-(--motion-base) group-data-[tone=light]/bar:[filter:brightness(0.42)_saturate(1.4)] sm:h-12" />
        </Link>

        <nav
          id="primary-nav"
          aria-label="Primary"
          // Invisible rather than removed while closed, so closing can be animated. Invisible
          // links are also out of the tab order and hidden from screen readers.
          className={cn(
            'absolute inset-x-0 top-full mt-2 origin-top rounded-3xl border border-white/15 bg-night-900 p-1.5 shadow-xl shadow-night-900/30 max-lg:group-data-[tone=light]/bar:border-night-900/10 max-lg:group-data-[tone=light]/bar:bg-white max-lg:transition-[opacity,translate,scale,visibility] lg:static lg:mt-0 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none',
            !open && 'max-lg:invisible max-lg:-translate-y-1 max-lg:scale-95 max-lg:opacity-0',
          )}
        >
          <ul className="flex flex-col gap-1 lg:flex-row">
            {links.map((l) => {
              const current = l.match(pathname)
              return (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    aria-current={current ? 'page' : undefined}
                    className={cn(
                      menuItem,
                      current
                        ? 'text-white max-lg:bg-white/10 group-data-[tone=light]/bar:font-bold group-data-[tone=light]/bar:text-night-900 group-data-[tone=light]/bar:max-lg:bg-gold-100'
                        : 'text-gold-500 hover:text-gold-300 group-data-[tone=light]/bar:text-night-800 group-data-[tone=light]/bar:hover:text-night-900',
                    )}
                  >
                    {l.label}
                    {current && (
                      <Check
                        size={16}
                        aria-hidden="true"
                        className="text-gold-500 group-data-[tone=light]/bar:text-gold-800 lg:hidden"
                      />
                    )}
                  </Link>
                </li>
              )
            })}
            {!user && (
              <li className="sm:hidden">
                <Link
                  to="/signup"
                  className={cn(
                    menuItem,
                    'text-gold-500 group-data-[tone=light]/bar:text-night-800',
                  )}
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
            <>
              <Link to="/account" className={iconLink} aria-label="Your account" title={user.name}>
                <User size={20} aria-hidden="true" />
              </Link>
              <button
                type="button"
                className={iconLink}
                aria-label={`Log out ${user.name}`}
                title={`Log out ${user.name}`}
                onClick={() => {
                  // Shown as logged out only once the server has ended the session.
                  // Pending cart changes are sent first, while the session still exists.
                  settleCart()
                    .then(() => authService.logout())
                    .then(signOut, () => {
                      window.alert('We could not log you out. Please try again.')
                    })
                }}
              >
                <LogOut size={20} aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={cn(iconLink, 'sm:hidden')} aria-label="Log in">
                <User size={20} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="ml-2 hidden rounded-full px-4 py-2 text-sm font-medium text-gold-100 transition-colors hover:bg-white/10 group-data-[tone=light]/bar:text-night-900 group-data-[tone=light]/bar:hover:bg-night-900/10 sm:block"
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
