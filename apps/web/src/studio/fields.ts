import { LIMITS, SKIN_TONES } from '@nimantran/card-schema';
import { esc, pressed } from '../lib/dom';

/** Reads and writes a value by its path, such as `groom.skin` or `functions.0.name`. */
export const getPath = (source: object, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], source);
export function setPath(target: object, path: string, value: unknown): void {
  const keys = path.split('.');
  const last = keys.pop()!;
  const parent = keys.length ? getPath(target, keys.join('.')) : target;
  (parent as Record<string, unknown>)[last] = value;
}

/** Form controls for one card. `data-set` buttons and `data-in` fields are handled by the panel. */
export const fieldsFor = (card: object) => {
  const value = (path: string) => getPath(card, path);
  const text = (path: string) => esc(value(path) ?? '');
  return {
    chips: (path: string, options: Record<string, string>) =>
      `<div class="chips">${Object.entries(options)
        .map(
          ([id, label]) =>
            `<button data-set="${path}" data-v="${esc(id)}" ${pressed(String(value(path)) === id)}>${esc(label)}</button>`,
        )
        .join('')}</div>`,
    input: (
      path: string,
      label: string,
      { hint = '', type = 'text', max = LIMITS.shortText as number } = {},
    ) =>
      `<label for="i-${path}">${esc(label)}</label><input id="i-${path}" data-in="${path}" type="${type}" maxlength="${max}" autocomplete="off" placeholder="${esc(hint)}" value="${text(path)}">`,
    area: (path: string, label: string, hint = '') =>
      `<label for="i-${path}">${esc(label)}</label><textarea id="i-${path}" data-in="${path}" maxlength="${LIMITS.longText}" placeholder="${esc(hint)}">${text(path)}</textarea>`,
    color: (path: string, label: string) =>
      `<label class="col"><input type="color" id="i-${path}" data-in="${path}" value="${text(path)}">${esc(label)}</label>`,
    check: (path: string, label: string) =>
      `<label class="chk"><input type="checkbox" id="i-${path}" data-in="${path}" ${value(path) ? 'checked' : ''}>${esc(label)}</label>`,
    select: (path: string, label: string, options: [string, string][]) =>
      `<label for="i-${path}">${esc(label)}</label><select id="i-${path}" data-in="${path}">${options
        .map(
          ([id, name]) =>
            `<option value="${esc(id)}" ${value(path) === id ? 'selected' : ''}>${esc(name)}</option>`,
        )
        .join('')}</select>`,
    skin: (path: string) =>
      `<div class="chips">${SKIN_TONES.map(
        (tone, i) =>
          `<button class="pal" data-set="${path}" data-v="${tone}" aria-label="Skin tone ${i + 1}" ${pressed(value(path) === tone)} style="background:${tone}"></button>`,
      ).join('')}</div>`,
  };
};
