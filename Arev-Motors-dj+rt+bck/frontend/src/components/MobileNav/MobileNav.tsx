import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import Icon from "../Icon/Icon";
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher";
import styles from "./MobileNav.module.css";

interface NavLink {
  label: string;
  to: string;
}

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  links: NavLink[];
}

export default function MobileNav({ open, onClose, links }: MobileNavProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            className={styles.panel}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <button type="button" onClick={onClose} className={styles.closeButton} aria-label="Close menu">
              <Icon name="close" size={22} />
            </button>

            <nav className={styles.links}>
              {links.map((link, index) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.05, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link to={link.to} onClick={onClose} className={styles.link}>
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className={styles.langRow}>
              <LanguageSwitcher />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
