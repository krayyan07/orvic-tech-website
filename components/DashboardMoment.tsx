import styles from './DashboardMoment.module.css';

export function DashboardMoment({ product }: { product: string }) {
  return <div className={styles.moment} data-dashboard-moment={product} aria-hidden="true"><i /></div>;
}
