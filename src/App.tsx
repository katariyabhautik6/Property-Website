import { useCallback, useEffect, useRef, useState } from 'react';
import { AmbientMotionLayer } from './components/AmbientMotionLayer';
import { BalconyView } from './components/BalconyView';
import { BedroomSun } from './components/BedroomSun';
import { BookingModal } from './components/BookingModal';
import { CommandDock } from './components/CommandDock';
import { MenuDrawer } from './components/DesktopPanels';
import { FloorCatalogSection } from './components/FloorCatalogSection';
import { FloorSlider } from './components/FloorSlider';
import { Room3DViewer } from './components/Room3DViewer';
import { SiteFooter } from './components/SiteFooter';
import { SlabOverlay } from './components/SlabOverlay';
import { TimeSliderCard } from './components/TimeSliderCard';
import { TowerStage } from './components/TowerStage';
import {
  ASSETS,
  BUILDING_NAME,
  MAX_FLOOR,
  MIN_FLOOR,
  PRELOAD_ASSETS,
} from './data/building';
import { useBuildingStorage } from './hooks/useBuildingStorage';
import { useFloorBookings } from './hooks/useFloorBookings';
import type { RoomId, ScreenMode } from './types';

export default function App() {
  const {
    state,
    setFloor,
    setSunTime,
    setPlotMode,
    markVisited,
    toggleSavedFloor,
    removeSavedFloor,
    clearSavedFloors,
  } = useBuildingStorage();

  const {
    bookings,
    bookedFloors,
    isFloorBooked,
    bookFloor,
    cancelBooking,
  } = useFloorBookings();

  const [mode, setMode] = useState<ScreenMode>(() => (state.plotMode ? 'plot' : 'tower'));
  const [selectedRoom, setSelectedRoom] = useState<RoomId | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [playgroundOpen, setPlaygroundOpen] = useState(false);
  const [isNight, setIsNight] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('oriel26_night_mode_v1') === '1';
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<string | null>(null);
  const [sunPlaying, setSunPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const viewTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const sunRafRef = useRef<number | null>(null);
  const presetRafRef = useRef<number | null>(null);
  const sunTimeRef = useRef(state.sunTime);
  const sunDirRef = useRef(1);
  const lastTickRef = useRef(0);

  useEffect(() => {
    sunTimeRef.current = state.sunTime;
  }, [state.sunTime]);

  useEffect(() => {
    try {
      window.localStorage.setItem('oriel26_night_mode_v1', isNight ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, [isNight]);

  useEffect(() => {
    PRELOAD_ASSETS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1800);
  }, []);

  const stopSunPlayback = useCallback(() => {
    setSunPlaying(false);
    if (sunRafRef.current) cancelAnimationFrame(sunRafRef.current);
    if (presetRafRef.current) cancelAnimationFrame(presetRafRef.current);
    sunRafRef.current = null;
    presetRafRef.current = null;
  }, []);

  const go = useCallback(
    (nextMode: ScreenMode) => {
      if (viewTimerRef.current) window.clearTimeout(viewTimerRef.current);
      if (nextMode !== 'bedroom') stopSunPlayback();
      if (nextMode !== 'flat') setSelectedRoom(null);
      setMode(nextMode);
      markVisited(nextMode);
      setPlotMode(nextMode === 'plot');
    },
    [markVisited, setPlotMode, stopSunPlayback],
  );

  useEffect(() => {
    return () => {
      if (viewTimerRef.current) window.clearTimeout(viewTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (sunRafRef.current) cancelAnimationFrame(sunRafRef.current);
      if (presetRafRef.current) cancelAnimationFrame(presetRafRef.current);
    };
  }, []);

  const handleOpenFloor = useCallback(
    (floor: number) => {
      setFloor(floor);
      setSelectedRoom(null);
      go('flat');
    },
    [go, setFloor],
  );

  const handleSelectRoom = useCallback((room: RoomId) => {
    setMenuOpen(false);
    setSelectedRoom(room);
  }, []);

  // Mobile vertical slider keeps smooth view crossfade
  const handleMobileFloorChange = useCallback(
    (nextFloor: number) => {
      setFloor(nextFloor);
      if (mode === 'view') return;
      if (viewTimerRef.current) window.clearTimeout(viewTimerRef.current);
      viewTimerRef.current = window.setTimeout(() => {
        setMode((curr) => {
          if (curr === 'tower') {
            markVisited('view');
            setPlotMode(false);
            return 'view';
          }
          return curr;
        });
      }, 300);
    },
    [markVisited, mode, setFloor, setPlotMode],
  );

  const handleSunChange = useCallback(
    (val: number) => {
      stopSunPlayback();
      sunTimeRef.current = val;
      setSunTime(val);
      if (mode !== 'bedroom') go('bedroom');
    },
    [go, mode, setSunTime, stopSunPlayback],
  );

  const handleSunPreset = useCallback(
    (target: number) => {
      stopSunPlayback();
      if (mode !== 'bedroom') go('bedroom');
      const start = sunTimeRef.current;
      const t0 = performance.now();
      const dur = 420;

      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = start + (target - start) * eased;
        sunTimeRef.current = val;
        setSunTime(val);
        if (p < 1) {
          presetRafRef.current = requestAnimationFrame(step);
        } else {
          presetRafRef.current = null;
        }
      };

      presetRafRef.current = requestAnimationFrame(step);
    },
    [go, mode, setSunTime, stopSunPlayback],
  );

  const handleToggleSunPlay = useCallback(() => {
    if (sunPlaying) {
      stopSunPlayback();
      return;
    }
    if (mode !== 'bedroom') go('bedroom');
    if (sunTimeRef.current >= 99.5) sunDirRef.current = -1;
    else if (sunTimeRef.current <= 0.5) sunDirRef.current = 1;

    setSunPlaying(true);
    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;
      const next = sunTimeRef.current + sunDirRef.current * dt * 18;
      if (next >= 100) {
        sunTimeRef.current = 100;
        setSunTime(100);
        setSunPlaying(false);
        sunRafRef.current = null;
        return;
      }
      if (next <= 0) {
        sunTimeRef.current = 0;
        setSunTime(0);
        setSunPlaying(false);
        sunRafRef.current = null;
        return;
      }
      sunTimeRef.current = next;
      setSunTime(next);
      sunRafRef.current = requestAnimationFrame(tick);
    };

    sunRafRef.current = requestAnimationFrame(tick);
  }, [go, mode, setSunTime, stopSunPlayback, sunPlaying]);

  const handleToggleSave = useCallback(() => {
    const added = toggleSavedFloor(state.floor);
    showToast(added ? `Saved Floor ${state.floor}` : `Removed Floor ${state.floor}`);
  }, [showToast, state.floor, toggleSavedFloor]);

  const handleJumpFloor = useCallback(
    (floor: number) => {
      setFloor(floor);
      go('tower');
      showToast(`Jumped to Floor ${floor}`);
    },
    [go, setFloor, showToast],
  );

  const handleClearSaved = useCallback(() => {
    clearSavedFloors();
    showToast('Cleared saved floors');
  }, [clearSavedFloors, showToast]);

  const toggleFullscreen = useCallback(async () => {
    try {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
        webkitExitFullscreen?: () => Promise<void>;
      };
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void>;
      };
      const active = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
      if (!active) {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      } else {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      }
    } catch {
      showToast('Fullscreen not supported here');
    }
  }, [showToast]);

  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const closeAllDrawers = useCallback(() => {
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (playgroundOpen) {
          setPlaygroundOpen(false);
          return;
        }
        if (bookingOpen) {
          setBookingOpen(false);
          return;
        }
        if (selectedRoom) {
          setSelectedRoom(null);
          return;
        }
        if (menuOpen) {
          closeAllDrawers();
          return;
        }
        if (mode !== 'tower') {
          go(mode === 'bedroom' ? 'flat' : 'tower');
        }
      } else if (!bookingOpen && e.key === 'ArrowUp' && (mode === 'tower' || mode === 'view')) {
        setFloor(Math.min(MAX_FLOOR, state.floor + 1));
      } else if (!bookingOpen && e.key === 'ArrowDown' && (mode === 'tower' || mode === 'view')) {
        setFloor(Math.max(MIN_FLOOR, state.floor - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bookingOpen, closeAllDrawers, go, menuOpen, mode, playgroundOpen, selectedRoom, setFloor, state.floor]);

  const isExteriorScene = mode === 'tower' || mode === 'plot' || mode === 'flat';
  const showMobileSlider = mode === 'tower' || mode === 'view';
  const isCurrentSaved = state.savedFloors.includes(state.floor);
  const isCurrentBooked = isFloorBooked(state.floor);
  const anyDrawerOpen = menuOpen;
  const scrollLocked =
    mode === 'flat' ||
    mode === 'view' ||
    mode === 'bedroom' ||
    anyDrawerOpen ||
    bookingOpen ||
    playgroundOpen;

  useEffect(() => {
    document.body.classList.toggle('scroll-locked', scrollLocked);
    return () => {
      document.body.classList.remove('scroll-locked');
    };
  }, [scrollLocked]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToGallery = useCallback(() => {
    const el = document.getElementById('gallery');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleCatalogOpenFloor = useCallback(
    (floor: number) => {
      setMenuOpen(false);
      scrollToTop();
      handleOpenFloor(floor);
    },
    [handleOpenFloor, scrollToTop],
  );

  const handleCatalogViewBalcony = useCallback(
    (floor: number) => {
      setMenuOpen(false);
      setFloor(floor);
      scrollToTop();
      go('view');
    },
    [go, scrollToTop, setFloor],
  );

  const handleCatalogOpenBedroom = useCallback(
    (floor: number, sunTimeVal?: number) => {
      setMenuOpen(false);
      setFloor(floor);
      if (typeof sunTimeVal === 'number') {
        sunTimeRef.current = sunTimeVal;
        setSunTime(sunTimeVal);
      }
      scrollToTop();
      go('bedroom');
    },
    [go, scrollToTop, setFloor, setSunTime],
  );

  const handleCatalogOpenRoom = useCallback(
    (floor: number, room: RoomId) => {
      setMenuOpen(false);
      setFloor(floor);
      scrollToTop();
      go('flat');
      setSelectedRoom(room);
    },
    [go, scrollToTop, setFloor],
  );

  const handleCatalogSelectMode = useCallback(
    (nextMode: ScreenMode) => {
      setMenuOpen(false);
      scrollToTop();
      go(nextMode);
    },
    [go, scrollToTop],
  );

  const hintText: Record<ScreenMode, string> = {
    tower: '',
    view: '',
    flat: '',
    plot: '',
    bedroom: '',
  };

  return (
    <div className={`page-shell${isNight ? ' night-mode' : ''}`}>
    <section id="hero-tower" className={`world${isNight ? ' night-mode' : ''}`}>
      {/* FULL-SCREEN SEAMLESS GREEN GARDEN + LAKE + CITY + SKY PANORAMA */}
      <div className={`pano-layer${isExteriorScene ? ' on' : ''}`} aria-hidden="true">
        <img className="pano-img" src={ASSETS.gardenPanorama} alt="" />
        <img
          className={`pano-img pano-night${isNight ? ' on' : ''}`}
          src={ASSETS.gardenPanoramaNight}
          alt=""
        />
      </div>

      {/* Subtle real-world lake shimmer, atmospheric mist & user's real parrots/yachts */}
      <AmbientMotionLayer
        visible={isExteriorScene}
        occludeTower={mode === 'tower' || mode === 'flat'}
        isNight={isNight}
      />

      {/* CENTERED RAZOR-SHARP 2:3 TOWER / PLOT STAGE (Click ANY floor directly!) */}
      <main className="stage" aria-label={`${BUILDING_NAME} interactive building showcase`}>
        <TowerStage
          mode={mode}
          floor={state.floor}
          isNight={isNight}
          bookedFloors={bookedFloors}
          onSelectFloor={setFloor}
          onOpenFloor={handleOpenFloor}
          onCloseFlat={() => {
            setSelectedRoom(null);
            go('tower');
          }}
        />

        {/* Mobile-only floor slider inside stage */}
        <div className="mobile-only-wrap">
          <FloorSlider
            visible={showMobileSlider}
            floor={state.floor}
            isSaved={isCurrentSaved}
            onChangeFloor={handleMobileFloorChange}
            onToggleSave={handleToggleSave}
          />
        </div>
      </main>

      {/* RAZOR-SHARP OPEN FLAT SLAB + INVISIBLE CLICKABLE ROOM ZONES */}
      <SlabOverlay
        isOpen={mode === 'flat'}
        floor={state.floor}
        isNight={isNight}
        activeRoom={selectedRoom}
        onSelectRoom={handleSelectRoom}
        onClose={() => {
          setSelectedRoom(null);
          go('tower');
        }}
      />

      {/* REAL HIGH-RES ROOM PHOTO PANEL (Opens on the side when clicking any room!) */}
      <Room3DViewer
        roomId={mode === 'flat' ? selectedRoom : null}
        floor={state.floor}
        onSelectRoom={setSelectedRoom}
        onClose={() => setSelectedRoom(null)}
        onOpenBedroomSun={() => go('bedroom')}
        onOpenBalconyView={() => go('view')}
      />

      {/* TRUE FULL-SCREEN BALCONY VIEW (edge-to-edge desktop + phone) */}
      <BalconyView visible={mode === 'view'} floor={state.floor} />

      {/* TRUE FULL-SCREEN BEDROOM SUNLIGHT (edge-to-edge desktop + phone, NO brown side walls!) */}
      <BedroomSun visible={mode === 'bedroom'} sunTime={state.sunTime} />

      {/* Bedroom sunlight slider card */}
      <div className="mobile-only-wrap">
        <TimeSliderCard
          visible={mode === 'bedroom'}
          sunTime={state.sunTime}
          isPlaying={sunPlaying}
          onChangeSun={handleSunChange}
          onPreset={handleSunPreset}
          onTogglePlay={handleToggleSunPlay}
        />
      </div>

      {/* MINIMAL TOP-LEFT: Pure brand mark OR Back button */}
      <div className="hud-top-left">
        {mode === 'tower' ? (
          <button
            type="button"
            className="hud-brand hud-brand-btn"
            onClick={scrollToTop}
            aria-label="Scroll to top"
          >
            {BUILDING_NAME}
          </button>
        ) : (
          <button
            type="button"
            className="hud-btn"
            onClick={() => go(mode === 'bedroom' ? 'flat' : 'tower')}
            aria-label="Go back"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            <span>Back</span>
          </button>
        )}
      </div>

      {/* MINIMAL TOP-RIGHT: Day/Night toggle + Floor save chip + Fullscreen */}
      <div className="hud-top-right">
        <button
          type="button"
          className={`hud-btn hud-night-btn${isNight ? ' is-night' : ''}`}
          onClick={() => {
            setIsNight((v) => {
              const next = !v;
              showToast(next ? 'Night mode · Lights on' : 'Daylight view');
              return next;
            });
          }}
          aria-pressed={isNight}
          aria-label={isNight ? 'Switch to daylight view' : 'Switch to night view with building lights'}
        >
          {isNight ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="12" r="4.5" />
              <path
                d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
          <span>{isNight ? 'Day' : 'Night'}</span>
        </button>

        {mode !== 'tower' && mode !== 'plot' && (
          <button
            type="button"
            className={`hud-btn hud-book-btn${isCurrentBooked ? ' is-booked' : ''}`}
            onClick={() => {
              setMenuOpen(false);
              setBookingOpen(true);
            }}
            aria-label={isCurrentBooked ? `View booking for Floor ${state.floor}` : `Book Floor ${state.floor}`}
          >
            <span>{isCurrentBooked ? 'Booked' : 'Book Floor'}</span>
            {bookings.length > 0 && <span className="hud-book-count">{bookings.length}</span>}
          </button>
        )}

        <button
          type="button"
          className={`hud-btn hud-floor-btn${isCurrentSaved ? ' has-save' : ''}`}
          onClick={handleToggleSave}
          aria-label={isCurrentSaved ? `Remove Floor ${state.floor} from saved` : `Save Floor ${state.floor}`}
        >
          <span>Floor {state.floor}</span>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill={isCurrentSaved ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        <button
          type="button"
          className={`hud-btn hud-icon-only${isFullscreen ? ' active' : ''}`}
          onClick={toggleFullscreen}
          aria-pressed={isFullscreen}
          aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
        >
          {isFullscreen ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="4 14 10 14 10 20" />
              <line x1="3" y1="21" x2="10" y2="14" />
              <polyline points="20 10 14 10 14 4" />
              <line x1="21" y1="3" x2="14" y2="10" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 3 21 3 21 9" />
              <line x1="14" y1="10" x2="21" y2="3" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="10" y1="14" x2="3" y2="21" />
            </svg>
          )}
        </button>
      </div>

      {/* Invisible click zone over the nestled right-side playground (zero floating card/text!) */}
      {mode === 'tower' && (
        <button
          type="button"
          className="playground-secret-hit"
          onClick={() => setPlaygroundOpen(true)}
          aria-label={
            isNight
              ? 'Open illuminated empty children playground at night'
              : 'Open children playground up close'
          }
        />
      )}

      {/* UNIQUE FLOATING GLASS COMMAND DOCK (Tower / Plot / Balcony / Sun / Menu / Book / ↓) */}
      <CommandDock
        visible={mode === 'tower' || mode === 'plot'}
        mode={mode}
        isCurrentBooked={isCurrentBooked}
        bookedCount={bookings.length}
        menuOpen={menuOpen}
        savedCount={state.savedFloors.length}
        onSelectMode={handleCatalogSelectMode}
        onToggleMenu={() => {
          setSelectedRoom(null);
          setMenuOpen((v) => !v);
        }}
        onOpenBooking={() => {
          setMenuOpen(false);
          setBookingOpen(true);
        }}
        onScrollGallery={scrollToGallery}
      />

      {/* Quick Open CTA on balcony view */}
      {mode === 'view' && (
        <button type="button" className="hud-view-open" onClick={() => go('flat')}>
          Open Floor {state.floor}
        </button>
      )}

      {/* Single calm bottom hint + Artist's impression */}
      {hintText[mode] && <div className="hud-hint">{hintText[mode]}</div>}
      <div className="hud-disclaimer">Artist&apos;s impression.</div>
    </section>

    {/* SCROLLABLE PHOTO GALLERY & CONCEPTS */}
    <FloorCatalogSection
      activeFloor={state.floor}
      onViewBalcony={handleCatalogViewBalcony}
      onOpenBedroomSun={handleCatalogOpenBedroom}
      onOpenRoom={handleCatalogOpenRoom}
      onSelectMode={handleCatalogSelectMode}
    />

    {/* LUXURY FOOTER */}
    <SiteFooter
      savedCount={state.savedFloors.length}
      bookedCount={bookings.length}
      onJumpTop={scrollToTop}
      onOpenBooking={() => {
        setMenuOpen(false);
        setBookingOpen(true);
      }}
      onSelectMode={handleCatalogSelectMode}
      onOpenFloor={handleCatalogOpenFloor}
    />

      <BookingModal
        open={bookingOpen}
        initialFloor={state.floor}
        bookings={bookings}
        onClose={() => setBookingOpen(false)}
        onBookFloor={(input) => {
          const created = bookFloor(input);
          if (created) showToast(`Booked Floor ${created.floor} (${created.id})`);
          return created;
        }}
        onCancelBooking={(f) => {
          cancelBooking(f);
          showToast(`Cancelled Floor ${f} booking`);
        }}
        onOpenFloor={handleCatalogOpenFloor}
      />

      {/* Full-Resolution Children's Playground Day/Night Lightbox */}
      {playgroundOpen && (
        <div
          className="playground-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="ORIEL 26 Children Playground"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPlaygroundOpen(false);
          }}
        >
          <div className="playground-lightbox-card">
            <div className="playground-lightbox-media">
              <img
                src={ASSETS.playgroundDay}
                alt="ORIEL 26 daytime playground with 12 children playing"
                className={!isNight ? 'on' : ''}
              />
              <img
                src={ASSETS.playgroundNight}
                alt="ORIEL 26 illuminated empty playground at night"
                className={isNight ? 'on' : ''}
              />
              <button
                type="button"
                className="booking-close playground-close"
                onClick={() => setPlaygroundOpen(false)}
                aria-label="Close playground view"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="playground-lightbox-foot">
              <div>
                <strong>{isNight ? 'Lakeside Playground · Night View' : 'Lakeside Playground · Day View'}</strong>
                <span>
                  {isNight
                    ? 'Empty quiet park illuminated by warm garden bollard & pole lights'
                    : 'Swings, slide, seesaw, football, badminton & sandpit with 12 kids playing'}
                </span>
              </div>
              <button
                type="button"
                className={`hud-btn hud-night-btn${isNight ? ' is-night' : ''}`}
                onClick={() => setIsNight((v) => !v)}
              >
                <span>{isNight ? 'Switch to Day' : 'Switch to Night'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <div className={`toast${toast ? ' on' : ''}`} role="status" aria-live="polite">
        {toast ?? ''}
      </div>

      {/* Dim backdrop behind open drawers */}
      <div
        className={`drawer-backdrop${anyDrawerOpen ? ' on' : ''}`}
        onClick={closeAllDrawers}
        aria-hidden="true"
      />

      <MenuDrawer
        open={menuOpen}
        mode={mode}
        floor={state.floor}
        sunTime={state.sunTime}
        isSaved={isCurrentSaved}
        savedFloors={state.savedFloors}
        onClose={() => setMenuOpen(false)}
        onSelectMode={handleCatalogSelectMode}
        onToggleSave={handleToggleSave}
        onJumpFloor={handleJumpFloor}
        onRemoveFloor={removeSavedFloor}
        onClearSaved={handleClearSaved}
      />
    </div>
  );
}
