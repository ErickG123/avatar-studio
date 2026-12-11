import {
  AmbientLight,
  ACESFilmicToneMapping,
  AxesHelper,
  Bone,
  Box3,
  Color,
  DirectionalLight,
  GridHelper,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PCFShadowMap,
  PlaneGeometry,
  Raycaster,
  Scene,
  Sphere,
  Vector2,
  Vector3,
  WebGLRenderer,
  Euler,
  Quaternion,
  SphereGeometry,
  MeshBasicMaterial,
  PMREMGenerator,
  type Object3D,
  type WebGLRenderTarget,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { applyFacialPoseToZecaV3, loadZecaV3Mascot } from '../avatar/zeca-v3-loader';
import { createProceduralMascot } from '../avatar/procedural-mascot';
import type { MascotParameters } from '../avatar/procedural-mascot.model';
import { disposeProceduralMascot } from '../avatar/procedural-mascot';
import { applyFacialPose } from '../avatar/facial-expressions';
import type { FacialWeights, LookAtAngles } from '../avatar/facial-expression.model';
import type { QuaternionValue } from '../avatar/avatar.model';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type {
  CameraPreset,
  RendererMetrics,
  RendererStatus,
  SceneSelection,
} from './rendering.model';
import type { SceneRecipe } from '../scenes/scene-recipe.model';
import { sampleIdlePose } from '../avatar/idle-animation';
import { LIGHTING_PRESETS } from './lighting-presets.model';
import type { LightingPreset } from './lighting-presets.model';
import { VertexNormalsHelper } from 'three/addons/helpers/VertexNormalsHelper.js';
import { applyValidationPose } from '../avatar/validation-poses';
import type { ValidationPoseId } from '../avatar/validation-poses.model';
import {
  applyFusedMotionToMascot,
  inspectMascotBone,
  resetMascotBones,
} from '../avatar/avatar-animation-controller';
import type {
  BoneInspectionSnapshot,
  RigApplyDiagnostics,
} from '../avatar/avatar-animation-controller';
import type { FusedAvatarMotion } from '../motion/motion-fusion.model';
import type { BoneId } from '../avatar/avatar.model';

export type InspectionViewPreset =
  | CameraPreset
  | 'faceCloseUp'
  | 'hairCloseUp'
  | 'handsCloseUp'
  | 'torsoCloseUp'
  | 'fullBodyFront'
  | 'fullBodySide'
  | 'fullBodyThreeQuarter'
  | 'fullBodyBack';

export class SceneHost {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(38, 1, 0.01, 1000);
  readonly root = new Group();
  private renderer: WebGLRenderer | undefined;
  private controls: OrbitControls | undefined;
  private observer: ResizeObserver | undefined;
  private frameId = 0;
  private previousFrame = 0;
  private samples: number[] = [];
  private selected: Mesh | undefined;
  private disposed = false;
  private readonly raycaster = new Raycaster();
  private readonly pointer = new Vector2();
  private readonly onFrame: (metrics: RendererMetrics) => void;
  private readonly onStatus: (status: RendererStatus) => void;
  private mascot: Group | undefined;
  private normalsHelpers: VertexNormalsHelper[] = [];
  private jointMarkers: Mesh[] = [];
  private wireframe = false;
  private headOnly = false;
  private envRenderTarget: WebGLRenderTarget | undefined;
  private readonly originalWireframes = new Map<MeshStandardMaterial, boolean>();
  private idleEnabled = false;
  private motionCaptureActive = false;
  private faceCaptureActive = false;
  private lastFacePose: {
    weights: FacialWeights;
    lookAt: LookAtAngles;
    rotation: QuaternionValue;
  } = {
    weights: {},
    lookAt: { yawRadians: 0, pitchRadians: 0 },
    rotation: { x: 0, y: 0, z: 0, w: 1 },
  };
  private readonly keyLight = new DirectionalLight(0xffffff, 3.2);
  private readonly fillLight = new DirectionalLight(0x8bb7ff, 1.4);
  private readonly rimLight = new DirectionalLight(0xffbd87, 2);

  constructor(
    private readonly canvas: HTMLCanvasElement,
    onFrame: (metrics: RendererMetrics) => void,
    onStatus: (status: RendererStatus) => void,
    private readonly onSelection: (selection: SceneSelection | undefined) => void,
    private readonly transparentCanvas = false,
    private mascotParameters?: Partial<MascotParameters>,
  ) {
    this.onFrame = onFrame;
    this.onStatus = onStatus;
    try {
      this.renderer = new WebGLRenderer({
        canvas,
        antialias: true,
        alpha: transparentCanvas,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputColorSpace = 'srgb';
      this.renderer.setClearColor(0x000000, transparentCanvas ? 0 : 1);
      this.renderer.toneMapping = ACESFilmicToneMapping;
      const pmrem = new PMREMGenerator(this.renderer);
      const roomEnv = new RoomEnvironment();
      this.envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
      this.scene.environment = this.envRenderTarget.texture;
      this.scene.environmentIntensity = 0.52;
      roomEnv.dispose();
      pmrem.dispose();
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = PCFShadowMap;
      this.setupScene();
      this.controls = new OrbitControls(this.camera, canvas);
      this.controls.target.set(0, 1.1, 0);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.update();
      canvas.addEventListener('webglcontextlost', this.handleContextLost);
      canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
      canvas.addEventListener('pointerdown', this.handlePointerDown);
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
      this.observer = new ResizeObserver(() => requestAnimationFrame(() => this.resize()));
      this.observer.observe(canvas.parentElement ?? canvas);
      this.resize();
      this.onStatus('ready');
      this.scheduleFrame();
    } catch {
      this.envRenderTarget?.dispose();
    this.envRenderTarget = undefined;
    this.renderer?.dispose();
      this.renderer = undefined;
      this.onStatus('unavailable');
    }
  }

  setPreset(preset: CameraPreset): void {
    const distance = this.camera.position.distanceTo(this.controls?.target ?? new Vector3());
    const target = this.controls?.target ?? new Vector3(0, 1.1, 0);
    const positions: Record<CameraPreset, Vector3> = {
      front: new Vector3(0, 0.1, 1),
      side: new Vector3(1, 0.1, 0),
      back: new Vector3(0, 0.1, -1),
      threeQuarter: new Vector3(1, 0.25, 1),
    };
    this.camera.position
      .copy(target)
      .addScaledVector(positions[preset].normalize(), Math.max(distance, 3));
    this.camera.lookAt(target);
    this.controls?.update();
  }

  resetCamera(): void {
    this.frameObject(this.root);
  }

  setFacialPose(
    weights: FacialWeights,
    lookAt: LookAtAngles,
    headRotation: QuaternionValue = { x: 0, y: 0, z: 0, w: 1 },
  ): void {
    this.lastFacePose = {
      weights: { ...weights },
      lookAt: { ...lookAt },
      rotation: { ...headRotation },
    };
    const head = this.root.getObjectByName('Head module');
    if (head instanceof Group) applyFacialPose(head, weights, lookAt, headRotation);
    if (this.mascot?.userData['avatarVersion'] === 'zeca-v3') {
      applyFacialPoseToZecaV3(this.mascot, {
        blinkLeft: weights.blinkLeft,
        blinkRight: weights.blinkRight,
        jawOpen: weights.jawOpen,
        mouthSmileLeft: weights.mouthSmileLeft,
        mouthSmileRight: weights.mouthSmileRight,
        browInnerUp: weights.browUp,
      });
    }
  }

  setCapturePriority(head: boolean, face: boolean): void {
    this.motionCaptureActive = head;
    this.faceCaptureActive = face;
  }

  setFusedMotion(motion: FusedAvatarMotion): RigApplyDiagnostics {
    this.motionCaptureActive = !motion.allowIdleForArms || !motion.allowIdleForHead;
    this.faceCaptureActive = !motion.allowIdleForHead;
    this.lastFacePose = {
      weights: { ...motion.facialWeights },
      lookAt: { ...motion.lookAt },
      rotation: { ...motion.headRotation },
    };
    if (!this.mascot) return { updatedBones: 0, invalidRotations: 0 };
    if (this.mascot.userData['avatarVersion'] === 'zeca-v3') {
      applyFacialPoseToZecaV3(this.mascot, {
        blinkLeft: motion.facialWeights.blinkLeft,
        blinkRight: motion.facialWeights.blinkRight,
        jawOpen: motion.facialWeights.jawOpen,
        mouthSmileLeft: motion.facialWeights.mouthSmileLeft,
        mouthSmileRight: motion.facialWeights.mouthSmileRight,
        browInnerUp: motion.facialWeights.browUp,
      });
    }
    return applyFusedMotionToMascot(this.mascot, motion);
  }

  resetAvatarPose(): void {
    if (!this.mascot) return;
    resetMascotBones(this.mascot);
    this.setFacialPose({}, { yawRadians: 0, pitchRadians: 0 }, { x: 0, y: 0, z: 0, w: 1 });
  }

  inspectBone(boneId: BoneId): BoneInspectionSnapshot | undefined {
    return this.mascot ? inspectMascotBone(this.mascot, boneId) : undefined;
  }

  setIdleEnabled(enabled: boolean): void {
    this.idleEnabled = enabled;
    if (!enabled) {
      if (this.mascot) this.mascot.position.y = 0;
      const torso = this.root.getObjectByName('Torso module');
      if (torso instanceof Group) torso.scale.y = 1;
      this.setFacialPose(
        this.lastFacePose.weights,
        this.lastFacePose.lookAt,
        this.lastFacePose.rotation,
      );
    }
  }

  setHeadOnly(enabled: boolean): void {
    this.headOnly = enabled;
    const avatar = this.mascot;
    if (!avatar) return;
    for (const child of avatar.children) child.visible = !enabled || child.name === 'Head module';
  }

  setFaceComponentVisible(namePrefix: string, visible: boolean): void {
    const head = this.root.getObjectByName('Head module');
    if (!(head instanceof Group)) return;
    head.traverse((object) => {
      if (object.name.startsWith(namePrefix)) object.visible = visible;
    });
  }

  setHeadCameraView(preset: CameraPreset): void {
    this.setInspectionView(preset);
  }

  setInspectionView(preset: InspectionViewPreset): void {
    const head = this.root.getObjectByName('Head module');
    const headPos =
      head instanceof Group ? head.getWorldPosition(new Vector3()) : new Vector3(0, 1.64, 0);
    const bodyCenter = new Vector3(0, 1.06, 0);
    const handRight = this.root.getObjectByName('Bone | handRight');
    const handPos =
      handRight instanceof Group
        ? handRight.getWorldPosition(new Vector3())
        : new Vector3(0.35, 0.85, 0.05);

    const viewMap: Record<InspectionViewPreset, { target: Vector3; dir: Vector3; dist: number }> = {
      front: { target: headPos, dir: new Vector3(0, 0.02, 1), dist: 1.55 },
      side: { target: headPos, dir: new Vector3(1, 0.02, 0), dist: 1.55 },
      back: { target: headPos, dir: new Vector3(0, 0.02, -1), dist: 1.55 },
      threeQuarter: { target: headPos, dir: new Vector3(0.72, 0.15, 0.72), dist: 1.55 },
      faceCloseUp: { target: headPos.clone().add(new Vector3(0, 0.03, 0)), dir: new Vector3(0.18, 0.04, 1), dist: 0.78 },
      hairCloseUp: { target: headPos.clone().add(new Vector3(0, 0.14, 0)), dir: new Vector3(0.55, 0.35, 0.85), dist: 0.84 },
      handsCloseUp: { target: handPos, dir: new Vector3(0.4, 0.18, 0.9), dist: 0.68 },
      fullBodyFront: { target: bodyCenter, dir: new Vector3(0, 0.04, 1), dist: 3.1 },
      fullBodySide: { target: bodyCenter, dir: new Vector3(1, 0.04, 0), dist: 3.1 },
      fullBodyThreeQuarter: { target: bodyCenter, dir: new Vector3(0.68, 0.12, 0.75), dist: 3.1 },
      fullBodyBack: { target: bodyCenter, dir: new Vector3(0, 0.04, -1), dist: 3.1 },
      torsoCloseUp: { target: new Vector3(0, 1.28, 0), dir: new Vector3(0.24, 0.06, 1), dist: 1.08 },
    };

    const view = viewMap[preset];
    this.controls?.target.copy(view.target);
    this.camera.position.copy(view.target).addScaledVector(view.dir.normalize(), view.dist);
    this.camera.near = 0.01;
    this.camera.far = 100;
    this.camera.updateProjectionMatrix();
    this.controls?.update();
  }

  setValidationPose(poseId: ValidationPoseId): void {
    if (!this.mascot) return;
    applyValidationPose(this.mascot, poseId);
  }

  setHeadInspectionScene(): void {
    const floor = this.scene.getObjectByName('scene-floor');
    if (floor) floor.visible = false;
    this.setHelpersVisible(false, false);
    this.setLightingPreset('neutralInspection');
  }

  rebuildMascot(parameters: Partial<MascotParameters>): void {
    if (this.mascot) {
      this.root.remove(this.mascot);
      disposeProceduralMascot(this.mascot);
    }
    this.mascotParameters = parameters;
    this.mascot = createProceduralMascot(parameters);
    this.mascot.traverse((object) => {
      if (object instanceof Mesh) object.userData['selectable'] = true;
    });
    this.root.add(this.mascot);
    this.setHeadOnly(this.headOnly);
    this.setHeadVisualization({ wireframe: this.wireframe, normals: false, joints: false });
  }

  async loadZecaV3(assetUrl?: string): Promise<void> {
    const next = await loadZecaV3Mascot(assetUrl);
    if (this.disposed) {
      disposeProceduralMascot(next);
      return;
    }
    if (this.mascot) {
      this.root.remove(this.mascot);
      disposeProceduralMascot(this.mascot);
    }
    this.mascot = next;
    this.root.add(this.mascot);
    this.setHeadVisualization({ wireframe: this.wireframe, normals: false, joints: false });
  }

  setHeadVisualization(options: { wireframe: boolean; normals: boolean; joints: boolean }): void {
    const head = this.root.getObjectByName('Head module');
    if (!(head instanceof Group)) return;
    const targetRoot = this.mascot ?? head;
    {
      targetRoot.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
          if (!(material instanceof MeshStandardMaterial)) continue;
          if (!this.originalWireframes.has(material))
            this.originalWireframes.set(material, material.wireframe);
          material.wireframe = options.wireframe
            ? true
            : (this.originalWireframes.get(material) ?? false);
        }
      });
      this.wireframe = options.wireframe;
    }
    this.normalsHelpers.forEach((helper) => {
      this.scene.remove(helper);
      helper.dispose();
    });
    this.normalsHelpers = [];
    this.jointMarkers.forEach((marker) => {
      this.scene.remove(marker);
      marker.geometry.dispose();
      for (const material of Array.isArray(marker.material) ? marker.material : [marker.material])
        material.dispose();
    });
    this.jointMarkers = [];
    head.updateMatrixWorld(true);
    if (options.normals) {
      head.traverse((object) => {
        if (!(object instanceof Mesh) || !object.name.startsWith('Face | parametric')) return;
        const helper = new VertexNormalsHelper(object, 0.015, 0x42e3d0);
        this.normalsHelpers.push(helper);
        this.scene.add(helper);
      });
    }
    if (options.joints) {
      const jointObjects: Object3D[] = [];
      for (const name of ['Neck | visible skin transition', 'Eye group -1', 'Eye group 1']) {
        const object = head.getObjectByName(name);
        if (object) jointObjects.push(object);
      }
      if (!this.headOnly && this.mascot) {
        this.mascot.traverse((node) => {
          if ((node instanceof Group || node instanceof Bone) && node.name.startsWith('Bone | ')) {
            jointObjects.push(node);
          }
        });
      }
      for (const object of jointObjects) {
        const marker = new Mesh(
          new SphereGeometry(0.012, 10, 8),
          new MeshBasicMaterial({ color: '#ffcc43', wireframe: true }),
        );
        marker.position.copy(object.getWorldPosition(new Vector3()));
        marker.name = `Head Lab joint | ${object.name}`;
        this.jointMarkers.push(marker);
        this.scene.add(marker);
      }
    }
  }

  setLightingPreset(preset: LightingPreset): void {
    const value = LIGHTING_PRESETS[preset];
    if (!value) throw new RangeError(`Unknown lighting preset: ${preset}`);
    this.scene.background = new Color(value.background);
    this.renderer?.setClearColor(new Color(value.background), this.transparentCanvas ? 0 : 1);
    const ambient = this.scene.children.find((object) => object instanceof AmbientLight);
    if (ambient instanceof AmbientLight) ambient.intensity = value.ambient;
    this.keyLight.color.set(value.key);
    this.keyLight.intensity = value.keyIntensity;
    this.fillLight.color.set(value.fill);
    this.fillLight.intensity = value.fillIntensity;
    this.rimLight.color.set(value.rim);
    this.rimLight.intensity = value.rimIntensity;
    if (this.renderer) this.renderer.toneMappingExposure = value.exposure;
  }

  setHelpersVisible(grid: boolean, axes: boolean): void {
    const gridHelper = this.scene.getObjectByName('scene-grid');
    const axesHelper = this.scene.getObjectByName('scene-axes');
    if (gridHelper) gridHelper.visible = grid;
    if (axesHelper) axesHelper.visible = axes;
  }

  setShadowsEnabled(enabled: boolean): void {
    if (this.renderer) this.renderer.shadowMap.enabled = enabled;
  }

  applyScene(recipe: SceneRecipe, showSceneHelpers = true): void {
    this.frameObject(this.root);
    this.scene.background = this.transparentCanvas ? null : new Color(recipe.backgroundColor);
    this.renderer?.setClearColor(new Color(recipe.backgroundColor), this.transparentCanvas ? 0 : 1);
    const floor = this.scene.getObjectByName('scene-floor');
    if (floor) floor.visible = !this.transparentCanvas && recipe.backgroundMode !== 'transparent';
    const showHelpers = showSceneHelpers && recipe.backgroundMode === 'solid';
    const grid = this.scene.getObjectByName('scene-grid');
    const axes = this.scene.getObjectByName('scene-axes');
    if (grid) grid.visible = showHelpers;
    if (axes) axes.visible = showHelpers;
    this.setPreset(recipe.camera);
    const target = this.controls?.target ?? new Vector3(0, 1.1, 0);
    if (recipe.framing === 'bust') {
      const direction = this.camera.position.clone().sub(target).normalize();
      this.camera.position
        .copy(target)
        .addScaledVector(direction, Math.max(1, this.camera.position.distanceTo(target) * 0.72));
    }
    this.controls?.update();
  }

  frameObject(object: Object3D): void {
    const bounds = new Box3().setFromObject(object);
    if (bounds.isEmpty()) return;
    const sphere = bounds.getBoundingSphere(new Sphere());
    const radius = Math.max(sphere.radius, 0.1);
    const distance = (radius / Math.sin((this.camera.fov * Math.PI) / 360)) * 1.2;
    const direction = this.camera.position
      .clone()
      .sub(this.controls?.target ?? new Vector3(0, 1, 0));
    if (direction.lengthSq() < 1e-6 || Math.abs(direction.y / direction.length()) > 0.85) {
      direction.set(1, 0.25, 1);
    }
    direction.normalize();
    const target = sphere.center;
    this.camera.near = Math.max(distance / 1000, 0.001);
    this.camera.far = distance * 100 + radius;
    this.camera.position.copy(target).addScaledVector(direction, distance);
    this.camera.updateProjectionMatrix();
    this.controls?.target.copy(target);
    this.controls?.update();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    this.observer?.disconnect();
    this.controls?.dispose();
    this.normalsHelpers.forEach((helper) => {
      this.scene.remove(helper);
      helper.dispose();
    });
    this.jointMarkers.forEach((marker) => {
      this.scene.remove(marker);
      marker.geometry.dispose();
      for (const material of Array.isArray(marker.material) ? marker.material : [marker.material])
        material.dispose();
    });
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.scene.traverse((object) => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      } else if (object instanceof GridHelper || object instanceof AxesHelper) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    this.envRenderTarget?.dispose();
    this.envRenderTarget = undefined;
    this.renderer?.dispose();
    this.onStatus('disposed');
  }

  private setupScene(): void {
    this.scene.background = new Color('#171b25');
    this.scene.add(new AmbientLight(0xffffff, 1.25));
    this.keyLight.position.set(4, 7, 5);
    this.keyLight.castShadow = true;
    this.scene.add(this.keyLight);
    this.fillLight.position.set(-5, 3, 2);
    this.scene.add(this.fillLight);
    this.rimLight.position.set(0, 4, -5);
    this.scene.add(this.rimLight);
    const floor = new Mesh(
      new PlaneGeometry(200, 200),
      new MeshStandardMaterial({ color: '#202634', roughness: 0.92 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.03;
    floor.name = 'scene-floor';
    floor.visible = !this.transparentCanvas;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const grid = new GridHelper(20, 40, 0x61718b, 0x30394b);
    grid.name = 'scene-grid';
    this.scene.add(grid);
    const axes = new AxesHelper(1.4);
    axes.name = 'scene-axes';
    axes.position.y = 0.01;
    this.scene.add(axes);
    this.mascot = createProceduralMascot(this.mascotParameters);
    this.mascot.traverse((object) => {
      if (object instanceof Mesh) object.userData['selectable'] = true;
    });
    this.root.add(this.mascot);
    this.scene.add(this.root);
    this.frameObject(this.root);
  }

  private resize(): void {
    if (!this.renderer || this.disposed) return;
    const box = (this.canvas.parentElement ?? this.canvas).getBoundingClientRect();
    if (!box.width || !box.height) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(box.width, box.height, false);
    this.camera.aspect = box.width / box.height;
    this.camera.updateProjectionMatrix();
  }

  private scheduleFrame(): void {
    if (this.disposed || document.hidden || this.frameId) return;
    this.frameId = requestAnimationFrame(this.renderFrame);
  }

  private readonly renderFrame = (now: number): void => {
    this.frameId = 0;
    if (this.disposed || !this.renderer) return;
    const delta = this.previousFrame ? Math.min((now - this.previousFrame) / 1000, 0.05) : 0;
    this.previousFrame = now;
    this.controls?.update(delta);
    if (this.idleEnabled && this.mascot) {
      const idle = sampleIdlePose(now / 1000);
      if (!this.motionCaptureActive) {
        this.mascot.position.y = idle.breath;
        const torso = this.root.getObjectByName('Torso module');
        if (torso instanceof Group) torso.scale.y = 1 + idle.breath * 0.3;
      }
      if (!this.faceCaptureActive) {
        const head = this.root.getObjectByName('Head module');
        if (head instanceof Group) {
          const rotation = this.motionCaptureActive
            ? new Quaternion(
                this.lastFacePose.rotation.x,
                this.lastFacePose.rotation.y,
                this.lastFacePose.rotation.z,
                this.lastFacePose.rotation.w,
              )
            : new Quaternion().setFromEuler(new Euler(idle.headPitch, idle.headYaw, 0, 'YXZ'));
          const weights = {
            ...this.lastFacePose.weights,
            blinkLeft: Math.max(this.lastFacePose.weights.blinkLeft ?? 0, idle.blink),
            blinkRight: Math.max(this.lastFacePose.weights.blinkRight ?? 0, idle.blink),
          };
          applyFacialPose(head, weights, idle.gaze, {
            x: rotation.x,
            y: rotation.y,
            z: rotation.z,
            w: rotation.w,
          });
        }
      }
    }
    this.renderer.render(this.scene, this.camera);
    const frameTimeMs = delta * 1000;
    if (frameTimeMs > 0) this.samples.push(frameTimeMs);
    if (this.samples.length > 60) this.samples.shift();
    const mean =
      this.samples.reduce((sum, sample) => sum + sample, 0) / Math.max(this.samples.length, 1);
    this.onFrame({
      fps: mean > 0 ? 1000 / mean : 0,
      frameTimeMs,
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
    });
    this.scheduleFrame();
  };

  private readonly handleContextLost = (event: Event): void => {
    event.preventDefault();
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
    this.onStatus('contextLost');
  };
  private readonly handleContextRestored = (): void => {
    this.renderer?.resetState();
    this.resize();
    this.onStatus('ready');
    this.scheduleFrame();
  };
  private readonly handleVisibilityChange = (): void => {
    if (document.hidden) {
      cancelAnimationFrame(this.frameId);
      this.frameId = 0;
    } else {
      this.previousFrame = 0;
      this.scheduleFrame();
    }
  };
  private readonly handlePointerDown = (event: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster
      .intersectObjects(this.root.children, true)
      .find((item) => item.object.userData['selectable'] === true);
    this.setHighlight(this.selected, '#000000');
    this.selected = hit?.object instanceof Mesh ? hit.object : undefined;
    this.setHighlight(this.selected, '#206a61');
    this.onSelection(
      this.selected ? { object: this.selected, name: this.selected.name } : undefined,
    );
  };

  private setHighlight(mesh: Mesh | undefined, color: string): void {
    if (!mesh || Array.isArray(mesh.material) || !(mesh.material instanceof MeshStandardMaterial))
      return;
    mesh.material.emissive.set(color);
  }
}
