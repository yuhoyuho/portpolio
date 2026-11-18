import { test, expect } from '@playwright/test';

// Light/dark (DESIGN_SPEC §12): OS preference first, then a stored choice applied before paint.
const LIGHT = 'rgb(250, 250, 248)';
const DARK = 'rgb(15, 17, 16)';
const bodyBg = (page: import('@playwright/test').Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test('follows the OS scheme, switches, persists across reloads and pages, and logs nothing', async ({ browser }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({ colorScheme, baseURL: test.info().project.use.baseURL });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
    await page.goto('/');
    expect(await bodyBg(page)).toBe(colorScheme === 'dark' ? DARK : LIGHT);
    const toggle = page.getByRole('button', { name: '다크 모드' });
    await expect(toggle).toHaveAttribute('aria-pressed', String(colorScheme === 'dark'));
    expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await toggle.click();
    const flipped = colorScheme === 'dark' ? 'light' : 'dark';
    await expect(page.locator('html')).toHaveAttribute('data-theme', flipped);
    await expect(toggle).toHaveAttribute('aria-pressed', String(flipped === 'dark'));
    expect(await bodyBg(page)).toBe(flipped === 'dark' ? DARK : LIGHT);
    await page.reload();
    expect(await bodyBg(page)).toBe(flipped === 'dark' ? DARK : LIGHT);
    await page.goto('/projects/staygate/');
    expect(await bodyBg(page)).toBe(flipped === 'dark' ? DARK : LIGHT);
    expect(errors).toEqual([]);
    await context.close();
  }
});

test('a stored choice is applied before first paint', async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: 'light', baseURL: test.info().project.use.baseURL });
  await context.addInitScript(() => {
    try { localStorage.setItem('theme', 'dark'); } catch { /* storage unavailable */ }
    // Record the background as soon as the DOM is parsed, before any React effect runs.
    document.addEventListener('DOMContentLoaded', () => { (window as unknown as { firstBg: string }).firstBg = getComputedStyle(document.body).backgroundColor; });
  });
  const page = await context.newPage();
  await page.goto('/');
  expect(await page.evaluate(() => (window as unknown as { firstBg: string }).firstBg)).toBe(DARK);
  await context.close();
});

test('blocked storage still switches for the visit; without JavaScript the switch is hidden and the OS scheme applies', async ({ browser }) => {
  const blocked = await browser.newContext({ colorScheme: 'light', baseURL: test.info().project.use.baseURL });
  await blocked.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('storage blocked'); } }); });
  const page = await blocked.newPage();
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await page.getByRole('button', { name: '다크 모드' }).click();
  expect(await bodyBg(page)).toBe(DARK);
  expect(errors).toEqual([]);
  await blocked.close();
  const noJs = await browser.newContext({ colorScheme: 'dark', javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
  const plain = await noJs.newPage();
  await plain.goto('/');
  await expect(plain.locator('.theme-toggle')).toBeHidden();
  expect(await bodyBg(plain)).toBe(DARK);
  await noJs.close();
});
