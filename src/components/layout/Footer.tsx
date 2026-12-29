import Link from 'next/link';
import type { PublicProfile } from '@/lib/content/types';
import { Icon } from '@/components/ui/Icon';
import { Container } from './Container';
import { contactItem, navItems } from './nav';
export function Footer({ profile, year }: { profile?: PublicProfile | null; year: number }) {
    return <footer className="site-footer">
        <Container>
            <div className="footer-top">
                <div>
                    <p className="footer-name">{profile?.hero.displayName ?? 'Backend Developer'}</p>
                    <p className="meta">{profile?.hero.role}</p>
                </div>
                <nav aria-label="하단 메뉴"><ul className="footer-links" role="list">{[...navItems, contactItem].map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul></nav>
                {!!profile?.contact.channels.length && <ul className="footer-links" role="list" aria-label="연락처">{profile.contact.channels.map(channel => <li key={channel.href}><a href={channel.href}>{channel.label}</a></li>)}</ul>}
            </div>
            <div className="footer-bottom">
                <p className="meta">© {year} {profile?.hero.displayName}</p>
                <a className="footer-up" href="#top">맨 위로<Icon name="arrow"/></a>
            </div>
        </Container>
    </footer>;
}
