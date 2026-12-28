import { expect, noSidewaysScroll, test } from './helpers';

test('a shop goes from a design to the go-live list in five steps', async ({ page }) => {
  await page.goto('/');
  await page.click('#gal [data-use=kamal]');
  await expect(page.locator('#steps [aria-current=step]')).toContainText('Look');

  await page.click('[data-act=step-next]');
  await page.fill('#i-firstName', 'Kabir');
  await expect(page.locator('#n1')).toHaveText('Kabir');

  await page.click('[data-act=step-next]');
  const before = await page.locator('.ev').count();
  await page.click('[data-act=function-quick][data-v=mehndi]');
  await expect(page.locator('.ev')).toHaveCount(before + 1);
  // The new function is open, ready to be filled in.
  await expect(page.locator('[data-fn]').last()).toHaveAttribute('open', '');

  await page.click('[data-act=step-next]');
  await page.click('[data-act=step-next]');
  await expect(page.locator('#steps [aria-current=step]')).toContainText('Finish');
  await expect(page.locator('#ctl .check')).toContainText('Main venue is still our sample text');
  await expect(page.locator('[data-act=step-next]')).toHaveCount(0);

  // A Fix button goes to the field itself.
  await page.click('#ctl .check [data-act=fix][data-v=venue]');
  await expect(page.locator('#steps [aria-current=step]')).toContainText('Names');
  await expect(page.locator('#i-venue')).toBeFocused();
});

test('the go-live list takes the family to what needs fixing', async ({ page }) => {
  await page.goto('/');
  await page.click('#gal [data-use=kamal]');
  await page.click('#s-finish');
  await page.click('[data-act=publish]');
  await expect(page.locator('#dlg')).toContainText('Ready to go live?');
  await page.click('#dlg [data-fix=secondName]');
  await expect(page.locator('#dlg')).not.toBeVisible();
  await expect(page.locator('#i-secondName')).toBeFocused();
});

test('the less common settings are in groups that stay open', async ({ page }) => {
  await page.goto('/');
  await page.click('#gal [data-use=kamal]');
  await expect(page.locator('[data-more=style]')).not.toHaveAttribute('open', '');
  await page.click('[data-more=style] summary');
  await page.click('[data-set=topDecor][data-v=marigold]');
  // The group is drawn again after the change, and must not close under the person's hand.
  await expect(page.locator('[data-more=style]')).toHaveAttribute('open', '');
  await page.click('[data-more=couple] summary');
  await expect(page.locator('[data-set="groom.outfit"]').first()).toBeVisible();
});

test('on a small phone the buttons stay on screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.click('#blank');
  for (const button of await page.locator('#panel .bar button').all()) {
    const box = (await button.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(360);
  }
  for (const step of ['look', 'names', 'functions', 'details', 'finish']) {
    await page.click(`#s-${step}`);
    await noSidewaysScroll(page, '#ctl');
  }
});
