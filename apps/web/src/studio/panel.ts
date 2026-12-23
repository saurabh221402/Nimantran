import type { CardState, TemplateId } from '@nimantran/card-schema';
import {
  FALLING,
  FONTS,
  OPENINGS,
  PAINTED,
  SCENES,
  TOP_DECORS,
  applyTemplate,
  isPainted,
} from '@nimantran/card-schema';
import type { CardView } from '../card/card-view';
import { byId } from '../lib/dom';
import type { Editor } from './editor';
import { setPath } from './fields';
import { COLOR_PAIRS } from './labels';
import type { Tab } from './tabs';
import { TABS } from './tabs';

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;
const swap = <T>(list: T[], a: number, b: number): void => {
  [list[a], list[b]] = [list[b]!, list[a]!];
};
/** The part of the card to show while a field is being typed in. */
const SHOWN_AT: Record<string, string> = {
  message: '.pre',
  familyOne: '.fams',
  familyTwo: '.fams',
  shopName: '.foot',
};
const ON_COVER = ['firstName', 'secondName', 'hashtag', 'date', 'customBlessing'];
const TAB_SHOWS: Record<string, string> = { Functions: '.ev', Photos: '.pics' };

/** The editor beside the card. */
export class Panel {
  private tab: string;
  private timer = 0;
  private readonly controls = byId('ctl');

  constructor(
    private readonly editor: Editor,
    private readonly view: CardView,
    private readonly tabs: Record<string, Tab> = TABS,
    first = 'Designs',
  ) {
    this.tab = first;
    byId('tabs').addEventListener('click', (event) => {
      const tab = (event.target as Element).closest<HTMLElement>('[data-tab]')?.dataset.tab;
      if (tab) this.openTab(tab);
    });
    this.controls.addEventListener('click', (event) => this.click(event));
    this.controls.addEventListener('input', (event) => this.type(event.target as HTMLInputElement));
    this.controls.addEventListener('change', (event) => void this.change(event.target as HTMLInputElement));
    byId('undo').addEventListener('click', () => this.travel(() => editor.undo()));
    byId('redo').addEventListener('click', () => this.travel(() => editor.redo()));
  }

  draw(): void {
    const focused = document.activeElement?.id;
    byId('tabs').innerHTML = Object.keys(this.tabs)
      .map(
        (name) =>
          `<button role="tab" id="t-${name}" data-tab="${name}" aria-selected="${name === this.tab}">${name}</button>`,
      )
      .join('');
    this.controls.innerHTML = this.tabs[this.tab]!({ editor: this.editor, hasSong: this.view.music.hasSong });
    this.drawHistory();
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  }
  drawCard(): void {
    this.view.render(this.editor.card, this.editor.photos);
  }
  openTab(tab: string): void {
    this.editor.commit();
    this.tab = tab;
    this.draw();
    this.controls.scrollTop = 0;
    if (tab !== 'Opening') this.view.setOpen(true, true);
    this.view.show(TAB_SHOWS[tab]);
  }
  useTemplate(id: TemplateId): void {
    this.editor.card = applyTemplate(this.editor.card, id);
    this.finish();
  }

  private drawHistory(): void {
    byId<HTMLButtonElement>('undo').disabled = !this.editor.canUndo;
    byId<HTMLButtonElement>('redo').disabled = !this.editor.canRedo;
  }
  private travel(step: () => void): void {
    step();
    this.drawCard();
    this.draw();
  }
  /** Ends a change: one undo step, then draw everything. */
  private finish(): void {
    this.editor.commit();
    this.drawCard();
    this.draw();
  }

  private click(event: Event): void {
    const button = (event.target as Element).closest('button');
    const { set, v = '', act, i = '0' } = button?.dataset ?? {};
    if (set) this.choose(set, v);
    else if (act) this.act(act, Number(i), v);
  }

  private choose(path: string, value: string): void {
    const { editor, view } = this;
    if (path === 'scene') this.chooseScene(value as CardState['scene']);
    else
      setPath(
        editor.card,
        path,
        value === 'true'
          ? true
          : value === 'false'
            ? false
            : path === 'fallingAmount'
              ? Number(value)
              : value,
      );
    this.finish();
    if (path === 'opening') view.replay();
    if (path === 'tune' && view.music.playing) {
      view.music.stop();
      if (value !== 'own' || view.music.hasSong) view.toggleMusic();
    }
  }
  /** Painted scenes come with their own colours and top flowers. */
  private chooseScene(scene: CardState['scene']): void {
    const { card } = this.editor;
    const wasPainted = isPainted(card.scene);
    card.scene = scene;
    if (isPainted(scene)) {
      const { main, accent, dark } = PAINTED[scene];
      Object.assign(card, {
        mainColor: main,
        accentColor: accent,
        night: dark,
        topDecor: 'none',
        showCouple: false,
      });
    } else if (wasPainted) card.showCouple = true;
  }

  private act(name: string, i: number, value: string): void {
    const { editor, view } = this;
    const { functions, sections } = editor.card;
    const editFunctions = (work: () => void) => () => {
      work();
      editor.card.functionsEdited = true;
    };
    const actions: Record<string, () => void> = {
      template: () => {
        editor.card = applyTemplate(editor.card, value as TemplateId);
      },
      surprise: () => this.surprise(),
      colors: () => {
        [editor.card.mainColor, editor.card.accentColor] = COLOR_PAIRS[i]!;
      },
      reset: () => editor.reset(),
      open: () => editor.open(i),
      forget: () => editor.forget(i),
      'function-up': editFunctions(() => swap(functions, i, i - 1)),
      'function-down': editFunctions(() => swap(functions, i, i + 1)),
      'function-remove': editFunctions(() => void functions.splice(i, 1)),
      'function-add': editFunctions(() => {
        functions.push({
          type: 'puja',
          name: '',
          dayOffset: 0,
          date: '',
          time: '11:00',
          venue: '',
          dress: '',
          side: '',
        });
      }),
      'section-up': () => swap(sections, i, i - 1),
      'section-down': () => swap(sections, i, i + 1),
      'photo-remove': () => editor.removePhoto(i),
    };
    if (name === 'music') return view.toggleMusic();
    if (name === 'replay') return view.replay();
    if (name === 'save') return this.save();
    actions[name]?.();
    this.finish();
    if (name === 'template' || name === 'surprise') view.replay();
    if (name.startsWith('function')) view.show('.ev');
  }
  private save(): void {
    const { card } = this.editor;
    const name = byId<HTMLInputElement>('sname').value.trim() || `${card.firstName} & ${card.secondName}`;
    const kept = this.editor.save(name);
    this.draw();
    byId('smsg').textContent = kept ? `Saved ${name}.` : 'This browser would not save the card.';
  }
  private surprise(): void {
    const { card } = this.editor;
    const [main, accent] = pick(COLOR_PAIRS);
    const scene = pick(SCENES);
    Object.assign(card, {
      scene,
      mainColor: main,
      accentColor: accent,
      night: Math.random() < 0.4,
      topDecor: pick(TOP_DECORS),
      showCouple: true,
      opening: pick(OPENINGS.filter((id) => id !== 'none')),
      falling: pick(FALLING.filter((id) => id !== 'none')),
      font: pick(FONTS),
    });
    this.chooseScene(scene);
  }

  private type(field: HTMLInputElement): void {
    const path = field.dataset.in;
    if (!path) return;
    const isDate = path === 'date' || path.endsWith('.date');
    if (isDate && !field.value) return;
    const { editor, view } = this;
    setPath(editor.card, path, field.type === 'checkbox' ? field.checked : field.value);
    if (path.startsWith('functions')) editor.card.functionsEdited = true;
    view.keepScroll(() => this.drawCard());
    if (path === 'scratchDate') view.replay();
    else if (SHOWN_AT[path]) view.show(SHOWN_AT[path]);
    else if (ON_COVER.includes(path)) view.show();
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      editor.commit();
      this.drawHistory();
    }, 500);
  }

  private async change(field: HTMLInputElement): Promise<void> {
    // The title of the box depends on the function's type.
    if (field.dataset.in?.endsWith('.type')) return this.finish();
    if (field.id === 'mf' && field.files?.[0]) {
      this.view.music.setSong(field.files[0]);
      byId('mmsg').textContent = 'Your song is ready. Press play.';
    }
    if (field.id === 'pf' && field.files) {
      const { unreadable, kept } = await this.editor.addPhotos([...field.files]);
      this.drawCard();
      this.draw();
      this.view.show('.pics');
      if (unreadable) byId('pmsg').textContent = `${unreadable} file could not be read as a photo.`;
      else if (!kept)
        byId('pmsg').textContent = 'Added, but this browser cannot keep them after you close the page.';
    }
  }
}
