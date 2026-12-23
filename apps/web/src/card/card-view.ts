import type { CardState } from '@nimantran/card-schema';
import { PAINTED, isPainted } from '@nimantran/card-schema';
import { LOCALES, BLESSING_TEXT } from '@nimantran/i18n';
import { palette } from '../lib/color';
import { formatDay, functionDay, minutesUntil } from '../lib/dates';
import { art, byId } from '../lib/dom';
import { couple, scenes, stars, tops } from './flat-art';
import { Music } from './music';
import { drawOpening } from './opening';
import { Petals } from './petals';
import type { ReplyOptions } from './reply-form';
import { ReplyForm } from './reply-form';
import { Scratch } from './scratch';
import { drawSections, word } from './sections';

export interface CardViewOptions {
  /** The guest's name, shown in the greeting. */
  guestName?: string;
  reply?: ReplyOptions;
  showExamplePhotos?: boolean;
}

const OPENING_TIME = 2900;

/** Draws a card into the page and runs its movement. The studio and the guest's page share it. */
export class CardView {
  readonly music: Music;
  private card!: CardState;
  private photos: string[] = [];
  private side: '' | 'first' | 'second' = '';
  private open = false;
  private openTimer = 0;
  private layers: HTMLElement[] = [];
  /** What each part was last drawn from, so typing in one field does not redraw everything. */
  private readonly drawn = { cover: '', body: '', opening: '' };

  private readonly phone = byId('phone');
  private readonly scroller = byId('card');
  private readonly body = byId('body');
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly petals = new Petals(byId<HTMLCanvasElement>('fx'));
  private readonly scratch: Scratch;
  private readonly reply: ReplyForm;

  constructor(private readonly options: CardViewOptions = {}) {
    const sound = byId('snd');
    this.music = new Music((playing) => {
      sound.textContent = playing ? 'Stop' : 'Music';
      sound.setAttribute('aria-pressed', String(playing));
    });
    this.scratch = new Scratch(byId<HTMLCanvasElement>('foil'), byId<HTMLButtonElement>('reveal'), () =>
      this.burst(0.5, 0.36, 60),
    );
    this.reply = new ReplyForm(
      this.body,
      options.reply ?? {},
      () => this.card,
      (coming) => {
        if (coming) this.burst(0.5, 0.6, 90);
      },
    );
    sound.addEventListener('click', () => this.toggleMusic());
    byId('gate').addEventListener('click', (event) => {
      if (!(event.target as Element).closest('#open')) return;
      this.setOpen(true);
      if (this.card.autoMusic && !this.music.playing) this.toggleMusic();
      this.scroller.focus({ preventScroll: true });
    });
    this.body.addEventListener('click', (event) => this.chooseSide(event));
    byId('cover').addEventListener('click', (event) => {
      const box = this.phone.getBoundingClientRect();
      this.burst((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, 26);
    });
    this.hideButtonsWhileReading();
  }

  /** Call once after the first `render`. */
  start(): void {
    void document.fonts?.ready.then(() => this.scratch.draw(this.card.scratchDate, this.card.accentColor));
    new ResizeObserver(() => {
      this.petals.resize(this.phone.offsetWidth, this.phone.offsetHeight);
      this.scratch.draw(this.card.scratchDate, this.card.accentColor);
    }).observe(this.phone);
    window.setInterval(() => this.drawCountdown(), 15_000);
    this.animate();
  }

  render(card: CardState, photos: string[]): void {
    this.card = card;
    this.photos = photos;
    const { style, classList } = this.phone;
    for (const [name, value] of Object.entries(palette(card))) style.setProperty('--' + name, value);
    style.setProperty('--disp', `"${card.font}"`);
    style.setProperty('--body', `"${LOCALES[card.language].font}"`);
    classList.toggle('painted', isPainted(card.scene));
    classList.toggle('dim', isPainted(card.scene) && card.night && !PAINTED[card.scene].dark);
    this.scroller.lang = card.language;
    this.drawCover();
    this.drawTitle();
    this.scratch.draw(card.scratchDate, card.accentColor);
    this.drawBody();
    this.drawGate();
  }

  setOpen(open: boolean, instantly = false): void {
    this.open = open;
    clearTimeout(this.openTimer);
    if (!open) {
      this.phone.classList.remove('open', 'gone');
      this.scroller.scrollTop = 0;
      if (this.card.opening === 'none') requestAnimationFrame(() => this.setOpen(true, true));
      return;
    }
    this.phone.classList.add('open');
    if (instantly) {
      this.phone.classList.add('gone');
      return;
    }
    this.openTimer = window.setTimeout(() => this.phone.classList.add('gone'), OPENING_TIME);
    window.setTimeout(() => this.burst(0.5, 0.45, 70), 500);
  }
  /** Shows the card from the start, as a guest would first see it. */
  replay(): void {
    this.scratch.reset();
    this.side = '';
    this.reply.reset();
    this.drawn.body = '';
    this.render(this.card, this.photos);
    this.setOpen(false);
  }
  toggleMusic(): void {
    if (this.music.playing) this.music.stop();
    else this.music.start(this.card.tune, this.card.dholBeat);
  }
  /** Scrolls to a part of the card, or to the cover. */
  show(selector = ''): void {
    const target = selector ? this.body.querySelector<HTMLElement>(selector) : null;
    this.scroller.scrollTop = target ? target.offsetTop + this.body.offsetTop - 20 : 0;
  }
  keepScroll(work: () => void): void {
    const top = this.scroller.scrollTop;
    work();
    this.scroller.scrollTop = top;
  }

  private burst(x: number, y: number, count: number): void {
    if (!this.calm.matches && this.card.falling !== 'none') this.petals.burst(x, y, count);
  }
  private chooseSide(event: Event): void {
    const button = (event.target as Element).closest<HTMLElement>('[data-side]');
    if (!button) return;
    const side = button.dataset.side as 'first' | 'second';
    this.side = this.side === side ? '' : side;
    this.keepScroll(() => this.drawBody());
    this.body.querySelector<HTMLElement>(`[data-side=${side}]`)?.focus({ preventScroll: true });
  }

  private drawCover(): void {
    const { card } = this;
    const key = JSON.stringify([
      card.scene,
      card.topDecor,
      card.night,
      card.showCouple && [card.groom, card.bride],
    ]);
    if (key === this.drawn.cover) return;
    this.drawn.cover = key;
    const svg = (depth: number, inner: string, fit = 'xMidYMax', style = '') =>
      `<svg data-d="${depth}" viewBox="0 0 520 900" preserveAspectRatio="${fit} slice"${style && ` style="${style}"`}>${inner}</svg>`;
    const decor = svg(-9, tops[card.topDecor](), 'xMidYMin', 'height:auto;aspect-ratio:520/900');
    const holder = byId('layers');
    if (isPainted(card.scene)) {
      const picture = (part: string, depth: number) =>
        `<div class="ly ${part}" data-d="${depth}"><img alt="" src="${art(card.scene, part)}"></div>`;
      const pair = card.showCouple
        ? svg(
            14,
            `<g class="cpl"><g transform="translate(140 560) scale(1.02)" filter="url(#wash)">${couple(card)}</g></g>`,
          )
        : '';
      holder.innerHTML = `${picture('bg', 12)}${pair}${picture('frame', -3)}${picture('flowers', -9)}<div class="dusk" data-d="0"></div>${card.topDecor === 'none' ? '' : decor}`;
    } else {
      const [sky, far, near, ground] = scenes[card.scene]();
      const pair = card.showCouple
        ? `<g class="cpl"><g transform="translate(95 468) scale(1.3)">${couple(card)}</g></g>`
        : '';
      holder.innerHTML =
        svg(5, (card.night ? stars() : '') + sky) +
        svg(10, far) +
        svg(17, near) +
        svg(26, ground + pair) +
        decor;
    }
    this.layers = [...holder.children] as HTMLElement[];
  }

  private drawTitle(): void {
    const { card } = this;
    const { words } = LOCALES[card.language];
    const blessing = card.blessing === 'own' ? card.customBlessing : BLESSING_TEXT[card.blessing].text;
    byId('bless').textContent = blessing;
    byId('bless').hidden = !blessing;
    byId('n1').textContent = card.firstName;
    byId('n2').textContent = card.secondName;
    byId('nand').textContent = words.joiner;
    // The longest word sets the size, so long names shrink and never break in the middle.
    const longest = Math.max(
      8,
      ...`${card.firstName} ${card.secondName}`.split(/\s+/).map((part) => part.length * 1.05 + 1),
    );
    byId('names').style.setProperty('--n', String(longest));
    byId('when').textContent = formatDay(functionDay(card), card.language, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    byId('hash').textContent = card.hashtag;
    byId('hint').textContent = card.falling === 'none' ? '' : words.showerPetals;
    byId('reveal').textContent = words.scratchDate;
  }

  private drawBody(): void {
    const { card, photos, side } = this;
    const key = JSON.stringify([side, photos, card]);
    if (key === this.drawn.body) return;
    this.drawn.body = key;
    this.body.innerHTML = drawSections({
      card,
      photos,
      side,
      showExamplePhotos: this.options.showExamplePhotos ?? false,
    });
    const greeting = document.getElementById('guestname');
    if (greeting && this.options.guestName) greeting.textContent = this.options.guestName;
    else greeting?.remove();
    if (isPainted(card.scene)) this.decorateBody(card.scene);
    this.reply.draw();
    this.drawCountdown();
  }
  /** Flowers in the corners of light sections, and the scene again between sections. */
  private decorateBody(scene: string): void {
    this.body.querySelectorAll('.sec:not(.main, .gold)').forEach((section, i) => {
      section.insertAdjacentHTML(
        'afterbegin',
        `<img class="cn ${i % 2 ? 'l' : 'r'}" alt="" src="${art(scene, 'corner')}">`,
      );
    });
    const band = `<div class="band" aria-hidden="true"><img alt="" src="${art(scene, 'bg')}"></div>`;
    const after = this.body.querySelector('.fams') ?? this.body.querySelector('.count');
    after?.closest('.sec')?.insertAdjacentHTML('afterend', band);
    this.body.querySelector('.foot')?.insertAdjacentHTML('beforebegin', band);
  }
  private drawCountdown(): void {
    const box = document.getElementById('count');
    if (!box) return;
    const minutes = minutesUntil(this.card);
    const parts = [
      [Math.floor(minutes / 1440), 'days'],
      [Math.floor(minutes / 60) % 24, 'hours'],
      [minutes % 60, 'minutes'],
    ] as const;
    box.innerHTML = parts
      .map(([n, unit]) => `<div><b class="num">${n}</b>${word(this.card, unit)}</div>`)
      .join('');
  }
  private drawGate(): void {
    const { card } = this;
    const key = JSON.stringify([
      card.opening,
      card.firstName,
      card.secondName,
      card.language,
      isPainted(card.scene) && card.scene,
    ]);
    if (key === this.drawn.opening) return;
    this.drawn.opening = key;
    const gate = byId('gate');
    gate.className = 'g-' + card.opening;
    gate.innerHTML = drawOpening(card);
    if (card.opening === 'none') this.setOpen(true, true);
  }

  private hideButtonsWhileReading(): void {
    let last = 0;
    this.scroller.addEventListener(
      'scroll',
      () => {
        const top = this.scroller.scrollTop;
        if (Math.abs(top - last) <= 8) return;
        byId('top').classList.toggle('up', top > last && top > 120);
        last = top;
      },
      { passive: true },
    );
  }

  /** One loop moves the layers and the petals. It rests when the page is hidden or motion is unwanted. */
  private animate(): void {
    let last = 0;
    const target = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    this.phone.addEventListener('pointermove', (event) => {
      const box = this.phone.getBoundingClientRect();
      target.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      target.y = ((event.clientY - box.top) / box.height) * 2 - 1;
    });
    const frame = (time: number) => {
      requestAnimationFrame(frame);
      if (document.hidden || this.calm.matches) return;
      const step = Math.min(3, (time - last) / 16.7 || 1);
      last = time;
      eased.x += (target.x - eased.x) * 0.06 * step;
      eased.y += (target.y - eased.y) * 0.06 * step;
      const scrolled = this.scroller.scrollTop;
      const coverVisible = scrolled < this.phone.offsetHeight;
      byId('cover').classList.toggle('still', !coverVisible);
      if (coverVisible) this.moveLayers(time, eased, scrolled);
      const { falling, fallingAmount: amount, mainColor: main, accentColor: accent } = this.card;
      this.petals.frame(time, step, { falling, amount, main, accent }, this.open && coverVisible);
    };
    requestAnimationFrame(frame);
  }
  private moveLayers(time: number, eased: { x: number; y: number }, scrolled: number): void {
    for (const layer of this.layers) {
      const depth = Number(layer.dataset.d);
      const x = (eased.x + Math.sin(time / 3400) * 0.35) * depth;
      const y = eased.y * depth * 0.3 - (depth > 0 ? scrolled * depth * 0.008 : 0);
      layer.style.transform = this.card.depth ? `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)` : '';
    }
  }
}
