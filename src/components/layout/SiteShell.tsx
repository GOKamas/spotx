'use client';
import { useState } from 'react';
import { RadioProvider, useRadio } from '@/components/radio/RadioProvider';
import NowPlayingBar from '@/components/radio/NowPlayingBar';
import NowPlayingPanel from '@/components/radio/NowPlayingPanel';
import { ChatProvider } from '@/components/chat/ChatProvider';
import ChatDock from '@/components/chat/ChatDock';
import { InstallProvider } from '@/components/app/InstallProvider';
import Header from './Header';
import Footer from './Footer';
import CookieBanner from './CookieBanner';
import LegalModal from './LegalModal';

/** Χώρος στο τέλος της σελίδας ώστε η μπάρα του player να μην κρύβει το footer */
function BarSpacer() {
  const { hasStarted } = useRadio();
  return hasStarted ? <div style={{ height: 'var(--bar-h)' }} aria-hidden="true" /> : null;
}

/**
 * Ό,τι μένει σταθερό σε όλες τις σελίδες. Επειδή ζει στο layout,
 * ο player και το chat ΔΕΝ ξαναφορτώνουν όταν αλλάζεις σελίδα.
 */
export default function SiteShell({ children }: { children: React.ReactNode }) {
  const [modal, setModal] = useState<'terms' | 'privacy' | null>(null);

  return (
    <RadioProvider>
      <InstallProvider>
      <ChatProvider>
        <Header />
        <main id="main">{children}</main>
        <Footer onOpenModal={setModal} />
        <BarSpacer />

        <NowPlayingBar />
        <NowPlayingPanel />
        <ChatDock />
        <CookieBanner onOpenPrivacy={() => setModal('privacy')} />

        <LegalModal title="ΟΡΟΙ ΧΡΗΣΗΣ" isOpen={modal === 'terms'} onClose={() => setModal(null)}>
          <h4>1. ΚΑΝΟΝΕΣ ΚΟΙΝΟΤΗΤΑΣ</h4>
          <p>
            Το SpotX είναι χώρος ελεύθερης έκφρασης. Απαγορεύονται αυστηρά η ρητορική μίσους, ο ρατσισμός και η
            παρενόχληση στο chat. Όσοι παραβιάζουν τους κανόνες αποκλείονται.
          </p>
          <h4>2. ΠΝΕΥΜΑΤΙΚΗ ΙΔΙΟΚΤΗΣΙΑ</h4>
          <p>Η μουσική και το περιεχόμενο που μεταδίδεται προορίζονται για προσωπική χρήση.</p>
        </LegalModal>

        <LegalModal title="ΠΟΛΙΤΙΚΗ ΑΠΟΡΡΗΤΟΥ" isOpen={modal === 'privacy'} onClose={() => setModal(null)}>
          <h4>ΤΙ ΔΕΔΟΜΕΝΑ ΚΡΑΤΑΜΕ</h4>
          <p>
            Μόνο τα απαραίτητα: το nickname που διαλέγεις για το chat (μόνο για όσο είσαι συνδεδεμένος), την IP σου για
            την προστασία από spam, και την κατά προσέγγιση τοποθεσία σου (μέσω IP) για να σου δείξουμε τον καιρό στο
            μενού.
          </p>
          <h4>COOKIES & ΤΟΠΙΚΗ ΑΠΟΘΗΚΕΥΣΗ</h4>
          <p>
            Χρησιμοποιούμε μόνο ό,τι χρειάζεται για να λειτουργεί το site: ένα προσωρινό cookie για το Wordle, και την
            τοπική αποθήκευση του browser για την ένταση του ήχου και την επιλογή σου για τα cookies. Δεν
            χρησιμοποιούμε cookies διαφήμισης.
          </p>
        </LegalModal>
      </ChatProvider>
      </InstallProvider>
    </RadioProvider>
  );
}
