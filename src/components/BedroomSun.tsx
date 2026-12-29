import { ASSETS } from '../data/building';

interface BedroomSunProps {
  visible: boolean;
  sunTime: number;
}

export function BedroomSun({ visible, sunTime }: BedroomSunProps) {
  const d = Math.min(1, Math.max(0, sunTime / 100));

  const eveningOpacity = Math.pow(d, 1.18);
  const middayOpacity = Math.exp(-Math.pow((d - 0.48) / 0.24, 2)) * 0.85;
  const sweepX = -26 + d * 52;
  const sweepOpacity = 0.35 + Math.sin(d * Math.PI) * 0.55;
  const warmthOpacity = Math.max(0, (d - 0.65) / 0.35) * 0.85;

  return (
    <div className={`fullscreen-overlay bed-fs${visible ? ' on' : ''}`} aria-hidden={!visible}>
      <img
        className="fs-img on fs-bed-full"
        src={ASSETS.bedroomMorning}
        alt="Bedroom in morning sunlight at 7:00 AM"
        decoding="async"
      />
      <div className="bed-midday" style={{ opacity: middayOpacity }} aria-hidden="true" />
      <img
        className="fs-img on fs-bed-full"
        src={ASSETS.bedroomEvening}
        alt="Bedroom in golden evening sunlight at 6:00 PM"
        style={{ opacity: eveningOpacity }}
        decoding="async"
      />
      <div className="sky-warmth" style={{ opacity: warmthOpacity }} aria-hidden="true" />
      <div
        className="sun-sweep"
        style={{
          transform: `translate3d(${sweepX.toFixed(2)}%, 0, 0)`,
          opacity: sweepOpacity,
        }}
        aria-hidden="true"
      />
    </div>
  );
}
