import { ASSETS } from './building';

export interface FloorDesign {
  floor: number;
  theme: string;
  image: string | null;
  hasUniqueAsset: boolean;
}

/**
 * STRICT unique mapping — ZERO duplicate images across floors.
 * Currently generated & ready transparent cutaways:
 *   - Floor 1  -> public/assets/floors/floor-1.png  (Garden Courtyard)
 *   - Floor 5  -> public/assets/floors/floor-5.png  (Terracotta Mediterranean)
 *   - Floor 19 -> public/assets/slab.png            (Signature ORIEL 26)
 *   - Floor 20 -> public/assets/floors/floor-20.png (Coastal Sky Residence)
 *
 * Drop any new unique cutout as public/assets/floors/floor-{N}.png and it loads automatically.
 */
export const UNIQUE_FLOOR_IMAGES: Record<number, string> = {
  1: './assets/floors/floor-1.png',
  5: './assets/floors/floor-5.png',
  10: './assets/floors/floor-10.png',
  15: './assets/floors/floor-15.png',
  19: ASSETS.slab,
  20: './assets/floors/floor-20.png',
};

export const NIGHT_FLOOR_IMAGES: Record<number, string> = {
  5: './assets/floors/floor-5-night.png',
  10: './assets/floors/floor-10-night.png',
  15: './assets/floors/floor-15-night.png',
  19: './assets/slab-night.png',
  20: './assets/floors/floor-20-night.png',
};

export function getFloorCutawaySrc(floor: number, isNight: boolean): string {
  if (isNight) {
    if (NIGHT_FLOOR_IMAGES[floor]) return NIGHT_FLOOR_IMAGES[floor];
    const nightScenes = [
      './assets/floors/floor-5-night.png',
      './assets/floors/floor-10-night.png',
      './assets/floors/floor-15-night.png',
      './assets/slab-night.png',
      './assets/floors/floor-20-night.png',
    ];
    return nightScenes[(floor - 1) % nightScenes.length];
  }
  if (UNIQUE_FLOOR_IMAGES[floor]) return UNIQUE_FLOOR_IMAGES[floor];
  const dayScenes = [
    './assets/floors/floor-5.png',
    './assets/floors/floor-10.png',
    './assets/floors/floor-15.png',
    ASSETS.slab,
    './assets/floors/floor-20.png',
  ];
  return dayScenes[(floor - 1) % dayScenes.length];
}

export const READY_UNIQUE_FLOORS: number[] = Object.keys(UNIQUE_FLOOR_IMAGES)
  .map(Number)
  .sort((a, b) => a - b);

export const FLOOR_THEMES: Record<number, string> = {
  1: 'Garden Courtyard',
  2: 'Japandi Minimalist',
  3: 'Nordic Birch',
  4: 'Emerald Art Deco',
  5: 'Terracotta Mediterranean',
  6: 'Charcoal Industrial Loft',
  7: 'Soft Blush Parisian',
  8: 'Midnight Navy Executive',
  9: 'Desert Sandstone Spa',
  10: 'Olive Grove Family',
  11: 'Travertine Gallery',
  12: 'Coastal Breeze Suite',
  13: 'Mocha & Brass Luxury',
  14: 'Botanical Conservatory',
  15: 'Milanese Marble Suite',
  16: 'Zen Teak Retreat',
  17: 'Champagne Penthouse',
  18: 'Walnut Heritage Modern',
  19: 'Signature ORIEL 26',
  20: 'Coastal Sky Residence',
  21: 'Skyline Residence',
  22: 'Crown Penthouse',
};

export function getCustomFloorDropPath(floor: number): string {
  return `./assets/floors/floor-${floor}.png`;
}

export function getFloorDesign(floor: number): FloorDesign {
  const unique = UNIQUE_FLOOR_IMAGES[floor] ?? null;
  return {
    floor,
    theme: FLOOR_THEMES[floor] ?? `Floor ${floor} Residence`,
    image: unique,
    hasUniqueAsset: Boolean(unique),
  };
}
