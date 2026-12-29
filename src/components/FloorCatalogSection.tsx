import { BUILDING_NAME, SAMPLE_CONCEPTS } from '../data/building';
import { GALLERY_ITEMS, type GalleryCardItem } from '../data/floorCatalog';
import type { RoomId, ScreenMode } from '../types';

interface FloorCatalogSectionProps {
  activeFloor: number;
  onViewBalcony: (floor: number) => void;
  onOpenBedroomSun: (floor: number, sunTime?: number) => void;
  onOpenRoom: (floor: number, room: RoomId) => void;
  onSelectMode: (mode: ScreenMode) => void;
}

export function FloorCatalogSection({
  activeFloor,
  onViewBalcony,
  onOpenBedroomSun,
  onOpenRoom,
  onSelectMode,
}: FloorCatalogSectionProps) {
  const handleGalleryClick = (item: GalleryCardItem) => {
    if (item.action.type === 'room') {
      onOpenRoom(item.action.floor, item.action.room);
      return;
    }
    if (item.action.mode === 'bedroom') {
      onOpenBedroomSun(item.action.floor ?? activeFloor, item.action.sunTime);
    } else if (item.action.mode === 'view') {
      onViewBalcony(item.action.floor ?? activeFloor);
    } else {
      onSelectMode(item.action.mode);
    }
  };

  return (
    <div className="editorial-shell">
      {/* OVERVIEW STATS STRIP */}
      <section className="ed-section ed-intro" aria-label="Residence overview">
        <div className="ed-container">
          <div className="ed-intro-grid">
            <div>
              <span className="ed-eyebrow">LAKESIDE RESIDENCES · WEST-FACING</span>
              <h2 className="ed-title">
                {BUILDING_NAME} — Crafted for Light &amp; Water
              </h2>
              <p className="ed-lead">
                Explore serene interiors, morning-to-evening sunlight, and panoramic lake horizons.
                Tap any photograph below to jump straight back into the interactive tower above.
              </p>
            </div>
            <div className="ed-stats">
              <div className="ed-stat">
                <strong>22</strong>
                <span>Residential Floors</span>
              </div>
              <div className="ed-stat">
                <strong>1,075–2,150</strong>
                <span>Carpet Area (sq ft)</span>
              </div>
              <div className="ed-stat">
                <strong>180°</strong>
                <span>Lake &amp; Park Views</span>
              </div>
              <div className="ed-stat">
                <strong>Q4 2027</strong>
                <span>Target Handover</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REAL PHOTOGRAPHY GALLERY */}
      <section id="gallery" className="ed-section" aria-labelledby="gallery-heading">
        <div className="ed-container">
          <div className="ed-section-head">
            <div>
              <span className="ed-eyebrow">VISUAL SHOWCASE</span>
              <h2 id="gallery-heading" className="ed-heading">
                Interiors, Light &amp; Horizons
              </h2>
            </div>
            <button
              type="button"
              className="ed-ghost-btn"
              onClick={() => onOpenBedroomSun(activeFloor)}
            >
              Try 7 AM → 6 PM Sun
            </button>
          </div>

          <div className="ed-gallery-grid">
            {GALLERY_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`ed-gallery-card${item.span === 'wide' ? ' is-wide' : ''}`}
                onClick={() => handleGalleryClick(item)}
              >
                <img src={item.image} alt={item.title} loading="lazy" />
                <div className="ed-gallery-scrim" />
                <span className="ed-gallery-tag">{item.tag}</span>
                <div className="ed-gallery-meta">
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SAMPLE CONCEPTS FROM PDF */}
      <section id="concepts" className="ed-section ed-concepts" aria-labelledby="concepts-heading">
        <div className="ed-container">
          <div className="ed-section-head">
            <div>
              <span className="ed-eyebrow">ARCHITECTURAL STUDIES</span>
              <h2 id="concepts-heading" className="ed-heading">
                Companion Concept Studies
              </h2>
            </div>
          </div>

          <div className="ed-concepts-grid">
            {SAMPLE_CONCEPTS.map((c) => (
              <div key={c.id} className="ed-concept-card">
                <div className="ed-concept-media">
                  <img src={c.image} alt={c.name} loading="lazy" />
                </div>
                <div className="ed-concept-body">
                  <h3>{c.name}</h3>
                  <p>{c.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
