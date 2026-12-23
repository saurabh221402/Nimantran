import type { Bride, DrawnScene, FunctionType, Groom, TopDecor } from '@nimantran/card-schema';

/** Four layers from back to front. Each moves by a different amount to give depth. */
export const scenes: Record<DrawnScene, () => [string, string, string, string]>;
export const tops: Record<TopDecor, () => string>;
export const couple: (card: { groom: Groom; bride: Bride }) => string;
export const doorPanel: string;
export const envelope: string;
export const icon: (type: FunctionType) => string;
export const thumb: (scene: DrawnScene) => string;
export const stars: () => string;
export const diya: (x: number, y: number, scale?: number) => string;
export const flower: (
  x: number,
  y: number,
  radius: number,
  petals: number,
  color: string,
  middle: string,
) => string;
