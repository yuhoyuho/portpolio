import { test, expect } from '@playwright/test';

// Intro cover (DESIGN_SPEC §10.4): pinned and scrubbed over 75% of a viewport, then hidden; static without JS or motion.
test('intro cover pins, scrubs, hides and returns with the transparent header', async ({ page }) => {
  await page.goto('/');
  const cover = page.locator('.intro');
  const header = page.locator('.site-header');
  await expect(cover).toHaveAttribute('data-cover', '');
  await expect(header).toHaveAttribute('data-over-cover', '');
  expect(await page.locator('main > section').count()).toBe(6);
  await expect(page.locator('h1')).toHaveCount(1);

  await page.evaluate(() => scrollTo(0, innerHeight * .375));
  await expect.poll(() => cover.evaluate(n => Number(getComputedStyle(n).getPropertyValue('--cover-p')))).toBeCloseTo(.5, 1);
  expect(await cover.evaluate(n => Math.round(n.getBoundingClientRect().top))).toBe(0);

  await page.evaluate(() => scrollTo(0, innerHeight));
  await expect(cover).toHaveAttribute('data-gone', '');
  await expect(header).not.toHaveAttribute('data-over-cover', '');
  expect(await cover.evaluate(n => getComputedStyle(n).visibility)).toBe('hidden');

  await page.evaluate(() => scrollTo(0, 0));
  await expect(cover).not.toHaveAttribute('data-gone', '');
  await expect(header).toHaveAttribute('data-over-cover', '');

  await page.locator('.intro-hint').click();
  await expect(page).toHaveURL(/#hero$/);
  await expect(cover).toHaveAttribute('data-gone', '');
});

test('intro cover is a static first screen with reduced motion or without JavaScript', async ({ browser }) => {
  for (const mode of ['reduce', 'no-js']) {
    const context = await browser.newContext({ reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference', javaScriptEnabled: mode !== 'no-js' });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:3000/');
    const cover = page.locator('.intro');
    await expect(cover).toBeVisible();
    await expect(cover).not.toHaveAttribute('data-cover', '');
    expect(await cover.evaluate(n => getComputedStyle(n).position)).toBe('relative');
    await page.evaluate(() => scrollTo(0, innerHeight * 2));
    expect(await cover.evaluate(n => n.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
    await expect(page.locator('#hero h1')).toBeVisible();
    await context.close();
  }
});
