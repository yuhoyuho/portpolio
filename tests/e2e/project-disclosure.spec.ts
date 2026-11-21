import { test, expect, type Page } from '@playwright/test';

/** Home cards show a short summary; problem/role/decision/evidence and the flow open behind "자세히 보기". */
async function checkDisclosure(page: Page, open: (toggle: ReturnType<Page['locator']>) => Promise<void>) {
  await page.goto('/');
  const cards = page.locator('.project-card');
  await expect(cards).toHaveCount(2);
  for (const card of await cards.all()) {
    const title = (await card.locator('h3').innerText()).trim();
    const facts = card.locator('.project-facts');
    const toggle = card.locator('summary.project-more-toggle');
    await expect(card.locator('.project-summary')).toBeVisible();
    await expect(card.locator('.project-outcome')).toBeVisible();
    await expect(facts).toBeHidden();
    await expect(card.locator('.exec-flow')).toBeHidden();
    await expect(toggle).toHaveAccessibleName(new RegExp(`^자세히 보기\\s*:\\s*${title}$`));
    const box = await toggle.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await open(toggle);
    await expect(facts).toBeVisible();
    await expect(card.locator('details.project-more')).toHaveAttribute('open', '');
    await expect(toggle).toHaveAccessibleName(new RegExp(`^접기\\s*:\\s*${title}$`));
    await expect(card.getByRole('link', { name: `${title} 상세 보기`, exact: true })).toBeVisible();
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
