import { useEffect, useRef } from 'react';
import { ASSETS } from '../data/building';

interface AmbientMotionLayerProps {
  visible: boolean;
  occludeTower: boolean;
  isNight: boolean;
}

interface WaterGlint {
  xFrac: number;
  yFrac: number;
  w: number;
  h: number;
  phase: number;
  speed: number;
  drift: number;
  maxAlpha: number;
}

interface MistBand {
  x: number;
  yFrac: number;
  w: number;
  h: number;
  speed: number;
  alpha: number;
}

interface BoatActor {
  sprite: 'white' | 'bronze';
  side: 'left' | 'right' | 'full';
  x: number;
  yFrac: number;
  width: number;
  speed: number; // px/sec, signed
  phase: number;
  opacity: number;
  reflectAlpha: number;
}

interface BirdActor {
  x: number;
  yFrac: number;
  width: number;
  speed: number; // px/sec, signed (parrot PNG faces LEFT)
  phase: number;
  bobAmp: number;
  opacity: number;
}

function loadSprite(src: string): HTMLImageElement {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function getTowerBounds(W: number, H: number) {
  const stageW = H * (2 / 3);
  const left = W / 2 - stageW * 0.286;
  const width = stageW * 0.572;
  const right = left + width;
  const top = H * 0.0965;
  const height = H * 0.855;
  return { left, right, width, top, height };
}

/**
 * Exterior living atmosphere around ORIEL 26:
 * - Lake canvas (behind tower/slab): subtle water shimmer, soft sky mist,
 *   and real yachts that stay gracefully inside the open visible left/right
 *   lake bays with smooth fade-outs so they NEVER clip into the building walls.
 * - Bird canvas (above tower, below open-flat slab, pointer-events: none):
 *   real flying parrots gliding cleanly across the open sky in front of the
 *   building with zero hard clipping or "flying into wall" artifacts.
 */
export function AmbientMotionLayer({ visible, occludeTower, isNight }: AmbientMotionLayerProps) {
  const waterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const birdCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const occludeRef = useRef(occludeTower);
  const nightRef = useRef(isNight);

  useEffect(() => {
    occludeRef.current = occludeTower;
  }, [occludeTower]);

  useEffect(() => {
    nightRef.current = isNight;
  }, [isNight]);

  useEffect(() => {
    if (!visible) return;
    const waterCanvas = waterCanvasRef.current;
    const birdCanvas = birdCanvasRef.current;
    if (!waterCanvas || !birdCanvas) return;
    const wCtx = waterCanvas.getContext('2d');
    const bCtx = birdCanvas.getContext('2d');
    if (!wCtx || !bCtx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const sprites = {
      parrot: loadSprite(ASSETS.spriteParrot),
      white: loadSprite(ASSETS.spriteYachtWhite),
      bronze: loadSprite(ASSETS.spriteYachtBronze),
    };

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const setupCanvas = (c: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      c.style.width = `${W}px`;
      c.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      setupCanvas(waterCanvas, wCtx);
      setupCanvas(birdCanvas, bCtx);
    };
    resize();
    window.addEventListener('resize', resize);

    const initTower = getTowerBounds(W, H);

    // Subtle photographic morning sky haze drifting horizontally
    const mist: MistBand[] = [
      { x: W * 0.08, yFrac: 0.16, w: 460, h: 90, speed: 4.0, alpha: 0.08 },
      { x: W * 0.58, yFrac: 0.28, w: 540, h: 105, speed: 3.1, alpha: 0.065 },
      { x: W * 0.85, yFrac: 0.12, w: 380, h: 78, speed: 5.0, alpha: 0.075 },
    ];

    // Delicate sunlit micro-glints strictly inside the real measured lake water band
    const glints: WaterGlint[] = Array.from({ length: 68 }, (_, i) => ({
      xFrac: ((i * 0.089) + (i % 7) * 0.013) % 1,
      yFrac: 0.732 + ((i * 23) % 84) / 1000,
      w: 10 + (i % 7) * 6,
      h: 0.9 + (i % 3) * 0.35,
      phase: i * 1.13,
      speed: 0.9 + (i % 5) * 0.28,
      drift: (i % 2 === 0 ? 1 : -1) * (0.002 + (i % 3) * 0.001),
      maxAlpha: 0.1 + (i % 4) * 0.045,
    }));

    // Real yachts patrol their own open visible lake bay (NEVER slicing into the tower!)
    const boats: BoatActor[] = [
      {
        sprite: 'white',
        side: 'left',
        x: Math.max(40, initTower.left * 0.35),
        yFrac: 0.794,
        width: 58,
        speed: 14,
        phase: 2.1,
        opacity: 0.95,
        reflectAlpha: 0.24,
      },
      {
        sprite: 'bronze',
        side: 'right',
        x: Math.min(W - 40, initTower.right + (W - initTower.right) * 0.65),
        yFrac: 0.76,
        width: 50,
        speed: -11,
        phase: 0.8,
        opacity: 0.92,
        reflectAlpha: 0.22,
      },
    ];

    // Real flying parrots in the open sky layer (in front of ORIEL 26, zero wall clipping!)
    // Native parrot sprite faces LEFT, so positive speed (left -> right) flips horizontally
    const birds: BirdActor[] = [
      {
        x: W * 0.12,
        yFrac: 0.055,
        width: 30,
        speed: 28,
        phase: 0.3,
        bobAmp: 3.5,
        opacity: 0.93,
      },
      {
        x: W * 0.075,
        yFrac: 0.078,
        width: 23,
        speed: 26,
        phase: 1.9,
        bobAmp: 2.8,
        opacity: 0.86,
      },
      {
        x: W * 0.88,
        yFrac: 0.165,
        width: 25,
        speed: -23,
        phase: 3.4,
        bobAmp: 3.2,
        opacity: 0.88,
      },
    ];

    const drawBoat = (b: BoatActor, t: number, tower: ReturnType<typeof getTowerBounds>) => {
      const img = b.sprite === 'white' ? sprites.white : sprites.bronze;
      if (!img.complete || img.naturalWidth === 0) return;

      const drawW = b.width;
      const drawH = (img.naturalHeight / img.naturalWidth) * drawW;
      const halfW = drawW * 0.52;
      const edgeFadeDist = 56;

      let alphaMul = 1;
      if (occludeRef.current) {
        // Compute visible bay strictly outside ORIEL 26's sandstone edge + safety margin
        const safeGap = 18;
        if (b.side === 'left') {
          const maxVisible = tower.left - safeGap - halfW;
          if (maxVisible <= 40) return; // narrow viewport: hide cleanly instead of clipping
          if (b.x > maxVisible) {
            alphaMul = clamp01(1 - (b.x - maxVisible) / edgeFadeDist);
          }
          const minVisible = halfW + 10;
          if (b.x < minVisible) {
            alphaMul = Math.min(alphaMul, clamp01(1 - (minVisible - b.x) / edgeFadeDist));
          }
        } else if (b.side === 'right') {
          const minVisible = tower.right + safeGap + halfW;
          if (W - minVisible <= 40) return;
          if (b.x < minVisible) {
            alphaMul = clamp01(1 - (minVisible - b.x) / edgeFadeDist);
          }
          const maxVisible = W - halfW - 10;
          if (b.x > maxVisible) {
            alphaMul = Math.min(alphaMul, clamp01(1 - (b.x - maxVisible) / edgeFadeDist));
          }
        }
      }

      if (alphaMul <= 0.02) return;

      const waterlineY = H * b.yFrac + Math.sin(t * 1.15 + b.phase) * 0.8;
      const dir = b.speed >= 0 ? 1 : -1;

      // Subtle wake trailing strictly behind stern
      const sternX = b.x - dir * (drawW * 0.44);
      const wakeLen = drawW * 1.15;
      const wakeGrad = wCtx.createLinearGradient(
        sternX,
        waterlineY,
        sternX - dir * wakeLen,
        waterlineY,
      );
      wakeGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.34 * alphaMul).toFixed(3)})`);
      wakeGrad.addColorStop(0.45, `rgba(235, 246, 255, ${(0.15 * alphaMul).toFixed(3)})`);
      wakeGrad.addColorStop(1, 'rgba(235, 246, 255, 0)');
      wCtx.save();
      wCtx.strokeStyle = wakeGrad;
      wCtx.lineWidth = 1.6;
      wCtx.beginPath();
      wCtx.moveTo(sternX, waterlineY);
      wCtx.lineTo(sternX - dir * wakeLen, waterlineY + 1.1);
      wCtx.stroke();

      wCtx.lineWidth = 0.9;
      wCtx.globalAlpha = 0.65 * alphaMul;
      wCtx.beginPath();
      wCtx.moveTo(sternX, waterlineY - 0.6);
      wCtx.lineTo(sternX - dir * wakeLen * 0.7, waterlineY - 2.0);
      wCtx.stroke();
      wCtx.restore();

      // Soft inverted water reflection right beneath hull
      wCtx.save();
      wCtx.translate(b.x, waterlineY + 0.5);
      wCtx.scale(dir, -0.34);
      wCtx.globalAlpha = b.reflectAlpha * alphaMul;
      wCtx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
      wCtx.restore();

      // Crisp real yacht photo seated gently on waterline
      wCtx.save();
      wCtx.translate(b.x, waterlineY + 0.5);
      wCtx.scale(dir, 1);
      wCtx.rotate(Math.sin(t * 0.95 + b.phase) * 0.014);
      wCtx.globalAlpha = b.opacity * alphaMul * (nightRef.current ? 0.55 : 1);
      wCtx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);

      // Subtle glowing cabin/navigation lights on yachts at night!
      if (nightRef.current) {
        wCtx.globalAlpha = alphaMul * 0.92;
        const lampOffsets =
          b.sprite === 'white'
            ? [
                { lx: -drawW * 0.16, ly: -drawH * 0.44, r: 2.2 },
                { lx: 0, ly: -drawH * 0.44, r: 2.2 },
                { lx: drawW * 0.15, ly: -drawH * 0.44, r: 2.0 },
                { lx: -drawW * 0.04, ly: -drawH * 0.68, r: 1.8 },
              ]
            : [
                { lx: -drawW * 0.12, ly: -drawH * 0.36, r: 2.1 },
                { lx: drawW * 0.08, ly: -drawH * 0.36, r: 2.1 },
                { lx: -drawW * 0.02, ly: -drawH * 0.64, r: 1.7 },
              ];
        lampOffsets.forEach((lp) => {
          const g = wCtx.createRadialGradient(lp.lx, lp.ly, 0.2, lp.lx, lp.ly, lp.r * 3.2);
          g.addColorStop(0, 'rgba(255, 224, 140, 0.95)');
          g.addColorStop(0.5, 'rgba(255, 180, 75, 0.38)');
          g.addColorStop(1, 'rgba(255, 180, 75, 0)');
          wCtx.fillStyle = g;
          wCtx.beginPath();
          wCtx.arc(lp.lx, lp.ly, lp.r * 3.2, 0, Math.PI * 2);
          wCtx.fill();
        });
      }
      wCtx.restore();
    };

    const drawBird = (bird: BirdActor, t: number) => {
      const img = sprites.parrot;
      if (!img.complete || img.naturalWidth === 0) return;

      const drawW = bird.width;
      const drawH = (img.naturalHeight / img.naturalWidth) * drawW;
      const y = H * bird.yFrac + Math.sin(t * 1.4 + bird.phase) * bird.bobAmp;
      // Source parrot faces LEFT, so flip horizontally when moving RIGHT
      const flipX = bird.speed >= 0 ? -1 : 1;
      const bank = Math.cos(t * 1.4 + bird.phase) * 0.07;
      const flapScaleY = 0.93 + Math.sin(t * 5.2 + bird.phase) * 0.1;

      bCtx.save();
      bCtx.translate(bird.x, y);
      bCtx.scale(flipX, flapScaleY);
      bCtx.rotate(bank);
      bCtx.globalAlpha = bird.opacity;
      bCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      bCtx.restore();
    };

    let rafId = 0;
    let last = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const tower = getTowerBounds(W, H);

      wCtx.clearRect(0, 0, W, H);
      bCtx.clearRect(0, 0, W, H);

      // Soft sky atmospheric drift (cool subtle night haze at night)
      mist.forEach((m) => {
        m.x += m.speed * dt;
        if (m.x - m.w > W) m.x = -m.w;
        const cy = H * m.yFrac;
        const g = wCtx.createRadialGradient(m.x, cy, m.h * 0.1, m.x, cy, m.w * 0.5);
        const a = nightRef.current ? m.alpha * 0.35 : m.alpha;
        g.addColorStop(0, nightRef.current ? `rgba(140, 175, 240, ${a})` : `rgba(255, 253, 248, ${a})`);
        g.addColorStop(0.55, nightRef.current ? `rgba(100, 135, 210, ${a * 0.4})` : `rgba(240, 247, 255, ${a * 0.4})`);
        g.addColorStop(1, 'rgba(240, 247, 255, 0)');
        wCtx.fillStyle = g;
        wCtx.beginPath();
        wCtx.ellipse(m.x, cy, m.w * 0.5, m.h * 0.5, 0, 0, Math.PI * 2);
        wCtx.fill();
      });

      // Gentle optical shimmer on real lake water (warm moonlight/city gold at night!)
      glints.forEach((gl) => {
        gl.xFrac = (gl.xFrac + gl.drift * dt + 1) % 1;
        const wave = Math.sin(t * gl.speed + gl.phase);
        const a = Math.max(0, wave) * gl.maxAlpha * (nightRef.current ? 1.5 : 1);
        if (a < 0.015) return;
        const x = gl.xFrac * W;
        const y = gl.yFrac * H;
        const lg = wCtx.createLinearGradient(x, y, x + gl.w, y);
        const col = nightRef.current ? '255, 212, 130' : '255, 252, 242';
        lg.addColorStop(0, `rgba(${col}, 0)`);
        lg.addColorStop(0.5, `rgba(${col}, ${Math.min(0.42, a).toFixed(3)})`);
        lg.addColorStop(1, `rgba(${col}, 0)`);
        wCtx.fillStyle = lg;
        wCtx.fillRect(x, y, gl.w, gl.h);
      });

      // Update & draw real yachts strictly within open lake bays (never slicing into tower!)
      boats.forEach((b) => {
        b.x += b.speed * dt;
        const pad = b.width * 0.7;

        if (occludeRef.current) {
          if (b.side === 'left') {
            const minX = -pad;
            const maxX = Math.max(80, tower.left - 8);
            if (b.speed > 0 && b.x > maxX) b.x = minX;
            else if (b.speed < 0 && b.x < minX) b.x = maxX;
          } else {
            const minX = Math.min(W - 80, tower.right + 8);
            const maxX = W + pad;
            if (b.speed < 0 && b.x < minX) b.x = maxX;
            else if (b.speed > 0 && b.x > maxX) b.x = minX;
          }
        } else {
          if (b.speed > 0 && b.x > W + pad) b.x = -pad;
          else if (b.speed < 0 && b.x < -pad) b.x = W + pad;
        }

        drawBoat(b, t, tower);
      });

      // Keep ORIEL 26 sandstone facade 100% untouched behind shimmer/mist
      if (occludeRef.current) {
        wCtx.clearRect(tower.left, tower.top, tower.width, tower.height);
      }

      // Draw real flying parrots smoothly IN FRONT of tower across full sky (daytime only)
      if (!nightRef.current) {
        birds.forEach((bird) => {
          bird.x += bird.speed * dt;
          const pad = bird.width + 40;
          if (bird.speed > 0 && bird.x > W + pad) bird.x = -pad;
          else if (bird.speed < 0 && bird.x < -pad) bird.x = W + pad;
          drawBird(bird, t);
        });
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <>
      <canvas ref={waterCanvasRef} className="ambient-motion-canvas" aria-hidden="true" />
      <canvas ref={birdCanvasRef} className="ambient-birds-canvas" aria-hidden="true" />
    </>
  );
}
