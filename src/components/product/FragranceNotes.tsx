import type { FragranceNotes as Notes } from '@/types'

const layers: { key: keyof Notes; label: string; hint: string }[] = [
  { key: 'top', label: 'Top', hint: 'first impression' },
  { key: 'heart', label: 'Heart', hint: 'the character' },
  { key: 'base', label: 'Base', hint: 'the lasting trail' },
]

export function FragranceNotes({ notes }: { notes: Notes }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {layers.map((l) => (
        <div key={l.key} className="rounded-xl border border-gold-300/70 bg-white p-4">
          <dt className="font-accent text-lg text-gold-900">
            {l.label}
            <span className="ml-2 font-sans text-xs font-normal text-neutral-600">{l.hint}</span>
          </dt>
          <dd className="mt-2 text-sm text-neutral-800">{notes[l.key].join(', ')}</dd>
        </div>
      ))}
    </dl>
  )
}
