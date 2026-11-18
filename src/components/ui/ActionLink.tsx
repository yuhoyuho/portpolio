import type { ButtonHTMLAttributes } from 'react';
import type { PublicLink } from '@/lib/content/types';
type Variant = 'primary' | 'secondary' | 'text';
export function ActionLink({ href, label, variant = 'text', newTab = false }: PublicLink & {
    variant?: Variant;
    newTab?: boolean;
}) { return <a className={`action action-${variant}`} href={href} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}{variant === 'primary' && <CtaArrow/>}{newTab && <><span className="sr-only"> (새 탭)</span><span className="action-external" aria-hidden="true">↗</span></>}</a>; }
const arrow = <svg viewBox="0 0 16 16" focusable="false"><path d="M2 8h11M9 4l4 4-4 4" pathLength={100}/></svg>;
/** Decorative: two copies so hover can swap them (globals.css "G. Primary CTA arrow"). */
function CtaArrow() { return <span className="cta-arrow" aria-hidden="true">{arrow}{arrow}</span>; }
export function Button({ children, variant = 'secondary', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
}) { return <button className={`action action-${variant}`} type={type} {...props}>{children}</button>; }
