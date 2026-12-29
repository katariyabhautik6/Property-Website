import { formatSunTime } from '../data/building';

interface TimeSliderCardProps {
  visible: boolean;
  sunTime: number;
  isPlaying: boolean;
  onChangeSun: (value: number) => void;
  onPreset: (target: number) => void;
  onTogglePlay: () => void;
}

export function TimeSliderCard({
  visible,
  sunTime,
  isPlaying,
  onChangeSun,
  onPreset,
  onTogglePlay,
}: TimeSliderCardProps) {
  if (!visible) return null;

  const { label, phase } = formatSunTime(sunTime);

  return (
    <div className="time-card">
      <div className="time-head">
        <div className="time-readout">
          <span className="time-text">{label}</span>
          <span className="time-phase">{phase}</span>
        </div>
        <button
          type="button"
          className={`sun-play-btn${isPlaying ? ' playing' : ''}`}
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause sunlight time-lapse' : 'Play sunlight time-lapse'}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            {isPlaying ? (
              <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
            ) : (
              <path d="M8 5v14l11-7z" />
            )}
          </svg>
        </button>
      </div>

      <input
        type="range"
        className="time-slider"
        min={0}
        max={100}
        step={0.5}
        value={sunTime}
        onChange={(e) => onChangeSun(Number(e.target.value))}
        aria-label="Time of day sunlight slider"
      />

      <div className="time-marks">
        <button type="button" onClick={() => onPreset(0)}>
          7:00 AM
        </button>
        <button type="button" onClick={() => onPreset(50)}>
          12:30 PM
        </button>
        <button type="button" onClick={() => onPreset(100)}>
          6:00 PM
        </button>
      </div>
    </div>
  );
}
