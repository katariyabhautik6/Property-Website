import type { SampleConcept } from '../types';

export const BUILDING_NAME = 'ORIEL 26';
export const MIN_FLOOR = 1;
export const MAX_FLOOR = 22;
export const HIGH_VIEW_THRESHOLD = 11;

export const STORAGE_KEY = 'oriel26_react_state_v1';

export const ASSETS = {
  tower: './assets/tower.jpg',
  towerNight: './assets/tower-night.jpg',
  slab: './assets/slab.png',
  view3: './assets/view3.jpg',
  view19: './assets/view19.jpg',
  view3Wide: './assets/view3-wide.jpg',
  view19Wide: './assets/view19-wide.jpg',
  bedroomMorning: './assets/bedroom-morning.jpg',
  bedroomEvening: './assets/bedroom-evening.jpg',
  bedroomMorningWide: './assets/bedroom-morning-wide.jpg',
  bedroomEveningWide: './assets/bedroom-evening-wide.jpg',
  roomKitchen: './assets/room-kitchen.jpg',
  roomLiving: './assets/room-living.jpg',
  roomBath: './assets/room-bath.jpg',
  plot: './assets/plot.jpg',
  gardenPanorama: './assets/garden-panorama-v4-day.jpg',
  gardenPanoramaNight: './assets/garden-panorama-v4-night.jpg',
  playgroundDay: './assets/playground-day.jpg',
  playgroundNight: './assets/playground-night.jpg',
  palmBay: './assets/palm-bay.jpg',
  brickLoft: './assets/brick-loft.jpg',
  spriteParrot: './assets/sprite-parrot.png',
  spriteYachtWhite: './assets/sprite-yacht-white.png',
  spriteYachtBronze: './assets/sprite-yacht-bronze.png',
} as const;

export const PRELOAD_ASSETS: string[] = [
  ASSETS.towerNight,
  ASSETS.gardenPanoramaNight,
  ASSETS.playgroundDay,
  ASSETS.playgroundNight,
  ASSETS.slab,
  ASSETS.gardenPanorama,
  ASSETS.spriteParrot,
  ASSETS.spriteYachtWhite,
  ASSETS.spriteYachtBronze,
  ASSETS.roomKitchen,
  ASSETS.roomLiving,
  ASSETS.roomBath,
  ASSETS.view3,
  ASSETS.view19,
  ASSETS.view3Wide,
  ASSETS.view19Wide,
  ASSETS.bedroomMorning,
  ASSETS.bedroomEvening,
  ASSETS.bedroomMorningWide,
  ASSETS.bedroomEveningWide,
  ASSETS.plot,
];

/**
 * Exact measured top/bottom % coordinates of each visible residential balcony
 * in assets/tower.jpg (1000 x 1500 native aspect ratio 2:3).
 */
export const FLOOR_BANDS: Record<number, readonly [number, number]> = {
  22: [9.67, 14.87],
  21: [14.87, 18.87],
  20: [18.87, 22.20],
  19: [22.20, 25.87],
  18: [25.87, 29.87],
  17: [29.87, 33.53],
  16: [33.53, 37.20],
  15: [37.20, 40.80],
  14: [40.80, 44.47],
  13: [44.47, 47.73],
  12: [47.73, 51.80],
  11: [51.80, 55.27],
  10: [55.27, 58.87],
  9: [58.87, 62.73],
  8: [62.73, 66.33],
  7: [66.33, 69.53],
  6: [69.53, 73.33],
  5: [73.33, 77.13],
  4: [77.13, 80.47],
  3: [80.47, 84.20],
  2: [84.20, 87.80],
  1: [87.80, 91.40],
};

export function getFloorBand(floor: number): readonly [number, number] {
  return FLOOR_BANDS[floor] ?? FLOOR_BANDS[19];
}

export function formatSunTime(sliderValue: number): { label: string; phase: string } {
  const d = Math.min(1, Math.max(0, sliderValue / 100));
  const totalHours = 7 + 11 * d;
  const H = Math.floor(totalHours);
  let M = Math.round(((totalHours - H) * 60) / 5) * 5;
  let adjH = H;
  if (M === 60) {
    M = 0;
    adjH += 1;
  }
  const dispH = adjH > 12 ? adjH - 12 : adjH;
  const suffix = adjH >= 12 ? 'PM' : 'AM';

  let phase = 'Morning sun';
  if (d > 0.78) phase = 'Golden evening';
  else if (d > 0.56) phase = 'Late afternoon';
  else if (d > 0.28) phase = 'Midday light';

  return {
    label: `${dispH}:${String(M).padStart(2, '0')} ${suffix}`,
    phase,
  };
}

export const SAMPLE_CONCEPTS: SampleConcept[] = [
  {
    id: 'palm-bay',
    name: 'Palm Bay (sample)',
    image: ASSETS.palmBay,
    caption: 'Oceanfront concept from guide p.14',
  },
  {
    id: 'brick-loft',
    name: 'Brick Loft (sample)',
    image: ASSETS.brickLoft,
    caption: 'Hillside loft concept from guide p.14',
  },
];
