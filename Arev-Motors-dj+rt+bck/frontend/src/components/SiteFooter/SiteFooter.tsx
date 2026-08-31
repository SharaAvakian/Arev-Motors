import arevMotorsLogo from "../../assets/arev-motors-logo.png";
import styles from "./SiteFooter.module.css";

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <img src={arevMotorsLogo} alt="Arev Motors" className={styles.logo} />
        <div className={styles.text}>
          <p className={styles.copy}>&copy; {new Date().getFullYear()} Arev Motors</p>
          <p className={styles.tagline}>Premium electric vehicles, imported.</p>
        </div>
      </div>
    </footer>
  );
}
