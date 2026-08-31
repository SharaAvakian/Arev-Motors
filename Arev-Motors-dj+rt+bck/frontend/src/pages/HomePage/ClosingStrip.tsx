import Button from "../../components/Button/Button";
import Icon from "../../components/Icon/Icon";
import Reveal from "../../components/Reveal/Reveal";
import styles from "./ClosingStrip.module.css";

/**
 * Deliberately light, no background photograph. The hero already
 * carries the one large image on this page; a second full bleed photo
 * moment here would compete with it rather than closing the page out
 * quietly.
 */
export default function ClosingStrip() {
  return (
    <section className={styles.section}>
      <div className="container">
        <Reveal className={styles.row}>
          <h2 className={styles.title}>Have a question before you decide?</h2>
          <div className={styles.actions}>
            <Button href="mailto:info@arevmotors.am" variant="solid">
              <Icon name="mail" size={16} />
              Enquire
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
