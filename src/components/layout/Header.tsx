import Link from 'next/link';
import { Container } from './Container';
import { SiteNav } from './SiteNav';
/** Tab order: name → page links → Contact. */
export function Header() {
    return <header className="site-header"><Container><div className="header-inner">
        <Link className="home-link" href="/">Yuho Lee</Link>
        <SiteNav/>
    </div></Container></header>;
}
