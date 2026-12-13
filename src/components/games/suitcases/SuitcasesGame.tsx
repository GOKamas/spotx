'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  ROUNDS,
  VALUES,
  casesLeftThisRound,
  deal,
  finalChoice,
  formatEuro,
  myValue,
  newGame,
  noDeal,
  openCase,
  pickMine,
  winnings,
  type Game,
} from './logic';
import styles from './SuitcasesGame.module.css';

const REVEAL_MS = 1500; // πόση ώρα φαίνεται το ποσό της βαλίτσας που άνοιξε
const RING_MS = 1600; // "τηλέφωνο" πριν φανεί η προσφορά
const BIG = 20000; // από εδώ και πάνω, το ποσό θεωρείται "μεγάλο"

// ---- Ρεκόρ (localStorage) ----
const BEST_KEY = 'spotx_suitcases_best';
const listeners = new Set<() => void>();
const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0);
  } catch {
    return 0;
  }
};
/** Αποθηκεύει το ρεκόρ· επιστρέφει true μόνο όταν σπάει ΠΡΟΗΓΟΥΜΕΝΟ ρεκόρ */
function saveBest(v: number): boolean {
  const prev = readBest();
  if (v <= prev) return false;
  try {
    localStorage.setItem(BEST_KEY, String(v));
  } catch {
    /* */
  }
  listeners.forEach((l) => l());
  return prev > 0;
}
function useBest() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    readBest,
    () => 0,
  );
}

const LOW = VALUES.slice(0, VALUES.length / 2);
const HIGH = VALUES.slice(VALUES.length / 2);

export default function SuitcasesGame() {
  // Το ανακάτεμα γίνεται στο πρώτο κλικ (όχι στο render) ώστε server και browser να συμφωνούν
  const [game, setGame] = useState<Game | null>(null);
  const [revealing, setRevealing] = useState<{ id: number; value: number } | null>(null);
  const [ringing, setRinging] = useState(false);
  const [newRecord, setNewRecord] = useState(false);
  const best = useBest();

  const g = game;
  const phase = g?.phase ?? 'pick';
  const currentOffer = g?.offers[g.offers.length - 1] ?? 0;
  const showOffer = phase === 'offer' && !revealing;

  // Το ποσό που άνοιξε φαίνεται για λίγο και μετά κλείνει μόνο του
  useEffect(() => {
    if (!revealing) return;
    const t = setTimeout(() => setRevealing(null), REVEAL_MS);
    return () => clearTimeout(t);
  }, [revealing]);

  // Το τηλέφωνο χτυπάει λίγο πριν δούμε την προσφορά
  useEffect(() => {
    if (!showOffer) return;
    const t = setTimeout(() => setRinging(false), RING_MS);
    return () => clearTimeout(t);
  }, [showOffer]);

  const update = (next: Game) => {
    if (next.phase === 'offer' && g?.phase !== 'offer') setRinging(true);
    if (next.phase === 'done' && g?.phase !== 'done') {
      const won = winnings(next) ?? 0;
      setNewRecord(saveBest(won));
    }
    setGame(next);
  };

  const onCase = (id: number) => {
    if (revealing) return;
    if (!g || phase === 'pick') {
      update(pickMine(g ?? newGame(), id));
      return;
    }
    if (phase !== 'open') return;
    const c = g.cases.find((x) => x.id === id);
    if (!c || c.opened || id === g.mine) return;
    setRevealing({ id, value: c.value });
    update(openCase(g, id));
  };

  const restart = () => {
    setGame(null);
    setRevealing(null);
    setRinging(false);
    setNewRecord(false);
  };

  const opened = new Set(g?.cases.filter((c) => c.opened).map((c) => c.value) ?? []);
  const done = phase === 'done';
  const won = g ? winnings(g) : null;
  const mineVal = g ? myValue(g) : null;
  const otherLeft = g?.cases.find((c) => !c.opened && c.id !== g.mine);

  // ---- Μήνυμα κατάστασης ----
  let status = 'ΔΙΑΛΕΞΕ ΤΗ ΒΑΛΙΤΣΑ ΣΟΥ';
  if (phase === 'open' && g) {
    const left = casesLeftThisRound(g);
    status = `ΑΝΟΙΞΕ ${left} ${left === 1 ? 'ΒΑΛΙΤΣΑ' : 'ΒΑΛΙΤΣΕΣ'}`;
  }
  if (phase === 'offer') status = 'ΤΗΛΕΦΩΝΟ ΑΠΟ ΤΟΝ ΤΡΑΠΕΖΙΤΗ…';
  if (phase === 'swap') status = 'Η ΜΕΓΑΛΗ ΑΠΟΦΑΣΗ';
  if (done) status = 'ΤΕΛΟΣ ΠΑΙΧΝΙΔΙΟΥ';

  const board = (values: number[], high: boolean) => (
    <ul className={`${styles.values} ${high ? styles.high : ''}`}>
      {values.map((v) => (
        <li key={v} className={opened.has(v) ? styles.gone : ''}>
          {formatEuro(v)}
        </li>
      ))}
    </ul>
  );

  return (
    <div className={styles.wrap}>
      {/* ---- Πάνω μπάρα ---- */}
      <div className={styles.top}>
        <div className={styles.statusBox}>
          <span className={styles.round}>
            {g && !done && phase !== 'pick' ? `ΓΥΡΟΣ ${Math.min(g.round + 1, ROUNDS.length)}/${ROUNDS.length}` : 'ΒΑΛΙΤΣΕΣ'}
          </span>
          <strong className={styles.status}>{status}</strong>
        </div>
        <div className={styles.mineBox}>
          <span>Η ΒΑΛΙΤΣΑ ΣΟΥ</span>
          <strong>{g?.mine ? `#${g.mine}` : '—'}</strong>
        </div>
      </div>

      {g && g.offers.length > 0 && (
        <p className={styles.offers}>
          Προσφορές: {g.offers.map((o, i) => (
            <span key={i}>{formatEuro(o)}</span>
          ))}
        </p>
      )}

      <div className={styles.layout}>
        {board(LOW, false)}

        {/* ---- Οι βαλίτσες ---- */}
        <div className={styles.cases}>
          {Array.from({ length: VALUES.length }, (_, i) => i + 1).map((id) => {
            const c = g?.cases.find((x) => x.id === id);
            const isMine = g?.mine === id;
            const isOpen = Boolean(c?.opened) || (done && Boolean(c));
            const clickable = !done && (phase === 'pick' || (phase === 'open' && !isMine && !c?.opened));
            return (
              <button
                key={id}
                className={`${styles.case} ${isMine ? styles.mine : ''} ${isOpen ? styles.open : ''} ${
                  isOpen && c && c.value >= BIG ? styles.openBig : ''
                }`}
                onClick={() => onCase(id)}
                disabled={!clickable}
                aria-label={isOpen && c ? `Βαλίτσα ${id}: ${formatEuro(c.value)}` : `Βαλίτσα ${id}`}
              >
                {isOpen && c ? (
                  <span className={styles.amount}>{formatEuro(c.value)}</span>
                ) : (
                  <span className={styles.num}>{id}</span>
                )}
                {isMine && <span className={styles.mineTag}>ΔΙΚΗ ΣΟΥ</span>}
              </button>
            );
          })}
        </div>

        {board(HIGH, true)}
      </div>

      {best > 0 && <p className={styles.best}>🏆 Το ρεκόρ σου: {formatEuro(best)}</p>}

      {/* ---- Άνοιγμα βαλίτσας ---- */}
      {revealing && (
        <div className={styles.overlay} onClick={() => setRevealing(null)}>
          <div className={`${styles.reveal} ${revealing.value >= BIG ? styles.revealBig : ''}`}>
            <span className={styles.revealCase}>ΒΑΛΙΤΣΑ #{revealing.id}</span>
            <strong className={styles.revealAmount}>{formatEuro(revealing.value)}</strong>
            <span className={styles.revealSub}>
              {revealing.value >= BIG ? 'ΑΟΥΤΣ! 😱' : revealing.value <= 100 ? 'ΤΕΛΕΙΑ! 🙌' : 'ΟΚ… 😬'}
            </span>
          </div>
        </div>
      )}

      {/* ---- Προσφορά Τραπεζίτη ---- */}
      {showOffer && g && (
        <div className={styles.overlay}>
          <div className={styles.banker} role="dialog" aria-label="Προσφορά Τραπεζίτη">
            {ringing ? (
              <>
                <span className={styles.phone}>☎️</span>
                <p className={styles.ring}>Ο ΤΡΑΠΕΖΙΤΗΣ ΤΗΛΕΦΩΝΕΙ…</p>
              </>
            ) : (
              <>
                <p className={styles.bankerLabel}>Ο ΤΡΑΠΕΖΙΤΗΣ ΣΟΥ ΠΡΟΣΦΕΡΕΙ</p>
                <strong className={styles.offerAmount}>{formatEuro(currentOffer)}</strong>
                <p className={styles.question}>DEAL Ή ΟΧΙ;</p>
                <div className={styles.choices}>
                  <button className={styles.dealBtn} onClick={() => update(deal(g))}>
                    DEAL
                  </button>
                  <button className={styles.noDealBtn} onClick={() => update(noDeal(g))}>
                    NO DEAL
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ---- Τελική απόφαση: κρατάς ή αλλάζεις; ---- */}
      {phase === 'swap' && g && !revealing && (
        <div className={styles.overlay}>
          <div className={styles.banker} role="dialog" aria-label="Τελική απόφαση">
            <p className={styles.bankerLabel}>ΕΜΕΙΝΑΝ ΔΥΟ ΒΑΛΙΤΣΕΣ</p>
            <p className={styles.swapText}>
              Η δική σου <strong>#{g.mine}</strong> και η <strong>#{otherLeft?.id}</strong>. Η μία έχει{' '}
              <strong>{formatEuro(Math.min(mineVal ?? 0, otherLeft?.value ?? 0))}</strong> και η άλλη{' '}
              <strong>{formatEuro(Math.max(mineVal ?? 0, otherLeft?.value ?? 0))}</strong>.
            </p>
            <p className={styles.question}>ΚΡΑΤΑΣ Ή ΑΛΛΑΖΕΙΣ;</p>
            <div className={styles.choices}>
              <button className={styles.noDealBtn} onClick={() => update(finalChoice(g, false))}>
                ΚΡΑΤΑΩ #{g.mine}
              </button>
              <button className={styles.dealBtn} onClick={() => update(finalChoice(g, true))}>
                ΑΛΛΑΖΩ ΜΕ #{otherLeft?.id}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---- Αποτέλεσμα ---- */}
      {done && g && won !== null && (
        <div className={styles.result} role="status">
          <p className={styles.resultLabel}>{g.dealt !== null ? 'ΕΚΛΕΙΣΕΣ DEAL ΣΤΑ' : 'ΚΕΡΔΙΣΕΣ'}</p>
          <strong className={styles.resultAmount}>{formatEuro(won)}</strong>
          {g.dealt !== null && mineVal !== null && (
            <p className={styles.resultText}>
              Η βαλίτσα σου (#{g.mine}) είχε <strong>{formatEuro(mineVal)}</strong>.{' '}
              {g.dealt >= mineVal ? 'Έπαιξες έξυπνα! 😎' : 'Ουπς… θα έπρεπε να συνεχίσεις! 😬'}
            </p>
          )}
          {g.dealt === null && g.offers.length > 0 && (
            <p className={styles.resultText}>
              Η καλύτερη προσφορά που αρνήθηκες ήταν <strong>{formatEuro(Math.max(...g.offers))}</strong>.{' '}
              {won >= Math.max(...g.offers) ? 'Τα κότσια σου βγήκαν! 🔥' : 'Ο Τραπεζίτης γελάει… 😏'}
            </p>
          )}
          {newRecord && <p className={styles.record}>🏆 ΝΕΟ ΡΕΚΟΡ!</p>}
          <button className={styles.again} onClick={restart}>
            ΠΑΙΞΕ ΞΑΝΑ
          </button>
        </div>
      )}
    </div>
  );
}
