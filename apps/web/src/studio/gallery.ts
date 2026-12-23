import type { CardState, Collection, TemplateId } from '@nimantran/card-schema';
import { TEMPLATES, TEMPLATE_IDS, isPainted } from '@nimantran/card-schema';
import { paletteStyle } from '../lib/color';
import { byId, esc, pressed } from '../lib/dom';
import { scenePicture } from './pictures';

const COLLECTIONS: Record<'' | Collection, string> = {
  '': 'All designs',
  mahal: 'Mahal and mandap',
  south: 'South Indian',
  nikah: 'Nikah',
  nature: 'Lake, beach and hills',
};

/** The front page, where customers choose a design. */
export class Gallery {
  private collection: '' | Collection = '';

  constructor(
    private readonly card: () => CardState,
    private readonly choose: (id: TemplateId, demo: boolean) => void,
  ) {
    byId('home').addEventListener('click', (event) => {
      const { demo, use, kind } = (event.target as Element).closest('button')?.dataset ?? {};
      if (kind !== undefined) {
        this.collection = kind as '' | Collection;
        this.draw();
        byId('kinds').querySelector<HTMLElement>(`[data-kind="${kind}"]`)?.focus();
      } else if (demo ?? use) this.choose((demo ?? use) as TemplateId, Boolean(demo));
    });
    byId('home')
      .querySelector('a.big')
      ?.addEventListener('click', (event) => {
        event.preventDefault();
        byId('designs').scrollIntoView();
      });
  }

  draw(): void {
    byId('fan').innerHTML =
      this.screen('kamal', 'f1') + this.screen('gulmohar', 'f2') + this.screen('raatrani', 'f3');
    byId('kinds').innerHTML = Object.entries(COLLECTIONS)
      .map(([id, name]) => `<button data-kind="${id}" ${pressed(id === this.collection)}>${name}</button>`)
      .join('');
    byId('gal').innerHTML = TEMPLATE_IDS.filter(
      (id) => !this.collection || TEMPLATES[id].collection === this.collection,
    )
      .map((id) => {
        const { name } = TEMPLATES[id];
        return `<li><button class="pick" data-demo="${id}" aria-label="Open the ${name} demo">${this.screen(id)}</button><h3>${name}</h3><div><button class="hot" data-demo="${id}">Open demo</button><button data-use="${id}">Customise</button></div></li>`;
      })
      .join('');
  }
  private screen(id: TemplateId, kind = ''): string {
    const { look } = TEMPLATES[id];
    const { firstName, secondName } = this.card();
    return `<span class="scr ${kind}" style="${paletteStyle(look)};--disp:'${look.font}'">${scenePicture(look.scene)}<span class="nm ${isPainted(look.scene) ? '' : 'flat'}">${esc(firstName)}<i>&amp;</i>${esc(secondName)}</span></span>`;
  }
}
