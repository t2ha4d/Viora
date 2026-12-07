import { describe, expect, it } from 'vitest'
import { arcPose, swipePose } from './runway'

describe('runway poses', () => {
  it('puts the middle card forward, level and fully visible', () => {
    expect(arcPose(0)).toEqual({
      transform: 'translate3d(0, 0px, 0) scale(1.07) rotate(0deg)',
      opacity: '1',
    })
  })

  it('mirrors the two sides and stops dimming at the edge', () => {
    expect(arcPose(-1).transform).toContain('rotate(-4.5deg)')
    expect(arcPose(1).transform).toContain('rotate(4.5deg)')
    expect(arcPose(5).opacity).toBe('0.75')
  })

  it('only scales on touch rows', () => {
    expect(swipePose(0).transform).toBe('scale(1)')
    expect(swipePose(2)).toEqual({ transform: 'scale(0.9)', opacity: '1' })
  })
})
