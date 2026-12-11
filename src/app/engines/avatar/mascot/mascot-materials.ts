import { CanvasTexture, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping } from 'three';
import { ZECA_MATERIAL_PALETTE } from '../presets/zeca/zeca-materials.preset';
import type { MascotMaterialPalette } from '../presets/zeca/zeca-materials.preset';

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

function createProceduralHairBumpTexture(): CanvasTexture | undefined {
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
  context.fillStyle = '#808080';
  context.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 4) {
    const shade = 105 + ((x * 19) % 46);
    context.fillStyle = `rgb(${shade},${shade},${shade})`;
    context.fillRect(x, 0, 2, 128);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(3, 1);
  return texture;
}

export const MASCOT_COLORS = {
  armor: ZECA_MATERIAL_PALETTE.armor,
  armorShade: ZECA_MATERIAL_PALETTE.armorShade,
  blue: ZECA_MATERIAL_PALETTE.blue,
  brightBlue: ZECA_MATERIAL_PALETTE.brightBlue,
  deepBlue: ZECA_MATERIAL_PALETTE.deepBlue,
  navy: ZECA_MATERIAL_PALETTE.navy,
  skin: ZECA_MATERIAL_PALETTE.skin,
  skinShadow: ZECA_MATERIAL_PALETTE.skinShadow,
  hair: ZECA_MATERIAL_PALETTE.hair,
  hairLight: ZECA_MATERIAL_PALETTE.hairLight,
  hairHighlight: ZECA_MATERIAL_PALETTE.hairHighlight,
  eyeBlue: ZECA_MATERIAL_PALETTE.eyeBlue,
  eyeDeep: ZECA_MATERIAL_PALETTE.eyeDeep,
  mouth: ZECA_MATERIAL_PALETTE.mouth,
} as const;

export function createMascotMaterials(palette: MascotMaterialPalette = ZECA_MATERIAL_PALETTE) {
  const hairBump = createProceduralHairBumpTexture();
  return {
    armor: new MeshPhysicalMaterial({
      color: palette.armor,
      metalness: palette.armorMetalness,
      roughness: palette.armorRoughness,
      clearcoat: palette.armorClearcoat,
      clearcoatRoughness: 0.22,
    }),
    armorShade: new MeshPhysicalMaterial({
      color: palette.armorShade,
      metalness: palette.armorMetalness + 0.04,
      roughness: palette.armorRoughness + 0.05,
      clearcoat: palette.armorClearcoat * 0.7,
      clearcoatRoughness: 0.28,
    }),
    blue: new MeshPhysicalMaterial({
      color: palette.blue,
      metalness: palette.blueMetalness,
      roughness: palette.blueRoughness,
      clearcoat: palette.blueClearcoat,
      clearcoatRoughness: 0.16,
      emissive: palette.deepBlue,
      emissiveIntensity: palette.blueEmissiveIntensity,
    }),
    brightBlue: new MeshPhysicalMaterial({
      color: palette.brightBlue,
      metalness: palette.blueMetalness * 0.85,
      roughness: palette.blueRoughness,
      clearcoat: palette.blueClearcoat,
      emissive: palette.blue,
      emissiveIntensity: palette.blueEmissiveIntensity * 1.5,
    }),
    deepBlue: new MeshPhysicalMaterial({
      color: palette.deepBlue,
      metalness: palette.blueMetalness,
      roughness: palette.blueRoughness + 0.04,
      clearcoat: palette.blueClearcoat * 0.8,
    }),
    navy: new MeshStandardMaterial({ color: palette.navy, metalness: 0.28, roughness: 0.36 }),
    skin: new MeshStandardMaterial({ color: palette.skin, metalness: 0, roughness: 0.52 }),
    skinFace: new MeshStandardMaterial({
      color: palette.skin,
      metalness: 0,
      roughness: 0.52,
      vertexColors: true,
    }),
    skinShadow: new MeshStandardMaterial({
      color: palette.skinShadow,
      metalness: 0,
      roughness: 0.58,
    }),
    hair: new MeshStandardMaterial({
      color: palette.hair,
      metalness: palette.hairMetalness,
      roughness: palette.hairRoughness,
      ...(hairBump ? { bumpMap: hairBump, bumpScale: 0.0028 } : {}),
    }),
    hairLight: new MeshStandardMaterial({
      color: palette.hairLight,
      metalness: palette.hairMetalness,
      roughness: Math.max(0.42, palette.hairRoughness - 0.04),
      ...(hairBump ? { bumpMap: hairBump, bumpScale: 0.0025 } : {}),
    }),
    hairHighlight: new MeshStandardMaterial({
      color: palette.hairHighlight,
      metalness: palette.hairMetalness,
      roughness: Math.max(0.4, palette.hairRoughness - 0.06),
      ...(hairBump ? { bumpMap: hairBump, bumpScale: 0.0022 } : {}),
    }),
    eyeWhite: new MeshStandardMaterial({ color: '#ffffff', roughness: 0.16 }),
    eyeBlue: createEyeBlueMaterial(palette),
    eyeDeep: new MeshStandardMaterial({ color: palette.eyeDeep, roughness: 0.16 }),
    mouth: new MeshStandardMaterial({ color: palette.mouth, roughness: 0.56 }),
  };
}

function createEyeBlueMaterial(palette: MascotMaterialPalette): MeshStandardMaterial {
  const map = createProceduralIrisTexture();
  return new MeshStandardMaterial({
    color: palette.eyeBlue,
    ...(map ? { map } : {}),
    metalness: 0.12,
    roughness: 0.18,
    emissive: palette.eyeDeep,
    emissiveIntensity: 0.1,
  });
}

export type MascotMaterials = ReturnType<typeof createMascotMaterials>;
