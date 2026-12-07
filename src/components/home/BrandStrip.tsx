import { Link } from 'react-router-dom'
import { CurvedEdge } from '@/components/motion/CurvedEdge'
import { Container } from '@/components/ui/Container'
import { useBrands } from '@/hooks/useCatalog'

export function BrandStrip() {
  const { data: brands = [] } = useBrands()
  return (
    <section
      aria-label="Featured brands"
      className="relative z-20 border-b border-gold-300/70 bg-white"
    >
      <CurvedEdge className="fill-white" />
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
