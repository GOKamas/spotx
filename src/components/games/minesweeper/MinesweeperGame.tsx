'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { LEVELS, chord, newGame, reveal, toggleFlag, type Game, type LevelId } from './logic';
import styles from './MinesweeperGame.module.css';

const LONG_PRESS_MS = 380;
const BEST_KEY = 'spotx_mines_best';

// ---- Ρεκόρ (localStorage) ----
type Best = Partial<Record<LevelId, number>>;
const bestListeners = new Set<() => void>();
function readBestRaw(): string {
  try {
    return localStorage.getItem(BEST_KEY) ?? '{}';
  } catch {
    return '{}';
  }
}
function saveBest(level: LevelId, seconds: number): boolean {
  const best: Best = JSON.parse(readBestRaw());
  if (best[level] !== undefined && best[level]! <= seconds) return false;
  best[level] = seconds;
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(best));
  } catch {
    /* */
  }
  bestListeners.forEach((l) => l());
  return true;
}
function useBest(): Best {
  const raw = useSyncExternalStore(
    (cb) => {
      bestListeners.add(cb);
      return () => bestListeners.delete(cb);
    },
    readBestRaw,
    () => '{}',
  );
  return JSON.parse(raw) as Best;
}

const isPortrait = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches;

/** 3ψήφιο "LED" νούμερο, όπως στο κλασικό */
function Lcd({ value, label }: { value: number; label: string }) {
  const v = Math.max(-99, Math.min(999, value));
  const text = v < 0 ? `-${String(-v).padStart(2, '0')}` : String(v).padStart(3, '0');
  return (
    <span className={styles.lcd} aria-label={`${label}: ${v}`}>
      <span className={styles.lcdGhost} aria-hidden="true">
        888
      </span>
      <span className={styles.lcdValue} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

export default function MinesweeperGame() {
  const [game, setGame] = useState<Game>(() => newGame('easy'));
  const [flagMode, setFlagMode] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [newRecord, setNewRecord] = useState(false);
  const best = useBest();

  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);

  // ---- Χρονόμετρο ----
  useEffect(() => {
    if (game.status !== 'playing' || !game.startedAt) return;
    const started = game.startedAt;
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 250);
    return () => clearInterval(t);
  }, [game.status, game.startedAt]);

  const seconds =
    game.status === 'won' || game.status === 'lost'
      ? Math.floor(((game.finishedAt ?? 0) - (game.startedAt ?? 0)) / 1000)
      : game.status === 'ready'
        ? 0
        : elapsed;

  const start = useCallback((level: LevelId) => {
    setGame(newGame(level, isPortrait()));
    setElapsed(0);
    setNewRecord(false);
  }, []);

  // Νίκη → ρεκόρ
  const apply = (next: Game) => {
    if (next.status === 'won' && game.status !== 'won' && next.startedAt && next.finishedAt) {
      const secs = Math.max(1, Math.round((next.finishedAt - next.startedAt) / 1000));
      setNewRecord(saveBest(next.level, secs));
    }
    setGame(next);
  };

  const onCellClick = (i: number) => {
    if (longPressed.current) {
      longPressed.current = false;
      return;
    }
    const cell = game.cells[i];
    if (cell.state === 'revealed') return apply(chord(game, i));
    if (flagMode) return apply(toggleFlag(game, i));
    if (cell.state === 'flagged') return;
    apply(reveal(game, i));
  };

  const onContextMenu = (e: React.MouseEvent, i: number) => {
    e.preventDefault();
    if (game.cells[i].state === 'revealed') return apply(chord(game, i));
    apply(toggleFlag(game, i));
  };

  // Παρατεταμένο πάτημα (κινητό) = σημαία
  const onPointerDown = (e: React.PointerEvent, i: number) => {
    longPressed.current = false;
    if (e.pointerType === 'mouse') {
      if (e.button === 0) setPressing(true);
      return;
    }
    setPressing(true);
    pressTimer.current = setTimeout(() => {
      longPressed.current = true;
      setPressing(false);
      if (game.cells[i].state !== 'revealed') {
        apply(toggleFlag(game, i));
        navigator.vibrate?.(30);
      }
    }, LONG_PRESS_MS);
  };
  const cancelPress = () => {
    setPressing(false);
    if (pressTimer.current) clearTimeout(pressTimer.current);
  };

  const ended = game.status === 'won' || game.status === 'lost';
  let face = '🙂';
  if (pressing && !ended) face = '😮';
  if (game.status === 'won') face = '😎';
  if (game.status === 'lost') face = '😵';

  return (
    <div className={styles.wrap}>
      {/* ---- Επίπεδα ---- */}
      <div className={styles.levels} role="group" aria-label="Επίπεδο">
        {(Object.keys(LEVELS) as LevelId[]).map((id) => (
          <button
            key={id}
            className={`${styles.level} ${game.level === id ? styles.levelOn : ''}`}
            onClick={() => start(id)}
            aria-pressed={game.level === id}
          >
            {LEVELS[id].label}
            <small>
              {LEVELS[id].mines} νάρκες{best[id] ? ` · ρεκόρ ${best[id]}″` : ''}
            </small>
          </button>
        ))}
      </div>

      <div className={styles.machine}>
        {/* ---- Πάνελ: νάρκες / φατσούλα / χρόνος ---- */}
        <div className={styles.panel}>
          <Lcd value={game.mines - game.flags} label="Νάρκες που απομένουν" />
          <button className={styles.face} onClick={() => start(game.level)} aria-label="Νέο παιχνίδι">
            {face}
          </button>
          <Lcd value={seconds} label="Δευτερόλεπτα" />
        </div>

        {/* ---- Ταμπλό ---- */}
        <div className={styles.scroller}>
          <div
            className={`${styles.board} ${ended ? styles.ended : ''}`}
            style={{ gridTemplateColumns: `repeat(${game.cols}, var(--cell))` }}
            data-size={game.cols > 16 || game.rows > 16 ? 'l' : game.cols > 9 ? 'm' : 's'}
            onPointerUp={cancelPress}
            onPointerLeave={cancelPress}
            onPointerCancel={cancelPress}
          >
            {game.cells.map((cell, i) => {
              const lost = game.status === 'lost';
              let content: React.ReactNode = null;
              let cls = styles.cell;
              if (cell.state === 'revealed') {
                cls += ` ${styles.open}`;
                if (cell.mine) {
                  content = '💣';
                  if (i === game.exploded) cls += ` ${styles.boom}`;
                } else if (cell.adjacent > 0) {
                  content = cell.adjacent;
                  cls += ` ${styles[`n${cell.adjacent}`]}`;
                }
              } else if (cell.state === 'flagged') {
                content = '🚩';
                if (lost && !cell.mine) {
                  cls += ` ${styles.wrong}`; // λάθος σημαία
                  content = '❌';
                }
              }
              return (
                <button
                  key={i}
                  className={cls}
                  onClick={() => onCellClick(i)}
                  onContextMenu={(e) => onContextMenu(e, i)}
                  onPointerDown={(e) => onPointerDown(e, i)}
                  disabled={ended}
                  aria-label={
                    cell.state === 'revealed'
                      ? cell.mine
                        ? 'νάρκη'
                        : `${cell.adjacent}`
                      : cell.state === 'flagged'
                        ? 'σημαία'
                        : 'κλειστό'
                  }
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>

        {/* ---- Διακόπτης σημαίας (κυρίως για κινητά) ---- */}
        <div className={styles.modeBar}>
          <button
            className={`${styles.mode} ${!flagMode ? styles.modeOn : ''}`}
            onClick={() => setFlagMode(false)}
            aria-pressed={!flagMode}
          >
            ⛏️ ΣΚΑΨΕ
          </button>
          <button
            className={`${styles.mode} ${flagMode ? styles.modeOn : ''}`}
            onClick={() => setFlagMode(true)}
            aria-pressed={flagMode}
          >
            🚩 ΣΗΜΑΙΑ
          </button>
        </div>
      </div>

      {ended && (
        <div className={styles.result} role="status">
          <p className={styles.resultTitle}>
            {game.status === 'won' ? `ΚΑΘΑΡΟ ΤΟ ΝΑΡΚΟΠΕΔΙΟ ΣΕ ${Math.max(1, seconds)}″!` : 'ΜΠΟΥΜ! 💥'}
          </p>
          {newRecord && <p className={styles.record}>🏆 ΝΕΟ ΡΕΚΟΡ!</p>}
          <button className={styles.again} onClick={() => start(game.level)}>
            ΠΑΙΞΕ ΞΑΝΑ
          </button>
        </div>
      )}

      <p className={`${styles.hint} ${styles.hintDesk}`}>
        Αριστερό κλικ ανοίγει, δεξί κλικ βάζει σημαία. Κλικ σε αριθμό που έχει γύρω του όσες σημαίες λέει, ανοίγει
        όλους τους γείτονες μαζί.
      </p>
      <p className={`${styles.hint} ${styles.hintMob}`}>
        Πάτα για να σκάψεις, πάτα παρατεταμένα για σημαία (ή γύρνα τον διακόπτη σε 🚩).
      </p>
    </div>
  );
}
