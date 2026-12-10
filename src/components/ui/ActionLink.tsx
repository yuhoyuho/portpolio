import type { ButtonHTMLAttributes } from 'react';
import type { PublicLink } from '@/lib/content/types';
type Variant = 'primary' | 'secondary' | 'text';
export function ActionLink({ href, label, variant = 'text', newTab = false, context }: PublicLink & {
    /** Screen-reader-only suffix that tells same-named links apart, e.g. ": StayGate". */
    context?: string;
    variant?: Variant;
    newTab?: boolean;
}) { return <a className={`action action-${variant}`} href={href} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}{context && <span className="sr-only">: {context}</span>}{variant === 'primary' && <CtaArrow/>}{newTab && <><span className="sr-only"> (새 탭)</span><span className="action-external" aria-hidden="true">↗</span></>}</a>; }
/** Decorative arrow; it shifts 2px on hover/focus (globals.css "Buttons"). */
function CtaArrow() { return <svg className="cta-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 8h11M9 4l4 4-4 4"/></svg>; }
export function Button({ children, variant = 'secondary', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
}) { return <button className={`action action-${variant}`} type={type} {...props}>{children}</button>; }
