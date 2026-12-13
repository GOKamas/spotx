'use client';
import { useInstall, type Platform } from './InstallProvider';
import { STEPS } from './InstallGuide';
import styles from './AppPage.module.css';

/** Οδηγίες για όλες τις συσκευές — η δική σου εμφανίζεται πρώτη και τονισμένη */
export default function PlatformSteps() {
  const { platform } = useInstall();
  const order: Platform[] = [platform, ...(['ios', 'android', 'desktop'] as Platform[]).filter((p) => p !== platform)];

  return (
    <div className={styles.platforms}>
      {order.map((p) => (
        <section key={p} className={`${styles.platform} ${p === platform ? styles.mine : ''}`}>
          <h3>
            {STEPS[p].title}
            {p === platform && <span className={styles.badge}>Η ΣΥΣΚΕΥΗ ΣΟΥ</span>}
          </h3>
          <ol>
            {STEPS[p].steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
