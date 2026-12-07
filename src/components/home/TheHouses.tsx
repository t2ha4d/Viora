import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState, type FocusEvent } from 'react'
import { Link } from 'react-router-dom'
import { ProductImage } from '@/components/product/ProductImage'
import { Container } from '@/components/ui/Container'
import { useBrands, useProducts } from '@/hooks/useCatalog'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { brandLogoHeight, getBrandLogo } from '@/lib/brandLogo'
import { hasWhiteBackground } from '@/lib/productImage'
import type { Brand, Product } from '@/types'
import { CINEMATIC_QUERY } from './featured'

const MARQUEE_QUERY = '(min-width: 768px) and (prefers-reduced-motion: no-preference)'

/** Time for one logo to travel its own width, in milliseconds. The ribbon is meant to be slow. */
const PACE = 6000

/** One house: its logo, and one of its bottles that rises above it on hover and focus. */
function House({ brand, bottle, copy }: { brand: Brand; bottle?: Product; copy?: boolean }) {
  // The bottle is fetched on the first hover or focus, not with the page.
  const [wanted, setWanted] = useState(false)
  const logo = getBrandLogo(brand.id)

  return (
    <Link
      to={`/collection?brand=${brand.id}`}
      tabIndex={copy ? -1 : undefined}
      onPointerEnter={() => setWanted(true)}
      onFocus={() => setWanted(true)}
      className="group flex h-full w-full flex-col items-center justify-end rounded-3xl px-4 py-4"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none relative hidden h-40 w-full translate-y-5 scale-90 place-items-center opacity-0 transition duration-(--motion-base) group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 md:grid"
      >
        <span className="absolute size-44 rounded-full bg-[radial-gradient(closest-side,rgb(231_209_159/0.55),rgb(215_184_112/0.18)_55%,transparent)]" />
        {wanted && bottle && (
          <span className="float-bottle relative block">
            <ProductImage
              product={bottle}
              sizes="160px"
              alt=""
              className="size-40 object-contain drop-shadow-[0_12px_18px_rgb(0_0_0/0.45)]"
            />
          </span>
        )}
      </span>
      <span className="grid h-24 place-items-center">
        {logo ? (
          <img
            src={logo}
            alt={brand.name}
            loading="lazy"
            style={{ height: brandLogoHeight(brand.id, 1.3) }}
            // One light colour for all; the gold glow is added after the recolouring.
            className="w-auto max-w-full object-contain opacity-75 transition-[opacity,filter] [filter:brightness(0)_invert(1)] group-hover:opacity-100 group-hover:[filter:brightness(0)_invert(1)_drop-shadow(0_0_12px_rgb(231_209_159/0.95))] group-focus-visible:opacity-100"
          />
        ) : (
          <span className="font-accent text-xl text-white/80 group-hover:text-white">
            {brand.name}
          </span>
        )}
      </span>
    </Link>
  )
}

/**
 * A slow, endless row. Three copies sit side by side and the middle one holds the real links, so
 * there is always something on both sides of a link that has keyboard focus.
 */
function Ribbon({ brands, bottles }: { brands: Brand[]; bottles: Map<string, Product> }) {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const animation = useRef<Animation | null>(null)
  const [hovered, setHovered] = useState(false)
  const [stopped, setStopped] = useState(false)
  const [focused, setFocused] = useState(false)
  const duration = brands.length * PACE

  useEffect(() => {
    const element = track.current
    if (!element || typeof element.animate !== 'function') return
    const running = element.animate(
      [{ transform: 'translateX(-33.3333%)' }, { transform: 'translateX(-66.6667%)' }],
      { duration, iterations: Infinity },
    )
    animation.current = running
    return () => running.cancel()
  }, [duration])

  useEffect(() => {
    // While a link has focus the row is placed by hand; touching the animation would undo that.
    if (focused) return
    if (hovered || stopped) animation.current?.pause()
    else animation.current?.play()
  }, [hovered, stopped, focused])

  /** Brings a link reached by keyboard to the middle of the row. */
  const onFocus = (event: FocusEvent) => {
    const item = (event.target as HTMLElement).closest('li')
    const element = track.current
    if (!item || !element || !viewport.current) return
    if (!(event.target as HTMLElement).matches(':focus-visible')) return
    setFocused(true)
    const shift = item.offsetLeft + item.offsetWidth / 2 - viewport.current.clientWidth / 2
    animation.current?.cancel()
    element.style.transform = `translateX(${-shift}px)`
  }

  /** Picks the ribbon up from where the keyboard left it; the copies make the join invisible. */
  const onBlur = (event: FocusEvent) => {
    const element = track.current
    if (!focused || !element || viewport.current?.contains(event.relatedTarget)) return
    const copyWidth = element.scrollWidth / 3
    const shift = -new DOMMatrix(element.style.transform).m41
    const progress = (((shift - copyWidth) % copyWidth) + copyWidth) % copyWidth
    element.style.transform = ''
    animation.current?.play()
    if (animation.current) animation.current.currentTime = (progress / copyWidth) * duration
    setFocused(false)
  }

  return (
    <>
      <div
        ref={viewport}
        data-testid="ribbon"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={onFocus}
        onBlur={onBlur}
        // `clip` rather than `hidden`, so focusing a link never scrolls the box itself.
        className="overflow-clip [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
      >
        <ul ref={track} className="flex w-max">
          {[0, 1, 2].map((copy) =>
            brands.map((brand) => (
              <li
                key={`${copy}-${brand.id}`}
                aria-hidden={copy === 1 ? undefined : true}
                className="w-64 shrink-0"
              >
                <House brand={brand} bottle={bottles.get(brand.id)} copy={copy !== 1} />
              </li>
            )),
          )}
        </ul>
      </div>
      <div className="mt-2 flex justify-center">
        <button
          type="button"
          onClick={() => setStopped((value) => !value)}
          aria-label={stopped ? 'Play the brand ribbon' : 'Pause the brand ribbon'}
          className="grid size-11 place-items-center rounded-full border border-gold-500/40 text-gold-300 transition-colors hover:bg-white/10"
        >
          {stopped ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      </div>
    </>
  )
}

export function TheHouses() {
  const { data: brands = [] } = useBrands()
  const { data: products = [] } = useProducts()
  const moving = useMediaQuery(MARQUEE_QUERY)
  // The pinned scent families end on navy; the stacked version above is ivory.
  const afterNavy = useMediaQuery(CINEMATIC_QUERY)

  const bottles = new Map<string, Product>()
  for (const product of products) {
    if (!bottles.has(product.brandId) && !hasWhiteBackground(product.slug)) {
      bottles.set(product.brandId, product)
    }
  }

  return (
    <section aria-labelledby="houses-title" className="relative z-20 bg-night-900">
      {!afterNavy && (
        <div aria-hidden="true">
          <div className="h-16 bg-linear-to-b from-ivory to-[#80828d]" />
          <div className="on-dark h-16 bg-linear-to-b from-[#80828d] to-night-900" />
        </div>
      )}
      <div className="on-dark relative py-16 lg:py-20">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(45%_50%_at_50%_50%,rgb(215_184_112/0.14),transparent_100%)]"
        />
        <div className="relative">
          <h2 id="houses-title" className="mb-6 text-center text-4xl text-gold-500 sm:text-5xl">
            The Houses
          </h2>
          {moving && brands.length > 0 ? (
            <Ribbon brands={brands} bottles={bottles} />
          ) : (
            <Container>
              <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-x-2 sm:grid-cols-4">
                {brands.map((brand) => (
                  <li key={brand.id}>
                    <House brand={brand} bottle={bottles.get(brand.id)} />
                  </li>
                ))}
              </ul>
            </Container>
          )}
        </div>
      </div>
    </section>
  )
}
