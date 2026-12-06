import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '@/components/product/ProductCard'
import { Container } from '@/components/ui/Container'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { useNewArrivals } from '@/hooks/useCatalog'

export function NewArrivals() {
  const { data, isPending, isError, refetch } = useNewArrivals(4)

  return (
    <section aria-labelledby="new-title" className="pb-20 sm:pb-28">
      <Container>
        <SectionHeading
          id="new-title"
          title="New arrivals"
          subtitle="The latest scents to join the collection."
        />
        {isError ? (
          <ErrorMessage onRetry={() => void refetch()} />
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4" aria-busy={isPending}>
            {isPending
              ? Array.from({ length: 4 }, (_, i) => (
                  <li key={i} className="flex">
                    <ProductCardSkeleton />
                  </li>
                ))
              : data.map((p) => (
                  <li key={p.id} className="flex">
                    <ProductCard product={p} />
                  </li>
                ))}
          </ul>
        )}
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
