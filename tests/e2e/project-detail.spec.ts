import { expect, test } from '@playwright/test';
import { watch } from './support';

const sections = ['overview', 'problem', 'implementation', 'decisions', 'troubleshooting', 'verification', 'retrospective', 'stack'];

test('StayGate: the case runs from overview to stack, and results keep their conditions and shortfall', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/projects/staygate/');
  await expect(page.getByRole('heading', { level: 1, name: 'StayGate', exact: true })).toBeVisible();
  expect(await page.locator('.case-block').evaluateAll(nodes => nodes.map(node => node.id))).toEqual(sections);
  const results = page.locator('.key-results');
  await expect(results.locator('dd')).toHaveText(['0건', '0건', '73초', '0건', '84.6%']);
  await expect(results.locator('dl > div').last()).toContainText('목표 미달');
  await expect(page.locator('.decision')).toHaveCount(4);
  await expect(page.locator('.metric')).toHaveCount(5);
  await expect(page.locator('.metric').last()).toContainText('목표 미달');
  await expect(page.locator('.trouble')).toHaveCount(6);
  const verification = page.locator('#verification');
  for (const text of ['중앙 승인 모델', '미달', '재실행한 결과는 아닙니다']) await expect(verification).toContainText(text);
  await expect(page.locator('#retrospective')).toContainText('가상 채널');
  await expect(page.locator('.range-value')).toHaveText(['89.2~93.1%', '71.3~84.6%', '10.3~11.6%']);
  // The disclosure scope has no outside link for this project.
  expect(await page.locator('main a[href^="http"]').count()).toBe(0);
  expect(problems).toEqual([]);
});

test('TripRush links its public repository; WE-TRADE shows confirmed counts instead of measurements', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/projects/triprush/');
  await expect(page.locator('.case-hero').getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/yuhoyuho/TripRush');
  await expect(page.locator('.metric')).toHaveCount(4);
  await expect(page.locator('.cache .hbar-value')).toHaveText(['19,809건', '661건', '57.8ms', '57.3ms']);
  await page.goto('/projects/we-trade/');
  await expect(page.locator('.key-results dd')).toHaveText(['110건', '8개']);
  await expect(page.locator('.metric')).toHaveCount(0);
  await expect(page.locator('main')).toContainText('병렬 전송의 처리 시간은 측정하지 않았습니다');
  expect(problems).toEqual([]);
});

test('section tabs stay on screen, follow the reader and jump to a visible heading', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/staygate/');
  const tabs = page.getByRole('navigation', { name: '프로젝트 목차' });
  await expect(tabs.getByRole('link')).toHaveText(['개요', '문제', '아키텍처', '기술 선택', '문제 해결', '성과', '회고', '스택']);
  for (const id of sections) {
    await tabs.locator(`a[href="#${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(tabs.locator('[aria-current]')).toHaveAttribute('href', `#${id}`);
    await expect(tabs).toBeInViewport({ ratio: 1 });
    const bottom = await tabs.evaluate(node => node.getBoundingClientRect().bottom);
    expect(await page.locator(`#${id} h2`).evaluate(node => node.getBoundingClientRect().top), id).toBeGreaterThanOrEqual(bottom);
  }
  await page.locator('#implementation').evaluate(node => node.scrollIntoView({ block: 'start' }));
  await expect(tabs.locator('[aria-current]')).toHaveAttribute('href', '#implementation');
});

test('moving backwards by keyboard never hides focus under the sticky tabs', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/triprush/');
  await page.locator('.next-card a').focus();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Shift+Tab');
    // WebKit scrolls to the focused element a moment later.
    await expect.poll(() => page.evaluate(() => { const node = document.activeElement!; return !node.closest('.tabs,header') && node.getBoundingClientRect().bottom <= document.querySelector('.tabs')!.getBoundingClientRect().bottom; })).toBe(false);
  }
});

test('a constraint leads to its decision, whose rejected options open by keyboard', async ({ page }) => {
  await page.goto('/projects/triprush/');
  await page.locator('#problem .constraints a').nth(1).click();
  await expect(page).toHaveURL(/#decision-2$/);
  const decision = page.locator('#decision-2');
  await expect(decision.locator('h3')).toBeInViewport();
  const more = decision.locator('details');
  await expect(more.locator('.fact-list')).toBeHidden();
  await more.locator('summary').press('Enter');
  await expect(more.locator('.fact-list')).toBeVisible();
});

test('each detail page leads to the next project and back to the list', async ({ page }) => {
  await page.goto('/projects/staygate/');
  for (const [name, path] of [['TripRush', 'triprush'], ['WE-TRADE', 'we-trade'], ['StayGate', 'staygate']]) {
    await page.locator('.next-card').click();
    await expect(page).toHaveURL(new RegExp(`/projects/${path}/$`));
    await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
  }
  await page.getByRole('navigation', { name: '현재 위치' }).getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
});
