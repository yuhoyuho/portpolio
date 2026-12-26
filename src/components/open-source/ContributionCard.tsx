import type { PublicContribution } from '@/lib/content/types';
import { ActionLink } from '@/components/ui/ActionLink';
import { mergedChanges } from '@/lib/content/public-selectors';

export function ContributionCard({ contribution: c }: { contribution: PublicContribution }) {
    const titleId = `oss-${c.id}-title`;
    return <article className="oss-card" aria-labelledby={titleId}>
        <p className="oss-intro">{c.summary}</p>
        <div className="panel">
            <header className="panel-head">
                <h3 id={titleId} className="oss-title">
                    <a className="oss-repo" href={c.repository.href} target="_blank" rel="noopener noreferrer">
                        <span>{c.repository.fullName}</span><span className="sr-only"> {c.repository.label} GitHub 저장소 (새 탭)</span>
                        <span className="action-external" aria-hidden="true">↗</span>
                    </a>
                </h3>
                <span className="panel-note">{c.targetBranch}에 {mergedChanges(c).length}건 병합</span>
            </header>
            <ul className="pr-list" role="list">
                {mergedChanges(c).map(change => <li className="pr-item" key={change.number}>
                    <h4>
                        <a className="pr-link" href={change.href} target="_blank" rel="noopener noreferrer">
                            <span className="pr-number">#{change.number}</span>{' '}
                            <span className="pr-name">{change.title}</span>
                            <span className="sr-only"> (새 탭)</span>
                            <span className="action-external" aria-hidden="true">↗</span>
                        </a>
                    </h4>
                    <p className="pr-summary">{change.summary}</p>
                </li>)}
            </ul>
            <div className="oss-footer"><ActionLink {...c.allChangesLink} newTab/></div>
        </div>
    </article>;
}
