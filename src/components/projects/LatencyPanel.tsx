'use client';

import { useState, type CSSProperties } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import { latencyConditions, latencySteps } from './features';

/** Both ranges are linear and start at 0. Bars past the end of the zoomed axis are drawn cut, never shortened silently. */
const ranges = [
    { name: '전체 범위', max: 2055, ticks: [0, 500, 1000, 1500, 2000] },
    { name: '0–20ms 확대', max: 20, ticks: [0, 5, 10, 15, 20] },
];

export function LatencyPanel() {
    const [selected, setSelected] = useState(0);
    const { max, ticks } = ranges[selected];
    return <div className="panel" data-reveal="" data-draw="">
        <div className="panel-head"><span>TripRush 숙소 상세 p95, 제휴사 2초 지연</span><span className="kind kind-measured">실험 측정값</span></div>
        <div className="panel-tools"><Segmented label="그래프 범위" options={ranges.map(range => range.name)} value={selected} onChange={setSelected}/></div>
        <dl className="latency" style={{ '--tick': `${ticks[1] / max * 100}%` } as CSSProperties}>
            {latencySteps.map((step, i) => <div key={step.label} className={[i === latencySteps.length - 1 && 'is-final', step.ms > max && 'is-over'].filter(Boolean).join(' ') || undefined} style={{ '--i': i } as CSSProperties}>
                <dt><span className="latency-label">{step.label}</span><span className="latency-note">{step.note}</span></dt>
                <dd><span className="latency-value">{step.text}</span><span className="bar" aria-hidden="true"><span style={{ '--r': Math.min(step.ms / max, 1) } as CSSProperties}/></span></dd>
            </div>)}
        </dl>
        <div className="latency-axis" aria-hidden="true">{ticks.map(tick => {
            const label = tick === 0 ? '0' : `${tick.toLocaleString('en-US')}ms`;
            return <span key={tick} style={{ '--at': `${tick / max * 100}%`, '--chars': label.length } as CSSProperties}>{label}</span>;
        })}</div>
        <p className="panel-foot"><span>{latencyConditions}</span><span>모의 제휴사 · 낮을수록 빠름</span></p>
    </div>;
}
