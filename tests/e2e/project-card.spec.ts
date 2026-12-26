import { test, expect } from '@playwright/test';

test('TripRush opens from the home card and shows its completed phases and measured results', async ({ page }) => {
  await page.goto('/#projects');
  const card = page.locator('#project-triprush');
  await expect(card).toContainText('숙소 상세는 열립니다');
  await expect(card.locator('.latency-value')).toHaveText(['2,055ms', '438ms', '7.0ms', '8.1ms']);
  await card.getByRole('link', { name: 'TripRush 자세히 보기' }).click();
  await expect(page).toHaveURL(/\/projects\/triprush\/$/);
  await expect(page.getByRole('heading', { name: 'TripRush', level: 1 })).toBeVisible();
  await expect(page.locator('#implementation h2')).toHaveText('핵심 구현');
  await expect(page.locator('.case-results')).toContainText('유효한 부하 실행 82회');
  await expect(page.locator('.metric')).toHaveCount(4);
  expect((await page.reload())?.status()).toBe(200);
});

test('the StayGate panel shows which step absorbs each failure, by pointer and keyboard', async ({ page }) => {
  await page.goto('/#projects');
  const panel = page.locator('.console');
  const tags = panel.locator('.console-steps .tag');
  await expect(tags).toHaveText(['정상', '정상', '정상', '격리', '복구']);
  await panel.getByRole('button', { name: '하루 매진' }).click();
  await expect(tags).toHaveText(['정상', '되돌림', '중단', '중단', '중단']);
  await panel.getByRole('button', { name: '중복 요청' }).focus();
  await page.keyboard.press('Enter');
  await expect(panel.getByRole('button', { name: '중복 요청' })).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.locator('button[aria-pressed="true"]')).toHaveCount(1);
  await expect(tags).toHaveText(['정상', '재사용', '정상', '정상', '정상']);
  await panel.getByRole('button', { name: '순서 역전' }).press('Space');
  await expect(tags).toHaveText(['정상', '정상', '정상', '거절', '정상']);
});
