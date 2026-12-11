import { Group, Mesh, TorusGeometry, Vector3 } from 'three';
import { createLoftedBodyGeometry, type LoftStation } from './anatomical-loft-generator';
import { addEllipsoid, addSegment } from './mascot-geometry';
import type { MascotMaterials } from './mascot-materials';

export interface LimbBuildOptions {
  readonly limbSlenderness: number;
  readonly legLengthScale: number;
  readonly torsoLengthScale: number;
  readonly handScale: number;
  readonly jointExposure: number;
  readonly useLoft: boolean;
}

const DEFAULT_LIMB_OPTIONS: LimbBuildOptions = {
  limbSlenderness: 0.9,
  legLengthScale: 1.11,
  torsoLengthScale: 1.04,
  handScale: 1.08,
  jointExposure: 0.76,
  useLoft: true,
};

function addFinger(
  hand: Group,
  side: number,
  finger: string,
  x: number,
  length: number,
  handScale: number,
  materials: MascotMaterials,
): void {
  const base = new Group();
  base.name = `Bone | ${finger}Proximal${side < 0 ? 'Left' : 'Right'}`;
  base.position.set(x * handScale, -0.052 * handScale, 0.01);
  hand.add(base);
  const proximalEnd = new Vector3(x * 0.08 * handScale, -length * 0.52 * handScale, 0.004);
  addSegment(
    base,
    `Hand ${side} | ${finger} proximal`,
    new Vector3(0, 0, 0),
    proximalEnd,
    0.0115 * handScale,
    0.0105 * handScale,
    materials.armor,
  );
  const intermediate = new Group();
  intermediate.name = `Bone | ${finger}Intermediate${side < 0 ? 'Left' : 'Right'}`;
  intermediate.position.copy(proximalEnd);
  base.add(intermediate);
  const intermediateEnd = new Vector3(0, -length * 0.29 * handScale, 0.002);
  addSegment(
    intermediate,
    `Hand ${side} | ${finger} intermediate`,
    new Vector3(0, 0, 0),
    intermediateEnd,
    0.0098 * handScale,
    0.0095 * handScale,
    materials.armor,
  );
  const distal = new Group();
  distal.name = `Bone | ${finger}Distal${side < 0 ? 'Left' : 'Right'}`;
  distal.position.copy(intermediateEnd);
  intermediate.add(distal);
  const tipPos = new Vector3(0, -length * 0.19 * handScale, 0.002);
  addSegment(
    distal,
    `Hand ${side} | ${finger} distal`,
    new Vector3(0, 0, 0),
    tipPos,
    0.0085 * handScale,
    0.0072 * handScale,
    materials.armor,
  );
  addEllipsoid(
    distal,
    `Hand ${side} | ${finger} fingertip`,
    tipPos,
    new Vector3(0.0072 * handScale, 0.0072 * handScale, 0.0072 * handScale),
    materials.armor,
  );
}

function buildHand(
  parent: Group,
  side: number,
  handScale: number,
  materials: MascotMaterials,
): void {
  const hand = new Group();
  hand.name = `Bone | hand${side < 0 ? 'Left' : 'Right'}`;
  parent.add(hand);
  addEllipsoid(
    hand,
    `Hand ${side} | glove palm`,
    new Vector3(0, -0.044 * handScale, 0),
    new Vector3(0.054 * handScale, 0.07 * handScale, 0.026 * handScale),
    materials.armor,
  );
  addEllipsoid(
    hand,
    `Hand ${side} | blue cuff`,
    new Vector3(0, 0.022 * handScale, 0),
    new Vector3(0.056 * handScale, 0.02 * handScale, 0.032 * handScale),
    materials.blue,
  );
  const fingers = [
    { id: 'index', x: -0.036, length: 0.082 },
    { id: 'middle', x: -0.012, length: 0.094 },
    { id: 'ring', x: 0.013, length: 0.086 },
    { id: 'little', x: 0.036, length: 0.07 },
  ];
  for (const finger of fingers)
    addFinger(hand, side, finger.id, finger.x, finger.length, handScale, materials);
  const thumb = new Group();
  thumb.name = `Bone | thumbMetacarpal${side < 0 ? 'Left' : 'Right'}`;
  thumb.position.set(side * 0.048 * handScale, -0.014 * handScale, 0.014);
  hand.add(thumb);
  const thumbProximal = new Group();
  thumbProximal.name = `Bone | thumbProximal${side < 0 ? 'Left' : 'Right'}`;
  thumb.add(thumbProximal);
  const thumbTip = new Vector3(side * 0.04 * handScale, -0.046 * handScale, 0.008);
  addSegment(
    thumbProximal,
    `Hand ${side} | thumb`,
    new Vector3(0, 0, 0),
    thumbTip,
    0.0145 * handScale,
    0.0125 * handScale,
    materials.armor,
  );
  const thumbDistal = new Group();
  thumbDistal.name = `Bone | thumbDistal${side < 0 ? 'Left' : 'Right'}`;
  thumbDistal.position.copy(thumbTip);
  thumbProximal.add(thumbDistal);
  const thumbEnd = new Vector3(side * 0.022 * handScale, -0.024 * handScale, 0.002);
  addSegment(
    thumbDistal,
    `Hand ${side} | thumb tip`,
    new Vector3(0, 0, 0),
    thumbEnd,
    0.011 * handScale,
    0.009 * handScale,
    materials.armor,
  );
  addEllipsoid(
    thumbDistal,
    `Hand ${side} | thumb pad`,
    thumbEnd,
    new Vector3(0.009 * handScale, 0.009 * handScale, 0.009 * handScale),
    materials.armor,
  );
}

function addMetallicArmRing(
  parent: Group,
  name: string,
  x: number,
  y: number,
  radius: number,
  material: MascotMaterials['blue'],
): void {
  const ring = new Mesh(new TorusGeometry(radius, 0.01, 10, 32), material);
  ring.name = name;
  ring.rotation.x = Math.PI / 2;
  ring.position.set(x, y, 0.004);
  ring.castShadow = true;
  parent.add(ring);
}

function buildArm(
  parent: Group,
  side: number,
  shoulderWidth: number,
  options: LimbBuildOptions,
  materials: MascotMaterials,
): void {
  const { limbSlenderness, legLengthScale, torsoLengthScale, handScale, jointExposure, useLoft } =
    options;
  const leftRight = side < 0 ? 'Left' : 'Right';
  const shoulderY = 0.845 * legLengthScale + 0.49 * torsoLengthScale;
  const shoulder = new Group();
  shoulder.name = `Bone | clavicle${leftRight}`;
  shoulder.position.set(side * shoulderWidth * 0.39, shoulderY, 0);
  parent.add(shoulder);

  const upper = new Group();
  upper.name = `Bone | upperArm${leftRight}`;
  shoulder.add(upper);

  if (useLoft) {
    // Subtle internal shoulder joint (tucked cleanly inside deltoid cap)
    addEllipsoid(
      upper,
      `Arm ${side} | shoulder joint`,
      new Vector3(side * 0.032, -0.02, -0.008),
      new Vector3(0.048 * limbSlenderness * jointExposure, 0.052 * jointExposure, 0.048 * limbSlenderness * jointExposure),
      materials.deepBlue,
    );

    // Curved deltoid-hugging shoulder armor cap (anatomical loft, not spherical)
    const deltoidStations: readonly LoftStation[] = [
      { y: -0.105, rx: 0.068 * limbSlenderness, rz: 0.068 * limbSlenderness, cx: side * 0.064 },
      { y: -0.045, rx: 0.088 * limbSlenderness, rz: 0.084 * limbSlenderness, cx: side * 0.056, cz: 0.006 },
      { y: 0.015, rx: 0.092 * limbSlenderness, rz: 0.086 * limbSlenderness, cx: side * 0.046, cz: 0.005 },
      { y: 0.058, rx: 0.062 * limbSlenderness, rz: 0.06 * limbSlenderness, cx: side * 0.025 },
    ];
    const deltoidMesh = new Mesh(createLoftedBodyGeometry(deltoidStations, 24, 14), materials.armor);
    deltoidMesh.name = `Arm ${side} | shoulder shell`;
    deltoidMesh.castShadow = true;
    deltoidMesh.receiveShadow = true;
    upper.add(deltoidMesh);

    // Tapered anatomical upper arm loft
    const upperArmStations: readonly LoftStation[] = [
      { y: -0.34, rx: 0.05 * limbSlenderness, rz: 0.052 * limbSlenderness, cx: side * 0.085, cz: 0.004 },
      { y: -0.22, rx: 0.064 * limbSlenderness, rz: 0.066 * limbSlenderness, cx: side * 0.076, cz: 0.005 },
      { y: -0.095, rx: 0.07 * limbSlenderness, rz: 0.071 * limbSlenderness, cx: side * 0.066, cz: 0.004 },
    ];
    const upperArmMesh = new Mesh(createLoftedBodyGeometry(upperArmStations, 22, 12), materials.armor);
    upperArmMesh.name = `Arm ${side} | upper armor`;
    upperArmMesh.castShadow = true;
    upperArmMesh.receiveShadow = true;
    upper.add(upperArmMesh);

    addMetallicArmRing(
      upper,
      `Arm ${side} | shoulder blue inlay`,
      side * 0.07,
      -0.13,
      0.066 * limbSlenderness,
      materials.blue,
    );
  } else {
    addEllipsoid(
      upper,
      `Arm ${side} | shoulder joint`,
      new Vector3(side * 0.045, -0.018, 0),
      new Vector3(0.088 * limbSlenderness, 0.095, 0.088 * limbSlenderness),
      materials.deepBlue,
    );
    addEllipsoid(
      upper,
      `Arm ${side} | shoulder shell`,
      new Vector3(side * 0.052, -0.01, 0.008),
      new Vector3(0.108 * limbSlenderness, 0.118, 0.104 * limbSlenderness),
      materials.armor,
    );
    addEllipsoid(
      upper,
      `Arm ${side} | upper armor`,
      new Vector3(side * 0.072, -0.175, 0.004),
      new Vector3(0.072 * limbSlenderness, 0.17, 0.072 * limbSlenderness),
      materials.armor,
    );
    addMetallicArmRing(
      upper,
      `Arm ${side} | shoulder blue inlay`,
      side * 0.068,
      -0.125,
      0.066 * limbSlenderness,
      materials.blue,
    );
  }

  const elbow = new Group();
  elbow.name = `Bone | lowerArm${leftRight}`;
  elbow.position.set(side * (useLoft ? 0.086 : 0.095), -0.345, 0);
  upper.add(elbow);

  addEllipsoid(
    elbow,
    `Arm ${side} | elbow joint`,
    new Vector3(0, 0, 0),
    new Vector3(
      0.052 * limbSlenderness * (useLoft ? jointExposure * 1.05 : 1),
      0.054 * (useLoft ? jointExposure * 1.05 : 1),
      0.052 * limbSlenderness * (useLoft ? jointExposure * 1.05 : 1),
    ),
    materials.blue,
  );

  if (useLoft) {
    const forearmStations: readonly LoftStation[] = [
      { y: -0.295, rx: 0.042 * limbSlenderness, rz: 0.042 * limbSlenderness, cx: side * 0.006, cz: 0.004 },
      { y: -0.19, rx: 0.052 * limbSlenderness, rz: 0.054 * limbSlenderness, cx: side * 0.006, cz: 0.005 },
      { y: -0.085, rx: 0.062 * limbSlenderness, rz: 0.064 * limbSlenderness, cx: side * 0.004, cz: 0.004 },
      { y: -0.015, rx: 0.052 * limbSlenderness, rz: 0.054 * limbSlenderness, cx: 0, cz: 0.002 },
    ];
    const forearmMesh = new Mesh(createLoftedBodyGeometry(forearmStations, 22, 12), materials.armor);
    forearmMesh.name = `Arm ${side} | forearm shell`;
    forearmMesh.castShadow = true;
    forearmMesh.receiveShadow = true;
    elbow.add(forearmMesh);
  } else {
    addEllipsoid(
      elbow,
      `Arm ${side} | forearm shell`,
      new Vector3(side * 0.005, -0.14, 0.004),
      new Vector3(0.064 * limbSlenderness, 0.152, 0.066 * limbSlenderness),
      materials.armor,
    );
  }

  addMetallicArmRing(
    elbow,
    `Arm ${side} | wrist collar`,
    side * 0.006,
    -0.285,
    0.048 * limbSlenderness,
    materials.blue,
  );
  const wrist = new Group();
  wrist.position.set(side * 0.006, -0.31, 0.005);
  elbow.add(wrist);
  buildHand(wrist, side, handScale, materials);
}

function buildLeg(
  parent: Group,
  side: number,
  options: LimbBuildOptions,
  materials: MascotMaterials,
): void {
  const { limbSlenderness, legLengthScale, jointExposure, useLoft } = options;
  const leftRight = side < 0 ? 'Left' : 'Right';
  const hipY = 0.845 * legLengthScale;
  const thighLen = 0.405 * legLengthScale;
  const shinLen = 0.367 * legLengthScale;

  const thigh = new Group();
  thigh.name = `Bone | thigh${leftRight}`;
  thigh.position.set(side * 0.108, hipY, 0);
  parent.add(thigh);

  if (useLoft) {
    const thighStations: readonly LoftStation[] = [
      { y: -thighLen + 0.015, rx: 0.068 * limbSlenderness, rz: 0.07 * limbSlenderness, cz: 0.004 },
      { y: -thighLen * 0.55, rx: 0.09 * limbSlenderness, rz: 0.092 * limbSlenderness, cz: 0.006 },
      { y: -thighLen * 0.18, rx: 0.098 * limbSlenderness, rz: 0.098 * limbSlenderness, cz: 0.004 },
      { y: 0.01, rx: 0.088 * limbSlenderness, rz: 0.09 * limbSlenderness, cz: 0 },
    ];
    const thighMesh = new Mesh(createLoftedBodyGeometry(thighStations, 24, 14), materials.armor);
    thighMesh.name = `Leg ${side} | thigh armor`;
    thighMesh.castShadow = true;
    thighMesh.receiveShadow = true;
    thigh.add(thighMesh);

    addEllipsoid(
      thigh,
      `Leg ${side} | thigh blue trim`,
      new Vector3(0, -thighLen * 0.84, 0.01),
      new Vector3(0.074 * limbSlenderness, 0.018, 0.074 * limbSlenderness),
      materials.blue,
    );
  } else {
    addEllipsoid(
      thigh,
      `Leg ${side} | thigh armor`,
      new Vector3(0, -0.2, 0),
      new Vector3(0.098 * limbSlenderness, 0.215, 0.096 * limbSlenderness),
      materials.armor,
    );
    addEllipsoid(
      thigh,
      `Leg ${side} | thigh blue trim`,
      new Vector3(0, -0.345, 0.016),
      new Vector3(0.088 * limbSlenderness, 0.022, 0.085 * limbSlenderness),
      materials.blue,
    );
  }

  const shin = new Group();
  shin.name = `Bone | shin${leftRight}`;
  shin.position.set(0, -thighLen, 0.005);
  thigh.add(shin);

  addEllipsoid(
    shin,
    `Leg ${side} | knee joint`,
    new Vector3(0, 0.006, 0),
    new Vector3(
      0.068 * limbSlenderness * (useLoft ? jointExposure : 1),
      0.068 * (useLoft ? jointExposure : 1),
      0.068 * limbSlenderness * (useLoft ? jointExposure : 1),
    ),
    materials.deepBlue,
  );
  addEllipsoid(
    shin,
    `Leg ${side} | knee plate`,
    new Vector3(0, 0.012, 0.044),
    new Vector3(0.068 * limbSlenderness, 0.056, 0.028),
    materials.blue,
  );

  if (useLoft) {
    // Sculpted anatomical calf loft: fuller upper gastrocnemius tapering cleanly to ankle
    const shinStations: readonly LoftStation[] = [
      { y: -shinLen + 0.015, rx: 0.052 * limbSlenderness, rz: 0.056 * limbSlenderness, cz: 0 },
      { y: -shinLen * 0.65, rx: 0.066 * limbSlenderness, rz: 0.072 * limbSlenderness, cz: -0.006 },
      { y: -shinLen * 0.34, rx: 0.078 * limbSlenderness, rz: 0.085 * limbSlenderness, cz: -0.01 },
      { y: -0.03, rx: 0.068 * limbSlenderness, rz: 0.072 * limbSlenderness, cz: 0 },
    ];
    const shinMesh = new Mesh(createLoftedBodyGeometry(shinStations, 24, 14), materials.armor);
    shinMesh.name = `Leg ${side} | shin armor`;
    shinMesh.castShadow = true;
    shinMesh.receiveShadow = true;
    shin.add(shinMesh);
  } else {
    addEllipsoid(
      shin,
      `Leg ${side} | shin armor`,
      new Vector3(0, -0.19, 0),
      new Vector3(0.078 * limbSlenderness, 0.188, 0.082 * limbSlenderness),
      materials.armor,
    );
  }

  addEllipsoid(
    shin,
    `Leg ${side} | shin blue piping`,
    new Vector3(side * 0.04, -shinLen * 0.48, 0.052),
    new Vector3(0.01, 0.115 * legLengthScale, 0.014),
    materials.blue,
  );

  const foot = new Group();
  foot.name = `Bone | foot${leftRight}`;
  foot.position.set(0, -shinLen, 0.005);
  shin.add(foot);
  addEllipsoid(
    foot,
    `Leg ${side} | boot`,
    new Vector3(0, -0.034, 0.05),
    new Vector3(0.076, 0.062, 0.142),
    materials.deepBlue,
  );
  addEllipsoid(
    foot,
    `Leg ${side} | boot blue accent`,
    new Vector3(0, 0.016, 0.052),
    new Vector3(0.05, 0.015, 0.095),
    materials.blue,
  );
  const toe = new Group();
  toe.name = `Bone | toe${leftRight}`;
  toe.position.set(0, -0.025, 0.145);
  foot.add(toe);
  addEllipsoid(
    toe,
    `Leg ${side} | boot toe`,
    new Vector3(0, 0, 0),
    new Vector3(0.072, 0.044, 0.08),
    materials.armor,
  );
}

export function buildMascotLimbs(
  parent: Group,
  shoulderWidth: number,
  materials: MascotMaterials,
  limbSlenderness: number = 0.9,
  options: Partial<LimbBuildOptions> = {},
): void {
  const resolved: LimbBuildOptions = {
    ...DEFAULT_LIMB_OPTIONS,
    ...options,
    limbSlenderness,
  };
  const arms = new Group();
  arms.name = 'Arms module';
  parent.add(arms);
  buildArm(arms, -1, shoulderWidth, resolved, materials);
  buildArm(arms, 1, shoulderWidth, resolved, materials);
  const legs = new Group();
  legs.name = 'Legs module';
  parent.add(legs);
  buildLeg(legs, -1, resolved, materials);
  buildLeg(legs, 1, resolved, materials);
}
