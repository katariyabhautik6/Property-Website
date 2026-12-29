import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BUILDING_NAME } from '../data/building';
import { ALL_FLOOR_ITEMS } from '../data/floorCatalog';
import { formatIndicativePrice, type CreateBookingInput } from '../hooks/useFloorBookings';
import type { FloorBooking, PaymentPlan } from '../types';

interface BookingModalProps {
  open: boolean;
  initialFloor: number;
  bookings: FloorBooking[];
  onClose: () => void;
  onBookFloor: (input: CreateBookingInput) => FloorBooking | null;
  onCancelBooking: (floor: number) => void;
  onOpenFloor: (floor: number) => void;
}

const PAYMENT_PLANS: PaymentPlan[] = ['20:80 Flexi', 'Construction Linked', 'Full Payment'];

function getDefaultVisitDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

export function BookingModal({
  open,
  initialFloor,
  bookings,
  onClose,
  onBookFloor,
  onCancelBooking,
  onOpenFloor,
}: BookingModalProps) {
  const [tab, setTab] = useState<'book' | 'list'>('book');
  const [selectedFloor, setSelectedFloor] = useState(initialFloor);
  const [buyerName, setBuyerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [visitDate, setVisitDate] = useState(getDefaultVisitDate);
  const [plan, setPlan] = useState<PaymentPlan>('20:80 Flexi');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<FloorBooking | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedFloor(initialFloor);
      setError(null);
      setConfirmed(null);
      setTab('book');
    }
  }, [initialFloor, open]);

  const floorMeta = useMemo(
    () => ALL_FLOOR_ITEMS.find((item) => item.floor === selectedFloor) ?? ALL_FLOOR_ITEMS[0],
    [selectedFloor],
  );

  const existingBooking = useMemo(
    () => bookings.find((b) => b.floor === selectedFloor),
    [bookings, selectedFloor],
  );

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (existingBooking) {
      setError(`Floor ${selectedFloor} is already reserved.`);
      return;
    }
    if (buyerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 8) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    const created = onBookFloor({
      floor: selectedFloor,
      buyerName,
      phone,
      email,
      visitDate,
      plan,
      notes,
    });
    if (created) {
      setConfirmed(created);
      setBuyerName('');
      setPhone('');
      setEmail('');
      setNotes('');
    }
  };

  return (
    <div
      className="booking-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="booking-modal">
        <div className="booking-head">
          <div>
            <span className="booking-eyebrow">{BUILDING_NAME} · RESIDENCE RESERVATION</span>
            <h2 id="booking-modal-title">Book Your Floor</h2>
          </div>
          <button
            type="button"
            className="booking-close"
            onClick={onClose}
            aria-label="Close booking dialog"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="booking-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'book'}
            className={`booking-tab${tab === 'book' ? ' active' : ''}`}
            onClick={() => {
              setTab('book');
              setConfirmed(null);
              setError(null);
            }}
          >
            Reserve Floor
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'list'}
            className={`booking-tab${tab === 'list' ? ' active' : ''}`}
            onClick={() => setTab('list')}
          >
            My Bookings
            {bookings.length > 0 && <span className="booking-tab-badge">{bookings.length}</span>}
          </button>
        </div>

        {tab === 'book' ? (
          confirmed ? (
            <div className="booking-success">
              <div className="booking-success-icon" aria-hidden="true">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <h3>Floor {confirmed.floor} Reserved!</h3>
              <p>
                Saved locally in your browser (demo UI — no backend charge). Reference ID:
                <strong className="booking-ref"> {confirmed.id}</strong>
              </p>

              <div className="booking-summary-box">
                <div>
                  <span>Residence</span>
                  <strong>
                    Floor {confirmed.floor} &middot; {floorMeta.theme}
                  </strong>
                </div>
                <div>
                  <span>Buyer</span>
                  <strong>{confirmed.buyerName}</strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>{confirmed.phone}</strong>
                </div>
                <div>
                  <span>Payment Plan</span>
                  <strong>{confirmed.plan}</strong>
                </div>
                <div>
                  <span>Visit Date</span>
                  <strong>{confirmed.visitDate || 'Flexible'}</strong>
                </div>
                <div>
                  <span>Indicative Price</span>
                  <strong>{formatIndicativePrice(confirmed.floor)}</strong>
                </div>
              </div>

              <div className="booking-success-actions">
                <button
                  type="button"
                  className="ed-secondary-btn"
                  onClick={() => setTab('list')}
                >
                  View My Bookings
                </button>
                <button type="button" className="ed-primary-btn" onClick={onClose}>
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="booking-body">
              <div className="booking-field">
                <label htmlFor="booking-floor-select">Select Floor</label>
                <select
                  id="booking-floor-select"
                  value={selectedFloor}
                  onChange={(e) => {
                    setSelectedFloor(Number(e.target.value));
                    setError(null);
                  }}
                >
                  {ALL_FLOOR_ITEMS.map((item) => {
                    const taken = bookings.some((b) => b.floor === item.floor);
                    return (
                      <option key={item.floor} value={item.floor}>
                        Floor {item.floor} — {item.theme} ({item.typology}){' '}
                        {taken ? '• BOOKED' : '• Available'}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="booking-floor-card">
                <div className="booking-floor-top">
                  <div>
                    <strong>
                      Floor {floorMeta.floor} &middot; {floorMeta.theme}
                    </strong>
                    <span>
                      {floorMeta.typology} &middot; {floorMeta.areaSqFt.toLocaleString()} sq ft
                    </span>
                  </div>
                  <span
                    className={`booking-status-pill${existingBooking ? ' booked' : ' avail'}`}
                  >
                    {existingBooking ? 'Booked' : 'Available'}
                  </span>
                </div>
                <div className="booking-floor-meta">
                  <span>{floorMeta.bedrooms}</span>
                  <span>{floorMeta.exposure}</span>
                  <strong>{formatIndicativePrice(floorMeta.floor)}*</strong>
                </div>
              </div>

              {existingBooking ? (
                <div className="booking-existing">
                  <p>
                    This floor is currently reserved under{' '}
                    <strong>{existingBooking.buyerName}</strong> (Ref:{' '}
                    <code>{existingBooking.id}</code>, {existingBooking.plan}).
                  </p>
                  <div className="booking-existing-actions">
                    <button
                      type="button"
                      className="ed-secondary-btn"
                      onClick={() => {
                        onClose();
                        onOpenFloor(existingBooking.floor);
                      }}
                    >
                      Inspect Floor {existingBooking.floor}
                    </button>
                    <button
                      type="button"
                      className="booking-cancel-btn"
                      onClick={() => onCancelBooking(existingBooking.floor)}
                    >
                      Cancel Booking
                    </button>
                  </div>
                </div>
              ) : (
                <form className="booking-form" onSubmit={handleSubmit} noValidate>
                  <div className="booking-row-2">
                    <div className="booking-field">
                      <label htmlFor="booking-name">Full Name *</label>
                      <input
                        id="booking-name"
                        type="text"
                        placeholder="e.g. Aarav Mehta"
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="booking-field">
                      <label htmlFor="booking-phone">Phone Number *</label>
                      <input
                        id="booking-phone"
                        type="tel"
                        placeholder="e.g. +91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="booking-row-2">
                    <div className="booking-field">
                      <label htmlFor="booking-email">Email (Optional)</label>
                      <input
                        id="booking-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div className="booking-field">
                      <label htmlFor="booking-date">Preferred Visit Date</label>
                      <input
                        id="booking-date"
                        type="date"
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="booking-field">
                    <span>Payment Plan</span>
                    <div className="booking-plans">
                      {PAYMENT_PLANS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          className={`booking-plan-pill${plan === p ? ' active' : ''}`}
                          onClick={() => setPlan(p)}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="booking-field">
                    <label htmlFor="booking-notes">Notes (Optional)</label>
                    <input
                      id="booking-notes"
                      type="text"
                      placeholder="Parking preference, interior request, etc."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>

                  {error && <div className="booking-error">{error}</div>}

                  <button type="submit" className="booking-submit-btn">
                    Confirm Floor {selectedFloor} Booking
                  </button>
                  <p className="booking-disclaimer">
                    *Indicative demo pricing. Bookings are saved locally in browser storage only (no
                    payment or backend).
                  </p>
                </form>
              )}
            </div>
          )
        ) : (
          <div className="booking-list">
            {bookings.length === 0 ? (
              <div className="booking-empty">
                <p>No floors booked yet.</p>
                <button
                  type="button"
                  className="ed-primary-btn"
                  onClick={() => setTab('book')}
                >
                  Book a Floor
                </button>
              </div>
            ) : (
              bookings.map((b) => {
                const meta = ALL_FLOOR_ITEMS.find((i) => i.floor === b.floor);
                return (
                  <div key={b.id} className="booking-list-card">
                    <div className="booking-list-top">
                      <div>
                        <span className="booking-list-ref">{b.id}</span>
                        <h3>
                          Floor {b.floor} &middot; {meta?.theme ?? `Residence ${b.floor}`}
                        </h3>
                      </div>
                      <span className="booking-status-pill booked">Reserved</span>
                    </div>
                    <div className="booking-list-meta">
                      <span>{b.buyerName}</span>
                      <span>{b.phone}</span>
                      <span>{b.plan}</span>
                      <span>Visit: {b.visitDate || 'Flexible'}</span>
                    </div>
                    <div className="booking-list-actions">
                      <button
                        type="button"
                        className="ed-secondary-btn"
                        onClick={() => {
                          onClose();
                          onOpenFloor(b.floor);
                        }}
                      >
                        Open Floor {b.floor}
                      </button>
                      <button
                        type="button"
                        className="booking-cancel-btn"
                        onClick={() => onCancelBooking(b.floor)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
