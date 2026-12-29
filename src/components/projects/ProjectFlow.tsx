import type { CSSProperties } from 'react';
import { Icon } from '@/components/ui/Icon';
import { projectFlows } from './flows';

const branchLabel = { recover: '복구', fail: '실패 시' } as const;

/** Every step with its failure and recovery branches, readable as a list without client code. */
export function ProjectFlow({ slug }: { slug: string }) {
    const flow = projectFlows[slug];
    if (!flow) return null;
    // Wide panels read down the first column, then down the second, so the rail always joins consecutive steps.
    const rows = Math.ceil(flow.steps.length / 2);
    return <figure className="exec-flow" data-reveal="">
        <figcaption className="exec-flow-caption">{flow.caption}</figcaption>
        <ol role="list" className="exec-flow-steps" style={{ '--rows': rows } as CSSProperties}>{flow.steps.map((step, i) => <li key={step.title} className={`exec-flow-step${i === rows - 1 ? ' is-turn' : ''}`}>
            <p className="exec-flow-title"><span className="exec-flow-index" aria-hidden="true">{i + 1}</span>{step.title}</p>
            <p className="exec-flow-detail">{step.detail}</p>
            {!!step.branches?.length && <ul role="list" className="exec-flow-branches">{step.branches.map(branch => <li key={branch.label} className={`exec-flow-branch exec-flow-${branch.kind}`}>
                <Icon name={branch.kind === 'recover' ? 'recover' : 'cross'}/>
                <span><span className="exec-flow-branch-label">{branchLabel[branch.kind]} · {branch.label}</span> {branch.detail}</span>
            </li>)}</ul>}
        </li>)}</ol>
    </figure>;
}
