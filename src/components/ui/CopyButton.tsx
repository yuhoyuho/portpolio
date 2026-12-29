'use client';

import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { Button } from './ActionLink';

/** Copies text and says so. When the clipboard is blocked it says that too; the address itself is always visible next to it. */
export function CopyButton({ text, label }: { text: string; label: string }) {
    const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
    useEffect(() => {
        if (state === 'idle') return;
        const timer = window.setTimeout(() => setState('idle'), 2400);
        return () => window.clearTimeout(timer);
    }, [state]);
    const copy = () => {
        if (!navigator.clipboard) { setState('failed'); return; }
        navigator.clipboard.writeText(text).then(() => setState('done'), () => setState('failed'));
    };
    return <>
        <Button onClick={copy}>{state === 'done' ? '복사했습니다' : state === 'failed' ? '복사하지 못했습니다' : label}<Icon name={state === 'done' ? 'check' : 'copy'}/></Button>
        <span className="sr-only" role="status">{state === 'done' ? `${text} 복사했습니다` : state === 'failed' ? '복사하지 못했습니다. 주소를 직접 선택해 주세요.' : ''}</span>
    </>;
}
