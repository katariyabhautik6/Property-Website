import type { ScreenMode } from '../types';

interface CommandDockProps {
  visible: boolean;
  mode: ScreenMode;
  isCurrentBooked: boolean;
  bookedCount: number;
  menuOpen: boolean;
  savedCount: number;
  onSelectMode: (mode: ScreenMode) => void;
  onToggleMenu: () => void;
  onOpenBooking: () => void;
  onScrollGallery: () => void;
}

export function CommandDock({
  visible,
  mode,
  isCurrentBooked,
  bookedCount,
  menuOpen,
  savedCount,
  onSelectMode,
  onToggleMenu,
  onOpenBooking,
  onScrollGallery,
}: CommandDockProps) {
  return (
    <nav
      className={`cmd-dock${visible ? ' on' : ''}`}
      aria-label="Primary navigation dock"
      aria-hidden={!visible}
    >
      <div className="cmd-dock-group">
        <button
          type="button"
          className={`cmd-item${mode === 'tower' ? ' active' : ''}`}
          onClick={() => onSelectMode('tower')}
          aria-pressed={mode === 'tower'}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="6" y="3" width="12" height="18" rx="1.5" />
            <path d="M9 7h6M9 11h6M9 15h6M10 21v-3h4v3" />
          </svg>
          <span>Tower</span>
        </button>

        <button
          type="button"
          className={`cmd-item${mode === 'plot' ? ' active' : ''}`}
          onClick={() => onSelectMode(mode === 'plot' ? 'tower' : 'plot')}
          aria-pressed={mode === 'plot'}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="12 3 21 8 12 13 3 8 12 3" />
            <path d="M3 13l9 5 9-5" />
          </svg>
          <span>Plot</span>
        </button>

        <button
          type="button"
          className={`cmd-item${mode === 'view' ? ' active' : ''}`}
          onClick={() => onSelectMode('view')}
          aria-pressed={mode === 'view'}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z" />
            <circle cx="12" cy="12" r="2.8" />
          </svg>
          <span>Balcony</span>
        </button>

        <button
          type="button"
          className={`cmd-item${mode === 'bedroom' ? ' active' : ''}`}
          onClick={() => onSelectMode('bedroom')}
          aria-pressed={mode === 'bedroom'}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
          <span>Sun</span>
        </button>
      </div>

      <span className="cmd-divider" aria-hidden="true" />

      <div className="cmd-dock-group">
        <button
          type="button"
          className={`cmd-item${menuOpen ? ' active' : ''}`}
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-label="Open menu and saved floors"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
            <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
            <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
            <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" />
          </svg>
          <span>Menu</span>
          {savedCount > 0 && <span className="cmd-dot">{savedCount}</span>}
        </button>

        <button
          type="button"
          className={`cmd-cta${isCurrentBooked ? ' booked' : ''}`}
          onClick={onOpenBooking}
        >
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
            {isCurrentBooked ? (
              <path d="M20 6L9 17l-5-5" />
            ) : (
              <path d="M12 5v14M5 12h14" />
            )}
          </svg>
          <span>{isCurrentBooked ? 'Booked' : 'Book'}</span>
          {bookedCount > 0 && <span className="cmd-cta-count">{bookedCount}</span>}
        </button>

        <button
          type="button"
          className="cmd-scroll-btn"
          onClick={onScrollGallery}
          aria-label="Scroll down to gallery"
          title="Explore gallery"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
