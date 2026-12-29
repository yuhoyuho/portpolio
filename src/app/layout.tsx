import type { Metadata, Viewport } from 'next';
import { Geist, Noto_Sans_KR } from 'next/font/google';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SiteMotion } from '@/components/motion/SiteMotion';
import { content } from '@/content';
import { selectPublicContent } from '@/lib/content/public-selectors';
import { validateContent } from '@/lib/content/validate';
import { siteTitle } from '@/lib/metadata';
import './globals.css';
export const metadata: Metadata = { title: siteTitle, description: 'Java·Spring 백엔드 개발자 이유호의 포트폴리오. 숙박 재고 정합성 엔진 StayGate, 숙소 상세·가격 재확인 API TripRush, WE-TRADE 실무와 오픈소스 기여를 소개합니다.', robots: { index: false, follow: false }, icons: { icon: '/favicon.svg' }, openGraph: { title: siteTitle, description: '외부 연동이 실패해도 데이터가 맞는 서버를 만드는 백엔드 개발자. 숙박 예약·상품 상세 백엔드, 실무 프로젝트와 오픈소스 기여 기록.', locale: 'ko_KR', type: 'website' } };
export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#06070e' };
// Self-hosted at build time. Korean slices load on demand through unicode-range, so only Geist is preloaded.
const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const noto = Noto_Sans_KR({ preload: false, variable: '--font-noto', adjustFontFallback: false });
export default function RootLayout({ children }: Readonly<{
    children: React.ReactNode;
}>) {
    // Also fail direct next build: the npm preflight is not the only release boundary.
    if (process.env.NODE_ENV === 'production') {
        const errors = validateContent(content);
        if (errors.length)
            throw new Error(`CONTENT_GATE_BLOCKED\n${errors.join('\n')}`);
    }
    const { profile } = selectPublicContent(content);
    const year = Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date()));
    return <html lang="ko" className={`${geist.variable} ${noto.variable}`}><body id="top"><SiteMotion/><span className="scroll-sentinel" aria-hidden="true"/><a className="skip-link" href="#main">본문으로 건너뛰기</a><Header/><main id="main" tabIndex={-1}>{children}</main><Footer profile={profile} year={year}/></body></html>;
}
