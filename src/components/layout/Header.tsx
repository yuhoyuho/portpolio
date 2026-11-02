import Link from 'next/link';
import { Container } from './Container';
export type NavItem = {
    id: string;
    label: string;
};
export function Header({ displayName, navItems }: {
    displayName?: string;
    navItems: NavItem[];
}) {
    const links = <ul className="nav-list">{navItems.map(item => <li key={item.id}><a className="nav-link" href={`/#${item.id}`}>{item.label}</a></li>)}</ul>;
    return <header className="site-header" data-tone="inverse"><Container><div className="header-inner"><Link className="home-link" href="/" prefetch={false}><span className="brand-symbol" aria-hidden="true">~/</span>{displayName ?? 'Backend Developer'}</Link>{navItems.length > 0 && <><nav className="desktop-nav" aria-label="주 메뉴">{links}</nav><details className="mobile-nav"><summary>메뉴</summary><nav aria-label="모바일 주 메뉴">{links}</nav></details></>}</div></Container></header>;
}
