import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test as base } from '@playwright/test';
import type { CreateCardResponse } from '@nimantran/card-schema';
import { SAMPLE_CARD } from '@nimantran/card-schema';

export const MAKER_KEY = 'e2e-key';

/** Fails a test when any page it opened throws an error. */
export const test = base.extend<{ errors: string[]; guided: boolean }>({
  /** Most tests drive every setting at once. A test that wants the guided steps says `test.use({ guided: true })`. */
  guided: [false, { option: true }],
  page: async ({ page, guided }, use) => {
    await page.addInitScript(
      (mode) => {
        if (!localStorage.getItem('nimantran-mode')) localStorage.setItem('nimantran-mode', `"${mode}"`);
      },
      guided ? 'guided' : 'advanced',
    );
    await use(page);
  },
  errors: [
    async ({ context }, use) => {
      const errors: string[] = [];
      context.on('weberror', (error) => errors.push(error.error().message));
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** The server limits writes by address. Tests give each visitor an address of their own. */
export const visitor = () => ({
  'CF-Connecting-IP': `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250)).join('.')}`,
});

export async function makeCard(
  request: APIRequestContext,
  changes: object = {},
): Promise<CreateCardResponse> {
  const answer = await request.post('/api/cards', {
    headers: visitor(),
    data: { key: MAKER_KEY, state: { ...SAMPLE_CARD, ...changes } },
  });
  expect(answer.status()).toBe(201);
  return (await answer.json()) as CreateCardResponse;
}

/** Opens the studio from the gallery and waits until it can be used. */
export async function openStudio(page: Page): Promise<void> {
  await page.goto('/');
  await page.click('#blank');
  await expect(page.locator('#tabs')).toBeVisible();
}
/** Tries to scroll sideways, because decoration that is clipped on purpose is fine. */
export async function noSidewaysScroll(page: Page, selector: string): Promise<void> {
  const moved = await page.locator(selector).evaluate((element) => {
    element.scrollLeft = 50;
    return element.scrollLeft;
  });
  expect(moved).toBe(0);
}
