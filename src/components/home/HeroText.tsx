import { useState } from 'react'
import { cn } from '@/lib/cn'
import { TYPING } from '@/lib/motion'
import { TypedText, type Segment } from './TypedText'

const eyebrow: Segment[] = [{ text: 'Luxury perfumes' }]
const title: Segment[] = [
  { text: 'Your first choice for' },
  { text: 'perfumes', className: 'text-gold-500' },
]
const lead: Segment[] = [
  {
    text: 'A unique experience for every special moment. Discover iconic houses and signature scents, chosen with care.',
  },
]

const plain = (segments: Segment[]) => segments.map((s) => s.text).join(' ')

const whole = (segments: Segment[]) =>
  segments.map((s, i) => (
    <span key={i} className={s.className}>
      {i > 0 && ' '}
      {s.text}
    </span>
  ))

/**
 * The hero's words. On the first visit they type themselves in; once done they turn back into
 * ordinary text. Screen readers get each sentence whole from the start.
 */
export function HeroText({ typing }: { typing: boolean }) {
  const [done, setDone] = useState(false)
  const animate = typing && !done

  const letters = (segments: Segment[], timing: { start: number; step: number }) =>
    animate ? (
      <>
        <span className="sr-only">{plain(segments)}</span>
        <span aria-hidden="true">
          <TypedText segments={segments} by="letter" {...timing} />
        </span>
      </>
    ) : (
      whole(segments)
    )

  // Kerning is off so letters sit in the same place typed one at a time or all together.
  return (
    <>
      <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-gold-500 [font-kerning:none]">
        {letters(eyebrow, TYPING.eyebrow)}
      </p>
      <h1
        id="hero-title"
        className="text-5xl leading-[1.05] text-white [font-kerning:none] sm:text-6xl xl:text-7xl"
      >
        {letters(title, TYPING.title)}
      </h1>
      <p className={cn('mx-auto mt-6 max-w-md text-lg text-gold-100 lg:mx-0')}>
        {/* Whole words read correctly as they are, so no hidden copy is needed here. */}
        {animate ? (
          <TypedText segments={lead} by="word" {...TYPING.lead} onDone={() => setDone(true)} />
        ) : (
          whole(lead)
        )}
      </p>
    </>
  )
}
