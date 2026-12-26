/**
 * Home page feature blocks (DESIGN_SPEC §14): one large panel beside a short explanation per project.
 * Figures and behaviour restate the approved project record. Every `quotes` entry must exist verbatim in that record
 * (tests/content.test.ts), so a changed measurement breaks the build instead of leaving a stale number on the home page.
 */
import type { FlowQuote } from './flows';

export type ProjectFeature = { title: [string, string]; lead: string; rest: string; points: string[]; quotes: FlowQuote[] };

export const projectFeatures: Record<string, ProjectFeature> = {
    staygate: {
        title: ['채널 하나가 멈춰도', '재고는 다시 맞습니다'],
        lead: '장애 주입 10분 동안 초과 확정 0건.',
        rest: '채널 재고는 장애 해제 4초 뒤 다시 맞았습니다. 정상 부하의 2초 안 전파율은 최고 84.6%로 목표 95%에 못 미쳤습니다.',
        points: ['MongoDB 트랜잭션', 'Transactional Outbox', '버전 비교와 주기적 대사', '독립 검사기 판정'],
        quotes: [
            { path: 'metrics.0.method', text: 'k6 50 VU · 10분, 수신 실패 20% · 타임아웃 10% · 응답 유실 5% · 순서 역전 10% · 중복 전송 15% 주입' },
            { path: 'metrics.0.unit', text: '초과 확정 (중앙 승인 모델)' },
            { path: 'metrics.0.baseline', text: '장애 해제 후 채널 재고 수렴 관측값 4초' },
            { path: 'metrics.4.method', text: '71.3~84.6%' },
            { path: 'metrics.4.baseline', text: '목표 95% 대비 미달' },
        ],
    },
    triprush: {
        title: ['제휴사가 느려져도', '숙소 상세는 열립니다'],
        lead: 'p95가 2,055ms에서 8.1ms로 줄었습니다.',
        rest: '확인하지 못한 가격은 UNKNOWN으로 표시하고, 나머지 정보는 그대로 보냅니다. 제휴사는 모의 구현입니다.',
        points: ['Bulkhead', 'Circuit Breaker', 'HTTP 타임아웃 분리', 'Caffeine 캐시'],
        quotes: [{ path: 'metrics.1.baseline', text: '가드 없음 2,055ms · 타임아웃만 438ms · +Circuit Breaker 7.0ms · +Bulkhead 12 8.1ms' }],
    },
    'we-trade': {
        title: ['전표는 동시에 보내고', '차수는 순서대로 지킵니다'],
        lead: '쿠쿠(CUCKOO) 수입솔루션의 ERP 연계입니다.',
        rest: '재전송 SQL 변경안은 개발 DB에서 회귀 테스트 110건을 통과했습니다.',
        points: ['CompletableFuture 병렬 전송', '전표 단위 잠금', '시도 ID별 전송 이력', '실무 프로젝트'],
        quotes: [
            { path: 'verification.observations', text: '회귀 테스트 110건을 통과' },
            { path: 'constraintsAndDecisions.1.decision', text: '그룹 안에서는 전송 차수 순서대로 순차 전송' },
            { path: 'constraintsAndDecisions.2.decision', text: '동시 전송을 즉시 거절' },
        ],
    },
};

/** Failure injected into StayGate during the 10-minute run (metrics.0.method). */
export const injectedFaults = [
    { label: '수신 실패', percent: 20 },
    { label: '중복 전송', percent: 15 },
    { label: '타임아웃', percent: 10 },
    { label: '순서 역전', percent: 10 },
    { label: '응답 유실', percent: 5 },
] as const;

/** TripRush detail p95 with a 2-second supplier delay (metrics.1.baseline). */
export const latencySteps = [
    { label: '가드 없음', ms: 2055, text: '2,055ms' },
    { label: 'HTTP 타임아웃', ms: 438, text: '438ms' },
    { label: 'Circuit Breaker 추가', ms: 7, text: '7.0ms' },
    { label: 'Bulkhead까지, 최종', ms: 8.1, text: '8.1ms' },
] as const;

/** StayGate delivery steps and what each failure changes. Same sources as projectFlows.staygate. */
export const consoleSteps = [
    { name: '견적', text: '유효한 견적으로만 HOLD해 가격을 고정' },
    { name: 'HOLD', text: '재고 차감과 예약, 기록을 한 트랜잭션으로 커밋' },
    { name: '분배', text: '채널별 작업으로 나누고 최신 버전 하나로 합침' },
    { name: '전송', text: '보내기 직전의 최신 상태를 버전과 함께 전송' },
    { name: '대사', text: '30초마다 중앙 재고와 채널 재고를 비교' },
] as const;
export type ConsoleCase = { name: string; at: number; tag: string; text: string; recover?: { at: number; text: string }; stops?: boolean };
export const consoleCases: ConsoleCase[] = [
    { name: '채널 장애', at: 3, tag: '격리', text: '한 채널이 응답하지 않아도 다른 채널 전파는 계속', recover: { at: 4, text: '재시도가 소진된 작업을 다시 열어 재고를 맞춤' } },
    { name: '중복 요청', at: 1, tag: '재사용', text: '커밋된 기록을 찾아 처음 응답을 그대로 반환' },
    { name: '순서 역전', at: 3, tag: '거절', text: '수신 측이 같거나 낮은 버전을 거절해 최신 값 유지' },
    { name: '하루 매진', at: 1, tag: '되돌림', text: '앞 날짜의 차감까지 남기지 않고 전체를 abort', stops: true },
];
