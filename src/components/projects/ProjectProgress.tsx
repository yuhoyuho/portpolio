import type { CSSProperties } from 'react';
import { projectProgress } from './progress';

const statusText = { done: '완료', current: '진행 중', next: '예정' } as const;

/** Stage track drawn left to right on entry (HomeEnhancement adds `motion-draw`). Readable as a list without JS. */
export function ProjectProgress({ slug }: { slug: string }) {
    const progress = projectProgress[slug];
    if (!progress) return null;
    return <figure className="progress">
        <figcaption className="progress-head">
            <span className="progress-title">진행 단계</span>
            <span className="meta">{progress.label} · {progress.asOf.replaceAll('-', '.')} 기준</span>
        </figcaption>
        <ol className="progress-track" role="list" style={{ '--n': progress.stages.length } as CSSProperties}>
            {progress.stages.map((stage, i) => <li key={stage.index} className={`progress-step is-${stage.status}`} style={{ '--i': i } as CSSProperties}
                aria-current={stage.status === 'current' ? 'step' : undefined}>
                <span className="progress-bar" aria-hidden="true"/>
                <span className="progress-index">{stage.index}</span>
                <span className="progress-name">{stage.label}</span>
                <span className="progress-date">{stage.date ?? statusText[stage.status]}</span>
                {stage.date && <span className="sr-only">{statusText[stage.status]}</span>}
            </li>)}
        </ol>
    </figure>;
}
