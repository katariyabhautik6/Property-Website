import { ASSETS, HIGH_VIEW_THRESHOLD, MAX_FLOOR, MIN_FLOOR } from './building';
import { FLOOR_THEMES, UNIQUE_FLOOR_IMAGES } from './floors';
import type { RoomId, ScreenMode } from '../types';

export type FloorBandFilter = 'all' | 'high' | 'mid' | 'low' | 'unique' | 'saved';

export interface FloorCatalogItem {
  floor: number;
  theme: string;
  band: 'high' | 'mid' | 'low';
  typology: string;
  bedrooms: string;
  areaSqFt: number;
  balconySqFt: number;
  elevationFt: number;
  ceilingFt: string;
  exposure: string;
  facing: string;
  possession: string;
  highlight: string;
  previewImage: string;
  previewKind: 'cutaway' | 'interior' | 'view';
  previewNote: string;
  hasUniqueCutaway: boolean;
}

export interface GalleryCardItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
  action: { type: 'mode'; mode: ScreenMode; floor?: number; sunTime?: number } | { type: 'room'; room: RoomId; floor: number };
  span?: 'wide' | 'tall' | 'normal';
}

const FLOOR_HIGHLIGHTS: Record<number, string> = {
  22: 'Full-floor crown sanctuary with double-height living gallery, wraparound sunset deck, and uninterrupted 180° lake horizon.',
  21: 'Elevated sky residence framed by floor-to-ceiling bronze glazing, bespoke stone bar, and commanding skyline vistas.',
  20: 'Coastal-inspired penthouse suite featuring breezy linen textures, soft sand oak floors, and sweeping open-water views.',
  19: 'ORIEL 26 flagship residence pairing calacatta marble island, bouclé living lounge, and panoramic lakeside balcony.',
  18: 'Warm walnut joinery, smoked bronze lighting, and a quiet library corner overlooking the sunset bend of the lake.',
  17: 'Champagne-toned luxury suite with backlit dressing lounge, champagne travertine counters, and broad sunset terrace.',
  16: 'Calm teak retreat tuned for quiet evening unwinding with acoustic glazing and serene water reflection lines.',
  15: 'Milanese marble residence blending gallery-grade proportions, minimalist cabinetry, and crisp high-altitude light.',
  14: 'Light-filled conservatory layout designed around indoor olive planters, deep window seats, and breezy cross-ventilation.',
  13: 'Rich mocha plaster walls paired with brushed brass hardware, moody dining cove, and elevated cityline framing.',
  12: 'Airy coastal-breeze suite centered between treetop horizon and high sky, optimized for balanced daylight all day.',
  11: 'Honed travertine interiors with continuous sandstone deck and clear sightlines past the distant park canopy.',
  10: 'Generous family floorplate featuring an open social kitchen, kid-safe laminated glass rail, and dual shaded niches.',
  9: 'Warm desert sandstone spa ambiance with walk-in rain shower, earthy textures, and golden late-afternoon sun.',
  8: 'Refined midnight-navy executive residence featuring a calm lake-view study nook and tailored bronze cabinetry.',
  7: 'Soft blush Parisian detailing with fluted glass dividers, warm brass sconces, and framed green tree-canopy views.',
  6: 'Contemporary charcoal loft atmosphere contrasting matte steel accents against sunlit oak planks and tall glazing.',
  5: 'Mediterranean terracotta palette with textured lime walls, arched accents, and warm indoor-outdoor balcony flow.',
  4: 'Emerald Art Deco residence bringing fluted wood paneling, deep jewel tones, and shaded garden-side tranquility.',
  3: 'Scandinavian birch finishes bathed in gentle morning light, with lush treetop views directly beyond the handrail.',
  2: 'Restrained Japandi minimalism with low timber silhouettes, sliding oak screens, and calming courtyard greenery.',
  1: 'Private garden-level residence opening right onto lush park canopy paths with effortless indoor-outdoor living.',
};

const SHARED_PREVIEWS: ReadonlyArray<{ image: string; kind: 'interior' | 'view'; note: string }> = [
  { image: ASSETS.roomLiving, kind: 'interior', note: 'Sample Living Lounge' },
  { image: ASSETS.view19Wide, kind: 'view', note: 'High Horizon Preview' },
  { image: ASSETS.roomKitchen, kind: 'interior', note: 'Sample Modular Kitchen' },
  { image: ASSETS.bedroomMorning, kind: 'interior', note: 'Morning Sun Preview' },
  { image: ASSETS.roomBath, kind: 'interior', note: 'Sample Bath & Wardrobe' },
  { image: ASSETS.bedroomEvening, kind: 'interior', note: 'Evening Light Preview' },
  { image: ASSETS.view3Wide, kind: 'view', note: 'Low Canopy Preview' },
];

function buildFloorItem(floor: number): FloorCatalogItem {
  const uniqueCutaway = UNIQUE_FLOOR_IMAGES[floor] ?? null;
  const band: 'high' | 'mid' | 'low' =
    floor >= 15 ? 'high' : floor >= 8 ? 'mid' : 'low';

  let typology = '2 BHK Garden Residence';
  let bedrooms = '2 Bed · 2 Bath';
  let areaSqFt = 1075 + (floor - 1) * 18;
  let balconySqFt = 160;
  let ceilingFt = '10.5 ft';

  if (floor === 22) {
    typology = '4 BHK Crown Penthouse';
    bedrooms = '4 Bed · 4.5 Bath';
    areaSqFt = 2150;
    balconySqFt = 340;
    ceilingFt = '12.5 ft';
  } else if (floor >= 19) {
    typology = '3 BHK Signature Penthouse';
    bedrooms = '3 Bed · 3.5 Bath';
    areaSqFt = 1680 + (floor - 19) * 85;
    balconySqFt = 240;
    ceilingFt = '11.8 ft';
  } else if (floor >= HIGH_VIEW_THRESHOLD) {
    typology = '3 BHK Sky Residence';
    bedrooms = '3 Bed · 3 Bath';
    areaSqFt = 1360 + (floor - HIGH_VIEW_THRESHOLD) * 32;
    balconySqFt = 195;
    ceilingFt = '11.2 ft';
  } else if (floor >= 6) {
    typology = '3 BHK Lake Residence';
    bedrooms = '3 Bed · 2.5 Bath';
    areaSqFt = 1220 + (floor - 6) * 24;
    balconySqFt = 175;
    ceilingFt = '10.8 ft';
  }

  const exposure =
    floor >= 15
      ? 'Panoramic Lake & Sky'
      : floor >= 8
        ? 'Lake & Cityline'
        : 'Canopy & Park Lakefront';

  const elevationFt = Math.round(14 + (floor - 1) * 11);

  const shared =
    floor <= 7
      ? SHARED_PREVIEWS[(floor + 2) % SHARED_PREVIEWS.length]
      : SHARED_PREVIEWS[(floor * 3) % SHARED_PREVIEWS.length];

  return {
    floor,
    theme: FLOOR_THEMES[floor] ?? `Floor ${floor} Residence`,
    band,
    typology,
    bedrooms,
    areaSqFt,
    balconySqFt,
    elevationFt,
    ceilingFt,
    exposure,
    facing: 'West-Facing Lakefront',
    possession: 'Q4 2027',
    highlight:
      FLOOR_HIGHLIGHTS[floor] ??
      'Thoughtfully proportioned lakeside residence with continuous glass balcony and generous daylight.',
    previewImage: uniqueCutaway ?? shared.image,
    previewKind: uniqueCutaway ? 'cutaway' : shared.kind,
    previewNote: uniqueCutaway ? `Unique Cutaway · F${floor}` : shared.note,
    hasUniqueCutaway: Boolean(uniqueCutaway),
  };
}

/** Ordered Floor 22 down to Floor 1 matching tower vertical orientation */
export const ALL_FLOOR_ITEMS: FloorCatalogItem[] = Array.from(
  { length: MAX_FLOOR - MIN_FLOOR + 1 },
  (_, idx) => buildFloorItem(MAX_FLOOR - idx),
);

export const GALLERY_ITEMS: GalleryCardItem[] = [
  {
    id: 'living',
    title: 'Living Lounge',
    subtitle: '340 sq ft · Lake-facing bouclé suite',
    tag: 'Interior',
    image: ASSETS.roomLiving,
    action: { type: 'room', room: 'living', floor: 19 },
  },
  {
    id: 'kitchen',
    title: 'Modular Kitchen',
    subtitle: '185 sq ft · Calacatta waterfall island',
    tag: 'Interior',
    image: ASSETS.roomKitchen,
    action: { type: 'room', room: 'kitchen', floor: 19 },
  },
  {
    id: 'bath',
    title: 'Bath & Wardrobe',
    subtitle: '125 sq ft · Honed marble & sensor cove LEDs',
    tag: 'Interior',
    image: ASSETS.roomBath,
    action: { type: 'room', room: 'bath', floor: 19 },
  },
  {
    id: 'view-high',
    title: 'High Horizon · F19',
    subtitle: 'Unobstructed lake & skyline deck',
    tag: 'Balcony View',
    image: ASSETS.view19Wide,
    action: { type: 'mode', mode: 'view', floor: 19 },
    span: 'wide',
  },
  {
    id: 'bed-morning',
    title: 'Morning Sun · 7:00 AM',
    subtitle: 'Soft east-bounce light across oak flooring',
    tag: 'Bedroom Sun',
    image: ASSETS.bedroomMorningWide,
    action: { type: 'mode', mode: 'bedroom', floor: 19, sunTime: 0 },
  },
  {
    id: 'bed-evening',
    title: 'Golden Hour · 6:00 PM',
    subtitle: 'Warm west sunset glow over the lake',
    tag: 'Bedroom Sun',
    image: ASSETS.bedroomEveningWide,
    action: { type: 'mode', mode: 'bedroom', floor: 19, sunTime: 100 },
  },
  {
    id: 'view-low',
    title: 'Park Canopy · F3',
    subtitle: 'Calm treetop level above green gardens',
    tag: 'Balcony View',
    image: ASSETS.view3Wide,
    action: { type: 'mode', mode: 'view', floor: 3 },
    span: 'wide',
  },
];
