import { describe, expect, it } from 'vitest'
import { getAvatarCropBounds, getAvatarDimensions } from '~/utils/avatar-editor'

describe('avatar editor crop geometry', () => {
  it('swaps dimensions for quarter-turn rotations', () => {
    expect(getAvatarDimensions(1200, 800, 0)).toEqual({ width: 1200, height: 800 })
    expect(getAvatarDimensions(1200, 800, 90)).toEqual({ width: 800, height: 1200 })
    expect(getAvatarDimensions(1200, 800, 270)).toEqual({ width: 800, height: 1200 })
  })

  it('limits dragging to the area that keeps the square crop filled', () => {
    expect(getAvatarCropBounds(1200, 800, 0, 1, 320)).toEqual({ maxX: 80, maxY: 0 })
    expect(getAvatarCropBounds(1200, 800, 90, 1, 320)).toEqual({ maxX: 0, maxY: 80 })
    expect(getAvatarCropBounds(1200, 800, 0, 2, 320)).toEqual({ maxX: 320, maxY: 160 })
  })
})
