import Link from 'next/link';
import type { ButtonHTMLAttributes } from 'react';
import type { PublicLink } from '@/lib/content/types';
import { Icon } from './Icon';

type Variant = 'primary' | 'secondary' | 'text';
/** → stays on this site, ↗ leaves it, an envelope opens mail. The icon follows the address, so callers cannot mislabel a link. */
export function ActionLink({ href, label, variant = 'text', newTab = false, small = false, magnetic = false, context }: PublicLink & {
    /** Screen-reader-only suffix that tells same-named links apart, e.g. ": StayGate". */
    context?: string;
    variant?: Variant;
    newTab?: boolean;
    small?: boolean;
    /** Leans a few pixels towards a mouse pointer (SiteMotion). For the one main button of a view. */
    magnetic?: boolean;
}) {
    const props = { className: `action action-${variant}${small ? ' action-small' : ''}`, ...(magnetic ? { 'data-magnetic': '' } : {}) };
    const children = <>
        {label}
        {context && <span className="sr-only">: {context}</span>}
        {newTab && <span className="sr-only"> (새 탭)</span>}
        <Icon name={href.startsWith('mailto:') ? 'mail' : /^https?:/.test(href) ? 'external' : 'arrow'}/>
    </>;
    if (href.startsWith('/')) return <Link {...props} href={href}>{children}</Link>;
    return <a {...props} href={href} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>;
}
export function Button({ children, variant = 'secondary', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
}) { return <button className={`action action-small action-${variant}`} type={type} {...props}>{children}</button>; }
