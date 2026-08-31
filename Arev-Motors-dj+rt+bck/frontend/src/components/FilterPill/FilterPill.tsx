import type { ButtonHTMLAttributes } from "react";
import styles from "./FilterPill.module.css";

interface FilterPillProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export default function FilterPill({ active, className, ...rest }: FilterPillProps) {
  const classes = [styles.pill, active ? styles.active : "", className].filter(Boolean).join(" ");
  return <button type="button" className={classes} {...rest} />;
}
