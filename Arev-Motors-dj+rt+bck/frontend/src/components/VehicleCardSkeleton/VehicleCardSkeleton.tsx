import styles from "./VehicleCardSkeleton.module.css";

/**
 * Matches VehicleCard's real proportions (same aspect ratio media block,
 * same body padding) so the grid doesn't jump in height once the real
 * cards replace these, the actual problem with a plain "Loading…"
 * message above an empty grid.
 */
export default function VehicleCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.media} />
      <div className={styles.body}>
        <div className={styles.line} style={{ width: "40%" }} />
        <div className={styles.lineLarge} style={{ width: "70%" }} />
        <div className={styles.specs}>
          <div className={styles.line} style={{ width: "30%" }} />
          <div className={styles.line} style={{ width: "30%" }} />
        </div>
      </div>
    </div>
  );
}
