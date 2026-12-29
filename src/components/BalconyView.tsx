import { useEffect, useRef, useState } from 'react';
import { ASSETS, HIGH_VIEW_THRESHOLD } from '../data/building';

interface BalconyViewProps {
  visible: boolean;
  floor: number;
}

const BASE_SCALE = 1.14;
const MIN_ZOOM = 1.0;
const MAX_ZOOM = 2.8;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function BalconyView({ visible, floor }: BalconyViewProps) {
  const isHigh = floor >= HIGH_VIEW_THRESHOLD;
  const lowRatio = (Math.min(10, floor) - 1) / 9;
  const highRatio = (Math.max(11, floor) - 11) / 11;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const camRef = useRef<HTMLDivElement | null>(null);
  const [zoomDisplay, setZoomDisplay] = useState(1.0);

  // Store animation state in refs so mousemove & wheel run at 60–144fps with ZERO React re-renders
  const targetRef = useRef({ nx: 0, ny: 0, zoom: 1.0 });
  const currRef = useRef({ tx: 0, ty: 0, zoom: 1.0 });
  const lastDisplayRef = useRef(1.0);

  const resetCamera = () => {
    targetRef.current = { nx: 0, ny: 0, zoom: 1.0 };
    lastDisplayRef.current = 1.0;
    setZoomDisplay(1.0);
  };

  const stepZoom = (delta: number) => {
    const next = clamp(targetRef.current.zoom + delta, MIN_ZOOM, MAX_ZOOM);
    targetRef.current.zoom = next;
    const rounded = Math.round(next * 10) / 10;
    if (rounded !== lastDisplayRef.current) {
      lastDisplayRef.current = rounded;
      setZoomDisplay(rounded);
    }
  };

  // Reset gently whenever balcony view opens or closes
  useEffect(() => {
    if (!visible) {
      targetRef.current = { nx: 0, ny: 0, zoom: 1.0 };
      currRef.current = { tx: 0, ty: 0, zoom: 1.0 };
      lastDisplayRef.current = 1.0;
      setZoomDisplay(1.0);
      if (camRef.current) {
        camRef.current.style.transform = `translate3d(0px, 0px, 0) scale(${BASE_SCALE})`;
      }
      return;
    }

    const container = containerRef.current;
    const cam = camRef.current;
    if (!container || !cam) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pointerDown = false;
    let lastTouchX = 0;
    let lastTouchY = 0;
    let pinchDist = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      targetRef.current.nx = nx;
      targetRef.current.ny = ny;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        targetRef.current.nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
        targetRef.current.ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      }
      const zoomFactor = Math.exp(-e.deltaY * 0.0014);
      const nextZoom = clamp(targetRef.current.zoom * zoomFactor, MIN_ZOOM, MAX_ZOOM);
      targetRef.current.zoom = nextZoom;

      const rounded = Math.round(nextZoom * 10) / 10;
      if (rounded !== lastDisplayRef.current) {
        lastDisplayRef.current = rounded;
        setZoomDisplay(rounded);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        pointerDown = true;
        lastTouchX = e.touches[0].clientX;
        lastTouchY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        pointerDown = false;
        const dx = e.touches[1].clientX - e.touches[0].clientX;
        const dy = e.touches[1].clientY - e.touches[0].clientY;
        pinchDist = Math.hypot(dx, dy);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1 && pointerDown) {
        e.preventDefault();
        const dx = e.touches[0].clientX - lastTouchX;
        const dy = e.touches[0].clientY - lastTouchY;
        lastTouchX = e.touches[0].clientX;
        lastTouchY = e.touches[0].clientY;
        targetRef.current.nx = clamp(targetRef.current.nx - dx / 180, -1, 1);
        targetRef.current.ny = clamp(targetRef.current.ny - dy / 180, -1, 1);
      } else if (e.touches.length === 2 && pinchDist > 0) {
        e.preventDefault();
        const dx = e.touches[1].clientX - e.touches[0].clientX;
        const dy = e.touches[1].clientY - e.touches[0].clientY;
        const dist = Math.hypot(dx, dy);
        const nextZoom = clamp(targetRef.current.zoom * (dist / pinchDist), MIN_ZOOM, MAX_ZOOM);
        pinchDist = dist;
        targetRef.current.zoom = nextZoom;
        const rounded = Math.round(nextZoom * 10) / 10;
        if (rounded !== lastDisplayRef.current) {
          lastDisplayRef.current = rounded;
          setZoomDisplay(rounded);
        }
      }
    };

    const onTouchEnd = () => {
      pointerDown = false;
      pinchDist = 0;
    };

    const onDoubleClick = () => {
      resetCamera();
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: false });
    container.addEventListener('touchend', onTouchEnd);
    container.addEventListener('dblclick', onDoubleClick);

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const W = container.clientWidth || window.innerWidth;
      const H = container.clientHeight || window.innerHeight;
      const t = targetRef.current;
      const c = currRef.current;

      const ease = reduceMotion ? 1 : 1 - Math.exp(-dt * 9.5);
      c.zoom += (t.zoom - c.zoom) * ease;

      const scale = BASE_SCALE * c.zoom;
      const maxTx = ((scale - 1) * W) / 2;
      const maxTy = ((scale - 1) * H) / 2;

      const desiredTx = -t.nx * maxTx;
      const desiredTy = -t.ny * maxTy;

      c.tx += (desiredTx - c.tx) * ease;
      c.ty += (desiredTy - c.ty) * ease;

      // Hard clamp guarantees zero black borders even during fast zoom-out
      c.tx = clamp(c.tx, -maxTx, maxTx);
      c.ty = clamp(c.ty, -maxTy, maxTy);

      cam.style.transform = `translate3d(${c.tx.toFixed(2)}px, ${c.ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      container.removeEventListener('dblclick', onDoubleClick);
    };
  }, [visible]);

  const lowTransform = `translate3d(0, ${(lowRatio * 1.2).toFixed(2)}%, 0) scale(${(
    1.0 +
    lowRatio * 0.03
  ).toFixed(3)})`;
  const highTransform = `translate3d(0, ${(highRatio * 0.9).toFixed(2)}%, 0) scale(${(
    1.035 -
    highRatio * 0.035
  ).toFixed(3)})`;

  return (
    <div
      ref={containerRef}
      className={`fullscreen-overlay balcony-interactive${visible ? ' on' : ''}`}
      aria-hidden={!visible}
    >
      <div ref={camRef} className="balcony-cam">
        <picture>
          <source media="(min-width: 721px)" srcSet={ASSETS.view3Wide} />
          <img
            className={`fs-img${visible && !isHigh ? ' on' : ''}`}
            src={ASSETS.view3}
            alt={`Balcony view from Floor ${floor}`}
            style={{ transform: lowTransform, transformOrigin: '50% 78%' }}
            decoding="async"
            draggable={false}
          />
        </picture>
        <picture>
          <source media="(min-width: 721px)" srcSet={ASSETS.view19Wide} />
          <img
            className={`fs-img${visible && isHigh ? ' on' : ''}`}
            src={ASSETS.view19}
            alt={`Balcony view from Floor ${floor}`}
            style={{ transform: highTransform, transformOrigin: '50% 78%' }}
            decoding="async"
            draggable={false}
          />
        </picture>
      </div>

      {visible && (
        <div
          className="balcony-zoom-hud"
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          aria-label="Balcony camera zoom controls"
        >
          <button
            type="button"
            onClick={() => stepZoom(-0.35)}
            disabled={zoomDisplay <= MIN_ZOOM + 0.02}
            aria-label="Zoom out"
          >
            &minus;
          </button>
          <span className="balcony-zoom-val">{zoomDisplay.toFixed(1)}&times;</span>
          <button
            type="button"
            onClick={() => stepZoom(0.35)}
            disabled={zoomDisplay >= MAX_ZOOM - 0.02}
            aria-label="Zoom in"
          >
            +
          </button>
          {zoomDisplay > 1.05 && (
            <button
              type="button"
              className="balcony-zoom-reset"
              onClick={resetCamera}
              aria-label="Reset camera zoom"
            >
              Reset
            </button>
          )}
        </div>
      )}
    </div>
  );
}
