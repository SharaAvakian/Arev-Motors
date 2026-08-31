import { useEffect, useMemo, useState } from "react";
import { getVehicles } from "../../api";
import FilterPill from "../../components/FilterPill/FilterPill";
import Reveal from "../../components/Reveal/Reveal";
import StatusMessage from "../../components/StatusMessage/StatusMessage";
import VehicleCard from "../../components/VehicleCard/VehicleCard";
import VehicleCardSkeleton from "../../components/VehicleCardSkeleton/VehicleCardSkeleton";
import type { Vehicle } from "../../types";
import styles from "./VehicleListPage.module.css";

/**
 * Fetches the full catalog once, unfiltered, and filters by brand
 * client-side rather than a request per pill click. With a handful of
 * vehicles in stock, round-tripping to the API on every filter click
 * would be slower than just filtering locally, and it's what makes the
 * counts on each pill possible without a second endpoint.
 */
export default function VehicleListPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadVehicles() {
      setLoading(true);
      setError(null);
      try {
        const data = await getVehicles();
        if (!cancelled) setVehicles(data);
      } catch {
        if (!cancelled) setError("We couldn't load the vehicle list. Please try again shortly.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadVehicles();
    return () => {
      cancelled = true;
    };
  }, []);

  const brands = useMemo(() => {
    const byId = new Map<number, { id: number; name: string; count: number }>();
    for (const vehicle of vehicles) {
      const brand = vehicle.model.brand;
      const existing = byId.get(brand.id);
      if (existing) existing.count += 1;
      else byId.set(brand.id, { id: brand.id, name: brand.name, count: 1 });
    }
    return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [vehicles]);

  const filtered = useMemo(
    () => (selectedBrand === undefined ? vehicles : vehicles.filter((v) => v.model.brand.id === selectedBrand)),
    [vehicles, selectedBrand],
  );

  const selectedBrandName = brands.find((b) => b.id === selectedBrand)?.name;

  // With one or two results, a horizontal split card reads as curated
  // rather than a lone card stranded in a grid built for a dozen
  // listings, matching VehicleCard's own "large" treatment.
  const useLargeCards = filtered.length <= 2;

  return (
    <>
      <div className={`container ${styles.pageHeader}`}>
        <p className={styles.eyebrow}>Current Inventory</p>
        <h1 className={styles.title}>All Vehicles</h1>
      </div>

      <section className={`container ${styles.content}`}>
        {brands.length > 1 && (
          <div className={styles.filters} role="group" aria-label="Filter by brand">
            <FilterPill active={selectedBrand === undefined} onClick={() => setSelectedBrand(undefined)}>
              All
              <span className={styles.count}>{vehicles.length}</span>
            </FilterPill>
            {brands.map((brand) => (
              <FilterPill
                key={brand.id}
                active={selectedBrand === brand.id}
                onClick={() => setSelectedBrand(brand.id)}
              >
                {brand.name}
                <span className={styles.count}>{brand.count}</span>
              </FilterPill>
            ))}
          </div>
        )}

        {loading && (
          <div className={styles.grid}>
            {Array.from({ length: 3 }).map((_, i) => (
              <VehicleCardSkeleton key={i} />
            ))}
          </div>
        )}

        {!loading && error && <StatusMessage variant="error" message={error} />}

        {!loading && !error && vehicles.length === 0 && (
          <StatusMessage variant="empty" message="No vehicles are in stock right now. Check back soon." />
        )}

        {!loading && !error && vehicles.length > 0 && filtered.length === 0 && (
          <StatusMessage
            variant="empty"
            message={`No vehicles match ${selectedBrandName ?? "this filter"} right now. Try a different brand.`}
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className={`${styles.grid} ${useLargeCards ? styles.gridLarge : ""}`}>
            {filtered.map((vehicle, index) => (
              <Reveal key={vehicle.id} delay={Math.min(index * 0.06, 0.3)}>
                <VehicleCard vehicle={vehicle} size={useLargeCards ? "large" : "regular"} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
