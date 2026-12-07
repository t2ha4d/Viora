import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '@/components/motion/Reveal'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { useNewArrivals } from '@/hooks/useCatalog'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { PinnedRail, SwipeRail } from './ArrivalsRail'
import { CINEMATIC_QUERY } from './featured'
import { RunwayCard } from './RunwayCard'

const COUNT = 6
const item = 'flex w-[70vw] shrink-0 snap-center sm:w-64 lg:w-[clamp(15rem,35svh,19.75rem)]'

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
              <div className="flex w-full">
                <ProductCardSkeleton />
              </div>
            </li>
          ))
        : data?.map((p) => (
            <li key={p.id} className={item}>
              <div className="runway-stage flex w-full">
                <RunwayCard product={p} />
              </div>
            </li>
          ))}
    </Rail>
  )
}
