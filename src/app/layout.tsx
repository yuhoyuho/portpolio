import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { content } from '@/content';
import { selectPublicContent } from '@/lib/content/public-selectors';
import { validateContent } from '@/lib/content/validate';
import { HomeEnhancement } from '@/components/enhancements/HomeEnhancement';
import './globals.css';
export const metadata: Metadata = { title: '이유호 | Backend Developer', description: 'Java·Spring 백엔드 개발자 이유호의 포트폴리오. AI 채팅 앱 Murmur의 설계와 구현, 문제 해결 과정을 소개합니다.', robots: { index: false, follow: false }, icons: { icon: '/favicon.svg' }, openGraph: { title: '이유호 | Backend Developer', description: '기억을 잇고, 신뢰를 만드는 개발자. Murmur의 설계와 문제 해결 기록.', locale: 'ko_KR', type: 'website' } };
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
    return <html lang="ko"><body id="top"><HomeEnhancement/><a className="skip-link" href="#main">본문으로 건너뛰기</a><Header displayName={profile?.hero.displayName} navItems={[{ id: 'hero', label: 'Home' }, { id: 'projects', label: 'Projects' }, { id: 'open-source', label: 'Open Source' }, { id: 'about', label: 'About' }, { id: 'experience', label: 'Experience' }, { id: 'skills', label: 'Skills' }, { id: 'contact', label: 'Contact' }]}/><main id="main" tabIndex={-1}>{children}</main><Footer displayName={profile?.hero.displayName} year={Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date()))}/></body></html>;
}
