/**
 * GitHub contribution calendar ("잔디"), read from the public profile page during `next build`.
 * The page is static, so the graph shows the state at the last deploy.
 */
export type ContributionDay = { date: string; level: 0 | 1 | 2 | 3 | 4; count: number };
export type ContributionCalendar = { username: string; total: number; days: ContributionDay[] };

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

/** Parses https://github.com/users/<name>/contributions. Returns undefined when the markup is not recognised. */
export function parseContributions(html: string, username: string): ContributionCalendar | undefined {
    const counts = new Map<string, number>();
    for (const [, forId, text] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
        const n = text.match(/^\s*([\d,]+) contributions?/);
        counts.set(forId, n ? Number(n[1].replace(/,/g, '')) : 0);
    }
    const days: ContributionDay[] = [];
    for (const [tag] of html.matchAll(/<td\b[^>]*\bContributionCalendar-day\b[^>]*>/g)) {
        const date = attr(tag, 'data-date');
        const level = Number(attr(tag, 'data-level'));
        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !(level >= 0 && level <= 4)) continue;
        const id = attr(tag, 'id');
        days.push({ date, level: level as ContributionDay['level'], count: (id && counts.get(id)) || 0 });
    }
    if (!days.length) return undefined;
    days.sort((a, b) => a.date.localeCompare(b.date));
    const heading = html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contribution/);
    const total = heading ? Number(heading[1].replace(/,/g, '')) : days.reduce((sum, d) => sum + d.count, 0);
    return { username, total, days };
}

/** Sunday-first weeks; the first week is padded with nulls so each column is one calendar week. */
export function toWeeks(days: ContributionDay[]): (ContributionDay | null)[][] {
    if (!days.length) return [];
    const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    const cells: (ContributionDay | null)[] = [...Array<null>(offset).fill(null), ...days];
    const weeks: (ContributionDay | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    return weeks;
}

/** Fails soft: a network or markup problem hides the section instead of failing the build. */
export async function fetchContributions(username: string): Promise<ContributionCalendar | undefined> {
    try {
        const res = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions`, {
            headers: { 'User-Agent': 'portfolio-build' },
            signal: AbortSignal.timeout(10_000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const calendar = parseContributions(await res.text(), username);
        if (!calendar) throw new Error('unrecognised markup');
        return calendar;
    } catch (error) {
        console.warn(`[github-contributions] skipped: ${error instanceof Error ? error.message : String(error)}`);
        return undefined;
    }
}
