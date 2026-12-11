import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  Mesh,
  Quaternion,
  Vector3,
} from 'three';
import type { Group, Material } from 'three';

export function addTaperedHairStrand(
  parent: Group,
  name: string,
  points: readonly Vector3[],
  width: number,
  material: Material,
): Mesh {
  const curve = new CatmullRomCurve3([...points], false, 'centripetal');
  const segments = 20;
  const radial = 10;
  const positions: number[] = [];
  const indices: number[] = [];
  const profilePoints = [0.65, 0.95, 1, 0.55, 0.012];
  const radiusAt = (t: number): number => {
    const scaled = Math.min(3.999999, Math.max(0, t * (profilePoints.length - 1)));
    const index = Math.floor(scaled);
    const local = scaled - index;
    const smooth = local * local * (3 - 2 * local);
    return profilePoints[index] + (profilePoints[index + 1] - profilePoints[index]) * smooth;
  };
  for (let row = 0; row <= segments; row += 1) {
    const t = row / segments;
    const radius = width * radiusAt(t);
    const center = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const widthAxis = new Vector3(0, 0, 1).cross(tangent).normalize();
    if (widthAxis.lengthSq() < 1e-5) widthAxis.set(1, 0, 0);
    const depthAxis = tangent.clone().cross(widthAxis).normalize();
    const twist = new Quaternion().setFromAxisAngle(tangent, t * 0.16);
    widthAxis.applyQuaternion(twist);
    depthAxis.applyQuaternion(twist);
    for (let side = 0; side <= radial; side += 1) {
      const angle = (side / radial) * Math.PI * 2 + t * 0.28;
      const normal = widthAxis.clone().multiplyScalar(Math.cos(angle) * radius);
      const binormal = depthAxis.clone().multiplyScalar(Math.sin(angle) * radius * 0.24);
      const vertex = center.clone().add(normal).add(binormal);
      positions.push(vertex.x, vertex.y, vertex.z);
    }
  }
  for (let row = 0; row < segments; row += 1) {
    for (let side = 0; side < radial; side += 1) {
      const a = row * (radial + 1) + side;
      const b = a + radial + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const firstCenter = positions.length / 3;
  const first = curve.getPointAt(0);
  positions.push(first.x, first.y, first.z);
  const lastCenter = positions.length / 3;
  const last = curve.getPointAt(1);
  positions.push(last.x, last.y, last.z);
  const lastRing = segments * (radial + 1);
  for (let side = 0; side < radial; side += 1) {
    indices.push(firstCenter, side + 1, side);
    indices.push(lastCenter, lastRing + side, lastRing + side + 1);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
