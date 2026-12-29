import { expect, test } from '@playwright/test';
import { hasGpu, watch } from './support';

const running = 'document.querySelector("main").getAnimations({ subtree: true }).filter(a => a.playState === "running").length';

test('blocks below the fold rise in once and stay visible afterwards', async ({ page }) => {
  await page.goto('/');
  const heading = page.locator('#projects .section-heading');
  await expect(heading).toHaveAttribute('data-wait', '');
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).not.toHaveAttribute('data-wait');
  await expect.poll(() => heading.evaluate(node => getComputedStyle(node).opacity)).toBe('1');
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await heading.scrollIntoViewIfNeeded();
  expect(await heading.evaluate(node => [node.getAnimations().length, getComputedStyle(node).opacity])).toEqual([0, '1']);
  // Keyboard focus never meets a hidden block.
  await page.reload();
  const link = page.locator('#open-source .row-link').first();
  await link.focus();
  await expect(page.locator('#open-source ul')).not.toHaveAttribute('data-wait');
});

test('reduced motion: nothing waits or moves, the wave is one still frame, and switching it on mid-page takes effect', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-wait]')).toHaveCount(0);
  const frame = await hasGpu(page) ? 'still' : 'poster';
  await expect(page.locator('#hero [data-wave]')).toHaveAttribute('data-wave', frame, { timeout: 15_000 });
  expect(await page.evaluate(running)).toBe(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await expect(page.locator('[data-wait]').first()).toBeAttached();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('[data-wait]')).toHaveCount(0);
  await expect(page.locator('#hero [data-wave]')).toHaveAttribute('data-wave', frame, { timeout: 15_000 });
});

test('without JavaScript every page keeps its content, menu and picture', async ({ browser }, info) => {
  const context = await browser.newContext({ ...info.project.use, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#hero h1')).toBeVisible();
  await expect(page.locator('#hero picture img')).toBeVisible();
  await expect(page.locator('.feature-card')).toHaveCount(3);
  if (info.project.name === 'mobile') await page.getByRole('button', { name: '메뉴' }).click();
  await page.locator('header').getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.locator('.project-card')).toHaveCount(4);
  await page.locator('.project-card').first().click();
  await page.getByRole('navigation', { name: '프로젝트 목차' }).getByRole('link', { name: '성과' }).click();
  await expect(page.locator('#verification h2')).toBeInViewport();
  await expect(page.locator('.metric').first()).toBeVisible();
  await context.close();
});

test('missing browser features never hide content: no IntersectionObserver, no WebGL', async ({ browser }, info) => {
  const context = await browser.newContext({ ...info.project.use });
  await context.addInitScript(() => {
    Object.defineProperty(window, 'IntersectionObserver', { value: undefined });
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
  });
  const page = await context.newPage();
  const problems = watch(page);
  await page.goto('/');
  await page.waitForTimeout(1500);
  await expect(page.locator('#hero [data-wave]')).toHaveAttribute('data-wave', 'poster');
  await expect(page.locator('#hero picture img')).toBeVisible();
  await expect(page.locator('[data-wait]')).toHaveCount(0);
  await page.goto('/projects/staygate/');
  await expect(page.locator('#verification .metric').first()).toBeVisible();
  expect(problems).toEqual([]);
  await context.close();
});

test('main buttons lean towards a mouse and settle back', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'needs a mouse');
  await page.goto('/');
  // Set by the same effect that listens to the buttons.
  await expect(page.locator('[data-wait]').first()).toBeAttached();
  const button = page.locator('#hero .action-primary');
  const box = (await button.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width - 6, box.y + box.height / 2, { steps: 4 });
  await expect.poll(async () => (await button.boundingBox())!.x - box.x).toBeGreaterThan(2);
  await page.mouse.move(box.x, box.y + 300);
  await expect.poll(async () => Math.abs((await button.boundingBox())!.x - box.x)).toBeLessThan(.5);
});
