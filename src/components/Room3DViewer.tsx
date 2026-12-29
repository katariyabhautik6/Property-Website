import { useState, type MouseEvent } from 'react';
import { ASSETS, HIGH_VIEW_THRESHOLD } from '../data/building';
import { ROOM_ORDER, ROOM_SPECS } from '../data/rooms3d';
import type { RoomId } from '../types';

interface Room3DViewerProps {
  roomId: RoomId | null;
  floor: number;
  onSelectRoom: (room: RoomId) => void;
  onClose: () => void;
  onOpenBedroomSun: () => void;
  onOpenBalconyView: () => void;
}

export function Room3DViewer({
  roomId,
  floor,
  onSelectRoom,
  onClose,
  onOpenBedroomSun,
  onOpenBalconyView,
}: Room3DViewerProps) {
  const [bedEvening, setBedEvening] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, scale: 1 });

  if (!roomId) return null;
  const spec = ROOM_SPECS[roomId];

  // Choose genuine high-resolution photographic image for each room
  const photoSrc =
    roomId === 'kitchen'
      ? ASSETS.roomKitchen
      : roomId === 'living'
        ? ASSETS.roomLiving
        : roomId === 'bath'
          ? ASSETS.roomBath
          : roomId === 'bedroom'
            ? bedEvening
              ? ASSETS.bedroomEvening
              : ASSETS.bedroomMorning
            : floor >= HIGH_VIEW_THRESHOLD
              ? ASSETS.view19
              : ASSETS.view3;

  const isPortraitPhoto = roomId === 'bedroom' || roomId === 'balcony';

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * 8,
      ry: px * 10,
      scale: 1.04,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, scale: 1 });
  };

  return (
    <aside className="viewer3d-panel open" aria-label={`${spec.name} preview`}>
      <div className="drawer-top">
        <div>
          <div className="desk-eyebrow">Floor {floor}</div>
          <h2 className="drawer-title">{spec.name}</h2>
        </div>
        <button type="button" className="drawer-close" onClick={onClose} aria-label="Close room view">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Quick room switcher pills */}
      <div className="v3d-tabs">
        {ROOM_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className={id === roomId ? 'active' : ''}
            onClick={() => onSelectRoom(id)}
          >
            {ROOM_SPECS[id].shortLabel}
          </button>
        ))}
      </div>

      {/* Real High-Res Photo with subtle tactile mouse-tilt parallax */}
      <div
        className={`real-photo-frame${isPortraitPhoto ? ' portrait' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <img
          src={photoSrc}
          alt={`${spec.name} real interior view`}
          className="real-photo-img"
          style={{
            transform: `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${tilt.scale})`,
          }}
        />
        {roomId === 'bedroom' && (
          <div className="bed-light-switch">
            <button
              type="button"
              className={!bedEvening ? 'active' : ''}
              onClick={() => setBedEvening(false)}
            >
              7 AM
            </button>
            <button
              type="button"
              className={bedEvening ? 'active' : ''}
              onClick={() => setBedEvening(true)}
            >
              6 PM
            </button>
          </div>
        )}
      </div>

      <p className="v3d-desc">{spec.summary}</p>

      <div className="desk-fact-card" style={{ padding: 13, gap: 8 }}>
        <div className="desk-fact-row">
          <span className="desk-fact-key">Carpet Area</span>
          <span className="desk-fact-val">{spec.area}</span>
        </div>
        <div className="desk-fact-row" style={{ borderBottom: 0, paddingBottom: 0 }}>
          <span className="desk-fact-key">Dimensions</span>
          <span className="desk-fact-val">{spec.dimensions}</span>
        </div>
      </div>

      <div className="v3d-mats">
        {spec.materials.map((m) => (
          <span key={m} className="v3d-mat-chip">
            {m}
          </span>
        ))}
      </div>

      {roomId === 'bedroom' && (
        <button type="button" className="desk-action-btn accent" onClick={onOpenBedroomSun}>
          Open Full-Screen Sunlight &rarr;
        </button>
      )}
      {roomId === 'balcony' && (
        <button type="button" className="desk-action-btn accent" onClick={onOpenBalconyView}>
          Open Full-Screen Balcony View &rarr;
        </button>
      )}
    </aside>
  );
}
