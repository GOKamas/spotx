import { NextResponse } from 'next/server';
import { clientIp, getPusher } from '@/lib/pusherServer';
import {
  MAX_MESSAGE,
  MESSAGES_CHANNEL,
  cleanAvatar,
  cleanNickname,
  type ChatMessage,
} from '@/components/chat/chatConfig';

// ---- Απλό rate limit: έως 5 μηνύματα / 10'' ανά IP ----
// (ζει στη μνήμη του κάθε serverless instance — αρκεί για να κόψει το spam)
const WINDOW_MS = 10_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // μην μεγαλώνει για πάντα
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(req: Request) {
  const pusher = getPusher();
  if (!pusher) return NextResponse.json({ error: 'chat_not_configured' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 });
  }

  // Παλιό "join" event — πλέον το κάνει το presence channel, απλά το αγνοούμε
  if (body.type === 'join') return NextResponse.json({ success: true });

  const nickname = cleanNickname(body.nickname ?? body.username);
  const text = typeof body.text === 'string' ? body.text.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim() : '';

  if (!nickname || !text) return NextResponse.json({ error: 'missing_fields' }, { status: 400 });
  if (text.length > MAX_MESSAGE) return NextResponse.json({ error: 'too_long' }, { status: 400 });
  if (rateLimited(clientIp(req.headers))) return NextResponse.json({ error: 'slow_down' }, { status: 429 });

  const message: ChatMessage = {
    id: crypto.randomUUID(),
    uid: typeof body.uid === 'string' ? body.uid.slice(0, 64) : undefined,
    nickname,
    avatar: cleanAvatar(body.avatar),
    text,
    ts: Date.now(),
  };

  try {
    await pusher.trigger(MESSAGES_CHANNEL, 'new-message', message);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Pusher trigger error:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
