import type { RoomId, RoomSpec } from '../types';

export const ROOM_SPECS: Record<RoomId, RoomSpec> = {
  kitchen: {
    id: 'kitchen',
    name: 'Modular Kitchen',
    shortLabel: 'Kitchen',
    area: '185 sq ft',
    dimensions: '14′ × 13′',
    summary: 'Open waterfall marble island with oak bar stools, walnut cabinetry, recessed golden backsplash light, and built-in oven tower.',
    materials: ['Calacatta Marble', 'Warm Oak', 'Brushed Bronze', 'Stainless Appliances'],
    hotspot: { left: 10.5, top: 8, width: 23.5, height: 63 },
  },
  living: {
    id: 'living',
    name: 'Living Lounge',
    shortLabel: 'Living Room',
    area: '340 sq ft',
    dimensions: '20′ × 17′',
    summary: 'Lake-facing open lounge centered around a cream bouclé sofa, round oak coffee table, woven jute rug, tripod lamp, and framed landscape art.',
    materials: ['Bouclé Linen', 'Solid Oak', 'Woven Wool Rug', 'Warm Plaster'],
    hotspot: { left: 34.8, top: 8, width: 28.6, height: 66 },
  },
  bath: {
    id: 'bath',
    name: 'Bath & Wardrobe',
    shortLabel: 'Bath & Closet',
    area: '125 sq ft',
    dimensions: '11′ × 11′',
    summary: 'Glass walk-in shower with bronze trim beside a marble vanity counter and backlit oak wardrobe alcove with soft sensor lighting.',
    materials: ['Honed Marble', 'Clear Tempered Glass', 'Walnut Joinery', 'Warm LED Cove'],
    hotspot: { left: 63.8, top: 7, width: 17.5, height: 31 },
  },
  bedroom: {
    id: 'bedroom',
    name: 'Master Bedroom',
    shortLabel: 'Bedroom',
    area: '265 sq ft',
    dimensions: '16′ × 16′',
    summary: 'Calm lakefront suite with upholstered king bed, olive knit throw, walnut nightstands, glowing lamps, and floor-to-ceiling bronze glass.',
    materials: ['Sand Linen', 'Olive Wool', 'Oak Flooring', 'Bronze Glazing'],
    hotspot: { left: 65.5, top: 31, width: 24.5, height: 43 },
  },
  balcony: {
    id: 'balcony',
    name: 'Lakefront Balcony',
    shortLabel: 'Balcony',
    area: '160 sq ft',
    dimensions: '42′ × 4′',
    summary: 'Continuous panoramic sandstone deck stretching across the entire apartment width with clear glass balustrade and potted olive planters.',
    materials: ['Light Sandstone', 'Tempered Glass', 'Slim Bronze Rail', 'Ceramic Planters'],
    hotspot: { left: 2.5, top: 74, width: 95, height: 22 },
  },
};

export const ROOM_ORDER: RoomId[] = ['kitchen', 'living', 'bedroom', 'bath', 'balcony'];
