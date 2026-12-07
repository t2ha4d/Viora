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
    transform: `translate3d(0, ${round(side * side * 28)}px, 0) scale(${round(1 - far * 0.17)}) rotate(${round(side * 4.5)}deg)`,
    // Never below 0.75, so the text on a side card stays readable.
    opacity: String(round(1 - far * 0.25)),
  }
}

/** Touch rows: only the middle card grows. `offset` is measured in cards. */
export function swipePose(offset: number): Pose {
  const far = Math.min(Math.abs(offset), 1)
  return { transform: `scale(${round(1 - far * 0.1)})`, opacity: '1' }
}

/** A card's stage and where it sits in the row, read once rather than on every frame. */
export interface Slot {
  stage: HTMLElement
  centre: number
  width: number
}

export function measureSlots(track: HTMLElement): Slot[] {
  return (Array.from(track.children) as HTMLElement[]).flatMap((item) => {
    const stage = item.firstElementChild as HTMLElement | null
    const width = item.offsetWidth
    return stage ? [{ stage, width, centre: item.offsetLeft + width / 2 }] : []
  })
}

/** Writes a pose onto each stage. Reads nothing from the page. */
export function applyPoses(slots: Slot[], poseFor: (slot: Slot) => Pose) {
  for (const slot of slots) {
    const pose = poseFor(slot)
    slot.stage.style.transform = pose.transform
    slot.stage.style.opacity = pose.opacity
  }
}
