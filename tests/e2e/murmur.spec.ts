import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
const evidence = 'docs/visual-validation/2026-11-01-murmur';
test('Murmur publication: featured project, actual detail, reload, return and unknown 404', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.project-card')).toHaveCount(1);
  await page.getByRole('link', { name: 'Murmur 상세 보기', exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/murmur\/$/);
  await expect(page.getByRole('heading', { name: 'Murmur', exact: true })).toBeVisible();
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator('.decision')).toHaveCount(3);
  await expect(page.locator('#verification')).toContainText('실제 AI Provider 종합 평가');
  await expect(page.locator('#implementation')).toContainText('AI 개발 도구');
  await page.getByRole('link', { name: '프로젝트 목록으로', exact: true }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  expect((await page.goto('/projects/not-approved/'))?.status()).toBe(404);
  expect(errors).toEqual([]);
});
test('actual Murmur detail fits supported widths and text enlargement', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', '한 브라우저에서 전체 폭을 순회');
  mkdirSync(evidence, { recursive: true });
  const rows = [];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect((await page.goto('/projects/murmur/'))?.status()).toBe(200);
    const row = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth, headings: document.querySelectorAll('main h1').length }));
    expect(row.scroll).toBeLessThanOrEqual(width + 1);
    expect(row.headings).toBe(1);
    rows.push(row);
    await page.screenshot({ path: `${evidence}/detail-${width}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addStyleTag({ content: 'html{font-size:200%}' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  writeFileSync(`${evidence}/detail-widths.json`, JSON.stringify(rows, null, 2));
});
