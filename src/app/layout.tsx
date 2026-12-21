import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { content } from '@/content';
import { selectPublicContent } from '@/lib/content/public-selectors';
import { validateContent } from '@/lib/content/validate';
import { HomeEnhancement } from '@/components/enhancements/HomeEnhancement';
import './globals.css';
export const metadata: Metadata = { title: '이유호 | Backend Developer', description: 'Java·Spring 백엔드 개발자 이유호의 포트폴리오. 숙박 재고 정합성 엔진 StayGate, 숙소 상세·가격 재확인 API TripRush, AI 채팅 앱 Murmur, WE-TRADE 실무와 오픈소스 기여를 소개합니다.', robots: { index: false, follow: false }, icons: { icon: '/favicon.svg' }, openGraph: { title: '이유호 | Backend Developer', description: '외부 연동이 실패해도 데이터가 맞는 서버를 만드는 백엔드 개발자. 숙박 예약·상품 상세 백엔드, 실무 프로젝트와 오픈소스 기여 기록.', locale: 'ko_KR', type: 'website' } };
/**
 * Runs before first paint (Next guide: preventing-flash-before-hydration, "Themes"): applies a stored light/dark choice
 * and marks that the theme switch can work. Without JavaScript the OS preference applies and the switch stays hidden.
 */
const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.setAttribute('data-theme',t)}catch(e){}d.setAttribute('data-theme-ready','')})()`;
const navItems = [
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Projects' },
    { id: 'open-source', label: 'Open Source' },
    { id: 'experience', label: 'Experience' },
    { id: 'contact', label: 'Contact' },
];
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
    // suppressHydrationWarning covers only <html>'s own attributes, which the theme script sets before React hydrates.
    return <html lang="ko" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }}/></head><body id="top"><HomeEnhancement/><a className="skip-link" href="#main">Skip to content</a><Header displayName={profile?.hero.displayName} navItems={navItems}/><main id="main" tabIndex={-1}>{children}</main><Footer displayName={profile?.hero.displayName} year={Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date()))}/></body></html>;
}
