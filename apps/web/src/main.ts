import './styles/base.css';
import './styles/card.css';
import './styles/painted.css';

// /w/<card> is a guest's link and /f/<card>#<key> is the family's. Anything else is the design gallery.
const [, kind, slug = ''] = /^\/([wf])\/([a-z0-9-]+)\/?$/.exec(location.pathname) ?? [];

if (kind === 'w') {
  // Guests download only the card, never the editor.
  const { openGuestPage } = await import('./guest');
  await openGuestPage(slug, new URLSearchParams(location.search).get('g') ?? '');
} else {
  const { openStudio } = await import('./studio');
  await openStudio(kind === 'f' ? { slug, token: location.hash.slice(1) } : null);
}
