import { MAX_FLOOR, MIN_FLOOR } from '../data/building';

interface FloorSliderProps {
  visible: boolean;
  floor: number;
  isSaved: boolean;
  onChangeFloor: (floor: number) => void;
  onToggleSave: () => void;
}

export function FloorSlider({
  visible,
  floor,
  isSaved,
  onChangeFloor,
  onToggleSave,
}: FloorSliderProps) {
  return (
    <>
      <div className={`pill floor-chip${visible ? '' : ' hidden'}`}>
        <span>Floor {floor}</span>
        <button
          type="button"
          className={`heart-btn${isSaved ? ' saved' : ''}`}
          onClick={onToggleSave}
          aria-label={isSaved ? `Remove Floor ${floor} from saved` : `Save Floor ${floor}`}
        >
          <svg
            width="16"
            height="16"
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
        </button>
      </div>

      <div className={`floor-slider-wrap${visible ? '' : ' hidden'}`}>
        <span className="slider-cap">{MAX_FLOOR}</span>
        <input
          type="range"
          className="floor-slider"
          min={MIN_FLOOR}
          max={MAX_FLOOR}
          step={1}
          value={floor}
          onChange={(e) => onChangeFloor(Number(e.target.value))}
          aria-label="Select floor number"
        />
        <span className="slider-cap">{MIN_FLOOR}</span>
      </div>
    </>
  );
}
