import type { CSSProperties } from 'react';

/** Two to four short options, one always selected. The pill position comes from --i and --n (globals.css "Segmented control"). */
export function Segmented({ label, options, value, onChange }: { label: string; options: readonly string[]; value: number; onChange: (index: number) => void }) {
    return <div className="segmented" role="group" aria-label={label} style={{ '--n': options.length, '--i': value } as CSSProperties}>
        {options.map((option, i) => <button key={option} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>{option}</button>)}
    </div>;
}
