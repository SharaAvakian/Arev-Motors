import { useEffect, useState } from "react";
import { getVehicles } from "../../api";
import type { Vehicle } from "../../types";
import ClosingStrip from "./ClosingStrip";
import HeroSection from "./HeroSection";
import TrustSection from "./TrustSection";
import VehicleSpecSection from "./VehicleSpecSection";

export default function HomePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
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
        if (!cancelled) setError("We couldn't load current inventory. Please try again shortly.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadVehicles();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <HeroSection vehicle={loading ? null : (vehicles[0] ?? null)} vehicleCount={loading ? null : vehicles.length} />
      <TrustSection />
      <VehicleSpecSection vehicles={vehicles} loading={loading} error={error} />
      <ClosingStrip />
    </>
  );
}
