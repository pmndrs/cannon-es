import { Heightfield } from './Heightfield'
import { AABB } from '../collision/AABB'
import { Ray } from '../collision/Ray'
import { RaycastResult } from '../collision/RaycastResult'
import { Vec3 } from '../math/Vec3'
import { Body } from '../objects/Body'

describe('Heightfield.getAabbAtIndex', () => {
  test('bounds all four corners of the requested cell', () => {
    const terrain = new Heightfield(
      [
        [-10, 0, 10],
        [0, 3, -2],
        [0, 9, 1],
      ],
      { elementSize: 2 }
    )
    const bounds = new AABB()
    terrain.getAabbAtIndex(1, 1, bounds)
    expect(bounds.lowerBound).toEqual(new Vec3(2, 2, -2))
    expect(bounds.upperBound).toEqual(new Vec3(4, 4, 9))
  })

  test('a ray hits the slope above the two diagonal corners', () => {
    const terrain = new Heightfield([
      [0, 0],
      [2, 0],
    ])
    const ray = new Ray(new Vec3(0, 0.25, 1.5), new Vec3(1, 0.25, 0.5))
    const result = new RaycastResult()
    ray.intersectBody(new Body({ shape: terrain }), result)
    expect(result.hasHit).toBe(true)
    expect(result.hitPointWorld.almostEquals(new Vec3(0.5, 0.25, 1))).toBe(true)
  })
})
