export type ScreenMode = 'tower' | 'plot' | 'view' | 'flat' | 'bedroom';

export type RoomId = 'kitchen' | 'living' | 'bath' | 'bedroom' | 'balcony';

export interface VisitedScreens {
  tower: boolean;
  plot: boolean;
  view: boolean;
  flat: boolean;
  bedroom: boolean;
}

export interface BuildingState {
  floor: number;
  sunTime: number;
  savedFloors: number[];
  plotMode: boolean;
  visited: VisitedScreens;
}

export interface SampleConcept {
  id: string;
  name: string;
  image: string;
  caption: string;
}

export type PaymentPlan = '20:80 Flexi' | 'Construction Linked' | 'Full Payment';

export interface FloorBooking {
  id: string;
  floor: number;
  buyerName: string;
  phone: string;
  email: string;
  visitDate: string;
  plan: PaymentPlan;
  notes: string;
  createdAt: string;
  status: 'Reserved';
}

export interface RoomSpec {
  id: RoomId;
  name: string;
  shortLabel: string;
  area: string;
  dimensions: string;
  summary: string;
  materials: string[];
  hotspot: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
}
