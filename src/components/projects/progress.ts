/**
 * Progress tracks shown on each project card and detail header. Every stage cites where its status came from
 * (checked 2026-12-04, docs/content-intake/2026-12-04/PROJECTS.md):
 * - StayGate: repository `docs/PLAN.md` phase titles; done dates are the PR merge dates (#1–#6, KST).
 *   Phase 6 closed with PR #8 and #9 (#9 merged 2026-12-07 KST, checked 2026-12-09 with `gh pr list`).
 *   Phase 7 is optional and had not started at the 2026-12-09 public README update.
 * - TripRush: public repository yuhoyuho/TripRush origin/main 3db5901 README phase table; done dates are the
 *   phase commit dates (Phase 0 8516c84 … Phase 6 fae1b65), checked 2026-12-21.
 * - WE-TRADE (checked 2026-12-07, docs/content-intake/2026-12-07/WE-TRADE.md): stage order follows the user's
 *   portfolio document and the local work files; no dates because only file modification times exist. The
 *   current stage (send history) is the latest work file; confirm with the user before treating it as final.
 */
export type StageStatus = 'done' | 'current' | 'next';
export type ProgressStage = { index: string; label: string; status: StageStatus; date?: string };
export type ProjectProgress = { label: string; asOf: string; stages: ProgressStage[] };

export const projectProgress: Record<string, ProjectProgress> = {
    staygate: {
        label: 'Phase 0–6 완료 · 개선(Phase 7)은 선택 과제',
        asOf: '2026-12-09',
        stages: [
            { index: '0', label: '범위·뼈대', status: 'done', date: '11.05' },
            { index: '1', label: '예약·재고', status: 'done', date: '11.09' },
            { index: '2', label: '채널 연동', status: 'done', date: '11.12' },
            { index: '3', label: '선확정·운영자', status: 'done', date: '11.20' },
            { index: '4', label: '도어락', status: 'done', date: '11.23' },
            { index: '5', label: '가격 배치', status: 'done', date: '11.28' },
            { index: '6', label: '지원 자료', status: 'done', date: '12.07' },
            { index: '7', label: '개선(선택)', status: 'next' },
        ],
    },
    triprush: {
        label: 'Phase 0–6 완료 · 새 환경 재현까지',
        asOf: '2026-12-19',
        stages: [
            { index: '0', label: '상세 설계', status: 'done', date: '12.12' },
            { index: '1', label: 'API·기준선', status: 'done', date: '12.13' },
            { index: '2', label: '장애 격리', status: 'done', date: '12.13' },
            { index: '3', label: '캐싱', status: 'done', date: '12.15' },
            { index: '4', label: '병렬 조회', status: 'done', date: '12.15' },
            { index: '5', label: '관측·성능', status: 'done', date: '12.18' },
            { index: '6', label: '새 환경 재현', status: 'done', date: '12.19' },
        ],
    },
    'we-trade': {
        label: 'ERP 연계 기능 구현 · 전송 이력 정리 중',
        asOf: '2026-12-07',
        stages: [
            { index: '1', label: '발주 연계', status: 'done' },
            { index: '2', label: '결제·B/L', status: 'done' },
            { index: '3', label: '연계 흐름 검증', status: 'done' },
            { index: '4', label: '입고 전표', status: 'done' },
            { index: '5', label: '세액 전표', status: 'done' },
            { index: '6', label: '부대비용 차수', status: 'done' },
            { index: '7', label: '전송 이력', status: 'current' },
        ],
    },
};
