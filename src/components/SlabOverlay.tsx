import { useEffect, useState } from 'react';
import { ASSETS } from '../data/building';
import { getCustomFloorDropPath, getFloorCutawaySrc, getFloorDesign } from '../data/floors';
import { ROOM_ORDER, ROOM_SPECS } from '../data/rooms3d';
import type { RoomId } from '../types';

interface SlabOverlayProps {
  isOpen: boolean;
  floor: number;
  isNight: boolean;
  activeRoom: RoomId | null;
  onSelectRoom: (room: RoomId) => void;
  onClose: () => void;
}

export function SlabOverlay({
  isOpen,
  floor,
  isNight,
  activeRoom,
  onSelectRoom,
  onClose,
}: SlabOverlayProps) {
  const design = getFloorDesign(floor);
  const resolvedSrc = getFloorCutawaySrc(floor, isNight);
  const [src, setSrc] = useState<string>(() =>
    isNight ? resolvedSrc : (design.image ?? getCustomFloorDropPath(floor)),
  );
  const [triedFallback, setTriedFallback] = useState(false);

  useEffect(() => {
    const nextDesign = getFloorDesign(floor);
    const nextSrc = getFloorCutawaySrc(floor, isNight);
    if (isNight) {
      setSrc(nextSrc);
      setTriedFallback(true);
    } else {
      setSrc(nextDesign.image ?? getCustomFloorDropPath(floor));
      setTriedFallback(Boolean(nextDesign.image));
    }
  }, [floor, isNight]);

  const handleImgError = () => {
    if (!triedFallback) {
      setTriedFallback(true);
      setSrc(getFloorCutawaySrc(floor, isNight));
    } else if (src !== ASSETS.slab) {
      setSrc(isNight ? './assets/slab-night.png' : ASSETS.slab);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isOpen) return;
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className={`slab-showcase${isOpen ? ' open' : ''}${activeRoom ? ' with-3d' : ''}`}
      aria-hidden={!isOpen}
      onClick={handleBackdropClick}
    >
      <div
        className="slab-showcase-inner"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="slab-big-shadow" aria-hidden="true" />
        <div className="slab-canvas">
          <img
            className="slab-big-img"
            src={src}
            alt={`Floor ${floor} — ${design.theme}${isNight ? ' (Night)' : ''}`}
            decoding="async"
            onError={handleImgError}
          />

          {/* Clean invisible click zones — zero text clutter! */}
          {isOpen &&
            ROOM_ORDER.map((id) => {
              const spec = ROOM_SPECS[id];
              const isSelected = activeRoom === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`room-hotspot${isSelected ? ' selected' : ''}`}
                  style={{
                    left: `${spec.hotspot.left}%`,
                    top: `${spec.hotspot.top}%`,
                    width: `${spec.hotspot.width}%`,
                    height: `${spec.hotspot.height}%`,
                  }}
                  onClick={() => onSelectRoom(id)}
                  aria-label={`View ${spec.name}`}
                />
              );
            })}
        </div>
      </div>
    </div>
  );
}
