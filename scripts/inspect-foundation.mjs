import { chromium } from '@playwright/test';
import { writeFile, mkdir } from 'node:fs/promises';
const directory = 'docs/visual-validation/2026-10-24';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const errors = []; const failures = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push({ message: m.text(), url: m.location().url }); });
page.on('response', r => { if (r.status() >= 400) failures.push({ status: r.status(), url: r.url() }); });
const results = [];
for (const width of [320, 390, 767, 768, 769, 1023, 1024, 1025, 1279, 1280, 1281, 1440]) {
 await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
 await page.goto('http://127.0.0.1:3000');
 results.push(await page.evaluate(() => ({ width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth, main: document.querySelectorAll('main').length, h1: document.querySelectorAll('h1').length, bg: getComputedStyle(document.body).backgroundColor, gutter: getComputedStyle(document.documentElement).getPropertyValue('--gutter'), footer: getComputedStyle(document.querySelector('footer')).backgroundColor })));
 if (width === 390 || width === 1440) await page.screenshot({ path: `${directory}/foundation-${width}.png`, fullPage: true });
}
await page.emulateMedia({ reducedMotion: 'reduce' });
const reduce = await page.locator('a').first().evaluate(e => getComputedStyle(e).transitionDuration);
const homeErrors = [...errors]; const homeFailures = [...failures];
const response = await page.goto('http://127.0.0.1:3000/unknown/');
const notFound = { status: response.status(), heading: await page.getByRole('heading', { level: 1 }).textContent() };
const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
const nojs = await context.newPage(); await nojs.goto('http://127.0.0.1:3000');
const nojsHeading = await nojs.getByRole('heading', { level: 1 }).textContent();
await writeFile(`${directory}/measurements.json`, JSON.stringify({ browser: browser.version(), results, homeErrors, homeFailures, reduce, notFound, nojsHeading }, null, 2) + '\n');
await browser.close();
if (homeErrors.length || homeFailures.length || results.some(r => r.scrollWidth > r.width + 1) || reduce !== '0s' || notFound.status !== 404) process.exitCode = 1;
