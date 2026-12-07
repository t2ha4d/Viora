import { Reveal } from '@/components/motion/Reveal'

interface SectionHeadingProps {
  title: string
  subtitle?: string
  id?: string
}

export function SectionHeading({ title, subtitle, id }: SectionHeadingProps) {
  return (
    <Reveal className="mx-auto mb-10 max-w-2xl text-center">
      <h2 id={id} className="text-4xl sm:text-5xl">
        {title}
      </h2>
      <span aria-hidden="true" className="mx-auto mt-4 block h-px w-16 bg-gold-500" />
      {subtitle && <p className="mt-4 text-neutral-700">{subtitle}</p>}
    </Reveal>
  )
}
