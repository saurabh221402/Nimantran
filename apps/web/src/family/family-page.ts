import type { FamilyResponse, Guest, Reply } from '@nimantran/card-schema';
import { LIMITS } from '@nimantran/card-schema';
import type { FamilyApi } from '../lib/api';
import { byId, esc, pressed } from '../lib/dom';
import { showLost } from '../lost';
import type { Editor } from '../studio/editor';
import type { Panel } from '../studio/panel';
import type { Step } from '../studio/steps';
import { copyText, guestLink, parseGuests, toCsv, whatsappLink } from './share';

type Filter = 'all' | 'yes' | 'no' | 'waiting';
const FILTERS: Record<Filter, string> = {
  all: 'All replies',
  yes: 'Coming',
  no: 'Can’t come',
  waiting: 'Not replied',
};

/** Guest links and replies, shown as two pages before the steps of the editor. */
export class FamilyPage {
  readonly pages: Step[] = [
    { id: 'guests', short: 'Guests', page: '☰', render: () => this.drawGuests() },
    { id: 'replies', short: 'Replies', page: '✓', render: () => this.drawReplies() },
  ];
  private guests: Guest[];
  private replies: Reply[];
  private filter: Filter = 'all';
  private message = '';
  private panel!: Panel;

  constructor(
    private readonly slug: string,
    private readonly api: FamilyApi,
    private readonly editor: Editor,
    data: FamilyResponse,
  ) {
    this.guests = data.guests;
    this.replies = data.replies;
  }

  start(panel: Panel): void {
    this.panel = panel;
    byId('ctl').addEventListener('click', async (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-family]');
      if (!button) return;
      const { family = '', id = '' } = button.dataset;
      if (family === 'copy') return copyText(button, guestLink(this.slug, id));
      button.disabled = true;
      try {
        await this.act(family, id);
      } catch (error) {
        this.say((error as Error).message);
      } finally {
        button.disabled = false;
      }
    });
  }
  say(message: string): void {
    this.message = message;
    const note = document.getElementById('family-note');
    if (!note) return;
    note.textContent = message;
    note.scrollIntoView({ block: 'nearest' });
  }

  private get waiting(): Guest[] {
    const replied = new Set(this.replies.map((reply) => reply.who));
    return this.guests.filter((guest) => !replied.has(guest.code));
  }
  private async reload(): Promise<void> {
    ({ guests: this.guests, replies: this.replies } = await this.api.load());
  }

  private async act(name: string, id: string): Promise<void> {
    this.message = '';
    if (name === 'add') {
      const list = parseGuests(byId<HTMLTextAreaElement>('gl').value);
      if (!list.length) return this.say('Write at least one name first.');
      for (let i = 0; i < list.length; i += LIMITS.guestsPerRequest) {
        const { guests } = await this.api.addGuests(list.slice(i, i + LIMITS.guestsPerRequest));
        this.guests.push(...guests);
      }
      this.message = `${list.length} added.`;
    }
    if (name === 'remove-guest') {
      const guest = this.guests.find((item) => item.code === id);
      if (
        !guest ||
        !confirm(`Remove ${guest.name}? Their link will stop greeting them, and their reply will be deleted.`)
      )
        return;
      await this.api.removeGuest(id);
      await this.reload();
      this.message = `${guest.name} removed.`;
    }
    if (name === 'remove-reply') {
      if (!confirm('Delete this reply?')) return;
      await this.api.removeReply(id);
      await this.reload();
    }
    if (name === 'filter') this.filter = id as Filter;
    if (name === 'reload') {
      await this.reload();
      this.message = 'Up to date.';
    }
    if (name === 'download') return this.download();
    if (name === 'wipe') {
      if (prompt('This cannot be undone. Type DELETE to remove the card and every reply.') !== 'DELETE')
        return;
      await this.api.wipe();
      return showLost('This card has been deleted.', 'The guest links no longer work.');
    }
    this.panel.draw();
  }

  private download(): void {
    const date = (at: number) => new Date(at).toLocaleString('en-IN');
    const rows = [
      ['Name', 'Reply', 'People', 'Message', 'When'],
      ...this.replies.map((reply) => [
        reply.name,
        reply.coming ? 'Coming' : 'Not coming',
        reply.people,
        reply.note,
        date(reply.at),
      ]),
      ...this.waiting.map((guest) => [guest.name, 'Not replied', '', '', '']),
    ];
    const link = document.createElement('a');
    // The mark at the start tells Excel that the file holds Indian scripts.
    link.href = URL.createObjectURL(new Blob(['\ufeff' + toCsv(rows)], { type: 'text/csv' }));
    link.download = 'wedding-replies.csv';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }

  private shareButtons(name = '', code = ''): string {
    const link = guestLink(this.slug, code);
    return `<button data-family="copy" data-id="${code}">Copy link</button><a target="_blank" rel="noopener" href="${esc(whatsappLink(this.editor.card, link, name))}">WhatsApp</a><a class="openlink" target="_blank" rel="noopener" href="${link}">Open</a>`;
  }
  private note(): string {
    return `<p class="note" id="family-note" role="status">${esc(this.message)}</p>`;
  }
  private replyTag(reply?: Reply): string {
    if (!reply) return '<span class="tag">No reply yet</span>';
    return reply.coming
      ? `<span class="tag yes">Coming, ${reply.people}</span>`
      : '<span class="tag no">Not coming</span>';
  }

  private drawGuests(): string {
    const replies = new Map(this.replies.map((reply) => [reply.who, reply]));
    const list = this.guests.map(
      (guest) =>
        `<div class="box"><b>${esc(guest.name)}</b>${this.replyTag(replies.get(guest.code))}<div class="row">${this.shareButtons(guest.name, guest.code)}<button data-family="remove-guest" data-id="${guest.code}">Remove</button></div></div>`,
    );
    return `${this.note()}<h3>One link for everyone</h3><p class="note">Good for family groups. Each person types their own name when they reply.</p><div class="box"><div class="row">${this.shareButtons()}</div></div>
      <h3>A personal link for each guest</h3><p class="note">The card greets them by name. Write one guest or family per line, and add a comma and the number of seats if you want a limit.</p>
      <label for="gl">Guest names</label><textarea id="gl" placeholder="Sharma family, 4&#10;Riya Sen"></textarea><button class="hot" data-family="add">Add guests</button>
      ${list.length ? `<h3>${list.length} personal ${list.length === 1 ? 'link' : 'links'}</h3>` : ''}${list.join('')}`;
  }

  private drawReplies(): string {
    const coming = this.replies.filter((reply) => reply.coming);
    const notComing = this.replies.filter((reply) => !reply.coming);
    const total = coming.reduce((sum, reply) => sum + reply.people, 0);
    const chips = Object.entries(FILTERS).map(
      ([id, name]) =>
        `<button data-family="filter" data-id="${id}" ${pressed(id === this.filter)}>${name}</button>`,
    );
    return `${this.note()}<div class="sum"><div><b>${total}</b>people coming</div><div><b>${notComing.length}</b>can’t come</div><div><b>${this.waiting.length}</b>not replied</div></div>
      <div class="chips">${chips.join('')}</div>
      ${this.filter === 'waiting' ? this.drawWaiting() : this.drawReplyList({ all: this.replies, yes: coming, no: notComing }[this.filter])}
      <div class="chips" style="margin-top:16px"><button data-family="reload">Check for new replies</button><button data-family="download" ${this.replies.length ? '' : 'disabled'}>Download for Excel</button></div>
      <h3>Delete this card</h3><p class="note">Removes the card, photos, guest names and replies for good.</p><button data-family="wipe">Delete everything</button>`;
  }
  private drawWaiting(): string {
    const list = this.waiting.map(
      (guest) =>
        `<div class="box"><b>${esc(guest.name)}</b><div class="row">${this.shareButtons(guest.name, guest.code)}</div></div>`,
    );
    return list.join('') || '<p class="note">Everyone with a personal link has replied.</p>';
  }
  private drawReplyList(replies: Reply[]): string {
    const when = (at: number) =>
      new Date(at).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
      });
    const list = replies.map(
      (reply) =>
        `<div class="box"><b>${esc(reply.name)}</b>${this.replyTag(reply)}${reply.note && `<p>${esc(reply.note)}</p>`}<p class="note">${esc(when(reply.at))}${reply.who.startsWith('me-') ? ', from the shared link' : ''}</p><button data-family="remove-reply" data-id="${esc(reply.who)}">Delete reply</button></div>`,
    );
    return list.join('') || '<p class="note">No replies here yet.</p>';
  }
}
