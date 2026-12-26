import type { ReactNode } from 'react';
import type { PublicProjectCard } from '@/lib/content/types';
import { firstSentence } from '@/lib/content/public-selectors';
import { ActionLink } from '@/components/ui/ActionLink';
import { FaultConsole } from './FaultConsole';
import { ProjectFlowPreview } from './ProjectFlow';
import { latencySteps, projectFeatures } from './features';

function LatencyPanel() {
    return <div className="panel">
        <div className="panel-head"><span>TripRush 숙소 상세 p95</span><span className="panel-note">제휴사 2초 지연</span></div>
        <dl className="latency">{latencySteps.map((step, i) => <div key={step.label} className={i === latencySteps.length - 1 ? 'is-final' : undefined}>
            <dt>{step.label}</dt>
            <dd><span className="latency-value">{step.text}</span><span className="bar" aria-hidden="true"><span style={{ width: `${step.ms / latencySteps[0].ms * 100}%` }}/></span></dd>
        </div>)}</dl>
    </div>;
}

const lanes = [{ name: 'L/C 가', rounds: 3 }, { name: 'L/C 나', rounds: 2 }, { name: 'L/C 다', rounds: 3 }];
function LanePanel() {
    return <div className="panel">
        <div className="panel-head"><span>WE-TRADE 전표 전송</span><span className="panel-note">ERP 연계</span></div>
        <div className="lanes">
            {lanes.map(lane => <div key={lane.name} className="lane">
                <span className="lane-name">{lane.name}</span>
                {Array.from({ length: lane.rounds }, (_, i) => <span key={i} className="lane-round">{i + 1}차</span>)}
            </div>)}
            <p className="lane-reject"><span>같은 전표를 동시에 전송</span><span className="tag tag-solid">즉시 거절</span></p>
        </div>
    </div>;
}

const panels: Record<string, () => ReactNode> = { staygate: FaultConsole, triprush: LatencyPanel, 'we-trade': LanePanel };

/** Large panel beside a short explanation. Projects without a feature entry fall back to their approved record. */
export function ProjectCard({ project: p }: { project: PublicProjectCard }) {
    const titleId = `project-${p.slug}-title`;
    const feature = projectFeatures[p.slug];
    const Panel = panels[p.slug];
    return <article id={`project-${p.slug}`} className="project-card" aria-labelledby={titleId}>
        <div className="project-main">
            <h3 id={titleId}><span className="sr-only">{p.publicTitle}: </span>{feature ? <>{feature.title[0]}<br/>{feature.title[1]}</> : p.publicTitle}</h3>
            {Panel ? <Panel/> : <ProjectFlowPreview slug={p.slug}/>}
        </div>
        <div className="project-side">
            <p className="project-lead">{feature?.lead ?? firstSentence(p.summary)} <span>{feature?.rest ?? p.outcomeSummary}</span></p>
            <ul className="project-points" role="list">{(feature?.points ?? p.stack.map(s => s.name)).map(text => <li key={text}>{text}</li>)}</ul>
            <ActionLink href={`/projects/${p.slug}/`} label={`${p.publicTitle} 자세히 보기`}/>
        </div>
    </article>;
}
