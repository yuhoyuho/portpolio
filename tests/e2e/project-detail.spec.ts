import { test, expect } from '@playwright/test';
test('published projects only: three cards, the removed Murmur detail and unknown slugs return 404', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.project-card')).toHaveCount(3);
  await expect(page.locator('main')).not.toContainText('Murmur');
  expect((await page.goto('/projects/murmur/'))?.status()).toBe(404);
  expect((await page.goto('/projects/not-approved/'))?.status()).toBe(404);
  expect(errors).toEqual([]);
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
