import { useState } from 'react';
import { ASSETS, FLOOR_BANDS, MAX_FLOOR, MIN_FLOOR, getFloorBand } from '../data/building';
import type { ScreenMode } from '../types';

interface TowerStageProps {
  mode: ScreenMode;
  floor: number;
  isNight: boolean;
  bookedFloors: number[];
  onSelectFloor: (floor: number) => void;
  onOpenFloor: (floor: number) => void;
  onCloseFlat: () => void;
}

const FLOORS_DESC = Array.from({ length: MAX_FLOOR - MIN_FLOOR + 1 }, (_, i) => MAX_FLOOR - i);

export function TowerStage({
  mode,
  floor,
  isNight,
  bookedFloors,
  onSelectFloor,
  onOpenFloor,
  onCloseFlat,
}: TowerStageProps) {
  const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);

  const activeFloor = hoveredFloor ?? floor;
  const [topPct, botPct] = getFloorBand(activeFloor);
  const heightPct = botPct - topPct;
  const showTowerControls = mode === 'tower';
  const isHoveredBooked = hoveredFloor !== null && bookedFloors.includes(hoveredFloor);

  return (
    <>
      <img
        className={`layer tower-layer tower-facade-clip${mode === 'plot' ? ' plot-hidden' : ''}${isNight && mode !== 'plot' ? ' night-hidden' : ''}`}
        src={ASSETS.tower}
        alt="ORIEL 26 residential tower"
        decoding="async"
        fetchPriority="high"
      />
      <img
        className={`layer tower-night-layer tower-facade-clip${isNight && mode !== 'plot' ? ' on' : ''}`}
        src={ASSETS.towerNight}
        alt=""
        aria-hidden="true"
        decoding="async"
      />
      <div
        className={`tower-ground-ao${mode === 'tower' ? ' on' : ''}${isNight ? ' night' : ''}`}
        aria-hidden="true"
      />
      <img
        className={`layer plot-layer feather-sides${mode === 'plot' ? ' on' : ''}${isNight ? ' night-dim' : ''}`}
        src={ASSETS.plot}
        alt="Empty building plot before construction"
        decoding="async"
      />
      <div
        className={`tower-dim${mode === 'flat' ? ' on' : ''}`}
        onClick={mode === 'flat' ? onCloseFlat : undefined}
        aria-hidden="true"
      />

      {/* Glowing yellow highlight frame follows hovered/active floor */}
      <div
        className={`floor-frame${showTowerControls ? ' pulse' : ' hidden'}`}
        style={{
          top: `${topPct}%`,
          height: `${heightPct}%`,
        }}
        aria-hidden="true"
      >
        {showTowerControls && hoveredFloor !== null && (
          <span className={`floor-hover-tag${isHoveredBooked ? ' booked' : ''}`}>
            Floor {hoveredFloor} &middot; {isHoveredBooked ? 'Booked' : 'Click to open'}
          </span>
        )}
      </div>

      {/* Subtle emerald indicator dots marking reserved floors */}
      {showTowerControls &&
        bookedFloors.map((bf) => {
          const [t, b] = FLOOR_BANDS[bf] ?? FLOOR_BANDS[19];
          return (
            <span
              key={bf}
              className="floor-booked-dot"
              style={{ top: `${(t + b) / 2}%` }}
              title={`Floor ${bf} — Booked`}
              aria-hidden="true"
            />
          );
        })}

      {/* Direct mouse hover & click zones for ALL 22 real floors! */}
      {showTowerControls && (
        <div
          className="floor-hit-stack"
          onMouseLeave={() => setHoveredFloor(null)}
          aria-label="Choose a floor directly on the building"
        >
          {FLOORS_DESC.map((f) => {
            const [t, b] = FLOOR_BANDS[f];
            return (
              <button
                key={f}
                type="button"
                className="floor-hit-row"
                style={{
                  top: `${t}%`,
                  height: `${b - t}%`,
                }}
                onMouseEnter={() => {
                  setHoveredFloor(f);
                  onSelectFloor(f);
                }}
                onFocus={() => {
                  setHoveredFloor(f);
                  onSelectFloor(f);
                }}
                onClick={() => onOpenFloor(f)}
                aria-label={`Open Floor ${f}`}
              />
            );
          })}
        </div>
      )}
    </>
  );
}
