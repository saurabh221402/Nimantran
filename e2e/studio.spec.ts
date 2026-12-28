import type { Page } from '@playwright/test';
import { LANGUAGES, TEMPLATE_IDS } from '@nimantran/card-schema';
import { LOCALES } from '@nimantran/i18n';
import { expect, noSidewaysScroll, openStudio, test } from './helpers';

const STEPS = ['look', 'names', 'functions', 'details', 'finish'];
/** Less common settings sit in groups that start closed. */
const openEveryGroup = (page: Page) =>
  page.evaluate(() =>
    document.querySelectorAll<HTMLDetailsElement>('#ctl details[data-more]').forEach((d) => (d.open = true)),
  );
const PHOTO = 'apps/web/public/art/kamal-share.jpg';

test('the gallery filters designs and opens a demo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#gal li')).toHaveCount(TEMPLATE_IDS.length);
  await page.click('[data-kind=nikah]');
  expect(await page.locator('#gal li').count()).toBeLessThan(TEMPLATE_IDS.length);
  await page.click('[data-kind=""]');
  await page.click('#gal .hot[data-demo=kamal]');
  await page.click('#open');
  await expect(page.locator('#names')).toBeInViewport();
  await page.click('#back');
  await expect(page.locator('#home')).toBeVisible();
});

test('every option in the editor draws a card', async ({ page }) => {
  // It repaints the card for 70+ options. Alone it takes ~15 s, but under parallel load it passed 30 s.
  test.slow();
  await openStudio(page);
  let count = 0;
  for (const step of STEPS) {
    await page.click(`#s-${step}`);
    await openEveryGroup(page);
    const options = await page
      .locator('#ctl [data-set]')
      .evaluateAll((all) => all.map((item) => ({ ...(item as HTMLElement).dataset })));
    for (const { set, v } of options) {
      await page.locator(`#ctl [data-set="${set}"][data-v="${v}"]`).dispatchEvent('click');
      count++;
    }
    expect(await page.locator('#phone').innerText()).not.toMatch(/undefined|NaN|\[object/);
  }
  expect(count).toBeGreaterThan(70);
});

test('each language button shows its own name and changes the card', async ({ page }) => {
  await openStudio(page);
  await page.click('#s-names');
  for (const id of LANGUAGES) {
    const button = page.locator(`[data-set=language][data-v=${id}]`);
    await expect(button).toHaveText(LOCALES[id].name);
    await button.click();
    await expect(page.locator('#body')).toContainText(LOCALES[id].words.celebrations);
  }
});

test('undo, saved cards and photos survive a reload', async ({ page }) => {
  await openStudio(page);
  await page.click('#s-names');
  await page.fill('#i-firstName', 'Kabir');
  await expect(page.locator('#undo')).toBeEnabled();
  await page.click('#undo');
  await expect(page.locator('#n1')).not.toHaveText('Kabir');
  await page.click('#redo');
  await expect(page.locator('#n1')).toHaveText('Kabir');
  await page.click('#s-look');
  await page.click('[data-more=saved] summary');
  await page.fill('#sname', 'Test <b>');
  await page.click('[data-act=save]');
  await page.click('[data-act=reset]');
  await page.click('[data-act=open]');
  await page.click('#s-details');
  await page.setInputFiles('#pf', [PHOTO, PHOTO]);
  await expect(page.locator('.pics img')).toHaveCount(2);
  await page.reload();
  await expect(page.locator('#n1')).toHaveText('Kabir');
  await expect(page.locator('.pics img')).toHaveCount(2);
});

test('functions can be added, changed, moved and split by side', async ({ page }) => {
  await openStudio(page);
  await page.click('#s-functions');
  const before = await page.locator('.ev').count();
  await page.click('[data-act=function-add]');
  await expect(page.locator('.ev')).toHaveCount(before + 1);
  // Functions are one line each until they are opened.
  await expect(page.locator('[data-fn="0"]')).not.toHaveAttribute('open', '');
  await page.click('[data-fn="0"] summary');
  await page.click('[data-fn="1"] summary');
  await page.selectOption('[id="i-functions.0.type"]', 'nikah');
  await page.fill('[id="i-functions.0.venue"]', '<img src=x onerror=alert(1)>');
  await expect(page.locator('.ev').first()).toContainText('<img src=x');
  await page.selectOption('[id="i-functions.0.side"]', 'first');
  await page.selectOption('[id="i-functions.1.side"]', 'second');
  await page.locator('[data-side=first]').dispatchEvent('click');
  await expect(page.locator('.ev')).toHaveCount(before);
  await expect(page.locator('.ev a').last()).toHaveAttribute('href', /calendar\.google\.com/);
  await page.click('[data-act=function-down][data-i="0"]');
  await expect(page.locator('[id="i-functions.1.type"]')).toHaveValue('nikah');
});

test('the scratch panel hides the date until it is revealed', async ({ page }) => {
  await openStudio(page);
  await page.click('#s-look');
  await page.check('#i-scratchDate');
  await page.click('#view');
  await page.click('#open');
  await page.click('#reveal');
  await expect(page.locator('#foil')).toHaveCSS('opacity', '0');
});

test('nothing moves for people who ask for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openStudio(page);
  await page.click('#view');
  await page.click('#open');
  await expect(page.locator('#phone')).toHaveClass(/gone/);
  await page.mouse.move(700, 300);
  await expect(page.locator('#layers > *').first()).toHaveCSS('transform', 'none');
});

test('a small phone never scrolls sideways', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await noSidewaysScroll(page, '#home');
  await page.click('#blank');
  for (const step of STEPS) {
    await page.click(`#s-${step}`);
    await openEveryGroup(page);
    await noSidewaysScroll(page, '#ctl');
  }
  await noSidewaysScroll(page, '#card');
});
