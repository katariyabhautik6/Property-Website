import { useCallback, useEffect, useState } from 'react';
import type { FloorBooking, PaymentPlan } from '../types';

const BOOKINGS_STORAGE_KEY = 'oriel26_floor_bookings_v1';

export interface CreateBookingInput {
  floor: number;
  buyerName: string;
  phone: string;
  email: string;
  visitDate: string;
  plan: PaymentPlan;
  notes: string;
}

function loadBookings(): FloorBooking[] {
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (b): b is FloorBooking =>
        b &&
        typeof b.floor === 'number' &&
        typeof b.buyerName === 'string' &&
        typeof b.id === 'string',
    );
  } catch {
    return [];
  }
}

export function formatIndicativePrice(floor: number): string {
  // Demo indicative price scaled smoothly by floor height
  const baseCr = floor === 22 ? 5.4 : 2.15 + (floor - 1) * 0.135;
  return `₹${baseCr.toFixed(2)} Cr`;
}

export function useFloorBookings() {
  const [bookings, setBookings] = useState<FloorBooking[]>(loadBookings);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [bookings]);

  const getFloorBooking = useCallback(
    (floor: number) => bookings.find((b) => b.floor === floor),
    [bookings],
  );

  const isFloorBooked = useCallback(
    (floor: number) => bookings.some((b) => b.floor === floor),
    [bookings],
  );

  const bookFloor = useCallback((input: CreateBookingInput): FloorBooking | null => {
    let created: FloorBooking | null = null;
    setBookings((prev) => {
      if (prev.some((b) => b.floor === input.floor)) return prev;
      const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
      created = {
        id: `ORL-F${String(input.floor).padStart(2, '0')}-${suffix}`,
        floor: input.floor,
        buyerName: input.buyerName.trim(),
        phone: input.phone.trim(),
        email: input.email.trim(),
        visitDate: input.visitDate,
        plan: input.plan,
        notes: input.notes.trim(),
        createdAt: new Date().toISOString(),
        status: 'Reserved',
      };
      return [created, ...prev].sort((a, b) => b.floor - a.floor);
    });
    return created;
  }, []);

  const cancelBooking = useCallback((floor: number) => {
    setBookings((prev) => prev.filter((b) => b.floor !== floor));
  }, []);

  return {
    bookings,
    bookedFloors: bookings.map((b) => b.floor),
    getFloorBooking,
    isFloorBooked,
    bookFloor,
    cancelBooking,
  };
}
