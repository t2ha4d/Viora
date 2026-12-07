import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { useBrands } from '@/hooks/useCatalog'
import { FooterBackdrop, ScentFinder } from './ScentFinder'

const linkClass = 'text-gold-100 transition-colors hover:text-gold-500'

export function Footer() {
  const { data: brands = [] } = useBrands()
  return (
    <footer className="on-dark relative z-20 overflow-clip bg-night-900 text-gold-100">
      <FooterBackdrop />
      <div className="footer-reveal relative">
        <ScentFinder />
        <Container className="grid gap-10 border-t border-white/20 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <section aria-labelledby="footer-shop">
            <h3 id="footer-shop" className="font-accent text-lg text-gold-500">
              Shop
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link className={linkClass} to="/collection">
                  All perfumes
                </Link>
              </li>
              <li>
                <Link className={linkClass} to="/collection?gender=women">
                  Women
                </Link>
              </li>
              <li>
                <Link className={linkClass} to="/collection?gender=men">
                  Men
                </Link>
              </li>
              <li>
                <Link className={linkClass} to="/collection?sort=newest">
                  New arrivals
                </Link>
              </li>
            </ul>
          </section>

          <section aria-labelledby="footer-brands">
            <h3 id="footer-brands" className="font-accent text-lg text-gold-500">
              Brands
            </h3>
            <ul className="mt-4 space-y-2">
              {brands.slice(0, 5).map((b) => (
                <li key={b.id}>
                  <Link className={linkClass} to={`/collection?brand=${b.id}`}>
                    {b.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link className={linkClass} to="/brands">
                  All brands
                </Link>
              </li>
            </ul>
          </section>

          <section aria-labelledby="footer-account">
            <h3 id="footer-account" className="font-accent text-lg text-gold-500">
              Account
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link className={linkClass} to="/login">
                  Log in
                </Link>
              </li>
              <li>
                <Link className={linkClass} to="/signup">
                  Create account
                </Link>
              </li>
              <li>
                <Link className={linkClass} to="/cart">
                  Cart
                </Link>
              </li>
            </ul>
          </section>

          <section aria-labelledby="footer-about">
            <h3 id="footer-about" className="font-accent text-lg text-gold-500">
              About this project
            </h3>
            <p className="mt-4 text-sm leading-relaxed">
              Viora is a demo storefront built with React and TypeScript. It is not a real shop, and
              no orders are processed.
            </p>
            <ul className="mt-4 flex gap-4 text-sm">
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
          </section>
        </Container>

        <div className="border-t border-white/10">
          <Container className="py-6 text-xs leading-relaxed text-gold-100/80">
            <p>
              Non-commercial demo project. Brand names, logos and product images belong to their
              respective owners and are used for demonstration only.
            </p>
            <p className="mt-1">
              &copy; {new Date().getFullYear()} Viora. Built by Taha Adnan Bashir Hefny.
            </p>
          </Container>
        </div>
      </div>
    </footer>
  )
}
