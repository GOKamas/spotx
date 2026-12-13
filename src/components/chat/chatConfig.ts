// Κοινές ρυθμίσεις chat (τις χρησιμοποιεί και ο client και το API)
export const CHAT_AVATARS = ['🎧', '🔥', '🛹', '🎤', '🕶️', '⚡', '👑', '👽', '🎸', '💿', '🦄', '🐙'];
export const MESSAGES_CHANNEL = 'spotx-stream';
export const PRESENCE_CHANNEL = 'presence-spotx';
export const MAX_NICK = 15;
export const MAX_MESSAGE = 300;

export interface ChatMessage {
  id: string;
  /** τυχαίο id της συνεδρίας του αποστολέα (για να ξέρουμε ποια μηνύματα είναι δικά μας) */
  uid?: string;
  nickname: string;
  avatar: string;
  text: string;
  /** ms από epoch — η ώρα μορφοποιείται στον browser του καθενός */
  ts: number;
}

export function cleanNickname(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const nick = raw.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, MAX_NICK);
  return nick.length >= 2 ? nick : null;
}

export function cleanAvatar(raw: unknown): string {
  return typeof raw === 'string' && CHAT_AVATARS.includes(raw) ? raw : CHAT_AVATARS[0];
}
