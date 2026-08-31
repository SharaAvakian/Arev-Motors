import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";
import styles from "./Button.module.css";

type CommonProps = {
  variant?: "solid" | "ghost";
  children: ReactNode;
  className?: string;
};

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined; to?: undefined };
type ButtonAsExternalLink = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; to?: undefined };
type ButtonAsInternalLink = CommonProps & Omit<LinkProps, "className"> & { to: string; href?: undefined };

type ButtonProps = ButtonAsButton | ButtonAsExternalLink | ButtonAsInternalLink;

/**
 * Shared button treatment used across the site. The accent fill and
 * hover sheen are the visual signature carried over from the Stage 1
 * design language, reimplemented natively here rather than reused as
 * CSS.
 *
 * Renders three ways depending on what's passed. A `to="/vehicles"`
 * prop renders a React Router `Link` (internal navigation, no full
 * page reload, participates in the page transition system). An
 * `href="mailto:..."` prop renders a plain anchor tag (for external or
 * non app URLs). Passing neither renders a real button (for in page
 * actions). Picking the wrong one of these silently breaks client side
 * routing, so the type signature makes `to` and `href` mutually
 * exclusive rather than leaving it to convention.
 */
export default function Button({ variant = "ghost", className, children, ...rest }: ButtonProps) {
  const classes = [styles.button, variant === "solid" ? styles.solid : styles.ghost, className]
    .filter(Boolean)
    .join(" ");

  if ("to" in rest && rest.to) {
    const { to, ...linkRest } = rest as ButtonAsInternalLink;
    return (
      <Link to={to} className={classes} {...linkRest}>
        <span className={styles.sheen} aria-hidden="true" />
        {children}
      </Link>
    );
  }

  if ("href" in rest && rest.href) {
    return (
      <a className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        <span className={styles.sheen} aria-hidden="true" />
        {children}
      </a>
    );
  }

  return (
    <button className={classes} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      <span className={styles.sheen} aria-hidden="true" />
      {children}
    </button>
  );
}
