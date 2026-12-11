import { CanvasTexture, MeshStandardMaterial } from 'three';

function createProceduralIrisTexture(): CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  if (typeof navigator !== 'undefined' && navigator.userAgent.includes('jsdom')) return undefined;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  let context: CanvasRenderingContext2D | null = null;
  try {
    context = canvas.getContext('2d');
  } catch {
    return undefined;
  }
  if (!context) return undefined;
  const center = 64;
  const radial = context.createRadialGradient(center, center, 6, center, center, 62);
  radial.addColorStop(0, '#09204d');
  radial.addColorStop(0.22, '#1266cb');
  radial.addColorStop(0.55, '#2fa9ff');
  radial.addColorStop(0.86, '#0754b6');
  radial.addColorStop(1, '#051c4e');
  context.fillStyle = radial;
  context.fillRect(0, 0, 128, 128);
  for (let index = 0; index < 84; index += 1) {
    const angle = (index / 84) * Math.PI * 2;
    const inner = 23 + (index % 5) * 2;
    const outer = 48 + (index % 7) * 2;
    context.beginPath();
    context.moveTo(center + Math.cos(angle) * inner, center + Math.sin(angle) * inner);
    context.lineTo(
      center + Math.cos(angle + 0.025) * outer,
      center + Math.sin(angle + 0.025) * outer,
    );
    context.strokeStyle = index % 3 === 0 ? 'rgba(180,230,255,.42)' : 'rgba(5,34,92,.34)';
    context.lineWidth = index % 4 === 0 ? 2 : 1;
    context.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = 'srgb';
  return texture;
}

export const MASCOT_COLORS = {
  armor: '#f3f6fb',
  armorShade: '#dce5f1',
  blue: '#087de1',
  brightBlue: '#2ba9ff',
  deepBlue: '#06366f',
  navy: '#10243b',
  skin: '#edb99b',
  skinShadow: '#d99678',
  hair: '#482619',
  hairLight: '#75402a',
  hairHighlight: '#9b5b39',
  eyeBlue: '#0785eb',
  eyeDeep: '#064baf',
  mouth: '#88473f',
} as const;

export function createMascotMaterials() {
  return {
    armor: new MeshStandardMaterial({
      color: MASCOT_COLORS.armor,
      metalness: 0.24,
      roughness: 0.23,
    }),
    armorShade: new MeshStandardMaterial({
      color: MASCOT_COLORS.armorShade,
      metalness: 0.28,
      roughness: 0.28,
    }),
    blue: new MeshStandardMaterial({
      color: MASCOT_COLORS.blue,
      metalness: 0.48,
      roughness: 0.2,
      emissive: '#034987',
      emissiveIntensity: 0.14,
    }),
    brightBlue: new MeshStandardMaterial({
      color: MASCOT_COLORS.brightBlue,
      metalness: 0.38,
      roughness: 0.18,
      emissive: '#087de1',
      emissiveIntensity: 0.28,
    }),
    deepBlue: new MeshStandardMaterial({
      color: MASCOT_COLORS.deepBlue,
      metalness: 0.52,
      roughness: 0.24,
    }),
    navy: new MeshStandardMaterial({ color: MASCOT_COLORS.navy, metalness: 0.35, roughness: 0.3 }),
    skin: new MeshStandardMaterial({ color: MASCOT_COLORS.skin, metalness: 0, roughness: 0.48 }),
    skinShadow: new MeshStandardMaterial({
      color: MASCOT_COLORS.skinShadow,
      metalness: 0,
      roughness: 0.55,
    }),
    hair: new MeshStandardMaterial({ color: MASCOT_COLORS.hair, metalness: 0.08, roughness: 0.29 }),
    hairLight: new MeshStandardMaterial({
      color: MASCOT_COLORS.hairLight,
      metalness: 0.08,
      roughness: 0.27,
    }),
    hairHighlight: new MeshStandardMaterial({
      color: MASCOT_COLORS.hairHighlight,
      metalness: 0.05,
      roughness: 0.3,
    }),
    eyeWhite: new MeshStandardMaterial({ color: '#ffffff', roughness: 0.18 }),
    eyeBlue: createEyeBlueMaterial(),
    eyeDeep: new MeshStandardMaterial({ color: MASCOT_COLORS.eyeDeep, roughness: 0.16 }),
    mouth: new MeshStandardMaterial({ color: MASCOT_COLORS.mouth, roughness: 0.58 }),
  };
}

function createEyeBlueMaterial(): MeshStandardMaterial {
  const map = createProceduralIrisTexture();
  return new MeshStandardMaterial({
    color: MASCOT_COLORS.eyeBlue,
    ...(map ? { map } : {}),
    metalness: 0.16,
    roughness: 0.18,
    emissive: MASCOT_COLORS.eyeDeep,
    emissiveIntensity: 0.12,
  });
}

export type MascotMaterials = ReturnType<typeof createMascotMaterials>;
