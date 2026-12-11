import { Group, Vector3 } from 'three';
import { addEllipsoid, addSegment } from './mascot-geometry';
import type { MascotMaterials } from './mascot-materials';

function addFinger(
  hand: Group,
  side: number,
  finger: string,
  x: number,
  length: number,
  materials: MascotMaterials,
): void {
  const base = new Group();
  base.name = `Bone | ${finger}Proximal${side < 0 ? 'Left' : 'Right'}`;
  base.position.set(x, -0.055, 0.01);
  hand.add(base);
  const proximalEnd = new Vector3(x * 0.12, -length * 0.52, 0.004);
  addSegment(
    base,
    `Hand ${side} | ${finger} proximal`,
    new Vector3(0, 0, 0),
    proximalEnd,
    0.014,
    0.013,
    materials.armor,
  );
  const intermediate = new Group();
  intermediate.name = `Bone | ${finger}Intermediate${side < 0 ? 'Left' : 'Right'}`;
  intermediate.position.copy(proximalEnd);
  base.add(intermediate);
  const intermediateEnd = new Vector3(0, -length * 0.29, 0.002);
  addSegment(
    intermediate,
    `Hand ${side} | ${finger} intermediate`,
    new Vector3(0, 0, 0),
    intermediateEnd,
    0.0115,
    0.0115,
    materials.armor,
  );
  const distal = new Group();
  distal.name = `Bone | ${finger}Distal${side < 0 ? 'Left' : 'Right'}`;
  distal.position.copy(intermediateEnd);
  intermediate.add(distal);
  addSegment(
    distal,
    `Hand ${side} | ${finger} distal`,
    new Vector3(0, 0, 0),
    new Vector3(0, -length * 0.19, 0.002),
    0.009,
    0.009,
    materials.armor,
  );
}

function buildHand(parent: Group, side: number, materials: MascotMaterials): void {
  const hand = new Group();
  hand.name = `Bone | hand${side < 0 ? 'Left' : 'Right'}`;
  parent.add(hand);
  addEllipsoid(
    hand,
    `Hand ${side} | glove palm`,
    new Vector3(0, -0.046, 0),
    new Vector3(0.064, 0.079, 0.034),
    materials.armor,
  );
  addEllipsoid(
    hand,
    `Hand ${side} | blue cuff`,
    new Vector3(0, 0.026, 0),
    new Vector3(0.07, 0.027, 0.038),
    materials.blue,
  );
  const fingers = [
    { id: 'index', x: -0.043, length: 0.085 },
    { id: 'middle', x: -0.014, length: 0.1 },
    { id: 'ring', x: 0.016, length: 0.091 },
    { id: 'little', x: 0.043, length: 0.075 },
  ];
  for (const finger of fingers)
    addFinger(hand, side, finger.id, finger.x, finger.length, materials);
  const thumb = new Group();
  thumb.name = `Bone | thumbMetacarpal${side < 0 ? 'Left' : 'Right'}`;
  thumb.position.set(side * 0.058, -0.012, 0.016);
  hand.add(thumb);
  const thumbProximal = new Group();
  thumbProximal.name = `Bone | thumbProximal${side < 0 ? 'Left' : 'Right'}`;
  thumb.add(thumbProximal);
  const thumbTip = new Vector3(side * 0.047, -0.052, 0.008);
  addSegment(
    thumbProximal,
    `Hand ${side} | thumb`,
    new Vector3(0, 0, 0),
    thumbTip,
    0.018,
    0.016,
    materials.armor,
  );
  const thumbDistal = new Group();
  thumbDistal.name = `Bone | thumbDistal${side < 0 ? 'Left' : 'Right'}`;
  thumbDistal.position.copy(thumbTip);
  thumbProximal.add(thumbDistal);
  addSegment(
    thumbDistal,
    `Hand ${side} | thumb tip`,
    new Vector3(0, 0, 0),
    new Vector3(side * 0.026, -0.027, 0.002),
    0.013,
    0.012,
    materials.armor,
  );
}

function buildArm(
  parent: Group,
  side: number,
  shoulderWidth: number,
  materials: MascotMaterials,
): void {
  const leftRight = side < 0 ? 'Left' : 'Right';
  const shoulder = new Group();
  shoulder.name = `Bone | clavicle${leftRight}`;
  shoulder.position.set(side * shoulderWidth * 0.39, 1.365, 0);
  parent.add(shoulder);
  const upper = new Group();
  upper.name = `Bone | upperArm${leftRight}`;
  shoulder.add(upper);
  addEllipsoid(
    upper,
    `Arm ${side} | shoulder joint`,
    new Vector3(side * 0.055, -0.02, 0),
    new Vector3(0.11, 0.12, 0.115),
    materials.deepBlue,
  );
  addEllipsoid(
    upper,
    `Arm ${side} | shoulder shell`,
    new Vector3(side * 0.055, -0.01, 0.016),
    new Vector3(0.129, 0.14, 0.12),
    materials.armor,
  );
  addEllipsoid(
    upper,
    `Arm ${side} | upper armor`,
    new Vector3(side * 0.084, -0.19, 0.006),
    new Vector3(0.086, 0.19, 0.082),
    materials.armor,
  );
  addEllipsoid(
    upper,
    `Arm ${side} | shoulder blue inlay`,
    new Vector3(side * 0.075, -0.042, 0.112),
    new Vector3(0.069, 0.023, 0.016),
    materials.blue,
  );
  const elbow = new Group();
  elbow.name = `Bone | lowerArm${leftRight}`;
  elbow.position.set(side * 0.12, -0.365, 0);
  upper.add(elbow);
  addEllipsoid(
    elbow,
    `Arm ${side} | elbow joint`,
    new Vector3(0, 0, 0),
    new Vector3(0.065, 0.069, 0.067),
    materials.deepBlue,
  );
  addEllipsoid(
    elbow,
    `Arm ${side} | forearm shell`,
    new Vector3(side * 0.006, -0.145, 0.006),
    new Vector3(0.076, 0.16, 0.078),
    materials.armor,
  );
  addEllipsoid(
    elbow,
    `Arm ${side} | forearm blue rail`,
    new Vector3(side * 0.055, -0.151, 0.046),
    new Vector3(0.014, 0.107, 0.018),
    materials.blue,
  );
  addEllipsoid(
    elbow,
    `Arm ${side} | wrist collar`,
    new Vector3(side * 0.008, -0.282, 0),
    new Vector3(0.073, 0.035, 0.074),
    materials.blue,
  );
  const wrist = new Group();
  wrist.position.set(side * 0.012, -0.317, 0.008);
  elbow.add(wrist);
  buildHand(wrist, side, materials);
}

function buildLeg(parent: Group, side: number, materials: MascotMaterials): void {
  const leftRight = side < 0 ? 'Left' : 'Right';
  const thigh = new Group();
  thigh.name = `Bone | thigh${leftRight}`;
  thigh.position.set(side * 0.128, 0.84, 0);
  parent.add(thigh);
  addEllipsoid(
    thigh,
    `Leg ${side} | thigh armor`,
    new Vector3(0, -0.2, 0),
    new Vector3(0.116, 0.22, 0.109),
    materials.armor,
  );
  addEllipsoid(
    thigh,
    `Leg ${side} | thigh blue trim`,
    new Vector3(0, -0.333, 0.021),
    new Vector3(0.104, 0.026, 0.098),
    materials.blue,
  );
  const shin = new Group();
  shin.name = `Bone | shin${leftRight}`;
  shin.position.set(0, -0.405, 0.006);
  thigh.add(shin);
  addEllipsoid(
    shin,
    `Leg ${side} | knee joint`,
    new Vector3(0, 0.006, 0),
    new Vector3(0.085, 0.084, 0.083),
    materials.deepBlue,
  );
  addEllipsoid(
    shin,
    `Leg ${side} | knee plate`,
    new Vector3(0, 0.012, 0.055),
    new Vector3(0.096, 0.077, 0.042),
    materials.armor,
  );
  addEllipsoid(
    shin,
    `Leg ${side} | shin armor`,
    new Vector3(0, -0.19, 0),
    new Vector3(0.091, 0.19, 0.095),
    materials.armor,
  );
  addEllipsoid(
    shin,
    `Leg ${side} | shin blue piping`,
    new Vector3(side * 0.048, -0.185, 0.069),
    new Vector3(0.014, 0.13, 0.018),
    materials.blue,
  );
  const foot = new Group();
  foot.name = `Bone | foot${leftRight}`;
  foot.position.set(0, -0.367, 0.005);
  shin.add(foot);
  addEllipsoid(
    foot,
    `Leg ${side} | boot`,
    new Vector3(0, -0.035, 0.052),
    new Vector3(0.091, 0.074, 0.16),
    materials.deepBlue,
  );
  addEllipsoid(
    foot,
    `Leg ${side} | boot blue accent`,
    new Vector3(0, 0.018, 0.053),
    new Vector3(0.062, 0.018, 0.105),
    materials.blue,
  );
  const toe = new Group();
  toe.name = `Bone | toe${leftRight}`;
  toe.position.set(0, -0.026, 0.16);
  foot.add(toe);
  addEllipsoid(
    toe,
    `Leg ${side} | boot toe`,
    new Vector3(0, 0, 0),
    new Vector3(0.083, 0.051, 0.09),
    materials.armor,
  );
}

export function buildMascotLimbs(
  parent: Group,
  shoulderWidth: number,
  materials: MascotMaterials,
): void {
  const arms = new Group();
  arms.name = 'Arms module';
  parent.add(arms);
  buildArm(arms, -1, shoulderWidth, materials);
  buildArm(arms, 1, shoulderWidth, materials);
  const legs = new Group();
  legs.name = 'Legs module';
  parent.add(legs);
  buildLeg(legs, -1, materials);
  buildLeg(legs, 1, materials);
}
