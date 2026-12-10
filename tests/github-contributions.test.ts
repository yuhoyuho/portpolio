import test from 'node:test';
import assert from 'node:assert/strict';
import { parseContributions, toWeeks } from '../src/lib/github/contributions.ts';

// Synthetic markup shaped like github.com/users/<name>/contributions (no real account data).
const day = (i: number, date: string, level: number) => `<td tabindex="0" data-ix="${i}" style="width: 11px" data-date="${date}" id="contribution-day-component-${i}" data-level="${level}" role="gridcell" class="ContributionCalendar-day"></td>`;
const tip = (i: number, text: string) => `<tool-tip id="t${i}" for="contribution-day-component-${i}" popover="manual" class="sr-only">${text}</tool-tip>`;
const html = `<h2 tabindex="-1" id="js-contribution-activity-description" class="f4">
      1,204
      contributions
        in the last year</h2>
<table>${day(1, '2026-01-06', 2)}${day(0, '2026-01-04', 0)}${day(2, '2026-01-10', 4)}<td class="ContributionCalendar-label">Mon</td></table>
${tip(0, 'No contributions on January 4th.')}${tip(1, '3 contributions on January 6th.')}${tip(2, '1 contribution on January 10th.')}`;

test('parses days, counts, levels and the yearly total', () => {
    const calendar = parseContributions(html, 'someone');
    assert.ok(calendar);
    assert.equal(calendar.total, 1204);
    assert.deepEqual(calendar.days, [
        { date: '2026-01-04', level: 0, count: 0 },
        { date: '2026-01-06', level: 2, count: 3 },
        { date: '2026-01-10', level: 4, count: 1 },
    ]);
});

test('returns undefined for unrecognised markup', () => {
    assert.equal(parseContributions('<html>rate limited</html>', 'someone'), undefined);
});

test('pads the first week so each column starts on Sunday', () => {
    const weeks = toWeeks([{ date: '2026-01-06', level: 1, count: 1 }, { date: '2026-01-07', level: 0, count: 0 }]);
    assert.equal(weeks.length, 1);
    assert.deepEqual(weeks[0].slice(0, 2), [null, null]);
    assert.equal(weeks[0][2]?.date, '2026-01-06');
});
