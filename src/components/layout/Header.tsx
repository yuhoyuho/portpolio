import Link from 'next/link';
import { Container } from './Container';
import { ThemeToggle } from './ThemeToggle';
export type NavItem = {
    id: string;
    label: string;
};
/** Tab order: name → menu links → theme (desktop); name → theme → menu (mobile, where the links live in details). */
export function Header({ displayName, navItems }: {
    displayName?: string;
    navItems: NavItem[];
}) {
    const links = <ul className="nav-list">{navItems.map(item => <li key={item.id}><a className="nav-link" href={`/#${item.id}`}>{item.label}</a></li>)}</ul>;
    return <header className="site-header"><Container><div className="header-inner">
        <Link className="home-link" href="/" prefetch={false}>{displayName ?? 'Backend Developer'}</Link>
        {navItems.length > 0 && <nav className="desktop-nav" aria-label="주 메뉴">{links}</nav>}
        <ThemeToggle/>
        {navItems.length > 0 && <details className="mobile-nav"><summary>Menu</summary><nav aria-label="모바일 주 메뉴">{links}</nav></details>}
    </div></Container></header>;
}
