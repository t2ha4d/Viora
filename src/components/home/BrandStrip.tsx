import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { brands } from '@/data/brands'

export function BrandStrip() {
  return (
    <section aria-label="Featured brands" className="border-b border-gold-300/70 bg-white">
      <Container>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 py-6">
          {brands.map((b) => (
            <li key={b.id}>
              <Link
                to={`/collection?brand=${b.id}`}
                className="font-accent text-lg text-neutral-600 transition-colors hover:text-gold-800 sm:text-xl"
              >
                {b.name}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
