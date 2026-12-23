import { byId } from './lib/dom';

/** Covers the page when a link does not work. */
export function showLost(title: string, help: string): void {
  const lost = document.createElement('div');
  lost.className = 'lost';
  lost.setAttribute('role', 'alert');
  const heading = document.createElement('h1');
  heading.textContent = title;
  const text = document.createElement('p');
  text.textContent = help;
  lost.append(heading, text);
  document.body.append(lost);
  byId('app').inert = true;
}
