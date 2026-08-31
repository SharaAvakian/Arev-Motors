import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import arevMotorsLogo from "../../assets/arev-motors-logo.png";
import { useScrollDirection } from "../../hooks/useScrollDirection";
import { useScrolled } from "../../hooks/useScrolled";
import Icon from "../Icon/Icon";
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher";
import MobileNav from "../MobileNav/MobileNav";
import SearchOverlay from "../SearchOverlay/SearchOverlay";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import styles from "./SiteHeader.module.css";

// A list rather than hardcoded markup: only the vehicle catalog and the
// account placeholder exist as real destinations right now, but
// Services/Parts/About land here as this list grows, not as a header
// rewrite. Account is intentionally left out of this list, since it is
// reached through its own icon, not the primary nav, matching how most
// sites separate browsing navigation from account access.
const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Vehicles", to: "/vehicles" },
];

export default function SiteHeader() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const scrollDirection = useScrollDirection();
  const scrolled = useScrolled();

  const headerClasses = [
    styles.header,
    scrollDirection === "down" ? styles.hidden : "",
    scrolled ? styles.scrolled : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={headerClasses}>
        <div className={`container ${styles.inner}`}>
          <Link to="/" className={styles.brand} aria-label="Arev Motors home">
            <img src={arevMotorsLogo} alt="Arev Motors" className={styles.logo} />
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                // Only "/" needs exact matching. "/vehicles" should stay
                // highlighted on vehicle detail pages too (/vehicles/:id),
                // since the visitor is still within that section.
                end={link.to === "/"}
                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.actions}>
            <div className={styles.langSwitchDesktop}>
              <LanguageSwitcher />
            </div>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => setSearchOpen(true)}
              aria-label="Search vehicles"
            >
              <Icon name="search" size={19} />
            </button>
            <Link to="/account" className={styles.iconButton} aria-label="Account">
              <Icon name="account" size={19} />
            </Link>
            <ThemeToggle />
            <button
              type="button"
              className={`${styles.iconButton} ${styles.mobileOnly}`}
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>

      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} links={NAV_LINKS} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

/**
 * arev-motors-logo.png is derived from the real logo asset already used
 * on Stage 1 (product/assets/images/logo-full.png), not an invented
 * substitute. Two changes were made to the source file, both
 * reversible and both about fitting an existing asset into this
 * project rather than altering the design itself: the flat dark plate
 * baked behind the artwork was made transparent (the source file has
 * no alpha channel, so it only ever looked correct on that one exact
 * background color) so it now composites cleanly on both the light and
 * dark theme, and the "DRIVING THE FUTURE" tagline row was cropped off
 * since the wordmark and the car mark alone read better at header
 * scale. The original, unedited files remain in the Stage 1 project
 * untouched.
 */
