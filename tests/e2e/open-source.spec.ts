import { expect, test } from '@playwright/test';
import { content } from '../../src/content/index';
import { watch } from './support';

const ecc = content.contributions[0].value;

test('the contribution page lists the merged pull requests with content and link targets from the record', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/projects/open-source/');
  await expect(page.locator('.case-headline')).toHaveText('affaan-m/ECC에 PR 5건 병합');
  const items = page.locator('.pr-item');
  await expect(items.locator('.pr-number')).toHaveText(['#4124', '#3926', '#3921', '#3920', '#3919']);
  for (const [i, change] of ecc.changes.entries()) {
    const link = items.nth(i).getByRole('heading', { level: 3 }).getByRole('link');
    await expect(link).toHaveAccessibleName(`${change.title} (#${change.number}, 새 탭)`);
    await expect(link).toHaveAttribute('href', change.href);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(items.nth(i).locator('.pr-summary')).toHaveText(change.summary);
  }
  for (const href of [ecc.repository.href, ecc.allChangesLink.href]) await expect(page.locator(`main a[href="${href}"]`)).toHaveAttribute('rel', /noopener/);
  // The row opens its pull request from anywhere, not only from the title.
  await items.first().scrollIntoViewIfNeeded();
  expect(await items.first().locator('.pr-summary').evaluate(node => { const box = node.getBoundingClientRect(); return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest('a')?.getAttribute('href'); })).toBe(ecc.changes[0].href);
  expect(problems).toEqual([]);
});

test('a pull request on the home page leads to its own row', async ({ page }) => {
  await page.goto('/');
  await page.locator('#open-source a[href$="#pr-3920"]').click();
  await expect(page).toHaveURL(/\/projects\/open-source\/#pr-3920$/);
  await expect(page.locator('#pr-3920 h3')).toBeInViewport();
});
