import type { ReactNode } from 'react';
export function Container({ children, variant = 'default' }: {
    children: ReactNode;
    variant?: 'default' | 'readable';
}) { return <div className={`container${variant === 'readable' ? ' container-readable' : ''}`}>{children}</div>; }
