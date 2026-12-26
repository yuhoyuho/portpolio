'use client';

import { useState } from 'react';
import { consoleCases, consoleSteps } from './features';

/** Pick a failure and see which StayGate step absorbs it. The first case is server-rendered, so it reads without JS. */
export function FaultConsole() {
    const [selected, setSelected] = useState(0);
    const current = consoleCases[selected];
    return <div className="panel console">
        <div className="panel-head"><span>StayGate 장애 실험</span><span className="panel-note">가상 채널 8곳</span></div>
        <div className="console-cases" role="group" aria-label="장애 상황 선택">
            {consoleCases.map((item, i) => <button key={item.name} type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>{item.name}</button>)}
        </div>
        <ol className="console-steps" role="list" aria-live="polite">
            {consoleSteps.map((step, i) => {
                const hit = i === current.at;
                const recovered = i === current.recover?.at;
                const skipped = !!current.stops && i > current.at;
                const text = hit ? current.text : recovered ? current.recover!.text : skipped ? '실행하지 않음' : step.text;
                return <li key={step.name} className={hit || recovered ? 'is-hit' : skipped ? 'is-skipped' : undefined}>
                    <span className="console-name">{step.name}</span>
                    <span>{text}</span>
                    <span className="tag">{hit ? current.tag : recovered ? '복구' : skipped ? '중단' : '정상'}</span>
                </li>;
            })}
        </ol>
    </div>;
}
