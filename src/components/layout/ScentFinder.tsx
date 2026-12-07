import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import floral from '@/assets/home/floral-gold.webp'
import { Container } from '@/components/ui/Container'

// The form brings the validation libraries with it, so it loads only as the footer approaches.
const ScentForm = lazy(() =>
  import('./ScentForm').then((module) => ({ default: module.ScentForm })),
)

// Optional photo produced by `npm run images`; gradients and the floral line art stand in.
const [photo] = Object.values(
  import.meta.glob<string>('../../assets/home/footer-bg.webp', { eager: true, import: 'default' }),
)

export function FooterBackdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {photo ? (
        <img src={photo} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(50rem_36rem_at_78%_18%,rgb(215_184_112/0.22),transparent_70%),radial-gradient(40rem_30rem_at_18%_55%,rgb(120_90_170/0.18),transparent_70%)]" />
          <img
            src={floral}
            alt=""
            loading="lazy"
            className="absolute -left-24 top-24 w-[34rem] opacity-20 lg:w-[48rem]"
          />
        </>
      )}
      <div className="absolute inset-0 bg-linear-to-b from-night-900/55 via-night-900/65 to-night-900" />
    </div>
  )
}

/** Large heading on one side, the preferences form in a glass card on the other. */
export function ScentFinder() {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true)
      },
      { rootMargin: '500px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <Container className="grid items-center gap-6 py-8 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 className="text-[clamp(2.25rem,4.5vw,3.75rem)] leading-tight text-white">
          Stay in the scent
        </h2>
        <p className="mt-3 max-w-sm text-gold-100">
          Tell us what you are drawn to, and which family feels like you.
        </p>
      </div>
      {/* The minimum height holds the card's place while the form loads. */}
      <div
        ref={ref}
        className="min-h-[29rem] rounded-3xl border border-white/20 bg-white/[0.07] p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:min-h-[23rem] sm:px-6"
      >
        {near && (
          <Suspense fallback={null}>
            <ScentForm />
          </Suspense>
        )}
      </div>
    </Container>
  )
}
