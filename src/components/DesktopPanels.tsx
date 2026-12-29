import {
  BUILDING_NAME,
  HIGH_VIEW_THRESHOLD,
  MAX_FLOOR,
  SAMPLE_CONCEPTS,
  formatSunTime,
} from '../data/building';
import type { ScreenMode } from '../types';

const NAV_ITEMS: { mode: ScreenMode; label: string; desc: string }[] = [
  { mode: 'tower', label: 'Tower View', desc: 'Pick any of 22 floors' },
  { mode: 'plot', label: 'Empty Plot', desc: 'Before construction' },
  { mode: 'view', label: 'Balcony View', desc: 'Low vs high horizon' },
  { mode: 'flat', label: 'Open Flat', desc: 'Interactive cutaway' },
  { mode: 'bedroom', label: 'Bedroom Sun', desc: '7 AM to 6 PM light' },
];

interface MenuDrawerProps {
  open: boolean;
  mode: ScreenMode;
  floor: number;
  sunTime: number;
  isSaved: boolean;
  savedFloors: number[];
  onClose: () => void;
  onSelectMode: (mode: ScreenMode) => void;
  onToggleSave: () => void;
  onJumpFloor: (floor: number) => void;
  onRemoveFloor: (floor: number) => void;
  onClearSaved: () => void;
}

export function MenuDrawer({
  open,
  mode,
  floor,
  sunTime,
  isSaved,
  savedFloors,
  onClose,
  onSelectMode,
  onToggleSave,
  onJumpFloor,
  onRemoveFloor,
  onClearSaved,
}: MenuDrawerProps) {
  const isHigh = floor >= HIGH_VIEW_THRESHOLD;
  const { label: timeLabel, phase } = formatSunTime(sunTime);

  const modeSubtitle: Record<ScreenMode, string> = {
    tower: 'Slide vertically to preview views or tap the highlighted floor to slide out the flat.',
    plot: 'Preview the empty lakeside plot before the 22-floor sandstone tower rises.',
    view: isHigh
      ? 'High-floor wide panorama over the lake, green park and soft horizon hills.'
      : 'Lower-floor street view framed by tree canopies and neighbourhood buildings.',
    flat: 'Kitchen, living lounge and lakefront bedroom. Tap the bedroom to control sunlight.',
    bedroom: `${timeLabel} · ${phase}. Scrub the sun slider to watch natural light cross the room.`,
  };

  return (
    <aside
      className={`side-drawer left${open ? ' open' : ''}`}
      aria-label="Menu and project navigation"
      aria-hidden={!open}
    >
      <div className="drawer-top">
        <div>
          <div className="desk-eyebrow">Lakeside Residences · 22 Floors</div>
          <h2 className="desk-title">{BUILDING_NAME}</h2>
        </div>
        <button type="button" className="drawer-close" onClick={onClose} aria-label="Close menu">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <p className="desk-lead">{modeSubtitle[mode]}</p>

      <nav className="desk-nav" aria-label="Experience views">
        {NAV_ITEMS.map((item) => {
          const active = mode === item.mode;
          return (
            <button
              key={item.mode}
              type="button"
              className={`desk-nav-item${active ? ' active' : ''}`}
              onClick={() => {
                onSelectMode(item.mode);
                onClose();
              }}
            >
              <span className="desk-nav-dot" aria-hidden="true" />
              <span className="desk-nav-copy">
                <span className="desk-nav-label">{item.label}</span>
                <span className="desk-nav-desc">{item.desc}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="desk-fact-card">
        <div className="desk-fact-row">
          <span className="desk-fact-key">Selected</span>
          <span className="desk-fact-val">Floor {floor} of {MAX_FLOOR}</span>
        </div>
        <div className="desk-fact-row">
          <span className="desk-fact-key">Exposure</span>
          <span className="desk-fact-val">{isHigh ? 'Lake & Skyline' : 'Park & Street'}</span>
        </div>
        <div className="desk-fact-row">
          <span className="desk-fact-key">Sun Time</span>
          <span className="desk-fact-val">{timeLabel}</span>
        </div>
        <button
          type="button"
          className={`desk-action-btn primary${isSaved ? ' saved' : ''}`}
          onClick={onToggleSave}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill={isSaved ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <span>{isSaved ? `Floor ${floor} Saved` : `Save Floor ${floor}`}</span>
        </button>
      </div>

      {/* Saved Shortlist moved right into Menu (Controls button removed!) */}
      <div className="desk-card">
        <div className="desk-card-head">
          <span className="desk-card-title">Saved Shortlist ({savedFloors.length})</span>
          {savedFloors.length > 0 && (
            <button type="button" className="reset-link" onClick={onClearSaved}>
              Clear
            </button>
          )}
        </div>
        {savedFloors.length === 0 ? (
          <p className="desk-empty">
            Tap the heart icon to save floors here. Stored locally via localStorage.
          </p>
        ) : (
          <div className="desk-saved-grid">
            {savedFloors.map((f) => (
              <div
                key={f}
                className={`desk-saved-chip${f === floor ? ' active' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => {
                  onJumpFloor(f);
                  onClose();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onJumpFloor(f);
                    onClose();
                  }
                }}
              >
                <span>F{f}</span>
                <button
                  type="button"
                  aria-label={`Remove Floor ${f}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFloor(f);
                  }}
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="desk-card-title" style={{ marginBottom: 8 }}>More concepts from guide</div>
        <div className="drawer-concepts">
          {SAMPLE_CONCEPTS.map((item) => (
            <div key={item.id} className="more-card" title={item.caption}>
              <img src={item.image} alt={item.name} loading="lazy" />
              <span>{item.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="desk-foot">
        <span>Artist&apos;s impression.</span>
        <span className="desk-foot-sub">Saved locally · No backend</span>
      </div>
    </aside>
  );
}
