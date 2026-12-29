import { expect, test } from '@playwright/test';
import { overflow, pages, showFixture } from './support';

const widths = [320, 360, 390, 600, 767, 768, 769, 1023, 1024, 1280, 1440, 1920];
const luminance = (color: string) => { const [r, g, b] = color.match(/[\d.]+/g)!.map(Number).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return r * .2126 + g * .7152 + b * .0722; };
const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)]; return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

for (const path of pages) test(`no sideways scroll or cut text from 320 to 1920: ${path}`, async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'sets its own widths');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(path);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    expect(await overflow(page), `${width}`).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => [...document.querySelectorAll('main h1,main h2,main h3,main p:not(.sr-only),main dd,main dt,main li>a')].filter(node => {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      const row = node.closest('.tabs,.filters');
      return (!row && box.width > 1 && box.right > innerWidth + 1) || (/hidden|clip/.test(style.overflowX) && node.scrollWidth > node.clientWidth + 1);
    }).map(node => node.textContent!.slice(0, 40))), `${width}`).toEqual([]);
  }
  // Text enlarged to 200% on the narrowest phone.
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addStyleTag({ content: 'html{font-size:200%}' });
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

for (const path of pages) test(`text contrast, target size and focus ring: ${path}`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(path);
  const text = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(node => [...node.childNodes].some(child => child.nodeType === 3 && child.textContent!.trim()) && node.checkVisibility() && !node.closest('.sr-only,.skip-link')).map(node => {
    let host: Element | null = node;
    while (host && getComputedStyle(host).backgroundColor === 'rgba(0, 0, 0, 0)') host = host.parentElement;
    return { text: node.textContent!.trim().slice(0, 30), color: getComputedStyle(node).color, background: host ? getComputedStyle(host).backgroundColor : 'rgb(6, 7, 14)' };
  }));
  expect(text.length).toBeGreaterThan(20);
  // Colours written as rgb() only; anything else would make this check silently wrong.
  expect(text.filter(row => !row.color.startsWith('rgb') || contrast(row.color, row.background) < 4.5)).toEqual([]);
  const problems: string[] = [];
  await page.keyboard.press('Tab');
  for (const control of await page.locator('a:visible, button:visible, summary:visible').all()) {
    if (await control.evaluate(node => node.classList.contains('skip-link'))) continue;
    await control.focus();
    const state = await control.evaluate(node => {
      const after = getComputedStyle(node, '::after'), own = getComputedStyle(node), box = node.getBoundingClientRect();
      const covers = after.position === 'absolute' && after.content !== 'none' && parseFloat(after.height) > box.height;
      return { name: node.textContent!.trim(), ring: own.outlineStyle !== 'none' || after.outlineStyle !== 'none', width: covers ? parseFloat(after.width) : box.width, height: covers ? parseFloat(after.height) : box.height, inline: own.display === 'inline' };
    });
    if (!state.ring) problems.push(`${state.name}: no focus ring`);
    if (!state.inline && (state.height < 43.99 || state.width < 43.99)) problems.push(`${state.name}: ${state.width.toFixed(0)}×${state.height.toFixed(0)}`);
  }
  expect(problems).toEqual([]);
});

test('long synthetic content wraps inside cards, rows and detail pages', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'sets its own widths');
  for (const mode of ['lists', 'detail', 'performed'] as const) {
    await page.goto(mode === 'lists' ? '/projects/' : '/projects/staygate/');
    await showFixture(page, mode);
    for (const width of [320, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await overflow(page), `${mode} ${width}`).toBeLessThanOrEqual(0);
    }
    if (mode === 'lists') await expect(page.locator('.project-card')).toHaveCount(2);
    else {
      await expect(page.locator('.metric')).toHaveCount(0);
      await expect(page.locator('#roles')).toContainText('공동 담당');
      await expect(page.locator('#verification')).toContainText(mode === 'performed' ? '합성 관찰' : '실제 검증을 수행하지 않은');
    }
  }
});
