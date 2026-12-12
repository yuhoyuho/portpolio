import { test, expect } from '@playwright/test';
import { content } from '../../src/content/index';

// Single first screen (DESIGN_SPEC §12): no separate intro cover; About starts at or just below the fold.
test('one left-aligned first screen leads straight into About', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/');
  await expect(page.locator('.intro')).toHaveCount(0);
  await expect(page.locator('.site-header')).not.toHaveAttribute('data-over-cover', '');
  expect(await page.locator('main > section').evaluateAll(ns => ns.map(n => n.id))).toEqual(['hero', 'about', 'projects', 'open-source', 'experience', 'contact', 'github']);
  await expect(page.locator('h1')).toHaveCount(1);
  const layout = await page.evaluate(() => {
    const h1 = document.querySelector('#hero h1')!;
    const inner = document.querySelector('#hero .container')!;
    const padding = parseFloat(getComputedStyle(inner).paddingLeft);
    return {
      h1Left: Math.round(h1.getBoundingClientRect().left), contentLeft: Math.round(inner.getBoundingClientRect().left + padding), align: getComputedStyle(h1).textAlign,
      aboutTop: document.querySelector('#about')!.getBoundingClientRect().top, height: innerHeight,
    };
  });
  expect(layout.align).toBe('start');
  expect(Math.abs(layout.h1Left - layout.contentLeft)).toBeLessThanOrEqual(1);
  // About (featured work) now follows the hero directly and starts at or just below the fold.
  if (info.project.name === 'desktop') expect(layout.aboutTop).toBeLessThan(layout.height);
  else expect(layout.aboutTop).toBeLessThan(layout.height * 1.15);
  // One evidence link per published project plus the open source contribution, each a real anchor target.
  const proofs = page.locator('#hero a.hero-proof');
  await expect(proofs).toHaveCount(content.projects.length + content.contributions.length);
  for (const [i, { value }] of content.projects.entries()) {
    await expect(proofs.nth(i)).toHaveAttribute('href', `/#project-${value.slug}`);
    await expect(proofs.nth(i)).toHaveAccessibleName(`${value.publicTitle} — ${value.publicTitle} 프로젝트로 이동`);
    await expect(proofs.nth(i)).toHaveAccessibleDescription(value.summary.split('. ', 1)[0] + '.');
    // Transform rounding can report 43.99997px for a CSS 44px target.
    expect((await proofs.nth(i).boundingBox())!.height).toBeGreaterThanOrEqual(44 - 0.001);
  }
  await proofs.first().click();
  await expect(page).toHaveURL(new RegExp(`#project-${content.projects[0].value.slug}$`));
  const top = await page.locator(`#project-${content.projects[0].value.slug}`).evaluate(n => n.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(0);
  expect(top).toBeLessThan(120);
  expect(errors).toEqual([]);
});

test('the last menu target stays current at the bottom of the page, where it cannot scroll to the top', async ({ page }) => {
  await page.goto('/');
  const mobile = page.viewportSize()!.width < 768;
  if (mobile) await page.locator('.mobile-nav summary').click();
  const nav = mobile ? '.mobile-nav' : '.desktop-nav';
  await page.locator(`${nav} a[href="/#contact"]`).click();
  await expect(page).toHaveURL(/#contact$/);
  await page.waitForTimeout(300);
  await expect(page.locator(`${nav} a[href="/#contact"]`)).toHaveAttribute('aria-current', 'location');
});

test('the first screen is complete and static with reduced motion or without JavaScript', async ({ browser }) => {
  for (const mode of ['reduce', 'no-js']) {
    const context = await browser.newContext({ reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference', javaScriptEnabled: mode !== 'no-js', baseURL: test.info().project.use.baseURL });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('#hero h1')).toBeVisible();
    await expect(page.locator('#hero a.hero-proof')).toHaveCount(content.projects.length + content.contributions.length);
    expect(await page.locator('main').evaluate(n => n.getAnimations({ subtree: true }).length)).toBe(0);
    await context.close();
  }
});
