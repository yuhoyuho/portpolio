import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { content } from '../../src/content/index';

const evidence = process.env.OSS_EVIDENCE_DIR ?? 'docs/visual-validation/2026-11-18-open-source';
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
 await expect(repo).toHaveAccessibleName('Everything Claude Code GitHub 저장소 (새 탭)');
 await expect(card).toContainText('Open Source Contributor');
 await expect(card).toContainText('5 PRs merged into main');
 const groups = card.locator('.pr-group');
 await expect(groups).toHaveCount(2);
 await expect(groups.first().getByRole('heading', { level: 4 })).toHaveText('실행 코드 · 회귀 테스트 3건');
 await expect(groups.last().getByRole('heading', { level: 4 })).toHaveText('기술 가이드 · 재현 SQL 2건');
 const items = card.locator('.pr-item');
 await expect(items).toHaveCount(5);
 expect(await items.locator('.pr-number').allInnerTexts()).toEqual(['#4124', '#3926', '#3921', '#3920', '#3919']);
 for (const [i, change] of ecc.changes.entries()) {
  const item = items.nth(i);
  await expect(item.locator('.pr-summary')).toHaveText(change.summary);
  const link = item.getByRole('heading', { level: 5 }).getByRole('link');
  await expect(link).toHaveAccessibleName(`#${change.number} ${change.title} (새 탭)`);
  await expect(link).toHaveAttribute('href', change.href);
  await expect(link).toHaveAttribute('target', '_blank');
 }
 const all = card.locator('.oss-footer a');
 await expect(all).toHaveAccessibleName('병합된 PR 전체 보기 (새 탭)');
 await expect(all).toHaveAttribute('href', ecc.allChangesLink.href);
 // Main page order is unchanged around the new section.
 expect(await page.locator('main > section').evaluateAll(ns => ns.map(n => n.id))).toEqual(['hero', 'about', 'projects', 'open-source', 'experience', 'contact', 'github']);
 expect(errors).toEqual([]);
});

test('hero evidence link and menu anchors move to the open source section with keyboard and pointer', async ({ page }) => {
 const errors = errorsOf(page);
 await page.goto('/');
 const badge = page.locator('#hero a.hero-proof[href="/#open-source"]');
 await expect(badge).toHaveAttribute('href', '/#open-source');
 await expect(badge).toHaveAccessibleName('ECC PR 5건 — 병합된 PR이 있는 Open Source 섹션으로 이동');
 const box = (await badge.boundingBox())!;
 expect(box.height).toBeGreaterThanOrEqual(44);
 // The primary CTA stays the strongest control; the evidence row is a full-width list link.
 const cta = page.getByRole('link', { name: 'View Projects' });
 expect(await cta.evaluate(n => getComputedStyle(n).backgroundColor)).not.toBe(await badge.evaluate(n => getComputedStyle(n).backgroundColor));
 await badge.focus();
 expect(await badge.evaluate(n => getComputedStyle(n).outlineStyle)).not.toBe('none');
 await page.keyboard.press('Enter');
 await expect(page).toHaveURL(/#open-source$/);
 const top = await page.locator('#open-source').evaluate(n => n.getBoundingClientRect().top);
 expect(top).toBeGreaterThanOrEqual(0);
 expect(top).toBeLessThan(120);
 await page.goto('/');
 const mobile = page.viewportSize()!.width < 768;
 if (mobile) await page.locator('.mobile-nav summary').click();
 const nav = page.getByRole('navigation', { name: mobile ? '모바일 주 메뉴' : '주 메뉴', exact: true });
 await nav.getByRole('link', { name: 'Open Source', exact: true }).click();
 await expect(page).toHaveURL(/#open-source$/);
 await expect(page.locator(`${mobile ? '.mobile-nav' : '.desktop-nav'} a[href="/#open-source"]`)).toHaveAttribute('aria-current', 'location');
 if (mobile) await expect(page.locator('.mobile-nav')).not.toHaveAttribute('open', '');
 expect(errors).toEqual([]);
});

test('layout across widths: header fits five anchors and the theme switch, PR groups stack on mobile', async ({ page }, info) => {
 test.skip(info.project.name !== 'desktop', '폭 순회는 desktop 프로젝트에서 한 번 실행');
 await page.emulateMedia({ reducedMotion: 'reduce' });
 const rows = [];
 for (const width of [320, 360, 390, 767, 768, 1023, 1024, 1280, 1440, 1920]) {
  await page.setViewportSize({ width, height: 900 }); await page.goto('/');
  const row = await page.evaluate(() => {
   const card = document.querySelector('.oss-card')!;
   const list = document.querySelector('.desktop-nav .nav-list');
   const header = document.querySelector('.header-inner')!.getBoundingClientRect();
   const navBox = list?.getBoundingClientRect();
   const badges = Array.from(document.querySelectorAll('.hero-proof-list > li')).map(n => n.getBoundingClientRect());
   return {
    width: innerWidth, scroll: document.documentElement.scrollWidth,
    columns: getComputedStyle(card.querySelector('.oss-changes')!).gridTemplateColumns.split(' ').length,
    navVisible: !!navBox && navBox.width > 0, navFits: !navBox || navBox.width === 0 || (navBox.right <= header.right + 1 && navBox.height <= 48),
    clipped: Array.from(card.querySelectorAll('h3,h4,p,li,a,dd')).filter(n => n.scrollWidth > n.clientWidth + 1 && /hidden|clip/.test(getComputedStyle(n).overflowX)).length,
    badgeRows: new Set(badges.map(b => Math.round(b.top))).size,
    badgeOverflow: badges.some(b => b.left < 0 || b.right > innerWidth),
   };
  });
  rows.push(row);
  expect(row.scroll).toBeLessThanOrEqual(width + 1);
  expect(row.columns).toBe(width >= 1024 ? 2 : 1);
  expect(row.navFits).toBe(true);
  expect(row.clipped).toBe(0);
  expect(row.badgeOverflow).toBe(false);
 }
 mkdirSync(evidence, { recursive: true });
 writeFileSync(`${evidence}/layout-widths.json`, JSON.stringify(rows, null, 2) + '\n');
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
