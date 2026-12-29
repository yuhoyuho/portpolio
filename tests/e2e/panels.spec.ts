import { expect, test } from '@playwright/test';

test('StayGate: the panel shows which step absorbs each failure, by pointer and keyboard', async ({ page }) => {
  await page.goto('/projects/staygate/#implementation');
  const panel = page.locator('.console');
  const tags = panel.locator('.console-steps .tag');
  await expect(tags).toHaveText(['정상', '정상', '정상', '격리', '복구']);
  await panel.getByRole('button', { name: '하루 매진' }).click();
  await expect(tags).toHaveText(['정상', '되돌림', '중단', '중단', '중단']);
  await panel.getByRole('button', { name: '중복 요청' }).press('Enter');
  await expect(panel.getByRole('button', { name: '중복 요청' })).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.locator('button[aria-pressed="true"]')).toHaveCount(1);
  await expect(tags).toHaveText(['정상', '재사용', '정상', '정상', '정상']);
  await panel.getByRole('button', { name: '순서 역전' }).press('Space');
  await expect(tags).toHaveText(['정상', '정상', '정상', '거절', '정상']);
});

test('TripRush: the latency chart zooms its axis without changing a measured value', async ({ page }) => {
  await page.goto('/projects/triprush/#verification');
  const chart = page.locator('.panel').filter({ has: page.locator('.latency') });
  const ratios = () => chart.locator('.latency .bar > span').evaluateAll(bars => bars.map(bar => Number(getComputedStyle(bar).getPropertyValue('--r'))));
  const values = ['2,055ms', '438ms', '7.0ms', '8.1ms'];
  await expect(chart).toContainText('실험 측정값');
  // Full range: every bar is value / 2,055, so the two guarded results are honestly tiny.
  (await ratios()).forEach((ratio, i) => expect(ratio).toBeCloseTo([2055, 438, 7, 8.1][i] / 2055, 4));
  await chart.getByRole('button', { name: '0–20ms 확대' }).click();
  (await ratios()).forEach((ratio, i) => expect(ratio).toBeCloseTo([1, 1, 7 / 20, 8.1 / 20][i], 4));
  // Values past the end of the zoomed axis are marked as cut.
  await expect(chart.locator('.latency .is-over')).toHaveCount(2);
  await expect(chart.locator('.latency-value')).toHaveText(values);
  await chart.getByRole('button', { name: '전체 범위' }).press('Enter');
  await expect(chart.locator('.latency .is-over')).toHaveCount(0);
  await expect(chart.locator('.latency-value')).toHaveText(values);
});

test('WE-TRADE: the slip sequence keeps rounds in order, ends, and can be replayed by keyboard', async ({ page }) => {
  await page.goto('/projects/we-trade/#implementation');
  const panel = page.locator('.panel').filter({ has: page.locator('.lane') });
  const states = () => panel.locator('.lane').evaluateAll(lanes => lanes.map(lane => [...lane.querySelectorAll('.lane-round')].map(node => node.className.match(/is-(done|running|waiting)/)![1])));
  await expect(panel).toContainText('동작 설명용 그림');
  await expect(panel).toContainText('병렬 전송의 처리 시간은 측정하지 않았습니다');
  const button = panel.getByRole('button');
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(button).toBeFocused();
  const seen: string[][][] = [];
  await expect.poll(async () => { seen.push(await states()); return button.getAttribute('aria-disabled'); }, { intervals: [120], timeout: 8000 }).toBe('false');
  // Inside a group a round never starts before the previous one is done; groups overlap.
  for (const lane of seen.flat()) lane.forEach((state, i) => { if (i && state !== 'waiting') expect(lane[i - 1]).toBe('done'); });
  expect(seen.some(frame => frame.filter(lane => lane.includes('running')).length > 1)).toBe(true);
  expect((await states()).flat().every(state => state === 'done')).toBe(true);
  await expect(panel.getByRole('status')).toContainText('성공·실패 건수를 집계');
  await expect(panel.getByRole('button', { name: '다시 재생' })).toBeEnabled();
});
