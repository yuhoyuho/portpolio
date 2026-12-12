import { test, expect, type Page } from '@playwright/test';

test('TripRush opens from the home card and identifies its product design and pending verification', async ({ page }) => {
  await page.goto('/#projects');
  const card = page.locator('#project-triprush');
  await expect(card).toContainText('설계 진행 중');
  await expect(card.locator('.flow-preview')).toContainText('설계 흐름');
  await card.getByRole('link', { name: /^View Details\s*:\s*TripRush$/ }).click();
  await expect(page).toHaveURL(/\/projects\/triprush\/$/);
  await expect(page.getByRole('heading', { name: 'TripRush', level: 1 })).toBeVisible();
  await expect(page.locator('#implementation h2')).toHaveText('상세 설계');
  await expect(page.locator('.case-results')).toContainText('제품 API 구현·통합 테스트·부하 측정은 예정');
  await expect(page.locator('.metric')).toHaveCount(0);
  expect((await page.reload())?.status()).toBe(200);
});

/** The case-study link stays above the native disclosure, next to the preview. Work projects come first, so WE-TRADE leads. */
async function checkDisclosure(page: Page, open: (toggle: ReturnType<Page['locator']>) => Promise<void>) {
  await page.goto('/#projects');
  const cards = page.locator('.project-card');
  await expect(cards).toHaveCount(4);
  await expect(cards.first().getByRole('link', { name: /^View Details\s*:\s*WE-TRADE$/ })).toBeInViewport({ ratio: 1 });
  for (const card of await cards.all()) {
    const title = (await card.locator('h3').innerText()).trim();
    const facts = card.locator('.project-facts');
    const toggle = card.locator('summary.project-more-toggle');
    const link = card.getByRole('link', { name: new RegExp(`^View Details\\s*:\\s*${title}$`) });
    const linkOffset = () => link.evaluate(node => node.getBoundingClientRect().top - node.closest('article')!.getBoundingClientRect().top);
    await expect(card.locator('.project-summary')).toBeVisible();
    await expect(card.locator('.project-outcome')).toBeVisible();
    await expect(card.locator('.flow-preview')).toBeVisible();
    await expect(facts).toBeHidden();
    await expect(card.locator('.exec-flow')).toBeHidden();
    await expect(toggle).toHaveAccessibleName(new RegExp(`^More\\s*:\\s*${title}$`));
    const box = await toggle.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    const offsetBefore = await linkOffset();
    expect((await link.boundingBox())!.y).toBeLessThan(box!.y);
    await open(toggle);
    await expect(facts).toBeVisible();
    await expect(card.locator('details.project-more')).toHaveAttribute('open', '');
    await expect(toggle).toHaveAccessibleName(new RegExp(`^Less\\s*:\\s*${title}$`));
    expect(await linkOffset()).toBeCloseTo(offsetBefore, 1);
  }
}

test('project cards start collapsed and expand on click', async ({ page }) => {
  await checkDisclosure(page, toggle => toggle.click());
  // Closing again hides the detail rows.
  const card = page.locator('.project-card').first();
  await card.locator('summary.project-more-toggle').click();
  await expect(card.locator('.project-facts')).toBeHidden();
});

test('project disclosure is keyboard-operable', async ({ page }) => {
  await checkDisclosure(page, async toggle => { await toggle.focus(); await page.keyboard.press('Enter'); });
});

test('project disclosure works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
  const page = await context.newPage();
  await checkDisclosure(page, toggle => toggle.click());
  await context.close();
});
