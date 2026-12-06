import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '@/components/product/ProductCard'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { products } from '@/data/products'

const arrivals = products.filter((p) => p.isNew).slice(0, 4)

export function NewArrivals() {
  return (
    <section aria-labelledby="new-title" className="pb-20 sm:pb-28">
      <Container>
        <SectionHeading
          id="new-title"
          title="New arrivals"
          subtitle="The latest scents to join the collection."
        />
        <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {arrivals.map((p) => (
            <li key={p.id} className="flex">
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Link
            to="/collection?sort=newest"
            className="inline-flex items-center gap-2 font-semibold text-gold-800 underline-offset-4 hover:underline"
          >
            View all perfumes <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  )
}
