import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { content } from '@/content';
import { selectPublicContent } from '@/lib/content/public-selectors';
import { validateContent } from '@/lib/content/validate';
import './globals.css';
export const metadata: Metadata = { title: 'Backend Developer', robots: { index: false, follow: false }, icons: { icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>' } };
export default function RootLayout({ children }: Readonly<{
    children: React.ReactNode;
}>) {
    // Also fail direct next build: the npm preflight is not the only release boundary.
    if (process.env.NODE_ENV === 'production') {
        const errors = validateContent(content);
        if (errors.length)
            throw new Error(`CONTENT_GATE_BLOCKED\n${errors.join('\n')}`);
    }
    const profile = selectPublicContent(content).profile;
    return <html lang="ko"><body id="top"><a className="skip-link" href="#main">본문으로 건너뛰기</a><Header displayName={profile?.hero.displayName} navItems={[{ id: 'hero', label: 'Home' }, { id: 'about', label: 'About' }, { id: 'experience', label: 'Experience' }, { id: 'projects', label: 'Projects' }, { id: 'skills', label: 'Skills' }, { id: 'contact', label: 'Contact' }]}/><main id="main" tabIndex={-1}>{children}</main><Footer displayName={profile?.hero.displayName} year={Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date()))}/></body></html>;
}
