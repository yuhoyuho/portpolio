import { expect, test } from '@playwright/test';
import { pages, watch } from './support';

for (const path of pages) {
  test(`${path} answers directly and on reload, with title, description, landmarks and heading order`, async ({ page }) => {
    const problems = watch(page);
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
    for (const landmark of ['banner', 'main', 'contentinfo'] as const) await expect(page.getByRole(landmark)).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    const facts = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name=description]')?.getAttribute('content') ?? '',
      ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content'),
      robots: document.querySelector('meta[name=robots]')?.getAttribute('content'),
      levels: [...document.querySelectorAll('main h1,main h2,main h3,main h4')].map(node => Number(node.tagName[1])),
      duplicateIds: [...document.querySelectorAll('[id]')].map(node => node.id).filter((id, i, all) => all.indexOf(id) !== i),
      brokenLabels: [...document.querySelectorAll('[aria-labelledby]')].filter(node => !document.getElementById(node.getAttribute('aria-labelledby')!)).length,
      namelessImages: [...document.images].filter(image => !image.hasAttribute('alt')).length,
    }));
    expect(facts.title).toContain('이유호');
    expect(facts.ogTitle).toBe(facts.title);
    expect(facts.description.length).toBeGreaterThan(20);
    // Search indexing stays off until the owner decides otherwise (docs/TASKS.md P08).
    expect(facts.robots).toBe('noindex, nofollow');
    facts.levels.forEach((level, i) => expect(level, `${path} heading ${i}`).toBeLessThanOrEqual(i ? facts.levels[i - 1] + 1 : 1));
    expect(facts).toMatchObject({ duplicateIds: [], brokenLabels: 0, namelessImages: 0 });
    await expect(page.locator('main')).not.toContainText(/TEST_FIXTURE_ONLY|TODO:|fixture@example/);
    expect((await page.reload())?.status()).toBe(200);
    expect(problems).toEqual([]);
  });
}

test('no two pages share a title or a description', async ({ request }) => {
  const heads = await Promise.all(pages.map(async path => {
    const html = await (await request.get(path)).text();
    return [html.match(/<title>(.*?)<\/title>/)?.[1], html.match(/<meta name="description" content="(.*?)"/)?.[1]];
  }));
  for (const i of [0, 1]) expect(new Set(heads.map(head => head[i]).filter(Boolean)).size).toBe(pages.length);
});

test('every internal link and in-page target exists, and outside links open safely', async ({ page, request }) => {
  const links = new Map<string, string>();
  const ids = new Map<string, Set<string>>();
  for (const path of pages) {
    await page.goto(path);
    ids.set(path, new Set(await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id))));
    for (const { href, target, rel } of await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => ({ href: (node as HTMLAnchorElement).href, target: node.getAttribute('target'), rel: node.getAttribute('rel') ?? '' })))) {
      if (target === '_blank') expect(rel, href).toContain('noopener');
      if (href.startsWith(new URL(page.url()).origin)) links.set(href, path);
    }
  }
  for (const [href, from] of links) {
    const { pathname, hash } = new URL(href);
    expect(pages.includes(pathname) || (await request.get(href)).status() === 200, `${href} on ${from}`).toBe(true);
    if (hash) expect(ids.get(pathname)?.has(decodeURIComponent(hash.slice(1))), `${href} on ${from}`).toBe(true);
  }
});

test('unknown and withdrawn addresses return the 404 page, which leads back', async ({ page }) => {
  // One file answers every unknown address, so its markup must not depend on the address (hydration).
  const crashes: string[] = [];
  page.on('pageerror', error => crashes.push(error.message));
  for (const path of ['/projects/not-approved/', '/projects/murmur/', '/nowhere/']) expect((await page.goto(path))?.status(), path).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('페이지를 찾을 수 없습니다');
  await expect(page.getByRole('main').getByRole('link', { name: '홈으로' })).toHaveAttribute('href', '/');
  await page.getByRole('main').getByRole('link', { name: '프로젝트 보기' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('주요 프로젝트');
  expect(crashes).toEqual([]);
});
