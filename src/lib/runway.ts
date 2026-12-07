/**
 * Where a card sits on the "New arrivals" runway. `offset` is its distance from the middle of the
 * stage: 0 is centre stage, -1 and 1 are the edges. Only transform and opacity ever change, so the
 * browser can move the cards without repainting them.
 */
export interface Pose {
  transform: string
  opacity: string
}

const limit = (value: number, max: number) => Math.max(-max, Math.min(max, value))
const round = (value: number) => Math.round(value * 1000) / 1000

/** The scroll-driven arc: side cards drop, shrink, lean away and dim. */
export function arcPose(offset: number): Pose {
  const side = limit(offset, 1.2)
  const far = Math.min(Math.abs(side), 1)
  return {
    transform: `translate3d(0, ${round(side * side * 28)}px, 0) scale(${round(1.07 - far * 0.19)}) rotate(${round(side * 4.5)}deg)`,
    // Never below 0.75, so the text on a side card stays readable.
    opacity: String(round(1 - far * 0.25)),
  }
}

/** Touch rows: only the middle card grows. `offset` is measured in cards. */
export function swipePose(offset: number): Pose {
  const far = Math.min(Math.abs(offset), 1)
  return { transform: `scale(${round(1 - far * 0.1)})`, opacity: '1' }
}

/** Writes a pose onto each list item's stage (its first child). */
export function applyPoses(items: HTMLElement[], poseFor: (centre: number, width: number) => Pose) {
  for (const item of items) {
    const stage = item.firstElementChild as HTMLElement | null
    if (!stage) continue
    const pose = poseFor(item.offsetLeft + item.offsetWidth / 2, item.offsetWidth)
    stage.style.transform = pose.transform
    stage.style.opacity = pose.opacity
  }
}
