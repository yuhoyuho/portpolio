'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/ActionLink';

/**
 * Explains order only: groups run side by side, rounds inside a group wait for the previous one.
 * Ticks are drawing steps, not measured time (the record states that parallel sending was never timed), and the panel says so.
 */
const TICK_MS = 480;
type Round = readonly [start: number, end: number];
const lanes: { name: string; rounds: Round[] }[] = [
    { name: 'L/C 가', rounds: [[0, 2], [2, 4], [4, 6]] },
    { name: 'L/C 나', rounds: [[0, 3], [3, 5]] },
    { name: 'L/C 다', rounds: [[0, 1], [1, 4], [4, 5]] },
];
const LAST = Math.max(...lanes.flatMap(lane => lane.rounds.map(([, end]) => end)));
/** Without JS the picture stays on a moment that shows every state at once. */
const SNAPSHOT = 2;
const states = {
    done: { label: '완료', icon: 'check' },
    running: { label: '처리 중', icon: 'arrow' },
    waiting: { label: '대기', icon: 'clock' },
} as const;

export function LanePanel() {
    const [tick, setTick] = useState<number | null>(null);
    const playing = tick !== null && tick < LAST;
    useEffect(() => {
        if (tick === null || tick >= LAST) return;
        const timer = window.setTimeout(() => setTick(tick + 1), TICK_MS);
        return () => window.clearTimeout(timer);
    }, [tick]);
    const now = tick ?? SNAPSHOT;
    const status = tick === null ? '그룹끼리는 병렬로, 그룹 안에서는 차수 순서대로 보냅니다.'
        : playing ? '세 그룹을 병렬로 전송하는 중입니다.'
            : '모두 끝나면 성공·실패 건수를 집계해 화면에 돌려줍니다.';

    return <div className="panel" data-reveal="">
        <div className="panel-head"><span>WE-TRADE 전표 전송 순서</span><span className="kind">동작 설명용 그림</span></div>
        <div className="panel-tools lane-tools">
            <p className="lane-status" role="status">{status}</p>
            {/* aria-disabled keeps keyboard focus on the button while the sequence runs. */}
            <Button aria-disabled={playing} onClick={() => { if (!playing) setTick(0); }}><Icon name="play"/>{playing ? '전송 중' : tick === null ? '전송 재생' : '다시 재생'}</Button>
        </div>
        <div className="lanes">
            {lanes.map(lane => <div key={lane.name} className="lane">
                <span className="lane-name">{lane.name}</span>
                {lane.rounds.map(([start, end], i) => {
                    const state = now >= end ? 'done' : now >= start ? 'running' : 'waiting';
                    return <span key={i} className={`lane-round is-${state}${playing && state === 'running' ? ' is-timed' : ''}`} style={{ '--run': `${(end - start) * TICK_MS}ms` } as CSSProperties}>
                        <span className="lane-index"><Icon name={states[state].icon}/>{i + 1}차</span>
                        <span className="lane-state">{states[state].label}</span>
                        {state === 'running' && <span className="lane-progress" aria-hidden="true"/>}
                    </span>;
                })}
            </div>)}
            <p className="lane-reject"><span><Icon name="cross"/>같은 전표를 동시에 전송</span><span className="tag tag-solid">즉시 거절</span></p>
        </div>
        <p className="panel-foot">순서만 나타낸 그림입니다. 병렬 전송의 처리 시간은 측정하지 않았습니다.</p>
    </div>;
}
