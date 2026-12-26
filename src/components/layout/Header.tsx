import Link from 'next/link';
import { Container } from './Container';
export type NavItem = {
    id: string;
    label: string;
};
/** Tab order: name → section links → Contact. Below 600px the links wrap to a second row instead of hiding in a menu. */
export function Header({ displayName, navItems }: {
    displayName?: string;
    navItems: NavItem[];
}) {
    return <header className="site-header"><Container><div className="header-inner">
        <Link className="home-link" href="/" prefetch={false}>{displayName ?? 'Backend Developer'}</Link>
        {navItems.length > 0 && <nav className="site-nav" aria-label="주 메뉴">
            <ul className="nav-list" role="list">{navItems.map(item => <li key={item.id}><a className="nav-link" href={`/#${item.id}`}>{item.label}</a></li>)}</ul>
        </nav>}
        <Link className="action action-primary header-contact" href="/#contact" prefetch={false}>Contact</Link>
    </div></Container></header>;
}
