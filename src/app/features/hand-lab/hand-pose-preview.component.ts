import { Component, afterNextRender, effect, input, signal, viewChild } from '@angular/core';
import type { ElementRef, OnDestroy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  BoxGeometry,
  CapsuleGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import type { RetargetedHandPose } from '../../engines/avatar/hand-retargeting.model';

interface FingerChain {
  readonly finger: RetargetedHandPose['joints'][number]['finger'];
  readonly root: Group;
  readonly pivots: readonly Group[];
}

@Component({
  selector: 'af-hand-pose-preview',
  imports: [TranslocoPipe],
  templateUrl: './hand-pose-preview.component.html',
  styleUrl: './hand-pose-preview.component.scss',
})
export class HandPosePreviewComponent implements OnDestroy {
  readonly pose = input<RetargetedHandPose>();
  readonly renderAvailable = signal(true);
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private renderer: WebGLRenderer | undefined;
  private camera: PerspectiveCamera | undefined;
  private scene: Scene | undefined;
  private handRoot: Group | undefined;
  private readonly fingerChains: FingerChain[] = [];
  private resizeObserver: ResizeObserver | undefined;

  constructor() {
    effect(() => this.applyPose(this.pose()));
    afterNextRender(() => this.initialize());
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.scene?.traverse((object) => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        const material = object.material;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material.dispose();
      }
    });
    this.renderer?.dispose();
  }

  private initialize(): void {
    try {
      const canvas = this.canvasRef().nativeElement;
      const scene = new Scene();
      scene.background = new Color('#172235');
      const camera = new PerspectiveCamera(38, 4 / 3, 0.1, 20);
      camera.position.set(0, 0.45, 2.6);
      camera.lookAt(0, 0.45, 0);
      scene.add(new HemisphereLight('#e5efff', '#37445b', 2));
      const keyLight = new DirectionalLight('#ffffff', 3);
      keyLight.position.set(-2, 3, 4);
      scene.add(keyLight);
      this.handRoot = new Group();
      scene.add(this.handRoot);
      const skin = new MeshStandardMaterial({ color: '#7ba6d8', roughness: 0.54 });
      const palm = new Mesh(new BoxGeometry(0.38, 0.48, 0.12), skin);
      palm.position.set(0, 0.08, 0);
      palm.castShadow = true;
      this.handRoot.add(palm);
      this.buildFinger('thumb', -0.18, 0.12, skin, [0.12, 0.1, 0.085]);
      this.buildFinger('index', -0.14, 0.31, skin, [0.14, 0.12, 0.1]);
      this.buildFinger('middle', -0.045, 0.34, skin, [0.155, 0.13, 0.105]);
      this.buildFinger('ring', 0.05, 0.32, skin, [0.145, 0.12, 0.095]);
      this.buildFinger('little', 0.14, 0.27, skin, [0.12, 0.1, 0.08]);
      const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      this.renderer = renderer;
      this.camera = camera;
      this.scene = scene;
      this.resizeObserver = new ResizeObserver(() => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (width <= 0 || height <= 0) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        this.renderScene();
      });
      this.resizeObserver.observe(canvas);
      this.renderAvailable.set(true);
      this.applyPose(this.pose());
    } catch {
      this.renderAvailable.set(false);
    }
  }

  private buildFinger(
    finger: FingerChain['finger'],
    x: number,
    y: number,
    material: MeshStandardMaterial,
    lengths: readonly [number, number, number],
  ): void {
    const root = new Group();
    root.position.set(x, y, 0);
    this.handRoot?.add(root);
    const pivots: Group[] = [];
    let parent = root;
    for (const length of lengths) {
      const pivot = new Group();
      parent.add(pivot);
      pivots.push(pivot);
      const segment = new Mesh(
        new CapsuleGeometry(0.025, Math.max(0.035, length - 0.045), 4, 8),
        material,
      );
      segment.position.y = length / 2;
      pivot.add(segment);
      const joint = new Mesh(new CapsuleGeometry(0.027, 0.018, 3, 6), material);
      joint.position.y = length;
      pivot.add(joint);
      const next = new Group();
      next.position.y = length;
      pivot.add(next);
      parent = next;
    }
    this.fingerChains.push({ finger, root, pivots });
  }

  private applyPose(pose: RetargetedHandPose | undefined): void {
    if (!pose || !this.handRoot) return;
    this.handRoot.scale.x = pose.side === 'left' ? -1 : 1;
    this.handRoot.quaternion.set(
      pose.wristRotation.x,
      pose.wristRotation.y,
      pose.wristRotation.z,
      pose.wristRotation.w,
    );
    for (const chain of this.fingerChains) {
      const joints = pose.joints.filter((joint) => joint.finger === chain.finger);
      for (const [index, pivot] of chain.pivots.entries()) {
        const joint = joints[index];
        if (!joint) continue;
        pivot.rotation.set(0, 0, joint.curlRadians);
        if (index === 0) pivot.rotation.y = joint.spreadRadians;
      }
    }
    this.renderScene();
  }

  private renderScene(): void {
    if (this.renderer && this.scene && this.camera) this.renderer.render(this.scene, this.camera);
  }
}
