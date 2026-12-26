import { test, expect } from '@playwright/test';
import { content } from '../../src/content/index';

// First screen (DESIGN_SPEC §14): headline and figures on the left, the injected-fault panel on the right.
test('first screen shows the headline, record-backed figures and the fault panel, then leads to Projects', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  const metric = (slug: string, unit: string) => content.projects.find(p => p.value.slug === slug)!.value.metrics!.find(m => m.unit.includes(unit))!.value;
  await expect(page.locator('.hero-stats dd')).toHaveText([`${metric('staygate', '초과 확정')}건`, `${metric('triprush', '제휴사 2초 지연')}ms`, `${content.contributions[0].value.changes.length}건`]);
  // The fault rates repeat the approved run conditions.
  const method = content.projects.find(p => p.value.slug === 'staygate')!.value.metrics![0].method;
  for (const row of await page.locator('.faults > div').all()) expect(method).toContain(`${await row.locator('dt').innerText()} ${(await row.locator('dd').innerText()).trim()}`);
  await expect(page.locator('.hero-scene')).toBeVisible({ visible: info.project.name === 'desktop' });
  await page.getByRole('link', { name: 'View Projects' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('#project-staygate h3')).toBeInViewport();
  expect(errors).toEqual([]);
});

test('greyscale only and no weight above 500 on home and detail pages', async ({ page }) => {
  for (const path of ['/', '/projects/staygate/']) {
    await page.goto(path);
    const bad = await page.evaluate(() => Array.from(document.querySelectorAll('body *')).flatMap(n => {
      const c = getComputedStyle(n);
      const tinted = [c.color, c.backgroundColor, c.borderTopColor].filter(v => { const [r, g, b] = (v.match(/^rgba?\((.*)\)$/)?.[1] ?? '0,0,0').split(',').map(Number); return r !== g || g !== b; });
      return Number(c.fontWeight) > 500 || tinted.length ? [`${n.tagName}.${n.getAttribute('class')} ${c.fontWeight} ${tinted}`] : [];
    }));
    expect(bad).toEqual([]);
  }
});

test('the Contact section is reachable from the header at the bottom of the page', async ({ page }) => {
  await page.goto('/');
  await page.locator('.header-contact').click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact h2')).toBeInViewport();
});

test('the first screen is complete and static with reduced motion or without JavaScript', async ({ browser }) => {
  for (const mode of ['reduce', 'no-js']) {
    const context = await browser.newContext({ reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference', javaScriptEnabled: mode !== 'no-js', baseURL: test.info().project.use.baseURL });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('#hero h1')).toBeVisible();
    await expect(page.locator('.hero-stats dd')).toHaveCount(3);
    await expect(page.locator('.console-steps li')).toHaveCount(5);
    expect(await page.locator('main').evaluate(n => n.getAnimations({ subtree: true }).length)).toBe(0);
    await context.close();
  }
});
