import { Link } from "react-router-dom";
import type { Vehicle } from "../../types";
import { formatStatus, titleCase } from "../../utils/format";
import Icon from "../Icon/Icon";
import styles from "./VehicleCard.module.css";

interface VehicleCardProps {
  vehicle: Vehicle;
  /** "large" is for when this card is the only or one of two results,
   *  a horizontal split treatment that gives a small inventory room to
   *  read as curated rather than a lone card stranded in a grid built
   *  for a dozen listings. */
  size?: "regular" | "large";
}

export default function VehicleCard({ vehicle, size = "regular" }: VehicleCardProps) {
  const primaryImage = vehicle.images[0];
  const model = titleCase(vehicle.model.name);
  const title = `${vehicle.model.brand.name} ${model}`;

  return (
    <Link
      to={`/vehicles/${vehicle.id}`}
      className={`${styles.card} ${size === "large" ? styles.cardLarge : ""}`}
    >
      <div className={styles.media}>
        {primaryImage ? (
          <img src={primaryImage.image} alt={title} loading="lazy" />
        ) : (
          // No photo yet is a normal state for freshly added inventory,
          // not an error, so this reads as neutral rather than broken.
          <div className={styles.placeholder}>Photo coming soon</div>
        )}
      </div>
      <div className={styles.body}>
        <div>
          <p className={styles.brand}>{vehicle.model.brand.name}</p>
          <h3 className={styles.name}>{model}</h3>
          <dl className={styles.specs}>
            <div>
              <dt>Year</dt>
              <dd>{vehicle.year}</dd>
            </div>
            {vehicle.color && (
              <div>
                <dt>Color</dt>
                <dd>{titleCase(vehicle.color)}</dd>
              </div>
            )}
            <div>
              <dt>Status</dt>
              <dd>{formatStatus(vehicle.status)}</dd>
            </div>
          </dl>
        </div>

        <span className={styles.viewDetails}>
          View details
          <Icon name="arrow-right" size={14} />
        </span>
      </div>
    </Link>
  );
}
