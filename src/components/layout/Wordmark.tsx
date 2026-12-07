import { Reveal } from '@/components/motion/Reveal'

/** Giant decorative brand name that closes every page. */
export function Wordmark() {
  return (
    <div aria-hidden="true" className="overflow-hidden">
      <Reveal>
        <p className="select-none bg-linear-to-b from-gold-300 via-gold-500 to-gold-900 bg-clip-text pt-4 text-center font-display text-[clamp(5rem,25vw,20rem)] uppercase leading-[0.85] tracking-[0.04em] text-transparent">
          Viora
        </p>
      </Reveal>
    </div>
  )
}
