import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
const evidence = process.env.MURMUR_EVIDENCE_DIR ?? 'docs/visual-validation/2026-11-01-murmur';
test('Murmur publication: featured project, actual detail, reload, return and unknown 404', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.project-card')).toHaveCount(4);
  await page.getByRole('link', { name: /^View Details\s*:\s*Murmur$/ }).click();
  await expect(page).toHaveURL(/\/projects\/murmur\/$/);
  await expect(page.getByRole('heading', { name: 'Murmur', exact: true })).toBeVisible();
  const results = page.locator('.case-results');
  await expect(results).toBeInViewport({ ratio: 1 });
  await expect(results).toContainText('Backend 329개·Mobile 91개');
  await expect(results).toContainText('Fake Provider');
  await expect(results).toContainText('운영 배포');
  await expect(page.locator('.detail-header .flow-preview-branch')).toHaveText('재구독 · 저장된 완료 응답 전송');
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator('.decision')).toHaveCount(3);
  await expect(page.locator('#verification')).toContainText('실제 AI Provider 종합 평가');
  await expect(page.locator('#implementation')).toContainText('AI 개발 도구');
  await page.getByRole('link', { name: 'All Projects', exact: true }).click();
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
test('StayGate detail: measured results keep their conditions and shortfall, and fit supported widths', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('link', { name: /^View Details\s*:\s*StayGate$/ }).click();
  await expect(page).toHaveURL(/\/projects\/staygate\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'StayGate', exact: true })).toBeVisible();
  const results = page.locator('.case-results');
  await expect(results).toBeInViewport({ ratio: 1 });
  await expect(results).toContainText('가상 채널·도어락 계약');
  await expect(results.locator('dd')).toHaveText(['0건', '0건', '73초', '0건']);
  await expect(results.locator('.case-limit')).toContainText('정상 50 VU 2초 안 전파 최고 84.6% (EC2)');
  await expect(results.locator('.case-limit')).toContainText('미달');
  await expect(page.locator('.detail-header .progress-step[aria-current="step"]')).toHaveCount(0);
  await expect(page.locator('.detail-header .progress-step.is-next')).toContainText('개선');
  const sectionIds = await page.locator('.detail-body > section').evaluateAll(sections => sections.map(section => section.id));
  expect(sectionIds).toEqual(['problem', 'decisions', 'implementation', 'troubleshooting', 'verification', 'retrospective', 'overview', 'roles', 'stack']);
  await expect(page.locator('.decision')).toHaveCount(4);
  await expect(page.locator('.metric')).toHaveCount(5);
  await expect(page.locator('#troubleshooting .trouble')).toHaveCount(6);
  // Wide screens show the side contents list and narrow ones the quick links: exactly one troubleshooting link is visible.
  await expect(page.locator('nav a[href="#troubleshooting"]')).toHaveCount(2);
  await expect(page.locator('nav a[href="#troubleshooting"]:visible')).toHaveCount(1);
  const verification = page.locator('#verification');
  await expect(verification).toContainText('중앙 승인 모델 기준 초과 확정 0');
  await expect(verification).toContainText('가상 채널');
  await expect(verification).toContainText('미달');
  await expect(verification).toContainText('재실행한 결과는 아닙니다');
  // The detail keeps the existing disclosure scope.
  expect(await page.locator('main a[href^="http"]').count()).toBe(0);
  if (info.project.name === 'desktop') {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect((await page.goto('/projects/staygate/'))?.status()).toBe(200);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    }
  }
  expect(errors).toEqual([]);
});
