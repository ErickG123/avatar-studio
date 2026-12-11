import { Component, computed, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  createCanonicalRig,
  createNeutralPose,
  validateRig,
} from '../../engines/avatar/canonical-rig';
import type { BoneId, BonePose } from '../../engines/avatar/avatar.model';
import type { RigDebugPoint } from './rig-debug.model';

@Component({
  selector: 'af-rig-lab-page',
  imports: [TranslocoPipe],
  templateUrl: './rig-lab-page.component.html',
  styleUrl: './rig-lab-page.component.scss',
})
export class RigLabPageComponent {
  readonly rig = createCanonicalRig();
  readonly issues = validateRig(this.rig);
  readonly pose = signal(createNeutralPose(this.rig));
  readonly selectedBone = signal<BoneId>('head');
  readonly selectedBoneDefinition = computed(() =>
    this.rig.bones.find(({ id }) => id === this.selectedBone()),
  );
  readonly angleDegrees = signal(0);
  readonly visiblePoints = computed(() => this.makeVisiblePoints(this.pose()));
  readonly connections = computed(() =>
    this.visiblePoints().filter(
      (point) =>
        point.parentId !== null &&
        this.visiblePoints().some((candidate) => candidate.id === point.parentId),
    ),
  );

  selectBone(id: BoneId): void {
    this.selectedBone.set(id);
    const rotation = this.pose()[id]?.rotation;
    this.angleDegrees.set(rotation ? (2 * Math.atan2(rotation.z, rotation.w) * 180) / Math.PI : 0);
  }

  updateAngle(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const angle = Number(event.target.value);
    if (!Number.isFinite(angle)) return;
    this.angleDegrees.set(angle);
    const bone = this.rig.bones.find(({ id }) => id === this.selectedBone());
    if (!bone) return;
    const halfAngle = (angle * Math.PI) / 360;
    const nextPose: Partial<Record<BoneId, BonePose>> = { ...this.pose() };
    nextPose[bone.id] = {
      position: { ...bone.restPose.position },
      rotation: { x: 0, y: 0, z: Math.sin(halfAngle), w: Math.cos(halfAngle) },
    };
    this.pose.set(nextPose);
  }

  resetPose(): void {
    this.pose.set(createNeutralPose(this.rig));
    this.angleDegrees.set(0);
  }

  onBoneSelect(event: Event): void {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const selectedId = event.target.value;
    const bone = this.rig.bones.find(({ id }) => id === selectedId);
    if (bone) this.selectBone(bone.id);
  }

  private makeVisiblePoints(pose: ReturnType<typeof createNeutralPose>): readonly RigDebugPoint[] {
    const visible = new Set<BoneId>([
      'root',
      'hips',
      'spine',
      'chest',
      'neck',
      'head',
      'clavicleLeft',
      'upperArmLeft',
      'lowerArmLeft',
      'handLeft',
      'clavicleRight',
      'upperArmRight',
      'lowerArmRight',
      'handRight',
      'thighLeft',
      'shinLeft',
      'footLeft',
      'thighRight',
      'shinRight',
      'footRight',
    ]);
    const world = new Map<BoneId, { x: number; y: number }>();
    const worldAngles = new Map<BoneId, number>();
    return this.rig.bones
      .filter(({ id }) => visible.has(id))
      .map((bone) => {
        const local = bone.restPose.position;
        const parent = bone.parentId ? world.get(bone.parentId) : undefined;
        const parentAngle = bone.parentId ? (worldAngles.get(bone.parentId) ?? 0) : 0;
        const poseForBone = pose[bone.id];
        const localAngle = poseForBone
          ? 2 * Math.atan2(poseForBone.rotation.z, poseForBone.rotation.w)
          : 0;
        const position = {
          x: (parent?.x ?? 0) + local.x * Math.cos(parentAngle) - local.y * Math.sin(parentAngle),
          y: (parent?.y ?? 0) + local.x * Math.sin(parentAngle) + local.y * Math.cos(parentAngle),
        };
        world.set(bone.id, position);
        worldAngles.set(bone.id, parentAngle + localAngle);
        return {
          id: bone.id,
          parentId: bone.parentId,
          x: 200 + position.x * 190,
          y: 535 - position.y * 190,
        };
      });
  }
}
