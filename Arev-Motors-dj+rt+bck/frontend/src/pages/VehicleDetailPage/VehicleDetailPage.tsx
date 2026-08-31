import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getVehicle } from "../../api";
import Button from "../../components/Button/Button";
import StatusMessage from "../../components/StatusMessage/StatusMessage";
import type { Vehicle } from "../../types";
import { formatStatus, titleCase } from "../../utils/format";
import styles from "./VehicleDetailPage.module.css";

export default function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getVehicle(Number(id))
      .then(setVehicle)
      .catch(() => setError("We couldn't find this vehicle. It may have been sold or removed."));
  }, [id]);

  if (error) {
    return (
      <div className="container">
        <StatusMessage variant="error" message={error} />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="container">
        <StatusMessage variant="loading" message="Loading vehicle…" />
      </div>
    );
  }

  const modelName = titleCase(vehicle.model.name);
  const title = `${vehicle.model.brand.name} ${modelName}`;
  const primaryImage = vehicle.images[0];

  // The contact flow is a mailto: link rather than a form submission,
  // matching how Stage 1 handled inquiries, since there is no lead
  // capture endpoint on the backend yet. Swap this for a real POST to a leads
  // API once one exists; the button itself won't need to change shape,
  // only its handler.
  const inquiryHref = `mailto:info@arevmotors.am?subject=${encodeURIComponent(
    `Inquiry: ${title} (${vehicle.year})`,
  )}`;

  return (
    <div className={`container ${styles.page}`}>
      <Link to="/vehicles" className={styles.back}>
        &larr; All vehicles
      </Link>

      <div className={styles.layout}>
        <div className={styles.gallery}>
          {primaryImage ? (
            <img src={primaryImage.image} alt={title} className={styles.mainImage} />
          ) : (
            <div className={styles.imagePlaceholder}>Photo coming soon</div>
          )}
          {vehicle.images.length > 1 && (
            <div className={styles.thumbRow}>
              {vehicle.images.slice(1).map((img) => (
                <img key={img.id} src={img.image} alt={img.caption || title} className={styles.thumb} />
              ))}
            </div>
          )}
        </div>

        <div className={styles.info}>
          <p className={styles.brand}>{vehicle.model.brand.name}</p>
          <h1 className={styles.name}>{modelName}</h1>

          <dl className={styles.specs}>
            <div>
              <dt>Year</dt>
              <dd>{vehicle.year}</dd>
            </div>
            <div>
              <dt>Color</dt>
              <dd>{vehicle.color ? titleCase(vehicle.color) : "Not specified"}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{formatStatus(vehicle.status)}</dd>
            </div>
          </dl>

          <Button href={inquiryHref} variant="solid" className={styles.cta}>
            Inquire About This Vehicle
          </Button>
        </div>
      </div>
    </div>
  );
}
