import type { CardState } from '@nimantran/card-schema';
import { SAMPLE_CARD } from '@nimantran/card-schema';
import type { FamilyApi } from '../lib/api';
import { createCard, familyApi, photoUrl } from '../lib/api';
import { byId, esc } from '../lib/dom';
import type { Editor } from '../studio/editor';
import { copyText } from './share';

/** Words that still hold our example, with the section that shows them. */
const SAMPLE_FIELDS: [keyof CardState, string, CardState['sections'][number]['id']?][] = [
  ['firstName', 'First name'],
  ['secondName', 'Second name'],
  ['venue', 'Main venue'],
  ['familyOne', 'First family', 'family'],
  ['familyTwo', 'Second family', 'family'],
  ['story', 'Our story', 'story'],
  ['travel', 'Travel and stay', 'travel'],
  ['dressCode', 'What to wear', 'dress'],
  ['liveUrl', 'Live stream link', 'live'],
  ['contactName', 'Contact person', 'contact'],
  ['contactPhone', 'Contact phone', 'contact'],
];

export interface ReviewItem {
  text: string;
  /** Where to fix it: a card field such as `venue`, or `photos` or `tune`. */
  field: string;
}

/** What the family should check before guests see the card. */
export function reviewItems(card: CardState, photos: number): ReviewItem[] {
  const on = (id: string) => card.sections.some((section) => section.id === id && section.on);
  const items: ReviewItem[] = SAMPLE_FIELDS.filter(
    ([key, , section]) => card[key] === SAMPLE_CARD[key] && (!section || on(section)),
  ).map(([key, label]) => ({ text: `${label} is still our sample text.`, field: key }));
  if (card.showShop && card.shopName === SAMPLE_CARD.shopName)
    items.push({ text: 'Card shop name is still our sample text.', field: 'shopName' });
  if (card.date === SAMPLE_CARD.date)
    items.push({ text: 'The wedding date is still our sample date.', field: 'date' });
  if (card.tune === 'own')
    items.push({ text: 'Your own song cannot go live yet. Guests will hear the sitar.', field: 'tune' });
  if (on('photos') && !photos)
    items.push({ text: 'No photos added, so guests will not see the photo section.', field: 'photos' });
  return items;
}
export const reviewCard = (card: CardState, photos: number): string[] =>
  reviewItems(card, photos).map((item) => item.text);

/** Turns the card being edited into the one guests see. */
export class Publisher {
  private readonly dialog = document.createElement('dialog');
  private readonly button = document.createElement('button');
  private published = '';
  /** Kept so that trying again after a failed photo does not make a second card. */
  private made: { slug: string; token: string } | null = null;

  constructor(
    private readonly editor: Editor,
    private readonly live: { slug: string; token: string; api: FamilyApi } | null,
  ) {}

  /** `onFix` takes the family to the field a check-list item is about. */
  start(onPublished: (message: string) => void, onFix: (field: string) => void): void {
    this.dialog.id = 'dlg';
    this.dialog.addEventListener('click', (event) => {
      const { close, fix } = (event.target as HTMLElement).dataset;
      if (close !== undefined) this.dialog.close();
      if (fix) {
        this.dialog.close();
        onFix(fix);
      }
    });
    document.body.append(this.dialog);
    this.button.id = 'live';
    this.button.className = 'hot';
    this.button.textContent = 'Make it live';
    this.button.addEventListener('click', () => this.ask(onPublished));
    document.querySelector('#panel .bar')?.prepend(this.button);
    if (!this.live) return;
    this.published = this.current();
    this.refresh();
    window.setInterval(() => this.refresh(), 700);
    window.addEventListener('beforeunload', (event) => {
      if (this.current() !== this.published && !document.querySelector('.lost')) event.preventDefault();
    });
  }

  private current(): string {
    return JSON.stringify([this.editor.card, this.editor.photos]);
  }
  private refresh(): void {
    const changed = this.current() !== this.published;
    this.button.textContent = changed ? 'Update live card' : 'Up to date';
    this.button.disabled = !changed;
    // The same button in the last step of the editor.
    for (const copy of document.querySelectorAll<HTMLButtonElement>('[data-act=publish]')) {
      copy.textContent = changed ? 'Update live card' : 'Up to date';
      copy.disabled = !changed;
    }
  }

  private ask(onPublished: (message: string) => void): void {
    const items = reviewItems(this.editor.card, this.editor.photos.length);
    const action = this.live ? 'Update for guests' : 'Make it live';
    const review = items.length
      ? `<p>Guests will see these as they are. Fix them now, or go live anyway.</p><ul class="check">${items
          .map(
            ({ text, field }) =>
              `<li><span>${esc(text)}</span><button type="button" data-fix="${esc(field)}">Fix</button></li>`,
          )
          .join('')}</ul>`
      : '<p>Everything is filled in.</p>';
    const key = `<label for="mk">Maker key</label><input id="mk" type="password" autocomplete="current-password" required>
      <p class="note">Your card shop was given this key. It is only needed once, to make the card live.</p>`;
    this.dialog.innerHTML = `<form method="dialog"><h2>${this.live ? 'Update the live card' : 'Ready to go live?'}</h2>${review}${this.live ? '' : key}
      <p class="err" role="alert"></p><div class="row"><button type="button" data-close>Go back</button><button class="hot" id="golive">${action}</button></div></form>`;
    this.dialog.showModal();
    this.dialog.querySelector('form')!.addEventListener('submit', async (event) => {
      event.preventDefault();
      const button = byId<HTMLButtonElement>('golive');
      const problem = this.dialog.querySelector('.err')!;
      button.disabled = true;
      button.textContent = 'Saving';
      problem.textContent = '';
      try {
        if (this.live) {
          await this.save(this.live.slug, this.live.api);
          this.published = this.current();
          this.refresh();
          this.dialog.close();
          onPublished('Guests now see the new version.');
        } else await this.create(byId<HTMLInputElement>('mk').value);
      } catch (error) {
        problem.textContent = (error as Error).message;
        button.disabled = false;
        button.textContent = action;
      }
    });
  }

  private liveCard(): CardState {
    const card = structuredClone(this.editor.card);
    if (card.tune === 'own') card.tune = 'sitar';
    return card;
  }
  private async create(key: string): Promise<void> {
    this.made ??= await createCard(key, this.liveCard());
    const { slug, token } = this.made;
    await this.save(slug, familyApi(slug, token));
    this.showFamilyLink(`${location.origin}/f/${slug}#${token}`);
  }
  /** Sends new photos first, then the card that uses them. */
  private async save(slug: string, api: FamilyApi): Promise<void> {
    const { photos } = this.editor;
    const stored = photoUrl(slug, '');
    for (const [i, src] of photos.entries()) {
      if (src.startsWith(stored)) continue;
      const bytes = Uint8Array.from(atob(src.split(',')[1]!), (letter) => letter.charCodeAt(0));
      const { id } = await api.addPhoto(new Blob([bytes], { type: 'image/jpeg' }));
      photos[i] = photoUrl(slug, id);
    }
    await api.save({ state: this.liveCard(), photos: photos.map((src) => src.slice(stored.length)) });
  }

  private showFamilyLink(link: string): void {
    const message = `Your wedding card is ready. This private link opens the editor, your guest list and the replies. Keep it safe and do not share it with guests: ${link}`;
    this.dialog.innerHTML = `<h2>The card is live</h2><p>This is the family’s own link. It opens the editor, the guest links and the replies. Save it now, because it cannot be shown again, and never send it to guests.</p>
      <input readonly aria-label="Family link"><div class="row"><button type="button" id="cp">Copy link</button><a id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(message)}">Send to the family on WhatsApp</a></div>
      <div class="row"><a class="hot" id="gof">Open the family page</a></div>`;
    this.dialog.querySelector('input')!.value = link;
    byId<HTMLAnchorElement>('gof').href = link;
    byId('cp').addEventListener('click', (event) => void copyText(event.target as HTMLElement, link));
    // Escape would lose the only copy of this link.
    this.dialog.addEventListener('cancel', (event) => event.preventDefault());
  }
}
