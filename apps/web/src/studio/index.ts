import '../styles/studio.css';
import '../styles/gallery.css';
import '../styles/family.css';
import type { FamilyResponse } from '@nimantran/card-schema';
import { normalizeCard } from '@nimantran/card-schema';
import { CardView } from '../card/card-view';
import { OfflineError } from '../card/reply-form';
import { FamilyPage } from '../family/family-page';
import { Publisher } from '../family/publisher';
import type { FamilyApi } from '../lib/api';
import { familyApi, photoUrl } from '../lib/api';
import { byId } from '../lib/dom';
import { showLost } from '../lost';
import { Editor } from './editor';
import { Gallery } from './gallery';
import { Panel, wantsGuided } from './panel';
import { TABS } from './tabs';

type Place = 'home' | 'studio' | 'guest';

/** The gallery and the editor. With a family's link it opens their saved card, guests and replies. */
export async function openStudio(link: { slug: string; token: string } | null): Promise<void> {
  let api: FamilyApi | null = null;
  let saved: FamilyResponse | null = null;
  if (link) {
    api = familyApi(link.slug, link.token);
    try {
      saved = await api.load();
    } catch (error) {
      const offline = error instanceof OfflineError;
      return showLost(
        (error as Error).message,
        offline
          ? 'Reload the page when you are back online.'
          : 'Please check that you copied the whole link.',
      );
    }
  }

  const editor = new Editor(
    saved &&
      link && { card: normalizeCard(saved.state), photos: saved.photos.map((id) => photoUrl(link.slug, id)) },
  );
  const view = new CardView({ showExamplePhotos: true, guestName: 'Sharma family, Dubai' });
  const family = link && api && saved ? new FamilyPage(link.slug, api, editor, saved) : null;
  const panel = new Panel(
    editor,
    view,
    family ? { ...TABS, ...family.tabs } : TABS,
    family ? 'Guests' : 'Designs',
    // A live card already has its details, so a family goes straight to every setting.
    family ? null : wantsGuided(),
  );
  const go = (place: Place) => {
    document.body.classList.remove('home', 'studio', 'guest');
    document.body.classList.add(place);
  };
  const gallery = new Gallery(
    () => editor.card,
    (id, demo) => {
      panel.useTemplate(id);
      go(demo ? 'guest' : 'studio');
      if (demo) view.replay();
      else panel.openTab('Designs');
    },
  );
  const publisher = new Publisher(editor, link && api && { ...link, api });

  byId('blank').addEventListener('click', () => go('studio'));
  for (const id of ['all', 'back']) {
    byId(id).addEventListener('click', () => {
      view.music.stop();
      gallery.draw();
      go('home');
    });
  }
  byId('view').addEventListener('click', () => {
    go('guest');
    view.replay();
  });
  byId('edit').addEventListener('click', () => {
    go('studio');
    view.setOpen(true, true);
  });

  view.render(editor.card, editor.photos);
  view.start();
  family?.start(panel);
  publisher.start(
    (message) => {
      panel.drawCard();
      family?.say(message);
    },
    (field) => panel.reveal(field),
  );
  gallery.draw();
  panel.draw();
  go(link ? 'studio' : 'home');
  if (link) view.setOpen(true, true);
}
