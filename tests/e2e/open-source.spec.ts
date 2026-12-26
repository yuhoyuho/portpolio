import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { content } from '../../src/content/index';

const ecc = content.contributions[0].value;
const errorsOf = (page: import('@playwright/test').Page) => { const errors: string[] = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); return errors; };

test('open source section: position, card content, PR order and link targets come from content', async ({ page }) => {
 const errors = errorsOf(page);
 await page.goto('/');
 const section = page.locator('#open-source');
 await expect(section.getByRole('heading', { level: 2 })).toHaveText('Open Source');
 const card = section.locator('article.oss-card');
 await expect(card).toHaveCount(1);
 await expect(card).not.toHaveAttribute('tabindex');
 const repo = card.getByRole('heading', { level: 3 }).getByRole('link');
 await expect(repo).toHaveAttribute('href', ecc.repository.href);
 await expect(repo).toHaveAttribute('target', '_blank');
 await expect(repo).toHaveAttribute('rel', 'noopener noreferrer');
 await expect(repo).toHaveAccessibleName('affaan-m/ECC Everything Claude Code GitHub 저장소 (새 탭)');
 await expect(card).toContainText('main에 5건 병합');
 const items = card.locator('.pr-item');
 await expect(items).toHaveCount(5);
 expect(await items.locator('.pr-number').allInnerTexts()).toEqual(['#4124', '#3926', '#3921', '#3920', '#3919']);
 for (const [i, change] of ecc.changes.entries()) {
  const item = items.nth(i);
  await expect(item.locator('.pr-summary')).toHaveText(change.summary);
  const link = item.getByRole('heading', { level: 4 }).getByRole('link');
  await expect(link).toHaveAccessibleName(`#${change.number} ${change.title} (새 탭)`);
  await expect(link).toHaveAttribute('href', change.href);
  await expect(link).toHaveAttribute('target', '_blank');
 }
 const all = card.locator('.oss-footer a');
 await expect(all).toHaveAccessibleName('병합된 PR 전체 보기 (새 탭)');
 await expect(all).toHaveAttribute('href', ecc.allChangesLink.href);
 // Main page order is unchanged around the new section.
 expect(await page.locator('main section[id]').evaluateAll(ns => ns.map(n => n.id))).toEqual(['hero', 'projects', 'open-source', 'experience', 'about', 'github', 'contact']);
 expect(errors).toEqual([]);
});

test('menu anchor moves to the open source section, which sits beside Experience from 1024px', async ({ page }) => {
 const errors = errorsOf(page);
 await page.goto('/');
 await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: 'Open Source', exact: true }).click();
 await expect(page).toHaveURL(/#open-source$/);
 await expect(page.locator('.site-nav a[href="/#open-source"]')).toHaveAttribute('aria-current', 'location');
 for (const width of [320, 767, 1023, 1024, 1440, 1920]) {
  await page.setViewportSize({ width, height: 900 });
  const row = await page.evaluate(() => {
   const [oss, experience] = ['open-source', 'experience'].map(id => document.getElementById(id)!.getBoundingClientRect());
   return { scroll: document.documentElement.scrollWidth, beside: Math.abs(oss.top - experience.top) < 1 };
  });
  expect(row.scroll).toBeLessThanOrEqual(width + 1);
  expect(row.beside).toBe(width >= 1024);
 }
 expect(errors).toEqual([]);
});

test('long synthetic contribution text wraps inside the card at 320 and 1440', async ({ page }) => {
 await page.goto('/');
 const styles = await page.locator('link[rel=stylesheet]').evaluateAll(ns => ns.map(n => (n as HTMLLinkElement).href));
 const html = execFileSync(process.execPath, ['--import', './tests/support/tsx-hooks.mjs', './tests/support/render-fixture.tsx', 'home'], { encoding: 'utf8' });
 for (const width of [320, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.setContent(`<html lang="ko"><head>${styles.map(h => `<link rel="stylesheet" href="${h}">`).join('')}</head><body><main>${html}</main></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.oss-card .pr-item')).toHaveCount(2);
  const result = await page.evaluate(() => {
   const card = document.querySelector('.oss-card')!.getBoundingClientRect();
   const escaped = Array.from(document.querySelectorAll('.oss-card h3,.oss-card h4,.oss-card p,.oss-card a')).filter(n => { const r = n.getBoundingClientRect(); return r.right > card.right + 1 || r.left < card.left - 1; }).length;
   return { scroll: document.documentElement.scrollWidth, width: innerWidth, escaped };
  });
  expect(result.scroll).toBeLessThanOrEqual(result.width + 1);
  expect(result.escaped).toBe(0);
 }
});
