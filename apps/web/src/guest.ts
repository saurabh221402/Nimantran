import type { GuestCardResponse } from '@nimantran/card-schema';
import { normalizeCard } from '@nimantran/card-schema';
import { CardView } from './card/card-view';
import type { ReplyAnswer } from './card/reply-form';
import { OfflineError } from './card/reply-form';
import { openCard, photoUrl, sendReply } from './lib/api';
import { storage } from './lib/storage';
import { showLost } from './lost';

/** Lets someone using the shared link change their reply later from the same phone. */
function browserKey(slug: string): string {
  const name = `nimantran-me-${slug}`;
  const saved = storage.read(name);
  if (typeof saved === 'string') return saved;
  const key = [...crypto.getRandomValues(new Uint8Array(24))]
    .map((byte) => (byte % 36).toString(36))
    .join('');
  storage.write(name, key);
  return key;
}

export async function openGuestPage(slug: string, code: string): Promise<void> {
  document.body.classList.add('guest', 'visitor');
  let data: GuestCardResponse;
  try {
    data = await openCard(slug, code);
  } catch (error) {
    const offline = error instanceof OfflineError;
    showLost(
      (error as Error).message,
      offline
        ? 'Reload the page when you are back online.'
        : 'Please check the link, or ask the family to send it again.',
    );
    return;
  }

  const savedReply = `nimantran-reply-${slug}`;
  const { guest, reply } = data;
  const earlier = guest
    ? reply && { coming: reply.coming, people: reply.people || 1, note: reply.note, name: guest.name }
    : (storage.read(savedReply) as ReplyAnswer | null);

  const view = new CardView({
    guestName: guest?.name,
    reply: {
      guest,
      earlier,
      async send(answer) {
        const base = { coming: answer.coming === true, people: answer.people, note: answer.note };
        await sendReply(
          slug,
          guest ? { ...base, g: code } : { ...base, me: browserKey(slug), name: answer.name },
        );
        if (!guest) storage.write(savedReply, answer);
      },
    },
  });
  view.render(
    normalizeCard(data.state),
    data.photos.map((id) => photoUrl(slug, id)),
  );
  view.start();
}
