import { useState } from "react";
import styles from "./LanguageSwitcher.module.css";

const LANGUAGES = [
  { code: "en", label: "EN" },
  { code: "hy", label: "ՀԱՅ" },
  { code: "ru", label: "RU" },
] as const;

/**
 * UI-only for now: there is no i18n setup in this project yet (no
 * translated copy, no routing per language), so selecting a language
 * here only changes which pill is marked active, it does not translate
 * the page. Wiring this up for real means picking and adding an i18n
 * library (react-i18next or similar) plus translated content for every
 * page, which is out of scope for this pass, this is frontend-only,
 * no new dependencies. Left in place, not hidden, so the real gap is
 * visible rather than silently missing.
 *
 * TODO: wire to real i18n once translated copy exists for hy/ru.
 */
export default function LanguageSwitcher() {
  const [active, setActive] = useState<(typeof LANGUAGES)[number]["code"]>("en");

  return (
    <div className={styles.switcher} role="group" aria-label="Choose language">
      {LANGUAGES.map((lang) => (
        <button
          key={lang.code}
          type="button"
          className={`${styles.pill} ${active === lang.code ? styles.pillActive : ""}`}
          aria-pressed={active === lang.code}
          onClick={() => setActive(lang.code)}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}
