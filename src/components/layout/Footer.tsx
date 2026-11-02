import { Container } from './Container';
export function Footer({ displayName, year }: {
    displayName?: string;
    year: number;
}) { return <footer data-tone="inverse" className="site-footer"><Container><div className="footer-inner">{displayName ? <p><span className="footer-prompt" aria-hidden="true">~/ </span>© {year} {displayName}</p> : <span className="meta">Backend Developer</span>}<a className="nav-link" href="#top">상단으로 ↑</a></div></Container></footer>; }
