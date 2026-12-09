import { LANDING } from '@/data/landing';
import styles from './RegistrationStrip.module.css';

export function RegistrationStrip() {
  return (
    <div className={styles.registration}>
      <ul className="wrap" aria-label="Registration details" role="list">
        {LANDING.registration.map(({ title, description }) => (
          <li key={title}><small>{title}</small><b>{description}</b></li>
        ))}
      </ul>
    </div>
  );
}
