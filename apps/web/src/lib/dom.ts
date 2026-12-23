/** Finds an element that the page always has. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as T;
}

/** Every piece of typed text must pass through here before it joins a string of HTML. */
export const esc = (value: unknown): string =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The address of a painted picture. */
export const art = (name: string, part: string): string => `/art/${name}-${part}.webp`;

export const pressed = (on: boolean): string => `aria-pressed="${on}"`;
