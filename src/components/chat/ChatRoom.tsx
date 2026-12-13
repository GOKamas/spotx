'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Pusher, { type PresenceChannel } from 'pusher-js';
import type { EmojiClickData } from 'emoji-picker-react';
import { CloseIcon, MinimizeIcon } from '@/components/radio/icons';
import { useChat } from './ChatProvider';
import {
  CHAT_AVATARS,
  MAX_MESSAGE,
  MAX_NICK,
  MESSAGES_CHANNEL,
  PRESENCE_CHANNEL,
  type ChatMessage,
} from './chatConfig';
import styles from './ChatRoom.module.css';

const EmojiPicker = dynamic(() => import('emoji-picker-react'), { ssr: false });

interface ChatUser {
  id: string;
  nickname: string;
  avatar: string;
}

type FeedItem = (ChatMessage & { kind: 'msg' }) | { kind: 'system'; id: string; text: string };

const SESSION_KEY = 'spotx_chat_user';

function loadUser(): ChatUser | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as ChatUser) : null;
  } catch {
    return null;
  }
}

const fmtTime = (ts: number) =>
  new Date(ts).toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' });

export default function ChatRoom({ visible }: { visible: boolean }) {
  const { minimizeChat, closeChat, addUnread } = useChat();

  // Αν έχει μπει ήδη σε αυτή την καρτέλα, δεν ξαναρωτάμε nickname (το component τρέχει μόνο στον browser)
  const [user, setUser] = useState<ChatUser | null>(loadUser);
  const [draftNick, setDraftNick] = useState('');
  const [draftAvatar, setDraftAvatar] = useState(CHAT_AVATARS[0]);

  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [online, setOnline] = useState<{ nickname: string; avatar: string }[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(visible);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    visibleRef.current = visible;
    if (visible) inputRef.current?.focus();
  }, [visible]);

  const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
  const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
  const configured = Boolean(key && cluster);

  // ---- Σύνδεση στο Pusher ----
  useEffect(() => {
    if (!user || !key || !cluster) return;

    const pusher = new Pusher(key, {
      cluster,
      channelAuthorization: {
        endpoint: '/api/pusher/auth',
        transport: 'ajax',
        params: { uid: user.id, nickname: user.nickname, avatar: user.avatar },
      },
    });

    // Μηνύματα
    const messages = pusher.subscribe(MESSAGES_CHANNEL);
    messages.bind('new-message', (data: ChatMessage & { time?: string }) => {
      const msg: ChatMessage = {
        id: data.id ?? `${data.nickname}-${data.text}-${Date.now()}`,
        uid: data.uid,
        nickname: data.nickname,
        avatar: data.avatar,
        text: data.text,
        ts: data.ts ?? Date.now(),
      };
      setFeed((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev.slice(-149), { ...msg, kind: 'msg' }]));
      if (!visibleRef.current && msg.uid !== user.id) addUnread();
    });

    // Ποιοι είναι online (presence channel)
    const presence = pusher.subscribe(PRESENCE_CHANNEL) as PresenceChannel;
    const syncMembers = () => {
      const list: { nickname: string; avatar: string }[] = [];
      presence.members.each((m: { info: { nickname: string; avatar: string } }) => list.push(m.info));
      setOnline(list);
    };
    presence.bind('pusher:subscription_succeeded', syncMembers);
    presence.bind('pusher:member_added', (m: { id: string; info: { nickname: string } }) => {
      syncMembers();
      setFeed((prev) => [...prev, { kind: 'system', id: `join-${m.id}-${Date.now()}`, text: `${m.info.nickname} μπήκε στο chat` }]);
    });
    presence.bind('pusher:member_removed', syncMembers);

    return () => {
      pusher.unsubscribe(MESSAGES_CHANNEL);
      pusher.unsubscribe(PRESENCE_CHANNEL);
      pusher.disconnect();
    };
  }, [user, addUnread, key, cluster]);

  // Auto-scroll στο τελευταίο μήνυμα
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [feed, visible]);

  const enter = (e: React.FormEvent) => {
    e.preventDefault();
    const nickname = draftNick.trim();
    if (nickname.length < 2) return;
    const next: ChatUser = { id: crypto.randomUUID(), nickname, avatar: draftAvatar };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      /* private mode */
    }
    setUser(next);
  };

  const leave = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* */
    }
    closeChat();
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || !user || sending) return;
    setSending(true);
    setError('');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: value, uid: user.id, nickname: user.nickname, avatar: user.avatar }),
      });
      if (res.status === 429) {
        setError('Πιο αργά! Περίμενε λίγα δευτερόλεπτα.');
      } else if (!res.ok) {
        setError('Δεν στάλθηκε. Δοκίμασε ξανά.');
      } else {
        setText('');
        setShowEmoji(false);
      }
    } catch {
      setError('Δεν στάλθηκε. Δοκίμασε ξανά.');
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  // ---------- Header (κοινό και στις δύο οθόνες) ----------
  const header = (
    <header className={styles.head}>
      <div className={styles.headInfo}>
        <span className={styles.title}>LIVE CHAT</span>
        {user && (
          <span className={styles.online}>
            <span className={styles.greenDot} />
            {online.length || 1} online
            <span className={styles.avatars}>
              {online.slice(0, 6).map((u, i) => (
                <span key={`${u.nickname}-${i}`} title={u.nickname}>
                  {u.avatar}
                </span>
              ))}
            </span>
          </span>
        )}
      </div>
      <button className={styles.headBtn} onClick={minimizeChat} aria-label="Ελαχιστοποίηση">
        <MinimizeIcon />
      </button>
      <button className={styles.headBtn} onClick={user ? leave : closeChat} aria-label="Κλείσιμο chat">
        <CloseIcon />
      </button>
    </header>
  );

  // ---------- Οθόνη Α: nickname ----------
  if (!user) {
    return (
      <>
        {header}
        <form className={styles.login} onSubmit={enter}>
          <p className={styles.loginTitle}>Μπες στην παρέα</p>
          <p className={styles.loginSub}>Διάλεξε nickname και avatar — χωρίς λογαριασμό.</p>
          <input
            className={styles.nick}
            placeholder="Το nickname σου…"
            value={draftNick}
            onChange={(e) => setDraftNick(e.target.value)}
            maxLength={MAX_NICK}
            autoFocus
          />
          <div className={styles.avatarGrid}>
            {CHAT_AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                className={`${styles.avatarBtn} ${draftAvatar === a ? styles.avatarOn : ''}`}
                onClick={() => setDraftAvatar(a)}
                aria-pressed={draftAvatar === a}
              >
                {a}
              </button>
            ))}
          </div>
          <button className={styles.enter} disabled={draftNick.trim().length < 2}>
            ΜΠΕΣ ΣΤΟ CHAT →
          </button>
        </form>
      </>
    );
  }

  // ---------- Οθόνη Β: συζήτηση ----------
  return (
    <>
      {header}
      <div className={styles.feed} ref={listRef}>
        {feed.length === 0 && <p className={styles.empty}>Κανένα μήνυμα ακόμα. Πες ένα γεια! 👋</p>}
        {feed.map((item) =>
          item.kind === 'system' ? (
            <p key={item.id} className={styles.system}>
              {item.text}
            </p>
          ) : (
            <div
              key={item.id}
              className={`${styles.msg} ${(item.uid ? item.uid === user.id : item.nickname === user.nickname) ? styles.mine : ''}`}
            >
              <span className={styles.msgAvatar}>{item.avatar}</span>
              <div className={styles.msgBody}>
                <span className={styles.msgNick}>
                  {item.nickname} · {fmtTime(item.ts)}
                </span>
                <p className={styles.bubble}>{item.text}</p>
              </div>
            </div>
          ),
        )}
      </div>

      {!configured && <p className={styles.error}>Το chat δεν έχει ρυθμιστεί ακόμα.</p>}
      {error && <p className={styles.error}>{error}</p>}

      {showEmoji && (
        <div className={styles.emoji}>
          <EmojiPicker
            onEmojiClick={(d: EmojiClickData) => setText((t) => (t + d.emoji).slice(0, MAX_MESSAGE))}
            width="100%"
            height={260}
            searchDisabled
            skinTonesDisabled
            previewConfig={{ showPreview: false }}
          />
        </div>
      )}

      <form className={styles.compose} onSubmit={send}>
        <button
          type="button"
          className={styles.emojiBtn}
          onClick={() => setShowEmoji((s) => !s)}
          aria-label="Emoji"
        >
          😀
        </button>
        <input
          ref={inputRef}
          className={styles.input}
          placeholder={`Γράψε κάτι, ${user.nickname}…`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_MESSAGE}
        />
        <button className={styles.send} disabled={!text.trim() || sending}>
          ΣΤΕΙΛΕ
        </button>
      </form>
    </>
  );
}
