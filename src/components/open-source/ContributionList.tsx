import type { ContributionKind, PublicContribution } from '@/lib/content/types';
import { Icon } from '@/components/ui/Icon';
import { mergedChanges } from '@/lib/content/public-selectors';

const kindLabel: Record<ContributionKind, string> = { code: '코드', guide: '가이드' };

/** One row per merged PR: number and kind, title, then what changed. The whole row opens the PR. */
export function ContributionList({ contribution }: { contribution: PublicContribution }) {
    return <ol className="pr-list" role="list">{mergedChanges(contribution).map(change => <li className="pr-item" id={`pr-${change.number}`} key={change.number} data-reveal="">
        <p className="pr-meta"><Icon name="merge"/><span className="pr-number">#{change.number}</span><span className="badge badge-plain">{kindLabel[change.kind]}</span></p>
        <h3><a className="card-link" href={change.href} target="_blank" rel="noopener noreferrer">{change.title}<span className="sr-only"> (#{change.number}, 새 탭)</span></a></h3>
        <p className="pr-summary">{change.summary}</p>
        <Icon name="external"/>
    </li>)}</ol>;
}
