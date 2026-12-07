import type { ContributionKind, PublicContribution } from '@/lib/content/types';
import { ActionLink } from '@/components/ui/ActionLink';
import { mergedChanges, mergedLabel } from '@/lib/content/public-selectors';

const kindLabel: Record<ContributionKind, string> = { guide: '기술 가이드 · 재현 SQL', code: '실행 코드 · 회귀 테스트' };
const kindOrder: ContributionKind[] = ['code', 'guide'];

export function ContributionCard({ contribution: c }: { contribution: PublicContribution }) {
    const merged = mergedChanges(c);
    const groups = kindOrder.map(kind => ({ kind, changes: merged.filter(change => change.kind === kind) }))
        .filter(group => group.changes.length > 0);
    const titleId = `oss-${c.id}-title`;

    return <article className="oss-card paper-card" aria-labelledby={titleId}>
        <header className="oss-summary">
            <p className="meta oss-path">{c.repository.fullName} · {c.role}</p>
            <div className="oss-heading">
                <h3 id={titleId}>
                    <a className="oss-repo" href={c.repository.href} target="_blank" rel="noopener noreferrer">
                        <span>{c.repository.label}</span><span className="sr-only"> GitHub 저장소 (새 탭)</span>
                        <span className="action-external" aria-hidden="true">↗</span>
                    </a>
                </h3>
                <span className="status-pill">
                    <span className="status-dot" aria-hidden="true"/>
                    <span>{mergedLabel(c)} into <code>{c.targetBranch}</code></span>
                </span>
            </div>
            <p className="oss-intro">{c.summary}</p>
        </header>

        <div className="oss-changes">
            {groups.map(({ kind, changes }) => <div className="pr-group" key={kind}>
                <h4 className="pr-group-title">{kindLabel[kind]} <span>{changes.length}건</span></h4>
                <ul className="pr-list" role="list">
                    {changes.map(change => <li className="pr-item" key={change.number}>
                        <h5 className="pr-title">
                            <a className="pr-link" href={change.href} target="_blank" rel="noopener noreferrer">
                                <span className="pr-number">#{change.number}</span>{' '}
                                <span className="pr-name">{change.title}</span>
                                <span className="sr-only"> (새 탭)</span>
                                <span className="action-external" aria-hidden="true">↗</span>
                            </a>
                        </h5>
                        <p className="pr-summary">{change.summary}</p>
                    </li>)}
                </ul>
            </div>)}
        </div>
        <div className="oss-footer"><ActionLink {...c.allChangesLink} variant="secondary" newTab/></div>
    </article>;
}
