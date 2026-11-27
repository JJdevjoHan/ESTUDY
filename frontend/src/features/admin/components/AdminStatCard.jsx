import styles from './AdminWidgets.module.css';

export default function AdminStatCard({ label, value, detail, icon: Icon, tone = 'dark' }) {
  return (
    <article className={styles.statCard}>
      <div className={styles.statTopline}>
        <span>{label}</span>
        <span className={`${styles.statIcon} ${styles[tone]}`} aria-hidden="true">
          <Icon size={16} />
        </span>
      </div>
      <p className={styles.statValue}>{value}</p>
      <p className={styles.statDetail}>{detail}</p>
    </article>
  );
}
