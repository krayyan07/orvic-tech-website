import styles from './PortfolioGallery.module.css';

export default function OrbitMark({ loading = false }: { loading?: boolean }) {
  return <div className={styles.orbitCore} data-loading-orbits={loading ? '' : undefined} aria-hidden="true">
    <span className={styles.orbitTrack}><i /></span>
    <span className={styles.orbitTrack}><i /></span>
    <span className={styles.orbitTrack}><i /></span>
    <img src="/assets/orvic-lime-mark.svg" alt="" width="240" height="183" />
  </div>;
}
