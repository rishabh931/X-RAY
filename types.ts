
export interface MaskGeometry {
  angle?: string;
  center?: string;
  radius?: string;
  path?: string;
  dabs?: string[];
}

export interface MaskAdjustments {
  exposure: number;
  contrast: number;
  highlights: number;
  shadows: number;
  whites: number;
  blacks: number;
  temp: number;
  tint: number;
  texture: number;
  clarity: number;
  dehaze: number;
  saturation: number;
  sharpness: number;
}

export interface MaskData {
  id: number;
  name: string;
  type: string;
  icon: 'linear' | 'radial' | 'brush' | 'ai' | 'range' | 'default';
  geometry: MaskGeometry;
  adjustments: MaskAdjustments;
}

export interface MixChannel {
  n: string; // Name
  c: string; // Color key for styling
  h: number; // Hue
  s: number; // Saturation
  l: number; // Luminance
}

export interface Metadata {
  fileName: string;
  wb: string;
  temp: number;
  tint: number;
  exposure: number;
  contrast: number;
  highlights: number;
  shadows: number;
  whites: number;
  blacks: number;
  texture: number;
  clarity: number;
  dehaze: number;
  vibrance: number;
  saturation: number;
  curvePoints: string[];
  
  sharpening: number;
  sharpeningRadius: number;
  sharpeningDetail: number;
  sharpeningMasking: number;
  
  noiseReduction: number;
  noiseReductionDetail: number;
  noiseReductionContrast: number;
  
  colorNoiseReduction: number;
  colorNoiseReductionDetail: number;
  colorNoiseReductionSmoothness: number;
  
  masks: MaskData[];
  mix: MixChannel[];
  
  // Color Grading (Modern & Legacy Normalized)
  gradeShadowHue: number;
  gradeShadowSat: number;
  gradeShadowLum: number;
  gradeMidtoneHue: number;
  gradeMidtoneSat: number;
  gradeMidtoneLum: number;
  gradeHighlightHue: number;
  gradeHighlightSat: number;
  gradeHighlightLum: number;
  gradeGlobalHue: number;
  gradeGlobalSat: number;
  gradeGlobalLum: number;
  gradeBlending: number;
  gradeBalance: number;
}
