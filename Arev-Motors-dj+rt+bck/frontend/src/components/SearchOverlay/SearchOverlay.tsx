import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getVehicles } from "../../api";
import type { Vehicle } from "../../types";
import Icon from "../Icon/Icon";
import styles from "./SearchOverlay.module.css";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Real search, not a decorative icon. It filters against the vehicle
 * catalog by brand and model name. There is no text search API endpoint
 * yet, so this fetches the full in stock list once when opened and
 * filters on the client. That is fine at today's inventory size, but
 * worth moving to the server (a `?q=` param on /api/vehicles/) once
 * the catalog is large enough that shipping the whole list becomes
 * wasteful.
 */
export default function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    if (!open) return;
    getVehicles()
      .then(setVehicles)
      .catch(() => setVehicles([]));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return vehicles.filter((vehicle) => {
      const haystack = `${vehicle.model.brand.name} ${vehicle.model.name}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [query, vehicles]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className={styles.panel}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.inputRow}>
              <Icon name="search" size={20} className={styles.inputIcon} />
              <input
                type="text"
                autoFocus
                placeholder="Search by brand or model…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className={styles.input}
              />
              <button type="button" onClick={onClose} className={styles.closeButton} aria-label="Close search">
                <Icon name="close" size={18} />
              </button>
            </div>

            {query.trim() && (
              <div className={styles.results}>
                {results.length === 0 ? (
                  <p className={styles.empty}>No vehicles match &ldquo;{query}&rdquo;.</p>
                ) : (
                  results.map((vehicle) => (
                    <Link key={vehicle.id} to={`/vehicles/${vehicle.id}`} className={styles.result} onClick={onClose}>
                      <span className={styles.resultBrand}>{vehicle.model.brand.name}</span>
                      <span>{vehicle.model.name}</span>
                      <span className={styles.resultYear}>{vehicle.year}</span>
                    </Link>
                  ))
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
