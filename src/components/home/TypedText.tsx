import { Fragment } from 'react'

export interface Segment {
  text: string
  className?: string
}

interface TypedTextProps {
  segments: Segment[]
  /** Type letter by letter, or word by word. */
  by: 'letter' | 'word'
  /** Seconds before the first unit appears, and between one unit and the next. */
  start: number
  step: number
  /** Called when the last unit has appeared. */
  onDone?: () => void
}

/**
 * Text that types itself in. All of it is laid out from the first frame and only its opacity
 * changes, so nothing on the page moves while it appears.
 */
export function TypedText({ segments, by, start, step, onDone }: TypedTextProps) {
  let index = 0
  const words = segments.flatMap(({ text, className }) =>
    text
      .split(' ')
      .filter(Boolean)
      .map((word) => ({ word, className })),
  )
  const total = by === 'word' ? words.length : words.reduce((n, w) => n + w.word.length, 0)

  const unit = (content: string, key: number) => {
    const position = index++
    return (
      <span
        key={key}
        className="typed"
        style={{ animationDelay: `${(start + position * step).toFixed(3)}s` }}
        onAnimationEnd={position === total - 1 ? onDone : undefined}
      >
        {content}
      </span>
    )
  }

  return words.map(({ word, className }, w) => (
    <Fragment key={w}>
      {w > 0 && ' '}
      {by === 'word' ? (
        <span className={className}>{unit(word, 0)}</span>
      ) : (
        // A word never breaks across lines, just as in ordinary text.
        <span className={`whitespace-nowrap ${className ?? ''}`}>{[...word].map(unit)}</span>
      )}
    </Fragment>
  ))
}
