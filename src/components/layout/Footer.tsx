import { Container } from './Container';
export function Footer({ displayName, year }: {
    displayName?: string;
    year: number;
}) {
    return <footer className="site-footer">
        <Container>
            <div className="footer-inner">
                {displayName ? <p className="meta">© {year} {displayName}</p> : <span className="meta">Backend Developer</span>}
                <a className="nav-link" href="#top">상단으로<span aria-hidden="true">↑</span></a>
            </div>
        </Container>
    </footer>;
}
