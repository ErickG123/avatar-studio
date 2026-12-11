import { Component, afterNextRender, signal, viewChild } from '@angular/core';
import type { ElementRef, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { SceneHost } from '../../engines/rendering/scene-host';
import type { InspectionViewPreset } from '../../engines/rendering/scene-host';
import type {
  RendererMetrics,
  RendererStatus,
} from '../../engines/rendering/rendering.model';
import { LIGHTING_PRESETS } from '../../engines/rendering/lighting-presets.model';
import type { LightingPreset } from '../../engines/rendering/lighting-presets.model';
import {
  DEFAULT_MASCOT_PARAMETERS,
  LEGACY_MASCOT_PARAMETERS,
} from '../../engines/avatar/procedural-mascot.model';
import { ZECA_V1_MASCOT_PRESET } from '../../engines/avatar/presets/zeca/zeca-avatar.preset';
import type { MascotParameters } from '../../engines/avatar/procedural-mascot.model';
import type { ValidationPoseId } from '../../engines/avatar/validation-poses.model';
import type { FacialProportions } from '../../engines/avatar/facial-proportions.model';
import type { FacialChannel, FacialWeights } from '../../engines/avatar/facial-expression.model';
import type { QuaternionValue } from '../../engines/avatar/avatar.model';
import { Euler, Quaternion } from 'three';
import { parseHeadLabSettings } from '../../engines/avatar/head-lab.model';

@Component({
  selector: 'af-head-lab-page',
  imports: [DecimalPipe, TranslocoPipe],
  templateUrl: './head-lab-page.component.html',
  styleUrl: './head-lab-page.component.scss',
})
export class HeadLabPageComponent implements OnDestroy {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private host: SceneHost | undefined;
  readonly avatar = signal<MascotParameters>(DEFAULT_MASCOT_PARAMETERS);
  readonly lighting = signal<LightingPreset>('neutralInspection');
  readonly status = signal<RendererStatus | 'initializing'>('initializing');
  readonly expression = signal<FacialWeights>({});
  readonly idle = signal(false);
  readonly bodyVisible = signal(false);
  readonly wireframe = signal(false);
  readonly normals = signal(false);
  readonly joints = signal(false);
  readonly headRotation = signal({ yaw: 0, pitch: 0 });
  readonly showHair = signal(true);
  readonly showEyes = signal(true);
  readonly showBrows = signal(true);
  readonly showNose = signal(true);
  readonly showMouth = signal(true);
  readonly activePreset = signal<'zecaV3' | 'zeca' | 'zecaV1' | 'legacy'>('zeca');
  readonly activePose = signal<ValidationPoseId>('neutral');
  readonly ref1Url = signal<string | null>(null);
  readonly ref2Url = signal<string | null>(null);
  readonly metrics = signal<RendererMetrics>({
    fps: 0,
    frameTimeMs: 0,
    drawCalls: 0,
    triangles: 0,
  });
  readonly views: readonly { key: InspectionViewPreset; label: string }[] = [
    { key: 'front', label: 'front' },
    { key: 'side', label: 'side' },
    { key: 'threeQuarter', label: 'threeQuarter' },
    { key: 'back', label: 'back' },
    { key: 'faceCloseUp', label: 'faceCloseUp' },
    { key: 'torsoCloseUp', label: 'torsoCloseUp' },
    { key: 'hairCloseUp', label: 'hairCloseUp' },
    { key: 'handsCloseUp', label: 'handsCloseUp' },
    { key: 'fullBodyFront', label: 'fullBodyFront' },
    { key: 'fullBodyThreeQuarter', label: 'fullBodyThreeQuarter' },
  ];
  readonly validationPoses: readonly ValidationPoseId[] = [
    'neutral',
    'aPose',
    'tPose',
    'crossedArms',
    'handNearChin',
    'wave',
    'pointing',
    'presentation',
    'smile',
    'armsUp',
    'closedFists',
    'openHands',
  ];
  readonly headControls: readonly {
    key: keyof FacialProportions;
    min: number;
    max: number;
    step: number;
  }[] = [
    { key: 'jawWidth', min: 0.24, max: 0.38, step: 0.005 },
    { key: 'jawDefinition', min: 0, max: 1, step: 0.02 },
    { key: 'cheekVolume', min: 0.015, max: 0.06, step: 0.002 },
    { key: 'eyeSocketDepth', min: 0.005, max: 0.035, step: 0.001 },
    { key: 'eyeSize', min: 0.75, max: 1.15, step: 0.01 },
    { key: 'noseWidth', min: 0.04, max: 0.075, step: 0.001 },
  ];
  readonly hairControls: readonly {
    key: 'quiffHeight' | 'strandDensity' | 'strandThickness' | 'sideHairVolume';
    min: number;
    max: number;
    step: number;
  }[] = [
    { key: 'quiffHeight', min: 0.12, max: 0.24, step: 0.005 },
    { key: 'strandDensity', min: 8, max: 16, step: 1 },
    { key: 'strandThickness', min: 0.02, max: 0.052, step: 0.001 },
    { key: 'sideHairVolume', min: 0.5, max: 1, step: 0.02 },
  ];
  readonly expressions: readonly FacialChannel[] = [
    'blinkLeft',
    'blinkRight',
    'smile',
    'mouthOpen',
    'mouthSmileLeft',
    'mouthSmileRight',
    'mouthPucker',
    'mouthFunnel',
    'visemeAa',
    'visemeIh',
    'visemeOu',
    'visemeEe',
    'visemeOh',
    'browUp',
    'browDown',
  ];
  readonly lightPresets: readonly LightingPreset[] = [
    'studio',
    'cinematic',
    'outdoor',
    'corporate',
    'neutralInspection',
    'chromaKey',
  ];

  constructor() {
    afterNextRender(() => {
      this.host = new SceneHost(
        this.canvas().nativeElement,
        (metrics) => this.metrics.set(metrics),
        (status) => this.status.set(status),
        () => {},
        false,
        this.avatar(),
      );
      this.host.setHeadOnly(!this.bodyVisible());
      this.host.setHeadInspectionScene();
      this.host.setLightingPreset(this.lighting());
      this.host.setHeadCameraView('front');
    });
  }

  setView(view: InspectionViewPreset): void {
    if (
      view === 'handsCloseUp' ||
      view === 'torsoCloseUp' ||
      view === 'fullBodyFront' ||
      view === 'fullBodyThreeQuarter'
    ) {
      if (!this.bodyVisible()) this.setBodyVisible(true);
    }
    this.host?.setInspectionView(view);
  }

  setPreset(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const val = target.value;
    if (val === 'zecaV3') {
      this.activePreset.set('zecaV3');
      if (!this.bodyVisible()) this.bodyVisible.set(true);
      void this.host?.loadZecaV3();
      return;
    }
    const preset = val === 'legacy' ? 'legacy' : val === 'zecaV1' ? 'zecaV1' : 'zeca';
    this.activePreset.set(preset);
    this.updateAvatar(
      preset === 'legacy'
        ? LEGACY_MASCOT_PARAMETERS
        : preset === 'zecaV1'
          ? ZECA_V1_MASCOT_PRESET
          : DEFAULT_MASCOT_PARAMETERS,
    );
  }

  setValidationPose(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const poseId = target.value as ValidationPoseId;
    if (!this.validationPoses.includes(poseId)) return;
    this.activePose.set(poseId);
    if (poseId !== 'neutral' && poseId !== 'smile' && !this.bodyVisible()) {
      this.setBodyVisible(true);
    }
    this.host?.setValidationPose(poseId);
  }

  loadLocalReference(slot: 1 | 2, event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.files?.[0]) return;
    const url = URL.createObjectURL(target.files[0]);
    if (slot === 1) {
      const prev = this.ref1Url();
      if (prev) URL.revokeObjectURL(prev);
      this.ref1Url.set(url);
    } else {
      const prev = this.ref2Url();
      if (prev) URL.revokeObjectURL(prev);
      this.ref2Url.set(url);
    }
    target.value = '';
  }

  clearReferences(): void {
    const prev1 = this.ref1Url();
    const prev2 = this.ref2Url();
    if (prev1) URL.revokeObjectURL(prev1);
    if (prev2) URL.revokeObjectURL(prev2);
    this.ref1Url.set(null);
    this.ref2Url.set(null);
  }

  setHeadControl(key: keyof FacialProportions, event: Event): void {
    const value = this.readNumber(event);
    if (value === undefined) return;
    this.updateAvatar({
      ...this.avatar(),
      facialProportions: { ...this.avatar().facialProportions, [key]: value },
    });
  }

  setHairControl(
    key: 'quiffHeight' | 'strandDensity' | 'strandThickness' | 'sideHairVolume',
    event: Event,
  ): void {
    const value = this.readNumber(event);
    if (value === undefined) return;
    this.updateAvatar({ ...this.avatar(), hair: { ...this.avatar().hair, [key]: value } });
  }

  setHairStyle(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const hairStyle = target.value === 'classicQuiff' ? 'classicQuiff' : 'sweptLocks';
    this.updateAvatar({ ...this.avatar(), hair: { ...this.avatar().hair, hairStyle } });
  }

  setChestCenter(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const chestCenter = target.value === 'circularCore' ? 'circularCore' : 'plate';
    this.updateAvatar({ ...this.avatar(), chestCenter });
  }

  setExpression(channel: FacialChannel, event: Event): void {
    const value = this.readNumber(event);
    if (value === undefined) return;
    const next = { ...this.expression(), [channel]: value };
    this.expression.set(next);
    this.applyPose(next);
  }

  setHeadRotation(axis: 'yaw' | 'pitch', event: Event): void {
    const value = this.readNumber(event);
    if (value === undefined) return;
    this.headRotation.set({ ...this.headRotation(), [axis]: value });
    this.applyPose(this.expression());
  }

  setLighting(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const value = target.value as LightingPreset;
    if (!(value in LIGHTING_PRESETS)) return;
    this.lighting.set(value);
    this.host?.setLightingPreset(value);
  }

  setBodyVisible(visible: boolean): void {
    this.bodyVisible.set(visible);
    this.host?.setHeadOnly(!visible);
  }

  setVisualization(): void {
    this.host?.setHeadVisualization({
      wireframe: this.wireframe(),
      normals: this.normals(),
      joints: this.joints(),
    });
    this.host?.setFaceComponentVisible('Hair |', this.showHair());
    this.host?.setFaceComponentVisible('Eye group', this.showEyes());
    this.host?.setFaceComponentVisible('Brow |', this.showBrows());
    this.host?.setFaceComponentVisible('Nose |', this.showNose());
    this.host?.setFaceComponentVisible('Mouth |', this.showMouth());
  }

  setIdle(enabled: boolean): void {
    this.idle.set(enabled);
    this.host?.setIdleEnabled(enabled);
  }

  setInspectionToggle(
    key:
      | 'wireframe'
      | 'normals'
      | 'joints'
      | 'showHair'
      | 'showEyes'
      | 'showBrows'
      | 'showNose'
      | 'showMouth',
    event: Event,
  ): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    const enabled = target.checked;
    if (key === 'wireframe') this.wireframe.set(enabled);
    if (key === 'normals') this.normals.set(enabled);
    if (key === 'joints') this.joints.set(enabled);
    if (key === 'showHair') this.showHair.set(enabled);
    if (key === 'showEyes') this.showEyes.set(enabled);
    if (key === 'showBrows') this.showBrows.set(enabled);
    if (key === 'showNose') this.showNose.set(enabled);
    if (key === 'showMouth') this.showMouth.set(enabled);
    this.setVisualization();
  }

  setBodyFromEvent(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) this.setBodyVisible(target.checked);
  }

  setIdleFromEvent(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) this.setIdle(target.checked);
  }

  reset(): void {
    this.avatar.set(DEFAULT_MASCOT_PARAMETERS);
    this.expression.set({});
    this.lighting.set('neutralInspection');
    this.wireframe.set(false);
    this.normals.set(false);
    this.joints.set(false);
    this.host?.rebuildMascot(DEFAULT_MASCOT_PARAMETERS);
    this.host?.setHeadOnly(!this.bodyVisible());
    this.host?.setLightingPreset('neutralInspection');
    this.setVisualization();
  }

  async importSettings(event: Event): Promise<void> {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.files?.[0]) return;
    try {
      const parsed = parseHeadLabSettings(JSON.parse(await target.files[0].text()) as unknown);
      this.avatar.set(parsed.avatar);
      this.lighting.set(parsed.lighting);
      this.host?.rebuildMascot(parsed.avatar);
      this.host?.setLightingPreset(parsed.lighting);
    } catch {
      target.setCustomValidity('Invalid AvatarForge head settings JSON.');
      target.reportValidity();
    }
    target.value = '';
  }

  exportSettings(): void {
    const body = JSON.stringify(
      { schemaVersion: 1, avatar: this.avatar(), lighting: this.lighting() },
      null,
      2,
    );
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'avatarforge-head-settings.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  ngOnDestroy(): void {
    this.clearReferences();
    this.host?.dispose();
  }

  value(channel: FacialChannel): number {
    return Math.round((this.expression()[channel] ?? 0) * 100);
  }
  number(event: Event): number {
    return this.readNumber(event) ?? 0;
  }

  private updateAvatar(value: MascotParameters): void {
    this.avatar.set(value);
    this.host?.rebuildMascot(value);
    this.host?.setHeadOnly(!this.bodyVisible());
    this.host?.setLightingPreset(this.lighting());
    this.applyPose(this.expression());
  }

  private applyPose(weights: FacialWeights): void {
    const rotation = this.headRotation();
    const quaternion = new Quaternion().setFromEuler(
      new Euler(rotation.pitch, rotation.yaw, 0, 'YXZ'),
    );
    const pose: QuaternionValue = {
      x: quaternion.x,
      y: quaternion.y,
      z: quaternion.z,
      w: quaternion.w,
    };
    this.host?.setFacialPose(weights, { yawRadians: 0, pitchRadians: 0 }, pose);
  }

  private readNumber(event: Event): number | undefined {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return undefined;
    const value = Number(target.value);
    return Number.isFinite(value) ? value : undefined;
  }
}
