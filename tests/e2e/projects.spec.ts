import { expect, test } from '@playwright/test';
import { watch } from './support';

const names = ['StayGate', 'TripRush', 'WE-TRADE', 'Open Source'];

test('each project card shows its picture, problem, keywords and result, and opens as a whole', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/projects/');
  const cards = page.locator('.project-card');
  await expect(cards.getByRole('heading', { level: 2 })).toHaveText(names);
  await expect(page.locator('main')).not.toContainText('Murmur');
  const pictures = new Set<string>();
  for (const [i, path] of ['staygate', 'triprush', 'we-trade', 'open-source'].entries()) {
    const card = cards.nth(i);
    await card.scrollIntoViewIfNeeded();
    const image = card.locator('img');
    await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    pictures.add(await image.evaluate(node => (node as HTMLImageElement).currentSrc));
    await expect(card.locator('.project-problem')).not.toBeEmpty();
    await expect(card.locator('.project-figures dd')).toHaveCount(2);
    expect(await card.locator('.keywords li').count()).toBeGreaterThanOrEqual(4);
    // One link per card, announced by the project name, reaching every part of it.
    await expect(card.getByRole('link')).toHaveCount(1);
    for (const part of ['.project-visual', '.project-problem', '.card-more']) expect(await card.locator(part).evaluate(node => { const box = node.getBoundingClientRect(); return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest('a')?.getAttribute('href'); }), `${path} ${part}`).toBe(`/projects/${path}/`);
  }
  expect(pictures.size).toBe(4);
  // The title link covers the card, so a click on the text lands on the link (force: it is not the text itself that is hit).
  await cards.nth(1).locator('.project-problem').click({ force: true });
  await expect(page).toHaveURL(/\/projects\/triprush\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('TripRush');
  await page.goBack();
  await expect(cards).toHaveCount(4);
  expect(problems).toEqual([]);
});

test('filters narrow the list by pointer and keyboard, and announce the count', async ({ page }) => {
  await page.goto('/projects/');
  const titles = page.locator('.project-card h2');
  const filter = (name: string) => page.getByRole('group', { name: '프로젝트 분류' }).getByRole('button', { name, exact: true });
  for (const [name, expected] of [['예약·여행', ['StayGate', 'TripRush']], ['ERP·연동', ['WE-TRADE']], ['인프라·안정성', ['StayGate', 'TripRush']], ['오픈소스', ['Open Source']]] as const) {
    await filter(name).click();
    await expect(titles).toHaveText([...expected]);
    await expect(filter(name)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('main').getByRole('status')).toHaveText(`${name} ${expected.length}개`);
  }
  await filter('전체').press('Enter');
  await expect(titles).toHaveText(names);
  await expect(page.locator('.filter[aria-pressed="true"]')).toHaveCount(1);
});
