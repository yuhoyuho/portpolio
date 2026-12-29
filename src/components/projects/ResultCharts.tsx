import type { CSSProperties } from 'react';
import { cacheEffect, propagation } from './features';

const vars = (values: Record<string, string>) => values as CSSProperties;
const ticks = [0, 25, 50, 75, 100];

/** StayGate: three measured ranges against the 95% target on one 0–100% axis. The miss is the message, so the target line stays visible. */
export function PropagationChart() {
    const { target, rows } = propagation;
    return <figure className="panel range" data-draw="" data-reveal="" style={vars({ '--target': `${target}%` })}>
        <figcaption className="panel-head"><span>재고 변경이 2초 안에 채널까지 전파된 비율</span><span className="kind kind-measured">실험 측정값</span></figcaption>
        <dl className="range-rows">{rows.map((row, i) => <div key={row.label} style={vars({ '--from': `${row.from}%`, '--to': `${row.to}%`, '--i': String(i) })}>
            <dt>{row.label}</dt>
            <dd><span className="range-track" aria-hidden="true"><span className="range-span"/></span><span className="range-value">{row.from}~{row.to}%</span></dd>
        </div>)}</dl>
        <div className="range-axis" aria-hidden="true">{ticks.map(tick => <span key={tick} style={vars({ '--at': `${tick}%` })}>{tick}%</span>)}</div>
        <p className="panel-foot"><span>정상 50 VU · 조건마다 3회</span><span className="range-target">세로선은 목표 {target}% · 세 조건 모두 미달</span></p>
    </figure>;
}

/** TripRush: the cache cut database reads, not latency. Each pair has its own scale that starts at zero. */
export function CacheChart() {
    return <figure className="panel cache" data-draw="" data-reveal="">
        <figcaption className="panel-head"><span>숙소 캐시를 켜서 달라진 것</span><span className="kind kind-measured">실험 측정값</span></figcaption>
        <div className="cache-groups">{cacheEffect.groups.map(group => <dl key={group.label} className="cache-group">
            <dt className="cache-title">{group.label}</dt>
            {([['캐시 OFF', group.off, false], ['캐시 ON', group.on, true]] as const).map(([label, value, final], i) => <dd key={label} className={final ? 'is-final' : undefined}>
                <span className="cache-label">{label}</span>
                <span className="bar" aria-hidden="true"><span style={vars({ '--r': String(value / group.off), '--i': String(i) })}/></span>
                <span className="hbar-value">{value.toLocaleString('en-US')}{group.unit}</span>
            </dd>)}
        </dl>)}</div>
        <p className="panel-foot"><span>{cacheEffect.condition.text}</span><span>두 지표는 눈금이 서로 다릅니다</span></p>
    </figure>;
}
