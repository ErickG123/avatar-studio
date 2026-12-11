export type BoneId =
  | 'root'
  | 'hips'
  | 'spine'
  | 'chest'
  | 'neck'
  | 'head'
  | 'clavicleLeft'
  | 'upperArmLeft'
  | 'lowerArmLeft'
  | 'handLeft'
  | 'clavicleRight'
  | 'upperArmRight'
  | 'lowerArmRight'
  | 'handRight'
  | 'thighLeft'
  | 'shinLeft'
  | 'footLeft'
  | 'toeLeft'
  | 'thighRight'
  | 'shinRight'
  | 'footRight'
  | 'toeRight'
  | 'thumbMetacarpalLeft'
  | 'thumbProximalLeft'
  | 'thumbDistalLeft'
  | 'indexProximalLeft'
  | 'indexIntermediateLeft'
  | 'indexDistalLeft'
  | 'middleProximalLeft'
  | 'middleIntermediateLeft'
  | 'middleDistalLeft'
  | 'ringProximalLeft'
  | 'ringIntermediateLeft'
  | 'ringDistalLeft'
  | 'littleProximalLeft'
  | 'littleIntermediateLeft'
  | 'littleDistalLeft'
  | 'thumbMetacarpalRight'
  | 'thumbProximalRight'
  | 'thumbDistalRight'
  | 'indexProximalRight'
  | 'indexIntermediateRight'
  | 'indexDistalRight'
  | 'middleProximalRight'
  | 'middleIntermediateRight'
  | 'middleDistalRight'
  | 'ringProximalRight'
  | 'ringIntermediateRight'
  | 'ringDistalRight'
  | 'littleProximalRight'
  | 'littleIntermediateRight'
  | 'littleDistalRight'
  | 'eyeLeft'
  | 'eyeRight'
  | 'jaw';

export type ExpressionId =
  | 'neutral'
  | 'blinkLeft'
  | 'blinkRight'
  | 'browRaiseLeft'
  | 'browRaiseRight'
  | 'smileLeft'
  | 'smileRight'
  | 'jawOpen'
  | 'mouthFunnel'
  | 'mouthPucker';

export type AvatarSource = 'procedural' | 'vrm' | 'imported';

export interface Vector3Value {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export interface QuaternionValue {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}
export type CoordinateFrame = 'bone-local' | 'avatar-local' | 'world' | 'camera' | 'provider-world';
export interface CoordinateTransform {
  readonly sourceFrame: CoordinateFrame;
  readonly targetFrame: CoordinateFrame;
  readonly translationMeters: Vector3Value;
  readonly rotation: QuaternionValue;
  readonly scale: Vector3Value;
}
export interface BoneLocalAxes {
  readonly longitudinal: Vector3Value;
  readonly flexion: Vector3Value;
  readonly abduction: Vector3Value;
  readonly twist: Vector3Value;
}
export interface BonePose {
  readonly position: Vector3Value;
  readonly rotation: QuaternionValue;
}
export interface RotationLimits {
  readonly minDegrees: Vector3Value;
  readonly maxDegrees: Vector3Value;
}
export interface BoneDefinition {
  readonly id: BoneId;
  readonly parentId: BoneId | null;
  readonly restPose: BonePose;
  readonly localAxes: BoneLocalAxes;
  readonly rotationLimits: RotationLimits;
  readonly optional: boolean;
}

export type RigCapabilities = Readonly<
  Record<'body' | 'hands' | 'fingers' | 'face' | 'expressions', boolean>
>;
export interface CoordinateConvention {
  readonly units: 'meters';
  readonly upAxis: 'Y';
  readonly forwardAxis: '+Z';
  readonly handedness: 'right';
  readonly poseSpace: 'bone-local';
  readonly captureSpace: 'camera' | 'world' | 'provider-defined';
  readonly worldSpace: 'world';
  readonly cameraSpace: 'camera';
}
export interface AvatarRig {
  readonly id: string;
  readonly coordinateConvention: CoordinateConvention;
  readonly bones: readonly BoneDefinition[];
  readonly capabilities: RigCapabilities;
}
export interface AvatarDefinition {
  readonly id: string;
  readonly name: string;
  readonly providerId: string;
  readonly source: AvatarSource;
  readonly rig: AvatarRig;
  readonly expressionIds: readonly ExpressionId[];
  readonly assetIds: readonly string[];
}
export interface AvatarInstance {
  readonly instanceId: string;
  readonly definitionId: string;
  readonly rig: AvatarRig;
  readonly pose: Readonly<Partial<Record<BoneId, BonePose>>>;
  readonly expressions: Readonly<Partial<Record<ExpressionId, number>>>;
}
export interface AssetManifestEntry {
  readonly id: string;
  readonly mediaType: string;
  readonly sha256: string;
  readonly byteLength: number;
  readonly license: string;
  readonly sourceUri?: string;
}
export interface AssetManifest {
  readonly schemaVersion: 1;
  readonly assets: readonly AssetManifestEntry[];
}
export interface AvatarProviderOptions {
  readonly convention?: CoordinateConvention;
  readonly requestedCapabilities?: readonly (keyof RigCapabilities)[];
}
export interface AvatarProvider {
  readonly id: string;
  create(definition: AvatarDefinition, options?: AvatarProviderOptions): AvatarInstance;
}
export interface AvatarRigAdapter {
  setPose(pose: Readonly<Partial<Record<BoneId, BonePose>>>): void;
  setExpressions(expressions: Readonly<Partial<Record<ExpressionId, number>>>): void;
  reset(): void;
  update(deltaSeconds: number): void;
  dispose(): void;
}

export const CANONICAL_COORDINATES: CoordinateConvention = {
  units: 'meters',
  upAxis: 'Y',
  forwardAxis: '+Z',
  handedness: 'right',
  poseSpace: 'bone-local',
  captureSpace: 'provider-defined',
  worldSpace: 'world',
  cameraSpace: 'camera',
};
