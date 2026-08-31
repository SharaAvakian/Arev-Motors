import styles from "./StatusMessage.module.css";

interface StatusMessageProps {
  variant: "loading" | "error" | "empty";
  message: string;
}

/**
 * One component for the three non happy path states a data driven page
 * can be in, rather than three near identical components. The variant
 * only changes the visual treatment and ARIA role, not the structure.
 */
export default function StatusMessage({ variant, message }: StatusMessageProps) {
  return (
    <div className={`${styles.status} ${styles[variant]}`} role={variant === "error" ? "alert" : "status"}>
      {message}
    </div>
  );
}
