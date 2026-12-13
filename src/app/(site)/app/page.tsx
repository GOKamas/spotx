import type { Metadata } from 'next';
import InstallButton from '@/components/app/InstallButton';
import PlatformSteps from '@/components/app/PlatformSteps';
import { pageMetadata } from '@/lib/seo';
import styles from '@/components/app/AppPage.module.css';

export const metadata: Metadata = pageMetadata(
  'Κατέβασε το app',
  'Βάλε το SpotX στην αρχική οθόνη του κινητού ή του υπολογιστή σου: ραδιόφωνο με ένα tap, chat, quiz και games. Δωρεάν, χωρίς App Store.',
  '/app',
);

// Ψεύτικα "apps" για την οθόνη του κινητού στο mockup
const FAKE_APPS = ['#33d6ff', '#3dff6e', '#ff9a1a', '#ff4fb8', '#ffffff', '#b23cff', '#ffd400', '#1e5bff', '#ff2a2a', '#0e8a8a', '#f4f4f4'];

export default function AppPage() {
  return (
    <div className={`page ${styles.page}`}>
      <div className={styles.hero}>
        <div className={styles.text}>
          <span className="pageKicker">ΤΟ APP — ΔΩΡΕΑΝ</span>
          <h1 className={styles.title}>
            ΤΟ SPOTX ΣΤΗΝ <span>ΤΣΕΠΗ ΣΟΥ</span>
          </h1>
          <ul className={styles.bullets}>
            <li>📻 Ραδιόφωνο με ένα tap — παίζει και με κλειδωμένη οθόνη</li>
            <li>🎮 Όλα τα games και τα quiz, σε πλήρη οθόνη</li>
            <li>💬 Το chat της παρέας πάντα ανοιχτό</li>
            <li>⚡ Χωρίς App Store / Google Play — ενημερώνεται μόνο του</li>
          </ul>
          <InstallButton variant="big" />
          <p className={styles.note}>Πιάνει ελάχιστο χώρο και το βγάζεις όποτε θες, όπως κάθε app.</p>
        </div>

        {/* Mockup κινητού με το εικονίδιο στην αρχική οθόνη */}
        <div className={styles.phone} aria-hidden="true">
          <div className={styles.notch} />
          <div className={styles.screen}>
            <div className={styles.grid}>
              {FAKE_APPS.slice(0, 6).map((c, i) => (
                <span key={i} className={styles.fake} style={{ background: c }} />
              ))}
              <span className={styles.ours}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/pwa-icon/192" alt="" width={192} height={192} />
                <small>SpotX</small>
              </span>
              {FAKE_APPS.slice(6).map((c, i) => (
                <span key={i} className={styles.fake} style={{ background: c }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <h2 className={styles.howTitle}>ΠΩΣ ΤΟ ΚΑΤΕΒΑΖΩ</h2>
      <PlatformSteps />
    </div>
  );
}
