import {
  BoxGeometry,
  CatmullRomCurve3,
  ExtrudeGeometry,
  Mesh,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Texture,
  Vector3,
  type BufferGeometry,
  type Material,
} from 'three';
import type { Group, Object3D } from 'three';
import { createFaceGeometry } from '../face-geometry-generator';
import { DEFAULT_FACIAL_PROPORTIONS } from '../facial-proportions.model';

export function addEllipsoid(
  parent: Object3D,
  name: string,
  position: Vector3,
  scale: Vector3,
  material: Material,
): Mesh {
  const mesh = new Mesh(new SphereGeometry(1, 40, 28), material);
  mesh.name = name;
  mesh.position.copy(position);
  mesh.scale.copy(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addTaperedFace(parent: Group, material: Material): Mesh {
  const geometry = createFaceGeometry(DEFAULT_FACIAL_PROPORTIONS);
  const mesh = new Mesh(geometry, material);
  mesh.name = 'Face | parametric continuous cranium';
  mesh.position.set(0, 0.055, 0);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addSegment(
  parent: Group,
  name: string,
  start: Vector3,
  end: Vector3,
  radiusX: number,
  radiusZ: number,
  material: Material,
): Mesh {
  const direction = end.clone().sub(start);
  const mesh = addEllipsoid(
    parent,
    name,
    start.clone().add(end).multiplyScalar(0.5),
    new Vector3(radiusX, direction.length() * 0.58, radiusZ),
    material,
  );
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

export function addRoundedPlate(
  parent: Group,
  name: string,
  position: Vector3,
  width: number,
  height: number,
  depth: number,
  material: Material,
): Mesh {
  const shape = new Shape();
  shape.moveTo(-width * 0.34, height * 0.5);
  shape.quadraticCurveTo(-width * 0.5, height * 0.52, -width * 0.49, height * 0.32);
  shape.lineTo(-width * 0.42, -height * 0.23);
  shape.quadraticCurveTo(-width * 0.4, -height * 0.46, -width * 0.2, -height * 0.5);
  shape.quadraticCurveTo(0, -height * 0.56, width * 0.2, -height * 0.5);
  shape.quadraticCurveTo(width * 0.4, -height * 0.46, width * 0.42, -height * 0.23);
  shape.lineTo(width * 0.49, height * 0.32);
  shape.quadraticCurveTo(width * 0.5, height * 0.52, width * 0.34, height * 0.5);
  shape.quadraticCurveTo(0, height * 0.42, -width * 0.34, height * 0.5);
  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.018,
    curveSegments: 8,
  });
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.position.copy(position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addSoftPlate(
  parent: Group,
  name: string,
  position: Vector3,
  size: Vector3,
  material: Material,
): Mesh {
  const mesh = new Mesh(new BoxGeometry(size.x, size.y, size.z, 3, 3, 2), material);
  mesh.name = name;
  mesh.position.copy(position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addCurve(
  parent: Group,
  name: string,
  points: Vector3[],
  radius: number,
  material: Material,
): Mesh {
  const curve = new CatmullRomCurve3(points);
  const mesh = new Mesh(new TubeGeometry(curve, 32, radius, 12, false), material);
  mesh.name = name;
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

export function disposeMascotResources(root: Group): void {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    geometries.add(node.geometry);
    for (const item of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(item);
      for (const value of Object.values(item)) {
        if (value instanceof Texture) value.dispose();
      }
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}
