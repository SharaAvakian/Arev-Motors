import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import { useRef } from "react";
import heroVehicle from "../../assets/hero-vehicle.jpg";
import Button from "../../components/Button/Button";
import Icon from "../../components/Icon/Icon";
import type { Vehicle } from "../../types";
import styles from "./HeroSection.module.css";

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } },
};

interface HeroSectionProps {
  vehicle: Vehicle | null;
  vehicleCount: number | null;
}

/**
 * Shows the actual car in stock, not a generic lifestyle shot: the
 * image and its alt text come from the real API record when one is
 * loaded, and only fall back to the static asset (still real,
 * previously vetted inventory photography) while data is loading or if
 * the catalog is briefly empty. The horizon wash, the one warm light
 * band crossing low across the photo, is this site's single signature
 * moment and appears nowhere else on the page, everywhere else the
 * accent is used only as small deliberate marks.
 */
export default function HeroSection({ vehicle, vehicleCount }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  const image = vehicle?.images[0]?.image ?? heroVehicle;
  const imageAlt = vehicle
    ? `${vehicle.model.brand.name} ${vehicle.model.name}, in stock at Arev Motors`
    : "Electric vehicle from the Arev Motors lineup";

  return (
    <section ref={sectionRef} className={styles.hero}>
      <div className={`container ${styles.layout}`}>
        <motion.div className={styles.copy} variants={container} initial="hidden" animate="visible">
          <motion.p className={styles.eyebrow} variants={rise}>
            Arev Motors
          </motion.p>

          <motion.h1 className={styles.headline} variants={rise}>
            Electric vehicles,
            <br />
            imported properly.
          </motion.h1>

          <motion.p className={styles.subtitle} variants={rise}>
            Direct from premium Chinese manufacturers, inspected on arrival, and backed by real
            parts and service support in Yerevan.
          </motion.p>

          <motion.div className={styles.actions} variants={rise}>
            <Button to="/vehicles" variant="solid">
              Explore Vehicles
              <Icon name="arrow-right" size={16} />
            </Button>
            {vehicleCount !== null && (
              <span className={styles.statusPill}>
                <span className={styles.statusDot} aria-hidden="true" />
                {vehicleCount === 1 ? "1 vehicle in stock now" : `${vehicleCount} vehicles in stock now`}
              </span>
            )}
          </motion.div>
        </motion.div>

        <div className={styles.mediaColumn}>
          <motion.div
            className={styles.mediaFrame}
            style={{ y: imageY }}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <img src={image} alt={imageAlt} className={styles.image} />
            <span className={styles.horizonWash} aria-hidden="true" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
