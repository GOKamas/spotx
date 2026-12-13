'use client';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

type ChatWindow = 'closed' | 'open' | 'minimized';

interface ChatContextValue {
  windowState: ChatWindow;
  /** true μόλις ανοίξει μία φορά — από εκεί και πέρα το chat μένει συνδεδεμένο */
  mounted: boolean;
  unread: number;
  openChat: () => void;
  minimizeChat: () => void;
  closeChat: () => void;
  addUnread: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [windowState, setWindowState] = useState<ChatWindow>('closed');
  const [mounted, setMounted] = useState(false);
  const [unread, setUnread] = useState(0);

  const openChat = useCallback(() => {
    setMounted(true);
    setWindowState('open');
    setUnread(0);
  }, []);
  const minimizeChat = useCallback(() => setWindowState('minimized'), []);
  const closeChat = useCallback(() => {
    // Κλείσιμο = αποσύνδεση από το chat (όπως το ✕ στο Messenger)
    setWindowState('closed');
    setMounted(false);
    setUnread(0);
  }, []);
  const addUnread = useCallback(() => setUnread((n) => n + 1), []);

  const value = useMemo(
    () => ({ windowState, mounted, unread, openChat, minimizeChat, closeChat, addUnread }),
    [windowState, mounted, unread, openChat, minimizeChat, closeChat, addUnread],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat πρέπει να χρησιμοποιείται μέσα σε <ChatProvider>');
  return ctx;
}
