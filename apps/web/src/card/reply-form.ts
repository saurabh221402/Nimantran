import type { CardState } from '@nimantran/card-schema';
import { LIMITS } from '@nimantran/card-schema';
import { LOCALES } from '@nimantran/i18n';
import { byId, esc, pressed } from '../lib/dom';
import { word } from './sections';

export interface ReplyAnswer {
  coming: boolean | null;
  people: number;
  name: string;
  note: string;
}
export interface ReplyOptions {
  /** Set when the link belongs to a named guest, who then does not type a name. */
  guest?: { name: string; seats: number } | null;
  /** A reply this guest sent earlier. */
  earlier?: ReplyAnswer | null;
  /** Missing in the studio, where the form is only a preview. */
  send?: (answer: ReplyAnswer) => Promise<void>;
}
/** Thrown by `send` when the phone is offline, so the message can be in the card's language. */
export class OfflineError extends Error {}

const SHARED_LINK_SEATS = 20;

export class ReplyForm {
  private answer!: ReplyAnswer;
  private sent = false;
  private busy = false;
  private problem = '';

  constructor(
    body: HTMLElement,
    private readonly options: ReplyOptions,
    private readonly card: () => CardState,
    private readonly onSent: (coming: boolean) => void,
  ) {
    this.reset();
    body.addEventListener('click', (event) => {
      const button = (event.target as Element).closest('#rsvp button');
      if (button) void this.press(button.id);
    });
    body.addEventListener('input', (event) => {
      const field = event.target as HTMLInputElement;
      if (field.id === 'rname') this.answer.name = field.value;
      if (field.id === 'rnote') this.answer.note = field.value;
    });
  }

  reset(): void {
    const { earlier, guest } = this.options;
    this.answer = earlier
      ? { ...earlier }
      : { coming: null, people: Math.min(2, guest?.seats ?? 2), name: '', note: '' };
    this.sent = Boolean(earlier);
    this.problem = '';
  }

  private async press(id: string): Promise<void> {
    const most = this.options.guest?.seats ?? SHARED_LINK_SEATS;
    if (id === 'ry') this.answer.coming = true;
    if (id === 'rn') this.answer.coming = false;
    if (id === 'rm') this.answer.people = Math.max(1, this.answer.people - 1);
    if (id === 'rp') this.answer.people = Math.min(most, this.answer.people + 1);
    if (id === 'rx') this.sent = false;
    if (id === 'rs') return this.send();
    this.draw();
    document.getElementById(id)?.focus({ preventScroll: true });
  }

  private async send(): Promise<void> {
    const { words } = LOCALES[this.card().language];
    const { guest, send } = this.options;
    this.problem = '';
    if (send && !guest && !this.answer.name.trim()) {
      this.problem = words.pleaseAddName;
      this.draw();
      byId('rname').focus();
      return;
    }
    this.busy = true;
    this.draw();
    try {
      await send?.(this.answer);
      this.sent = true;
      this.onSent(this.answer.coming === true);
    } catch (error) {
      this.problem = error instanceof OfflineError ? words.replyNotSent : (error as Error).message;
    } finally {
      this.busy = false;
      this.draw();
    }
  }

  draw(): void {
    const box = document.getElementById('rsvp');
    if (!box) return;
    const card = this.card();
    const w = (key: Parameters<typeof word>[1]) => word(card, key);
    const { coming, people, name, note } = this.answer;
    if (this.sent) {
      box.innerHTML = `<h2>${w('willYouJoin')}</h2><p role="status">${w(coming ? 'thanksComing' : 'thanksNotComing')}</p><button id="rx">${w('changeReply')}</button>`;
      return;
    }
    const { guest } = this.options;
    const counter = `<p style="margin-top:16px">${w('howMany')}</p><div class="row step"><button id="rm" aria-label="-1">−</button><b id="rc">${people}</b><button id="rp" aria-label="+1">+</button></div>`;
    const nameField = `<label for="rname">${w('yourName')}</label><input id="rname" maxlength="${LIMITS.guestName}" autocomplete="name" value="${esc(name)}">`;
    const details = `<div class="rform">${guest ? '' : nameField}<label for="rnote">${w('noteForCouple')}</label><textarea id="rnote" maxlength="${LIMITS.note}">${esc(note)}</textarea></div>`;
    box.innerHTML = `<h2>${w('willYouJoin')}</h2><p>${w('letFamilyKnow')}</p>${guest ? `<p class="who">${esc(guest.name)}</p>` : ''}
      <div class="row"><button id="ry" ${pressed(coming === true)}>${w('yes')}</button><button id="rn" ${pressed(coming === false)}>${w('no')}</button></div>
      ${coming ? counter : ''}${coming === null ? '' : details}
      ${this.problem && `<p role="alert" class="rerr">${esc(this.problem)}</p>`}
      ${coming === null ? '' : `<button id="rs" ${this.busy ? 'disabled' : ''}>${w('send')}</button>`}`;
  }
}
