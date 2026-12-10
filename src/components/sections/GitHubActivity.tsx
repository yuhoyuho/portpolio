import { Container } from '@/components/layout/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ActionLink } from '@/components/ui/ActionLink';
import { fetchContributions, toWeeks } from '@/lib/github/contributions';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LEVELS = [0, 1, 2, 3, 4] as const;

/** Last block of <main>: the public contribution calendar of the profile's GitHub account, fetched at build time. */
export async function GitHubActivity({ profileUrl }: { profileUrl?: string }) {
    const username = profileUrl?.match(/^https:\/\/github\.com\/([A-Za-z0-9-]+)\/?$/)?.[1];
    const calendar = username ? await fetchContributions(username) : undefined;
    if (!calendar || !profileUrl) return null;
    const weeks = toWeeks(calendar.days);
    const first = calendar.days[0].date.replaceAll('-', '.');
    const last = calendar.days.at(-1)!.date.replaceAll('-', '.');
    // A month label sits on the first week that starts in that month; the first column is skipped when it starts mid-month.
    const months = weeks.map((week, i) => {
        const day = week.find(d => d !== null);
        if (!day) return '';
        const month = Number(day.date.slice(5, 7)) - 1;
        const prev = weeks[i - 1]?.find(d => d !== null);
        return (i === 0 ? Number(day.date.slice(8)) <= 7 : prev && Number(prev.date.slice(5, 7)) - 1 !== month) ? MONTHS[month] : '';
    });

    return <section id="github" tabIndex={-1} aria-labelledby="github-title" className="section-frame">
        <Container>
            <SectionHeading id="github-title" title="GitHub"/>
            <div className="gh-head">
                <p className="gh-total"><strong>{calendar.total.toLocaleString('en-US')}</strong> contributions in the last year</p>
                <ActionLink href={profileUrl} label={`@${calendar.username}`} newTab/>
            </div>
            <figure className="gh-calendar">
                <div className="gh-scroll">
                    <div className="gh-graph" role="img" aria-label={`${first}부터 ${last}까지 GitHub 기여 ${calendar.total}회`}>
                        <div className="gh-months" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${weeks.length}, var(--gh-cell))` }}>
                            {months.map((label, i) => <span key={i}>{label}</span>)}
                        </div>
                        <div className="gh-grid" aria-hidden="true">
                            {weeks.map((week, i) => <div className="gh-week" key={i}>
                                {week.map((day, j) => day
                                    ? <span key={j} className="gh-day" data-level={day.level} title={`${day.date} · ${day.count} contribution${day.count === 1 ? '' : 's'}`}/>
                                    : <span key={j} className="gh-day gh-empty"/>)}
                            </div>)}
                        </div>
                    </div>
                </div>
                <figcaption className="gh-legend meta">
                    <span>{first} – {last} · 배포 시점 기준</span>
                    <span className="gh-scale" aria-hidden="true">Less{LEVELS.map(l => <span key={l} className="gh-day" data-level={l}/>)}More</span>
                </figcaption>
            </figure>
        </Container>
    </section>;
}
