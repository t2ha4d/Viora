import { useScroll, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { useBrands } from '@/hooks/useCatalog'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Wordmark } from './Wordmark'

const linkClass = 'text-gold-100 transition-colors hover:text-gold-500'

const PARALLAX_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

export function Footer() {
  const { data: brands = [] } = useBrands()
  const ref = useRef<HTMLElement>(null)
  const parallax = useMediaQuery(PARALLAX_QUERY)
  // The footer content slides down into place, as if it were uncovered by the page above.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  // Smaller than the top padding (3.5rem), so a half-visible footer never has cut-off headings.
  const y = useTransform(scrollYProgress, [0, 1], [-48, 0])

  return (
    <footer
      ref={ref}
      className="on-dark relative z-20 overflow-hidden border-t border-gold-500/20 bg-night-900 text-gold-100"
    >
      <m.div style={{ y: parallax ? y : 0 }}>
        <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <section aria-labelledby="footer-shop">
            <h2 id="footer-shop" className="font-accent text-lg text-gold-500">
              Shop
            </h2>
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
            <h2 id="footer-brands" className="font-accent text-lg text-gold-500">
              Brands
            </h2>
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
            <h2 id="footer-account" className="font-accent text-lg text-gold-500">
              Account
            </h2>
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
            <h2 id="footer-about" className="font-accent text-lg text-gold-500">
              About this project
            </h2>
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

        <Wordmark />

        <div className="border-t border-white/10">
          <Container className="py-6 text-xs leading-relaxed text-gold-100/80">
            <p>
              Non-commercial demo project. Brand names and product images belong to their respective
              owners and are used for demonstration only.
            </p>
            <p className="mt-1">
              &copy; {new Date().getFullYear()} Viora. Built by Taha Adnan Bashir Hefny.
            </p>
          </Container>
        </div>
      </m.div>
    </footer>
  )
}
