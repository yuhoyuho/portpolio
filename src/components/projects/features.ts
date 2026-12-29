/**
 * Short form of each project for the home page, the list and the charts: headline, two figures, keywords.
 * Figures and behaviour restate the approved project record. Every `quotes` entry must exist verbatim in that record
 * (tests/content.test.ts), so a changed measurement breaks the build instead of leaving a stale number on a page.
 */
import type { IconName } from '@/components/ui/Icon';
import type { FlowQuote } from './flows';

/** `condition` keeps a figure next to how it was obtained; both are covered by `quote`. */
export type FeatureFigure = { value: string; unit: string; label: string; condition: string; quote: FlowQuote };
export type ProjectFeature = { title: [string, string]; lead: string; rest: string; points: string[]; figures: FeatureFigure[]; quotes: FlowQuote[] };

export const projectFeatures: Record<string, ProjectFeature> = {
    staygate: {
        title: ['채널 하나가 멈춰도', '재고는 다시 맞습니다'],
        lead: '장애 주입 10분 동안 초과 확정 0건.',
        rest: '채널 재고는 장애 해제 4초 뒤 다시 맞았습니다. EC2에서 정상 부하로 잰 2초 안 전파율은 최고 84.6%로 목표 95%에 못 미쳤습니다.',
        points: ['MongoDB 트랜잭션', 'Transactional Outbox', '버전 비교와 주기적 대사', '독립 검사기 판정'],
        figures: [
            { value: '0', unit: '건', label: '초과 확정', condition: '장애 주입 50 VU · 10분', quote: { path: 'metrics.0.baseline', text: '중앙 승인 모델에서 초과 확정 0' } },
            { value: '4', unit: '초', label: '채널 재고 수렴', condition: '장애 해제 후 관측값', quote: { path: 'metrics.0.baseline', text: '장애 해제 후 채널 재고 수렴 관측값 4초' } },
        ],
        quotes: [
            { path: 'metrics.0.method', text: 'k6 50 VU · 10분, 수신 실패 20% · 타임아웃 10% · 응답 유실 5% · 순서 역전 10% · 중복 전송 15% 주입' },
            { path: 'metrics.0.unit', text: '초과 확정 (중앙 승인 모델)' },
            { path: 'metrics.4.method', text: '71.3~84.6%' },
            { path: 'metrics.4.baseline', text: '목표 95% 대비 미달' },
        ],
    },
    triprush: {
        title: ['제휴사가 느려져도', '숙소 상세는 열립니다'],
        lead: 'p95가 2,055ms에서 8.1ms로 줄었습니다.',
        rest: '확인하지 못한 가격은 UNKNOWN으로 표시하고, 나머지 정보는 그대로 보냅니다. 제휴사는 모의 구현입니다.',
        points: ['Bulkhead', 'Circuit Breaker', 'HTTP 타임아웃 분리', 'Caffeine 캐시'],
        figures: [
            { value: '8.1', unit: 'ms', label: '제휴사 장애 중 상세 p95', condition: '제휴사 2초 지연 · 중앙값', quote: { path: 'metrics.1.baseline', text: '+Bulkhead 12 8.1ms' } },
            { value: '201.5', unit: 'ms', label: '정상 부하 상세 p95', condition: '110 req/s', quote: { path: 'metrics.0.method', text: '3회(201.5 / 201.2 / 201.6ms)' } },
        ],
        quotes: [
            { path: 'metrics.1.baseline', text: '가드 없음 2,055ms · 타임아웃만 438ms · +Circuit Breaker 7.0ms · +Bulkhead 12 8.1ms' },
            { path: 'metrics.1.unit', text: '제휴사 2초 지연 시 상세 p95 (중앙값)' },
            { path: 'metrics.0.unit', text: '정상 부하 상세 p95 (110 req/s)' },
        ],
    },
    'we-trade': {
        title: ['전표는 동시에 보내고', '차수는 순서대로 지킵니다'],
        lead: '쿠쿠(CUCKOO) 수입솔루션의 ERP 연계입니다.',
        rest: '재전송 SQL 변경안은 개발 DB에서 회귀 테스트 110건을 통과했습니다.',
        points: ['CompletableFuture 병렬 전송', '전표 단위 잠금', '시도 ID별 전송 이력', '실무 프로젝트'],
        figures: [
            { value: '110', unit: '건', label: '회귀 테스트 통과', condition: '재전송 SQL 변경안 · 개발 DB', quote: { path: 'verification.observations', text: '재전송 SQL 변경안이 회귀 테스트 110건을 통과' } },
            { value: '8', unit: '개', label: '공통 이력을 남긴 전송 경로', condition: 'LINE·SUBMIT 요청·응답과 오류', quote: { path: 'constraintsAndDecisions.3.decision', text: '전표 전송 경로 8개에 공통 이력을 남겨 LINE·SUBMIT 요청·응답과 오류' } },
        ],
        quotes: [
            { path: 'verification.conditions', text: '병렬 전송 전후의 처리 시간은 측정 기록이 없어' },
            { path: 'constraintsAndDecisions.0.decision', text: '모두 끝나면 성공·실패 건수를 집계해 화면에 돌려줬습니다' },
            { path: 'constraintsAndDecisions.1.decision', text: '그룹 안에서는 전송 차수 순서대로 순차 전송' },
            { path: 'constraintsAndDecisions.2.decision', text: '동시 전송을 즉시 거절' },
        ],
    },
};

const order = Object.keys(projectFeatures);
/** Display order on the home page, in the list and between detail pages: the order above, then anything without a feature entry. */
export function inFeatureOrder<T extends { slug: string }>(projects: T[]): T[] {
    const rank = (slug: string) => { const i = order.indexOf(slug); return i < 0 ? order.length : i; };
    return [...projects].sort((a, b) => rank(a.slug) - rank(b.slug));
}

/** Failure injected into StayGate during the 10-minute run (metrics.0.method). */
export const injectedFaults = [
    { label: '수신 실패', percent: 20 },
    { label: '중복 전송', percent: 15 },
    { label: '타임아웃', percent: 10 },
    { label: '순서 역전', percent: 10 },
    { label: '응답 유실', percent: 5 },
] as const;

/** TripRush detail p95 with a 2-second supplier delay (metrics.1.baseline). `note` says what the added guard does. */
export type LatencyStep = { label: string; ms: number; text: string; note: string; quote?: FlowQuote };
export const latencySteps: LatencyStep[] = [
    { label: '가드 없음', ms: 2055, text: '2,055ms', note: '비교 기준' },
    { label: 'HTTP 타임아웃', ms: 438, text: '438ms', note: '응답 제한(약 430ms)까지 대기', quote: { path: 'constraintsAndDecisions.5.reason', text: '모든 요청이 응답 제한(약 430ms)까지' } },
    { label: 'Circuit Breaker 추가', ms: 7, text: '7.0ms', note: '대부분 HTTP 없이 UNKNOWN으로 종료', quote: { path: 'constraintsAndDecisions.5.reason', text: '대부분의 요청이 HTTP 없이 바로 UNKNOWN으로 끝나' } },
    { label: 'Bulkhead 추가(최종)', ms: 8.1, text: '8.1ms', note: '제휴사 동시 호출 상한 12', quote: { path: 'constraintsAndDecisions.5.tradeoff', text: 'Bulkhead 12가 제휴사 동시 호출의 상한' } },
];
/** Shown under the chart exactly as recorded (metrics.1.method). */
export const latencyConditions = '측정 180초 동안 제휴사 응답을 2초 지연, 110 req/s, 비교군별 3회';

/** StayGate: share of stock changes that reached every channel within two seconds, normal 50 VU load. Ranges of three runs each. */
export type RangeRow = { label: string; from: number; to: number; quote: FlowQuote };
export const propagation: { target: number; targetQuote: FlowQuote; rows: RangeRow[] } = {
    target: 95,
    targetQuote: { path: 'metrics.4.baseline', text: '목표 95% 대비 미달' },
    rows: [
        { label: '로컬', from: 89.2, to: 93.1, quote: { path: 'verification.limitations', text: '로컬 89.2~93.1%' } },
        { label: 'EC2 · 기본 재고 분포', from: 71.3, to: 84.6, quote: { path: 'verification.limitations', text: 'EC2 기본 재고 분포 71.3~84.6%' } },
        { label: 'EC2 · 재고를 넓게 분산', from: 10.3, to: 11.6, quote: { path: 'verification.limitations', text: 'EC2에서 재고를 넓게 분산했을 때는 10.3~11.6%' } },
    ],
};

/** TripRush: what the stay cache changed and what it did not (metrics.2). */
export const cacheEffect = {
    quote: { path: 'metrics.2.baseline', text: 'DB 로딩 19,809 → 661건 · p95 57.8 ↔ 57.3ms로 지연 변화 없음' } satisfies FlowQuote,
    condition: { path: 'metrics.2.method', text: '요청 95%를 인기 숙소에 집중, 캐시 OFF ↔ ON 각 3회' } satisfies FlowQuote,
    groups: [
        { label: '숙소 DB 로딩', unit: '건', off: 19809, on: 661 },
        { label: '상세 p95', unit: 'ms', off: 57.8, on: 57.3 },
    ],
} as const;

/** StayGate delivery steps and what each failure changes. Same sources as projectFlows.staygate. */
export const consoleSteps = [
    { name: '견적', text: '유효한 견적으로만 HOLD해 가격을 고정' },
    { name: 'HOLD', text: '재고 차감과 예약, 기록을 한 트랜잭션으로 커밋' },
    { name: '분배', text: '채널별 작업으로 나누고 최신 버전 하나로 합침' },
    { name: '전송', text: '보내기 직전의 최신 상태를 버전과 함께 전송' },
    { name: '대사', text: '30초마다 중앙 재고와 채널 재고를 비교' },
] as const;
/** `channels`: one = a single channel is cut off, all = every channel is served, none = nothing was committed, so nothing is sent. */
export type ConsoleCase = { name: string; at: number; tag: string; icon: IconName; text: string; recover?: { at: number; text: string }; stops?: boolean; channels: { state: 'one' | 'all' | 'none'; text: string } };
export const consoleCases: ConsoleCase[] = [
    { name: '채널 장애', at: 3, tag: '격리', icon: 'cross', text: '한 채널이 응답하지 않아도 다른 채널 전파는 계속', recover: { at: 4, text: '재시도가 소진된 작업을 다시 열어 재고를 맞춤' }, channels: { state: 'one', text: '1곳만 격리, 나머지 7곳은 전파 계속' } },
    { name: '중복 요청', at: 1, tag: '재사용', icon: 'reuse', text: '커밋된 기록을 찾아 처음 응답을 그대로 반환', channels: { state: 'all', text: '같은 키로 다시 보내도 예약은 1건' } },
    { name: '순서 역전', at: 3, tag: '거절', icon: 'cross', text: '수신 측이 같거나 낮은 버전을 거절해 최신 값 유지', channels: { state: 'all', text: '늦게 온 이전 버전이 최신 값을 덮지 못함' } },
    { name: '하루 매진', at: 1, tag: '되돌림', icon: 'undo', text: '앞 날짜의 차감까지 남기지 않고 전체를 abort', stops: true, channels: { state: 'none', text: 'Outbox가 남지 않아 보낼 변경 없음' } },
];
