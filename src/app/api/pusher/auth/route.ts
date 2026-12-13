import { NextResponse } from 'next/server';
import { getPusher } from '@/lib/pusherServer';
import { PRESENCE_CHANNEL, cleanAvatar, cleanNickname } from '@/components/chat/chatConfig';

/**
 * Έγκριση για το presence channel του chat (ποιος είναι online).
 * Το pusher-js στέλνει form data: socket_id, channel_name + τα δικά μας params.
 */
export async function POST(req: Request) {
  const pusher = getPusher();
  if (!pusher) return NextResponse.json({ error: 'chat_not_configured' }, { status: 503 });

  const form = await req.formData();
  const socketId = String(form.get('socket_id') ?? '');
  const channel = String(form.get('channel_name') ?? '');
  const uid = String(form.get('uid') ?? '').slice(0, 64);
  const nickname = cleanNickname(form.get('nickname'));

  if (!socketId || channel !== PRESENCE_CHANNEL || !uid || !nickname) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const auth = pusher.authorizeChannel(socketId, channel, {
    user_id: uid,
    user_info: { nickname, avatar: cleanAvatar(form.get('avatar')) },
  });
  return NextResponse.json(auth);
}
