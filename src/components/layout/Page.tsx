import { ViewTransition, type ReactNode } from 'react';
import { Container } from './Container';

/** Wraps the content of every page.tsx, so moving between pages fades the old one out and lifts the new one in (motion.css). */
export function Page({ children }: { children: ReactNode }) {
    return <ViewTransition enter="page-enter" exit="page-exit" default="none"><div className="page">{children}</div></ViewTransition>;
}

/** Opening of the list-type pages. Same position and size everywhere, so the eye stays put when switching pages. */
export function PageHeader({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children?: ReactNode }) {
    return <header className="page-header">
        <Container>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            {lead && <p className="lead page-lead">{lead}</p>}
            {children}
        </Container>
    </header>;
}
