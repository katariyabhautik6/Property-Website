import { BUILDING_NAME } from '../data/building';
import type { ScreenMode } from '../types';

interface SiteFooterProps {
  savedCount: number;
  bookedCount: number;
  onJumpTop: () => void;
  onOpenBooking: () => void;
  onSelectMode: (mode: ScreenMode) => void;
  onOpenFloor: (floor: number) => void;
}

export function SiteFooter({
  savedCount,
  bookedCount,
  onJumpTop,
  onOpenBooking,
  onSelectMode,
  onOpenFloor,
}: SiteFooterProps) {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="ed-container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <div className="footer-brand">{BUILDING_NAME}</div>
            <p className="footer-about">
              22 floors of calm west-facing lakeside living framed by sandstone balconies, green
              park gardens, and natural light from 7 AM to 6 PM.
            </p>
            <span className="footer-note">
              Interactive UI &middot; {bookedCount} booked &middot; {savedCount} saved locally
            </span>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li>
                <button type="button" onClick={onJumpTop}>
                  Interactive Tower
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenBooking}>
                  Book a Floor
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection('gallery')}>
                  Interior Gallery
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection('concepts')}>
                  Concept Studies
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectMode('view')}>
                  Balcony View
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectMode('bedroom')}>
                  Bedroom Sunlight
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectMode('plot')}>
                  Empty Plot
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Featured Cutaways</h4>
            <ul>
              <li>
                <button type="button" onClick={() => onOpenFloor(20)}>
                  Floor 20 · Coastal Sky
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenFloor(19)}>
                  Floor 19 · Signature ORIEL
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenFloor(5)}>
                  Floor 5 · Terracotta
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenFloor(1)}>
                  Floor 1 · Garden Courtyard
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Experience Gallery</h4>
            <address className="footer-address">
              Lakeside Promenade, West Wing
              <br />
              Daily Preview · 9:00 AM – 7:00 PM
              <br />
              <span>hello@oriel26.example</span>
              <br />
              <span>+91 00000 26026 (Demo)</span>
            </address>
            <button type="button" className="footer-top-btn" onClick={onJumpTop}>
              <span>Back to Top</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 {BUILDING_NAME} Residences. All rights reserved.</span>
          <span>Artist&apos;s impression. Floor details shown for interactive preview.</span>
        </div>
      </div>
    </footer>
  );
}
