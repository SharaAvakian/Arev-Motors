import { useState } from "react";
import Button from "../../components/Button/Button";
import Icon from "../../components/Icon/Icon";
import Reveal from "../../components/Reveal/Reveal";
import StatusMessage from "../../components/StatusMessage/StatusMessage";
import type { Vehicle } from "../../types";
import { formatStatus, titleCase } from "../../utils/format";
import styles from "./VehicleSpecSection.module.css";

interface VehicleSpecSectionProps {
  vehicles: Vehicle[];
  loading: boolean;
  error: string | null;
}

/**
 * With one to three vehicles in stock, the honest way to present the
 * catalog on the homepage is to give the actual car the space a
 * curated, low-volume inventory deserves, real gallery, a genuine spec
 * sheet, rather than a small card competing with grid padding built for
 * a dozen listings. Picks whichever vehicle the API returns first,
 * today the only one in stock, the same real record shown on the
 * catalog page and its own detail page. Spec values use the monospace
 * face so this reads like a data plate rather than marketing copy, and
 * every value is run through the shared formatter since the database
 * stores model names, colors, and statuses lowercase.
 */
export default function VehicleSpecSection({ vehicles, loading, error }: VehicleSpecSectionProps) {
  const [activeImage, setActiveImage] = useState(0);

  if (loading) {
    return (
      <section className={`container ${styles.statusWrap}`}>
        <StatusMessage variant="loading" message="Loading inventory…" />
      </section>
    );
  }

  if (error) {
    return (
      <section className={`container ${styles.statusWrap}`}>
        <StatusMessage variant="error" message={error} />
      </section>
    );
  }

  if (vehicles.length === 0) {
    return (
      <section className={`container ${styles.statusWrap}`}>
        <StatusMessage variant="empty" message="No vehicles are in stock right now. Check back soon." />
      </section>
    );
  }

  const vehicle = vehicles[0];
  const images = vehicle.images;
  const image = images[activeImage] ?? images[0];
  const title = `${vehicle.model.brand.name} ${titleCase(vehicle.model.name)}`;

  return (
    <section className={styles.section}>
      <div className={`container ${styles.layout}`}>
        <Reveal className={styles.media}>
          {image ? (
            <img src={image.image} alt={title} className={styles.image} />
          ) : (
            <div className={styles.placeholder}>Photo coming soon</div>
          )}

          {images.length > 1 && (
            <div className={styles.thumbRow} role="group" aria-label="Vehicle photos">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  className={`${styles.thumb} ${i === activeImage ? styles.thumbActive : ""}`}
                  onClick={() => setActiveImage(i)}
                  aria-label={`Show photo ${i + 1} of ${images.length}`}
                  aria-pressed={i === activeImage}
                >
                  <img src={img.image} alt="" />
                </button>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal delay={0.1} className={styles.info}>
          <p className={styles.eyebrow}>The Car In Stock</p>
          <h2 className={styles.name}>{title}</h2>

          <dl className={styles.specSheet}>
            <div className={styles.specRow}>
              <dt>Model Year</dt>
              <dd>{vehicle.year}</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Color</dt>
              <dd>{vehicle.color ? titleCase(vehicle.color) : "Not specified"}</dd>
            </div>
            <div className={styles.specRow}>
              <dt>Status</dt>
              <dd>{formatStatus(vehicle.status)}</dd>
            </div>
          </dl>

          <Button to={`/vehicles/${vehicle.id}`} variant="solid">
            View Full Details
            <Icon name="arrow-right" size={16} />
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
