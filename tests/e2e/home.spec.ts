import { expect, test } from '@playwright/test';
import { content } from '../../src/content/index';
import { hasGpu, watch } from './support';

const record = (slug: string) => content.projects.find(p => p.value.slug === slug)!.value;
const metric = (slug: string, unit: string) => record(slug).metrics!.find(m => m.unit.includes(unit))!.value;

test('the first screen names the role, two ways in and four figures read from the records', async ({ page }) => {
  const problems = watch(page);
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('채널은 8개, 방은 하나. 초과 예약은 0건.');
  await expect(page.locator('#hero .hero-role')).toHaveText('Backend Developer');
  await expect(page.locator('.hero-stats dd')).toHaveText([`${metric('staygate', '초과 확정')}건`, `${metric('triprush', '제휴사 2초 지연')}ms`, `${content.contributions[0].value.changes.length}건`, `${content.projects.length}개`]);
  await expect(page.locator('#hero').getByRole('link', { name: 'About me' })).toHaveAttribute('href', '/about/');
  for (const name of [/^Reservation ?: StayGate$/, /^Synchronization ?: StayGate 아키텍처$/, /^Integration ?: WE-TRADE$/, /^Reliability ?: TripRush$/]) await expect(page.locator('#hero').getByRole('link', { name })).toBeVisible();
  await page.locator('#hero').getByRole('link', { name: 'Projects 보기' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  expect(problems).toEqual([]);
});

test('sections follow in order; charts repeat the approved run conditions on true scales', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('main section[id]').evaluateAll(nodes => nodes.map(node => node.id))).toEqual(['hero', 'results', 'projects', 'experience', 'open-source', 'about', 'contact']);
  const panel = (title: string) => page.locator('.result-panel').filter({ hasText: title });
  const rows = (title: string) => panel(title).locator('.hbars > div').evaluateAll(nodes => nodes.map(node => ({ label: node.querySelector('dt')!.textContent!, value: node.querySelector('.hbar-value')!.textContent!, ratio: Number(getComputedStyle(node.querySelector('.bar > span')!).getPropertyValue('--r')) })));
  const { method } = record('staygate').metrics![0];
  for (const row of await rows('StayGate에 주입한 장애')) {
    expect(method).toContain(`${row.label} ${row.value}`);
    expect(row.ratio).toBeCloseTo(parseFloat(row.value) / 100, 4);
  }
  const latency = await rows('제휴사가 2초 늦을 때');
  expect(latency.map(row => row.value)).toEqual(['2,055ms', '438ms', '7.0ms', '8.1ms']);
  latency.forEach((row, i) => expect(row.ratio).toBeCloseTo([2055, 438, 7, 8.1][i] / 2055, 4));
  // The company project was never timed, and the page says so.
  await expect(page.locator('.result-strip')).toContainText('병렬 전송의 처리 시간은 측정하지 않았습니다');
});

test('project previews open the detail pages from anywhere on the card', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.feature-card')).toHaveCount(3);
  for (const [i, slug] of ['staygate', 'triprush', 'we-trade'].entries()) {
    const card = page.locator('.feature-card').nth(i);
    await card.scrollIntoViewIfNeeded();
    expect(await card.locator('.feature-lead').evaluate(node => { const box = node.getBoundingClientRect(); return document.elementFromPoint(box.left + 20, box.top + 8)?.closest('a')?.getAttribute('href'); })).toBe(`/projects/${slug}/`);
  }
  await page.locator('.feature-card').first().click();
  await expect(page).toHaveURL(/\/projects\/staygate\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'StayGate' })).toBeVisible();
});

test('the wave runs on screen, rests off screen and resumes, and never blocks the text or the links', async ({ page }, info) => {
  const problems = watch(page);
  await page.goto('/');
  const wave = page.locator('#hero [data-wave]');
  if (!await hasGpu(page)) {
    await page.waitForTimeout(1500);
    await expect(wave).toHaveAttribute('data-wave', 'poster');
    await expect(wave.locator('canvas')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /배경 움직임/ })).toHaveCount(0);
    expect(problems).toEqual([]);
    return;
  }
  await expect(wave).toHaveAttribute('data-wave', 'running', { timeout: 15_000 });
  await expect(wave.locator('canvas')).toHaveCount(1);
  if (info.project.name === 'desktop') {
    // A fast pass across the surface and a sudden exit.
    for (let i = 0; i <= 12; i++) await page.mouse.move(500 + i * 65, 300 + Math.sin(i) * 160);
    await page.mouse.move(720, 2);
  }
  for (const target of ['#hero h1', '#hero .action-primary', '#hero [data-wave] a']) expect(await page.locator(target).first().evaluate(node => { const box = node.getBoundingClientRect(); const hit = document.elementFromPoint(box.left + 24, box.top + box.height / 2); return node === hit || node.contains(hit); }), target).toBe(true);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(wave).toHaveAttribute('data-wave', 'paused');
  await page.locator('h1').scrollIntoViewIfNeeded();
  await expect(wave).toHaveAttribute('data-wave', 'running');
  // The visitor's own stop outlasts scrolling away and back.
  await page.getByRole('button', { name: '배경 움직임 멈춤' }).click();
  await expect(wave).toHaveAttribute('data-wave', 'paused');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.locator('h1').scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await expect(wave).toHaveAttribute('data-wave', 'paused');
  await page.getByRole('button', { name: '배경 움직임 재생' }).press('Enter');
  await expect(wave).toHaveAttribute('data-wave', 'running');
  // Leaving and returning builds one new canvas, not a second one.
  await page.locator('#hero .action-primary').click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.goBack();
  await expect(wave).toHaveAttribute('data-wave', 'running', { timeout: 15_000 });
  await expect(page.locator('canvas')).toHaveCount(1);
  expect(problems).toEqual([]);
});
