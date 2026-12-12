import type { CSSProperties } from 'react';
import { projectFlows } from './flows';

const branchLabel = { recover: '복구', fail: '실패 시' } as const;

/** The preview and full flow use the same source steps. Both render as readable lists without client code. */
export function ProjectFlowPreview({ slug }: { slug: string }) {
    const flow = projectFlows[slug];
    const steps = flow?.steps.filter(step => step.preview);
    if (!steps?.length) return null;

    return <figure className="flow-preview">
        <figcaption>{flow?.previewCaption ?? '핵심 흐름'}</figcaption>
        <ol className="flow-preview-steps" role="list">
            {steps.map((step, i) => <li key={step.title} className="flow-preview-step" style={{ '--i': i } as CSSProperties}>
                <span>{step.preview}</span>
                {step.branches?.filter(branch => branch.preview).map(branch => <p className={`flow-preview-branch flow-preview-${branch.kind}`} key={branch.label}>
                    <strong>{branch.label}</strong> · {branch.preview}
                </p>)}
            </li>)}
        </ol>
    </figure>;
}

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
