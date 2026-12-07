import { Link } from 'react-router-dom'
import { useBrands } from '@/hooks/useCatalog'
import { cn } from '@/lib/cn'

export const linkClass = 'text-gold-100 transition-colors hover:text-gold-500'

function Column({
  id,
  title,
  links,
  className,
  listClassName,
}: {
  id: string
  title: string
  links: { to: string; label: string }[]
  className?: string
  listClassName?: string
}) {
  return (
    <section aria-labelledby={id} className={className}>
      <h3 id={id} className="font-accent text-base text-gold-500">
        {title}
      </h3>
      <ul className={cn('mt-2 text-sm leading-7', listClassName)}>
        {links.map((link) => (
          <li key={link.label}>
            <Link className={linkClass} to={link.to}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The Shop, Brands and Account columns, shared by both footers. */
export function FooterColumns() {
  const { data: brands = [] } = useBrands()
  return (
    <>
      <Column
        id="footer-shop"
        title="Shop"
        links={[
          { to: '/collection', label: 'All perfumes' },
          { to: '/collection?gender=women', label: 'Women' },
          { to: '/collection?gender=men', label: 'Men' },
          { to: '/collection?sort=newest', label: 'New arrivals' },
        ]}
      />
      <Column
        id="footer-brands"
        title="Brands"
        // Two columns, so the footer stays short. On phones it moves below Shop and Account.
        className="max-sm:order-1 max-sm:col-span-2"
        listClassName="grid grid-cols-2 gap-x-4"
        links={[
          ...brands.slice(0, 5).map((b) => ({ to: `/collection?brand=${b.id}`, label: b.name })),
          { to: '/brands', label: 'All brands' },
        ]}
      />
      <Column
        id="footer-account"
        title="Account"
        links={[
          { to: '/login', label: 'Log in' },
          { to: '/signup', label: 'Create account' },
          { to: '/cart', label: 'Cart' },
        ]}
      />
    </>
  )
}

export function ProfileLinks() {
  return (
    <ul className="mt-3 flex gap-4 text-sm">
      <li>
        <a className={linkClass} href="https://github.com/t2ha4d">
          GitHub
        </a>
      </li>
      <li>
        <a className={linkClass} href="https://www.linkedin.com/in/taha-adnan-b42308264">
          LinkedIn
        </a>
      </li>
    </ul>
  )
}

export function Disclaimer() {
  return (
    <>
      <p>
        Non-commercial demo project. Brand names, logos and product images belong to their
        respective owners and are used for demonstration only.
      </p>
      <p className="mt-1">
        &copy; {new Date().getFullYear()} Viora. Built by Taha Adnan Bashir Hefny.
      </p>
    </>
  )
}
