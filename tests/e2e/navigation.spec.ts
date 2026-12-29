import { expect, test } from '@playwright/test';
import { watch } from './support';

const stops = [['Projects', '/projects/', '주요 프로젝트'], ['Experience', '/experience/', '경험'], ['Tech', '/tech/', '기술 스택'], ['About', '/about/', /이유호입니다/], ['Contact', '/contact/', '함께 이야기해 보고 싶다면']] as const;

test('the menu opens every page without a reload, and Back and Forward return to them', async ({ page }, info) => {
  const problems = watch(page);
  await page.goto('/');
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));
  const mobile = info.project.name === 'mobile';
  for (const [name, path, heading] of stops) {
    if (mobile) {
      await page.getByRole('button', { name: '메뉴' }).click();
      await page.getByRole('navigation', { name: '모바일 메뉴' }).getByRole('link', { name, exact: true }).click();
      await expect(page.locator('#site-menu')).toBeHidden();
    } else await page.getByRole('banner').getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator(`header a[href="${path}"][aria-current="page"]`).first()).toBeAttached();
    expect(await page.evaluate(() => scrollY)).toBe(0);
  }
  for (const [, path, heading] of [...stops].reverse().slice(1)) {
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
  }
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('경험');
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true);
  expect(problems).toEqual([]);
});

test('addresses of the former single page still land on their section', async ({ page }) => {
  for (const id of ['projects', 'open-source', 'experience', 'about', 'contact']) {
    await page.goto('about:blank');
    await page.goto(`/#${id}`);
    await expect(page.locator(`#${id} h2`).first()).toBeInViewport();
  }
});

test('a project page keeps Projects marked, and the header separates from the page only after scrolling', async ({ page }) => {
  await page.goto('/projects/staygate/');
  await expect(page.locator('.site-nav a[href="/projects/"]')).toHaveAttribute('aria-current', 'true');
  await page.goto('/');
  const line = () => page.locator('.site-header').evaluate(node => getComputedStyle(node).borderBottomColor);
  await expect.poll(line).toBe('rgba(0, 0, 0, 0)');
  await page.mouse.wheel(0, 700);
  await expect.poll(line).not.toBe('rgba(0, 0, 0, 0)');
  await expect(page.locator('.site-header')).toBeInViewport({ ratio: 1 });
});

test('keyboard: skip link, name, then the menu in order', async ({ page }, info) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await page.goto('/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.locator('.home-link')).toBeFocused();
  if (info.project.name === 'desktop') {
    for (const name of ['Home', 'Projects', 'Experience', 'Tech', 'About', 'Contact']) {
      await page.keyboard.press('Tab');
      await expect(page.locator(':focus')).toHaveText(name);
    }
    return;
  }
  await page.keyboard.press('Tab');
  const button = page.getByRole('button', { name: '메뉴' });
  await expect(button).toBeFocused();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('navigation', { name: '모바일 메뉴' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link')).toHaveText(['Home', 'Projects', 'Experience', 'Tech', 'About', 'Contact']);
  await page.keyboard.press('Tab');
  await expect(menu.getByRole('link', { name: 'Home' })).toBeFocused();
  // Past the last link focus never lands on something the menu covers.
  await menu.getByRole('link', { name: 'Contact' }).focus();
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('main,.site-footer'))).toBe(false);
  await menu.getByRole('link', { name: 'Home' }).focus();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});
