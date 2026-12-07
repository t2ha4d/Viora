import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '@/components/motion/Reveal'
import { Container } from '@/components/ui/Container'
import sauvageElixir from '@/assets/products/dior-sauvage-elixir-500.webp'
import libreIntense from '@/assets/products/ysl-libre-intense-edp-500.webp'
import { staggerDelay } from '@/lib/motion'

const tiles = [
  {
    to: '/collection?gender=women',
    title: 'For her',
    text: 'Florals, vanilla and radiant evening scents.',
    image: libreIntense,
    className: 'bg-gold-100 text-night-900',
    disc: 'bg-white',
  },
  {
    to: '/collection?gender=men',
    title: 'For him',
    text: 'Woods, spice and aromatic freshness.',
    image: sauvageElixir,
    className: 'on-dark bg-night-900 text-white',
    disc: 'bg-gold-300',
  },
]

export function ShopByGender() {
  return (
    <section aria-label="Shop by gender" className="pb-20 sm:pb-28">
      <Container className="grid gap-6 md:grid-cols-2">
        {tiles.map((t, i) => (
          <Reveal key={t.title} className="flex" delay={staggerDelay(i * 2)}>
            <Link
              to={t.to}
              className={`group relative flex w-full min-h-72 items-center overflow-hidden rounded-3xl p-8 sm:p-10 ${t.className}`}
            >
              <div className="relative z-10 max-w-[48%] sm:max-w-[52%]">
                <h2 className="text-4xl sm:text-5xl">{t.title}</h2>
                <p className="mt-3 text-sm opacity-90 sm:text-base">{t.text}</p>
                <span className="mt-6 inline-flex items-center gap-2 font-semibold">
                  Shop now
                  <ArrowRight
                    size={18}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </div>
              <div
                className={`absolute -right-8 top-1/2 size-44 -translate-y-1/2 rounded-full sm:size-72 sm:-right-6 ${t.disc}`}
              >
                <img
                  src={t.image}
                  alt=""
                  loading="lazy"
                  width={500}
                  height={500}
                  className="size-full object-contain mix-blend-multiply transition-transform duration-(--motion-base) group-hover:scale-110"
                />
              </div>
            </Link>
          </Reveal>
        ))}
      </Container>
    </section>
  )
}
