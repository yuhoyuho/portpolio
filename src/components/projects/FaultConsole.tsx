'use client';

import { useState, type CSSProperties } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Segmented } from '@/components/ui/Segmented';
import { consoleCases, consoleSteps, type ConsoleCase } from './features';

const cases = consoleCases.map(item => item.name);
type StepView = { state: 'ok' | 'hit' | 'recovered' | 'stopped'; tag: string; icon: IconName; text: string };
function view(current: ConsoleCase, i: number): StepView {
    if (i === current.at) return { state: 'hit', tag: current.tag, icon: current.icon, text: current.text };
    if (i === current.recover?.at) return { state: 'recovered', tag: '복구', icon: 'recover', text: current.recover.text };
    if (current.stops && i > current.at) return { state: 'stopped', tag: '중단', icon: 'stop', text: '실행하지 않음' };
    return { state: 'ok', tag: '정상', icon: 'check', text: consoleSteps[i].text };
}
function summary(current: ConsoleCase) {
    const parts = [`${consoleSteps[current.at].name} 단계에서 ${current.tag}`];
    if (current.recover) parts.push(`${consoleSteps[current.recover.at].name} 단계에서 복구`);
    if (current.stops) parts.push('이후 단계는 실행하지 않음');
    return `${current.name}: ${parts.join(', ')}. ${current.channels.text}.`;
}

/** Pick a failure and see which StayGate step absorbs it. The first case is server-rendered, so it reads without JS. */
export function FaultConsole() {
    const [selected, setSelected] = useState(0);
    const [played, setPlayed] = useState(false);
    const current = consoleCases[selected];
    return <div className="panel console" data-reveal="" data-draw="">
        <div className="panel-head"><span>StayGate 장애 대응 흐름</span><span className="kind">동작 설명용 그림</span></div>
        <div className="panel-tools"><Segmented label="장애 상황 선택" options={cases} value={selected} onChange={i => { setSelected(i); setPlayed(true); }}/></div>
        {/* A new key restarts the rail animation for the chosen case. */}
        <ol key={selected} className={`console-steps${played ? ' is-played' : ''}`} role="list">
            {consoleSteps.map((step, i) => {
                const { state, tag, icon, text } = view(current, i);
                return <li key={step.name} className={`is-${state}${current.stops && i === current.at ? ' is-cut' : ''}`} style={{ '--i': i } as CSSProperties}>
                    <span className="node"><Icon name={icon}/></span>
                    <div>
                        <p className="console-name">{step.name} <span className="tag">{tag}</span></p>
                        <p className="console-text">{text}</p>
                    </div>
                </li>;
            })}
        </ol>
        <div className="channels">
            <span>가상 채널 8곳</span>
            <span className="channel-list" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => {
                const down = current.channels.state === 'one' && i === 5;
                return <span key={i} className={`channel${down ? ' is-down' : current.channels.state === 'none' ? ' is-idle' : ''}`}>{down ? <Icon name="cross"/> : i + 1}</span>;
            })}</span>
            <span>{current.channels.text}</span>
        </div>
        <p className="sr-only" role="status">{played ? summary(current) : ''}</p>
    </div>;
}
