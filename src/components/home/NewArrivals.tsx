import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '@/components/motion/Reveal'
import { ProductCard } from '@/components/product/ProductCard'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { useNewArrivals } from '@/hooks/useCatalog'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { PinnedRail, SwipeRail } from './ArrivalsRail'
import { CINEMATIC_QUERY } from './featured'

const COUNT = 6
const item = 'flex w-[70%] shrink-0 snap-start sm:w-64 lg:w-[clamp(15rem,34svh,19rem)]'

export function NewArrivals() {
  const cinematic = useMediaQuery(CINEMATIC_QUERY)
  const { data, isPending, isError, refetch } = useNewArrivals(COUNT)
  const Rail = cinematic ? PinnedRail : SwipeRail

  return (
    <Rail
      heading={
        <Reveal className="text-center">
          <h2 id="new-title" className="text-4xl sm:text-5xl">
            New arrivals
          </h2>
          <p className="mt-2 text-neutral-700">The latest scents to join the collection.</p>
        </Reveal>
      }
      footer={
        <div className="text-center">
          {isError && <ErrorMessage onRetry={() => void refetch()} />}
          <Link
            to="/collection?sort=newest"
            className="inline-flex items-center gap-2 font-semibold text-gold-800 underline-offset-4 hover:underline"
          >
            View all perfumes <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      }
    >
      {isPending
        ? Array.from({ length: COUNT }, (_, i) => (
            <li key={i} className={item}>
              <ProductCardSkeleton />
            </li>
          ))
        : data?.map((p) => (
            <li key={p.id} className={item}>
              <ProductCard product={p} />
            </li>
          ))}
    </Rail>
  )
}
