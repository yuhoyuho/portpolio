import { projectFlows } from './flows';

const branchLabel = { recover: '복구', fail: '실패 시' } as const;

/** Static execution flow (server-rendered, no JS). Every branch inside the flow is visible at once: nothing hides behind hover.
 *  On the home card the whole flow sits inside the "자세히 보기" disclosure; the detail page always shows it. */
export function ProjectFlow({ slug }: { slug: string }) {
    const flow = projectFlows[slug];
    if (!flow) return null;
    return <figure className="exec-flow">
        <figcaption className="exec-flow-caption">{flow.caption}</figcaption>
        <ol className="exec-flow-steps">{flow.steps.map((step, i) => <li key={step.title} className="exec-flow-step">
            <p className="exec-flow-title"><span className="exec-flow-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{step.title}</p>
            <p className="exec-flow-detail">{step.detail}</p>
            {!!step.branches?.length && <ul className="exec-flow-branches">{step.branches.map(branch => <li key={branch.label} className={`exec-flow-branch exec-flow-${branch.kind}`}>
                <span className="exec-flow-branch-label">{branchLabel[branch.kind]} · {branch.label}</span> {branch.detail}
            </li>)}</ul>}
        </li>)}</ol>
    </figure>;
}
