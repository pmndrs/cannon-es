import { Quaternion } from '../math/Quaternion'
import { Transform } from '../math/Transform'
import { Vec3 } from '../math/Vec3'
import { ConvexPolyhedron, type ConvexPolyhedronContactPoint } from './ConvexPolyhedron'
import { Cylinder } from './Cylinder'

test('clips an incident polygon to all three edges of a transformed octahedron face', () => {
  const octahedron = new ConvexPolyhedron({
    vertices: [
      new Vec3(1, 0, 0),
      new Vec3(0, 1, 0),
      new Vec3(-1, 0, 0),
      new Vec3(0, -1, 0),
      new Vec3(0, 0, 1),
      new Vec3(0, 0, -1),
    ],
    faces: [
      [0, 1, 4],
      [1, 2, 4],
      [2, 3, 4],
      [3, 0, 4],
      [1, 0, 5],
      [2, 1, 5],
      [3, 2, 5],
      [0, 3, 5],
    ],
  })
  const transform = new Transform({
    position: new Vec3(2, -3, 4),
    quaternion: new Quaternion().setFromEuler(0.2, 0.3, 0.7),
  })
  const axis = transform.vectorToWorldFrame(new Vec3(-1, -1, -1).unit())
  // The incident triangle covers the entire face at x + y + z = 1 in local coordinates.
  const polygon = [new Vec3(-3, 2, 2), new Vec3(2, -3, 2), new Vec3(2, 2, -3)].map((v) => transform.pointToWorld(v))
  const contacts: ConvexPolyhedronContactPoint[] = []

  octahedron.clipFaceAgainstHull(axis, transform.position, transform.quaternion, polygon, -100, 100, contacts)

  expect(contacts).toHaveLength(3)
  for (const index of octahedron.faces[0]) {
    const vertex = transform.pointToWorld(octahedron.vertices[index])
    expect(contacts.some(({ point }) => point.almostEquals(vertex))).toBe(true)
  }
})

test('skips the zero-length edge at the tip of a cone', () => {
  const cone = new Cylinder(1, 0, 2, 4)
  const axis = cone.faceNormals[0].negate()
  const polygon = [new Vec3(-0.25, 0, 0.25), new Vec3(-0.25, 0.5, 0.5), new Vec3(-0.5, 0.5, 0.25)]
  const contacts: ConvexPolyhedronContactPoint[] = []

  cone.clipFaceAgainstHull(axis, new Vec3(), new Quaternion(), polygon, -100, 100, contacts)

  expect(contacts).toHaveLength(3)
})
