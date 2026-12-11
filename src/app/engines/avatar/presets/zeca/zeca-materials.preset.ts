export interface MascotMaterialPalette {
  readonly armor: string;
  readonly armorShade: string;
  readonly blue: string;
  readonly brightBlue: string;
  readonly deepBlue: string;
  readonly navy: string;
  readonly skin: string;
  readonly skinShadow: string;
  readonly hair: string;
  readonly hairLight: string;
  readonly hairHighlight: string;
  readonly eyeBlue: string;
  readonly eyeDeep: string;
  readonly mouth: string;
  readonly armorRoughness: number;
  readonly armorMetalness: number;
  readonly armorClearcoat: number;
  readonly blueMetalness: number;
  readonly blueRoughness: number;
  readonly blueClearcoat: number;
  readonly blueEmissiveIntensity: number;
  readonly hairRoughness: number;
  readonly hairMetalness: number;
}

export const ZECA_MATERIAL_PALETTE: MascotMaterialPalette = {
  armor: '#f4f7fb',
  armorShade: '#dde6f2',
  blue: '#0d58c4',
  brightBlue: '#1f7ae8',
  deepBlue: '#073578',
  navy: '#122238',
  skin: '#ebb497',
  skinShadow: '#d69072',
  hair: '#3d2115',
  hairLight: '#562e1d',
  hairHighlight: '#734129',
  eyeBlue: '#0c7de8',
  eyeDeep: '#073c8a',
  mouth: '#914f47',
  armorRoughness: 0.28,
  armorMetalness: 0.08,
  armorClearcoat: 0.35,
  blueMetalness: 0.78,
  blueRoughness: 0.22,
  blueClearcoat: 0.45,
  blueEmissiveIntensity: 0.04,
  hairRoughness: 0.72,
  hairMetalness: 0,
};
