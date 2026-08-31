import Icon from "../../components/Icon/Icon";
import styles from "./AccountPage.module.css";

/**
 * Placeholder, not a dead end. The account icon in the header needs
 * somewhere real to go, and this states plainly what is coming rather
 * than pretending a login system exists. Once real authentication
 * lands (see the `accounts` Django app), this becomes the actual login
 * and customer dashboard entry point at the same route.
 */
export default function AccountPage() {
  return (
    <div className={`container ${styles.page}`}>
      <Icon name="account" size={40} className={styles.icon} />
      <h1 className={styles.title}>Customer Accounts, Coming Soon</h1>
      <p className={styles.body}>
        Sign in, vehicle history, VIN-linked services, and parts requests are part of a later stage of this
        project. This page marks where that experience will live.
      </p>
    </div>
  );
}
