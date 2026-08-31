import Reveal from "../../components/Reveal/Reveal";
import styles from "./TrustSection.module.css";

/**
 * Trust is the actual reason to buy here instead of importing directly:
 * inspection, warranty, and local parts and service are what a
 * grey-market import can't offer. That claim gets real typographic
 * weight, large running statements with generous space around them,
 * rather than three icon badges in a row, which was the previous
 * treatment and reads as decoration rather than conviction at this
 * scale. No photograph in this section on purpose: the hero already
 * carries the one large image on this page, and a second big photo
 * here would compete with it instead of letting the claim stand on its
 * own.
 */
export default function TrustSection() {
  return (
    <section className={styles.section}>
      <div className={`container ${styles.layout}`}>
        <Reveal>
          <p className={styles.eyebrow}>The Difference</p>
        </Reveal>

        <Reveal delay={0.05} className={styles.statement}>
          <p>Every vehicle is imported directly from the manufacturer, not through a reseller.</p>
        </Reveal>
        <Reveal delay={0.1} className={styles.statement}>
          <p>Every vehicle is inspected on arrival, before it ever reaches you.</p>
        </Reveal>
        <Reveal delay={0.15} className={styles.statement}>
          <p>Every vehicle is backed by real parts and service support here in Yerevan, not just the sale.</p>
        </Reveal>
      </div>
    </section>
  );
}
