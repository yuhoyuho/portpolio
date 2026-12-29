/** Static system sketches shown with the implementation. Each one restates the public record; projects without one render nothing. */
export type ArchitectureLink = { direction: 'down' | 'up' | 'both'; label?: string };
export type ArchitectureRow = { nodes: { title: string; body: string }[] } | { links: ArchitectureLink[] };
export const architectures: Record<string, { status: string; rows: ArchitectureRow[] }> = {
    staygate: {
        status: '실제 OTA · 도어락이 아닌 가상 계약과 시뮬레이터',
        rows: [
            { nodes: [{ title: '채널 시뮬레이터 · 가상 채널 8개', body: '중앙 승인(HOLD · 확정) / 선확정 웹훅 · 실패 · 타임아웃 · 순서 역전 주입' }] },
            { links: [{ direction: 'down', label: 'HMAC 서명 요청' }, { direction: 'up', label: '최신 상태 전송' }] },
            { nodes: [{ title: 'core · Spring Boot', body: '견적 · HOLD → Mongo 트랜잭션(재고 · 예약 · 원장 · Outbox) → 대상별 전달 워커 · 대사 · 객실 배정 · 가격 배치' }] },
            { links: [{ direction: 'both' }] },
            { nodes: [{ title: 'MongoDB 7.0', body: '재고 원천 · Outbox · Batch JobRepository' }, { title: '도어락 시뮬레이터', body: '권한 버전 · 회수 묘비 · 장애 주입' }] },
            { links: [{ direction: 'up', label: '앱을 거치지 않고 직접 읽기' }] },
            { nodes: [{ title: '독립 검사기', body: '불변식 판정 · 종료 코드 0 위반 없음 / 1 위반 / 2 판정 불가' }] },
        ],
    },
    triprush: {
        status: '제휴사는 WireMock 모의 구현',
        rows: [
            { nodes: [{ title: 'detail · 단일 Spring Boot 배포(Modular Monolith)', body: '요청 시한(1,000ms) → 숙소 필수 조회 → 객실 · 리뷰 조합 → 부분 응답 / 재확인 전 판매 상태 확인' }] },
            { links: [{ direction: 'down', label: '모듈 공개 API만 호출 · Spring Modulith · ArchUnit으로 검사' }] },
            { nodes: [
                { title: 'catalog · review — 계층형', body: '숙소 조회 · Caffeine 캐시(5분 · 10,000건) / 리뷰 요약 한 건 조회 · 서비스 → JPA Repository' },
                { title: 'offer — 헥사고날', body: 'OfferQuery · PriceCheck 포트 → OfferService → PriceComparison(순수 Java) / adapter.out: HttpClient 5 · Bulkhead → Circuit Breaker' },
            ] },
            { links: [{ direction: 'down', label: '외부 호출은 DB 트랜잭션 밖에서' }] },
            { nodes: [{ title: 'MySQL 8.4', body: '숙소 · 제휴사 매핑 · 리뷰 요약(Flyway)' }, { title: '모의 제휴사', body: '50 · 100 · 200ms 지연 등급 · 503 · 2초 지연 주입' }] },
        ],
    },
};
