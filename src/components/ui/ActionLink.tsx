import type { ButtonHTMLAttributes } from 'react';
import type { PublicLink } from '@/lib/content/types';
type Variant = 'primary' | 'secondary' | 'text';
export function ActionLink({ href, label, variant = 'text', newTab = false }: PublicLink & {
    variant?: Variant;
    newTab?: boolean;
}) { return <a className={`action action-${variant}`} href={href} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}{newTab && <span className="sr-only"> (새 탭)</span>}</a>; }
export function Button({ children, variant = 'secondary', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
}) { return <button className={`action action-${variant}`} type={type} {...props}>{children}</button>; }
