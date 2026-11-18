import type { ContributionKind, PublicContribution } from '@/lib/content/types';
import { ActionLink } from '@/components/ui/ActionLink';
import { Badge } from '@/components/ui/Badge';
import { mergedChanges, mergedLabel } from '@/lib/content/public-selectors';

/** Nature of each change, kept apart so guide/SQL work is never presented as runtime code. */
export const kindLabel: Record<ContributionKind, string> = { guide: '기술 가이드 · 재현 SQL', code: '실행 코드 · 회귀 테스트' };
const kindOrder: ContributionKind[] = ['guide', 'code'];

/** One repository: summary on one side, merged PRs on the other. The card itself is not a link; every link names its own target. */
export function ContributionCard({ contribution: c }: { contribution: PublicContribution }) {
    const merged = mergedChanges(c);
    const kinds = kindOrder.map(kind => ({ kind, count: merged.filter(change => change.kind === kind).length })).filter(k => k.count);
    const titleId = `oss-${c.id}-title`;
    return <article className="oss-card paper-card" aria-labelledby={titleId} data-motion="rise">
        <div className="oss-summary">
            <p className="meta oss-path">~/{c.repository.fullName}</p>
            <h3 id={titleId}><a className="oss-repo" href={c.repository.href} target="_blank" rel="noopener noreferrer">{c.repository.label}<span className="sr-only"> GitHub 저장소 (새 탭)</span><span className="action-external" aria-hidden="true">↗</span></a></h3>
            <dl className="oss-facts">
                <div><dt className="eyebrow eyebrow-muted">Role</dt><dd>{c.role}</dd></div>
                <div><dt className="eyebrow eyebrow-muted">Outcome</dt><dd>{mergedLabel(c)} into <code>{c.targetBranch}</code></dd></div>
            </dl>
            <p className="oss-intro">{c.summary}</p>
            <ul className="oss-kinds chip-list" aria-label="기여 성격">{kinds.map(k => <li key={k.kind}>{kindLabel[k.kind]} {k.count}건</li>)}</ul>
        </div>
        <div className="oss-changes">
            <p className="eyebrow eyebrow-muted">Merged pull requests · {String(merged.length).padStart(2, '0')}</p>
            <ol className="pr-list">{merged.map(change => <li key={change.number} className="pr-item">
                <div className="pr-meta"><span className="pr-number">#{change.number}</span><span className="pr-status"><span className="pr-status-dot" aria-hidden="true"/>Merged</span><Badge text={kindLabel[change.kind]}/></div>
                <h4 className="pr-title">{change.title}</h4>
                <p className="pr-summary">{change.summary}</p>
                <ActionLink href={change.href} label={`GitHub에서 PR #${change.number} 보기`} newTab/>
            </li>)}</ol>
        </div>
        <div className="oss-footer"><ActionLink {...c.allChangesLink} variant="secondary" newTab/></div>
    </article>;
}
