import { execFileSync } from 'node:child_process';
import type { Page } from '@playwright/test';

export const pages = ['/', '/projects/', '/projects/staygate/', '/projects/triprush/', '/projects/we-trade/', '/projects/open-source/', '/experience/', '/tech/', '/about/', '/contact/'];

/** Everything a visitor's console or network panel would show. Requests cancelled by leaving a page are not failures. */
export function watch(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  page.on('requestfailed', request => { if (!/ABORTED|cancell?ed/i.test(request.failure()?.errorText ?? '')) problems.push(`${request.failure()?.errorText} ${request.url()}`); });
  return problems;
}
/** The wave needs a real GPU and keeps its poster otherwise, which is what CI runners show. */
export const hasGpu = (page: Page) => page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })));
export const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

/** Synthetic long content rendered in a test process, shown with the built stylesheets. It never reaches a route or src/content. */
export async function showFixture(page: Page, mode: 'detail' | 'performed' | 'lists') {
  const styles = await page.locator('link[rel=stylesheet]').evaluateAll(nodes => nodes.map(node => (node as HTMLLinkElement).href));
  const html = execFileSync(process.execPath, ['--import', './tests/support/tsx-hooks.mjs', './tests/support/render-fixture.tsx', mode], { encoding: 'utf8' });
  await page.setContent(`<!doctype html><html lang="ko"><head>${styles.map(href => `<link rel="stylesheet" href="${href}">`).join('')}</head><body><main>${html}</main></body></html>`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
}
