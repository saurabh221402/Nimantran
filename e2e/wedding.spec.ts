import type { Browser, Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { MAKER_KEY, expect, makeCard, noSidewaysScroll, test, visitor } from './helpers';

const PHONE = { viewport: { width: 390, height: 800 }, hasTouch: true };

async function openAsGuest(browser: Browser, link: string): Promise<Page> {
  const context = await browser.newContext({ ...PHONE, extraHTTPHeaders: visitor() });
  const page = await context.newPage();
  await page.goto(link);
  await page.click('#open');
  return page;
}

test('a family makes a card, invites guests and reads their replies', async ({ page, browser, context }) => {
  test.slow();
  await context.setExtraHTTPHeaders(visitor());
  page.on('dialog', (dialog) => dialog.accept(dialog.type() === 'prompt' ? 'DELETE' : undefined));

  // Make the card live.
  await page.goto('/');
  await page.click('#gal [data-use=kamal]');
  await page.click('#s-names');
  await page.fill('#i-firstName', 'Kabir');
  await page.fill('#i-secondName', 'Ananya');
  await page.click('#s-details');
  await page.setInputFiles('#pf', 'apps/web/public/art/noor-share.jpg');
  await expect(page.locator('.pics img')).toHaveCount(1);
  await page.click('#live');
  await expect(page.locator('#dlg')).toContainText('Main venue is still our sample text');
  await expect(page.locator('#dlg')).not.toContainText('First name');
  await page.fill('#mk', 'wrong');
  await page.click('#golive');
  await expect(page.locator('#dlg .err')).not.toBeEmpty();
  await page.fill('#mk', MAKER_KEY);
  await page.click('#golive');
  await page.click('#gof');

  // Add guests.
  await page.fill('#gl', 'Sharma family, 4\nRiya <b>Sen</b>');
  await page.click('[data-family=add]');
  await expect(page.locator('[data-family=remove-guest]')).toHaveCount(2);
  const [everyone, sharma, riya] = await page
    .locator('.openlink')
    .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));
  await expect(page.locator('#ctl .box').nth(2).locator('b').first()).toHaveText('Riya <b>Sen</b>');

  // A named guest cannot bring more people than their seats, and their reply is remembered.
  const first = await openAsGuest(browser, sharma!);
  await expect(first).toHaveTitle('Kabir & Ananya');
  await expect(first.locator('.guestn')).toHaveText('Sharma family');
  await expect(first.locator('.pics img')).toHaveCount(1);
  await expect(first.locator('#edit')).toBeHidden();
  await first.click('#ry');
  for (let i = 0; i < 5; i++) await first.click('#rp');
  await expect(first.locator('#rc')).toHaveText('4');
  await first.fill('#rnote', '=So happy for you both!');
  await first.click('#rs');
  await expect(first.locator('#rx')).toBeVisible();
  await first.reload();
  await expect(first.locator('#rx')).toBeAttached();

  // The shared link asks for a name, and keeps what was typed when the phone is offline.
  const second = await openAsGuest(browser, everyone!);
  await expect(second.locator('.guestn')).toHaveCount(0);
  await second.click('#ry');
  await second.click('#rs');
  await expect(second.locator('.rerr')).toBeVisible();
  await second.fill('#rname', 'Office friends');
  await second.context().setOffline(true);
  await second.click('#rs');
  await expect(second.locator('.rerr')).toBeVisible();
  await second.context().setOffline(false);
  await expect(second.locator('#rname')).toHaveValue('Office friends');
  await second.click('#rs');
  await expect(second.locator('#rx')).toBeVisible();

  const third = await openAsGuest(browser, riya!);
  await third.click('#rn');
  await third.click('#rs');
  await expect(third.locator('#rx')).toBeVisible();

  // The family sees and downloads the replies.
  await page.click('#s-replies');
  await page.click('[data-family=reload]');
  await expect(page.locator('.sum')).toContainText('6people coming');
  await expect(page.locator('.sum')).toContainText('1can’t come');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-family=download]')]);
  const sheet = await readFile(await download.path(), 'utf8');
  expect(sheet).toContain(`"'=So happy for you both!"`);

  // A change reaches guests only after the family updates the live card.
  await page.click('#s-names');
  await page.fill('#i-venue', 'Umaid Lawns, Jodhpur');
  await expect(page.locator('#live')).toHaveText('Update live card');
  await page.click('#live');
  await page.click('#golive');
  await expect(page.locator('#dlg')).toBeHidden();
  await first.reload();
  await expect(first.locator('#body')).toContainText('Umaid Lawns');

  // Deleting ends every link.
  await page.click('#s-replies');
  await page.click('[data-family=wipe]');
  await expect(page.locator('.lost')).toBeVisible();
  await first.reload();
  await expect(first.locator('.lost')).toBeVisible();
});

test('guests download the card but not the editor', async ({ page, request }) => {
  const { slug } = await makeCard(request);
  const files: string[] = [];
  page.on('request', (sent) => files.push(new URL(sent.url()).pathname));
  await page.goto(`/w/${slug}`);
  await page.click('#open');
  expect(files.some((file) => /\/assets\/guest/.test(file))).toBe(true);
  expect(files.filter((file) => /studio/.test(file))).toEqual([]);
});

test('the family page works on a small phone', async ({ page, request }) => {
  const { slug, token } = await makeCard(request);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(`/f/${slug}#${token}`);
  await expect(page.locator('#gl')).toBeVisible();
  await noSidewaysScroll(page, '#ctl');
  await page.click('#s-replies');
  await noSidewaysScroll(page, '#ctl');
});

test('a wrong family link explains itself', async ({ page }) => {
  await page.goto('/f/nope#wrong');
  await expect(page.locator('.lost')).toContainText('not valid');
});
