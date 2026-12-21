/**
 * Execution-flow diagrams shown beside each project summary (Inngest-style "explanation next to state").
 * Every step either quotes the approved project record (`content`, checked verbatim by tests/content.test.ts)
 * or names the code that implements it (`code`, checked by hand: docs/content-intake/2026-11-18/MURMUR_FLOW.md
 * and STAYGATE.md). No step may describe behaviour that neither source confirms.
 */
export type FlowQuote = { path: string; text: string };
export type FlowBranch = { kind: 'recover' | 'fail'; label: string; detail: string; preview?: string; content?: FlowQuote; code?: string };
export type FlowStep = { title: string; detail: string; preview?: string; content?: FlowQuote; code?: string; branches?: FlowBranch[] };
export type ProjectFlow = { caption: string; previewCaption?: string; steps: FlowStep[] };

export const projectFlows: Record<string, ProjectFlow> = {
    // Company code is private: every step quotes the public record only (no internal class/table names).
    'we-trade': {
        caption: '전표 ERP 전송 흐름 · Nexacro → Java → SQL Server → ERP · 회사 실무(코드 비공개)',
        steps: [
            { title: '선택', detail: 'Nexacro 화면에서 전송할 전표를 체크해 서버로 보냄', content: { path: 'roles.frontend.description', text: 'Nexacro 전송·결과 조회 화면' } },
            { title: '그룹', preview: '그룹별 순서 고정', detail: '회사 · 전표 구분 · L/C 단위로 묶고, 그룹 안은 전송 차수 순으로 정렬', content: { path: 'constraintsAndDecisions.1.decision', text: '회사·전표 구분·L/C 단위로 전표를 묶어' } },
            {
                title: '병렬 전송', preview: '스레드 풀 병렬 전송', detail: '전표 유형별 스레드 풀(코어·최대 10, 큐 100)에서 CompletableFuture로 그룹을 동시에 실행', content: { path: 'constraintsAndDecisions.0.decision', text: 'CompletableFuture로 병렬 전송' },
                branches: [{ kind: 'recover', label: '큐 포화', detail: '요청 스레드가 직접 처리해 작업을 버리지 않음', content: { path: 'constraintsAndDecisions.0.reason', text: 'CallerRunsPolicy로 요청 스레드가 직접 처리' } }],
            },
            {
                title: '잠금', preview: '전표 단위 잠금', detail: '저장 프로시저가 전표 단위 애플리케이션 잠금을 대기 없이 획득', content: { path: 'constraintsAndDecisions.2.decision', text: '전표 단위 애플리케이션 잠금을 대기 없이 획득' },
                branches: [{ kind: 'fail', label: '동시 전송', preview: '즉시 거절', detail: '같은 전표를 다른 사용자가 보내는 중이면 즉시 거절', content: { path: 'constraintsAndDecisions.2.decision', text: '동시 전송을 즉시 거절' } }],
            },
            {
                title: 'ERP 호출', preview: 'LINE → SUBMIT 호출', detail: 'LINE → SUBMIT 단계로 호출하고 단계별 연결 · 전송 · 수신 타임아웃 적용', content: { path: 'constraintsAndDecisions.3.decision', text: '연결·전송·수신 타임아웃을 단계별로 관리' },
                branches: [
                    { kind: 'fail', label: '응답 불명확', detail: 'UNKNOWN으로 기록해 잘못된 재전송을 막음', content: { path: 'constraintsAndDecisions.3.decision', text: '응답이 불명확한 호출은 UNKNOWN으로 기록' } },
                    { kind: 'recover', label: '통신 실패 재시도', detail: '같은 회차는 관리번호를 유지해 ERP가 재시도로 인식', content: { path: 'constraintsAndDecisions.2.decision', text: '같은 회차의 통신 실패 재시도는 번호를 유지' } },
                ],
            },
            { title: '집계 · 이력', detail: '모든 전송이 끝나면 성공 · 실패 건수를 화면에 반환하고, 요청 · 응답을 시도 ID별로 보존', content: { path: 'constraintsAndDecisions.3.decision', text: '시도 ID별로 보존' } },
        ],
    },
    staygate: {
        caption: '중앙 승인 모델(A) 채널 재고 흐름 · main 브랜치 기준 · 가상 채널',
        steps: [
            { title: '견적', preview: '견적 확인', detail: '유효한 견적(Quote)으로만 HOLD해 가격 스냅샷을 고정', content: { path: 'constraintsAndDecisions.3.decision', text: 'HOLD는 견적에서만 가격을 가져와 스냅샷을 고정' }, code: 'ADR 0007, HoldQuoteValidationTest' },
            {
                title: 'HOLD 트랜잭션', preview: 'HOLD 트랜잭션', detail: '날짜별 조건부 차감 · 예약 · 멱등 기록 · 원장 · Outbox를 한 트랜잭션으로', content: { path: 'constraintsAndDecisions.1.decision', text: '하나의 MongoDB 멀티 도큐먼트 트랜잭션' }, code: 'ADR 0001, HoldAtomicityTest',
                branches: [
                    { kind: 'fail', label: '하루라도 매진', detail: '트랜잭션 전체를 abort해 앞 날짜 차감까지 남기지 않음', content: { path: 'implementation.0', text: '트랜잭션 전체를 abort' } },
                    { kind: 'fail', label: '쓰기 충돌 재시도 소진', detail: '매진(409)이 아니라 503 RETRY_LATER로 구분', content: { path: 'constraintsAndDecisions.1.reason', text: '503 RETRY_LATER로 구분' } },
                    { kind: 'recover', label: '같은 멱등키 재요청', detail: '커밋된 기록을 찾아 처음 응답을 그대로 반환', content: { path: 'implementation.1', text: '처음 응답을 그대로 돌려주고' }, code: 'HoldIdempotencyConcurrencyTest' },
                ],
            },
            { title: '분배', detail: '트랜잭션 밖 디스패처가 대상별 작업으로 나누고 리소스당 최신 버전 1건으로 합침', content: { path: 'implementation.2', text: '리소스마다 최신 버전 하나로 합칩니다' }, code: 'ADR 0008, OutboxDispatcherTest' },
            {
                title: '전송', preview: 'Outbox 전파', detail: '보내기 직전 최신 상태를 리소스 버전과 함께 전송', content: { path: 'constraintsAndDecisions.2.decision', text: '보내기 직전의 최신 상태를 리소스 버전과 함께' }, code: 'ADR 0003, DeliveryVersionTest',
                branches: [
                    { kind: 'recover', label: '오래된 버전 도착', detail: '수신 측이 거절해 최신 값 유지', content: { path: 'constraintsAndDecisions.2.decision', text: '수신 측은 같거나 낮은 버전을 거절' } },
                    { kind: 'fail', label: '한 채널 장애', detail: '채널별 워커 분리로 다른 채널 전파는 계속', content: { path: 'constraintsAndDecisions.2.reason', text: '한 채널의 장애가 다른 채널을 막지 않습니다' }, code: 'ChannelIsolationTest' },
                ],
            },
            {
                title: '대사', preview: '채널 재고 수렴', detail: '30초 주기로 core 재고와 채널 노출 재고를 비교해 수렴', content: { path: 'implementation.2', text: '30초 대사' }, code: 'ChannelReconcilerTest',
                branches: [{ kind: 'recover', label: '재시도 소진', detail: '대사가 작업을 다시 엶', content: { path: 'constraintsAndDecisions.2.reason', text: '재시도가 소진된 작업은 주기적 대사' } }],
            },
            { title: '판정', detail: '독립 검사기가 같은 DB를 읽어 재고 · 원장 · 수렴 불변식을 판정', content: { path: 'implementation.6', text: '독립 검사기' }, code: 'checker 모듈, IndependentChecker' },
        ],
    },
    triprush: {
        caption: '숙소 상세 조회와 가격·재고 재확인 흐름 · main 기준 · 모의 제휴사',
        previewCaption: '요청 흐름',
        steps: [
            {
                title: '숙소 정보 조회', preview: '숙소 정보 확인', detail: '요청 시한 안에서 숙소 기본 정보를 필수로 먼저 조회(Caffeine 캐시)', content: { path: 'constraintsAndDecisions.0.decision', text: '숙소 기본 정보를 필수로 읽고' },
                branches: [{ kind: 'fail', label: 'DB 장애', detail: '제휴사를 부르지 않고 503으로 응답', content: { path: 'implementation.0', text: '제휴사를 부르지 않고 503을 반환' } }],
            },
            {
                title: '객실·리뷰 조합', preview: '객실 요금·리뷰 조합', detail: '날짜·인원별 객실 요금과 판매 가능 여부, 리뷰 요약으로 상세 응답을 구성', content: { path: 'implementation.0', text: '객실 요금·판매 가능 여부와 리뷰 요약을 조합' },
                branches: [
                    { kind: 'fail', label: '제휴사 장애', preview: '확인된 정보로 부분 응답', detail: '객실 상태를 UNKNOWN으로 표시하고 확인된 영역을 HTTP 200으로 반환', content: { path: 'implementation.0', text: 'HTTP 200 부분 응답' } },
                    { kind: 'recover', label: '서킷 OPEN', detail: '장애 중인 제휴사에 HTTP를 보내지 않고 바로 UNKNOWN으로 응답', content: { path: 'constraintsAndDecisions.2.reason', text: 'HTTP 없이 바로 UNKNOWN으로 끝나' } },
                ],
            },
            { title: '객실 선택 후 재확인', preview: '가격·재고 재확인', detail: '캐시를 우회해 로컬 판매 상태를 확인하고, 판매 가능할 때 최신 제휴사 응답과 표시 총액을 비교', content: { path: 'constraintsAndDecisions.1.decision', text: 'DB의 현재 판매 상태를 읽고' } },
        ],
    },
    murmur: {
        caption: 'dev 브랜치 코드와 공개 기록 기준 설계 흐름 · 출시 전',
        steps: [
            { title: '전송', preview: '요청 저장', detail: '대화 행 잠금 · 소유권 확인, 같은 멱등성 키는 기존 결과 반환, 진행 중 생성은 거절, Generation을 QUEUED로 저장', content: { path: 'implementation.1', text: '멱등성을 검사' }, code: 'PrimaryChatPersistence.prepare' },
            {
                title: '구독', preview: 'SSE 실행 선점', detail: 'SSE 구독 시 QUEUED → GENERATING 조건부 갱신으로 실행을 한 번만 선점', content: { path: 'constraintsAndDecisions.0.decision', text: '전송과 SSE 구독을 분리' }, code: 'GenerationStreamService.subscribe, PrimaryChatPersistence.markGenerating',
                branches: [{ kind: 'recover', label: '재구독', preview: '저장된 완료 응답 전송', detail: '완료된 생성은 저장된 응답을 다시 보내고 새 AI 호출을 하지 않음', content: { path: 'constraintsAndDecisions.0.reason', text: '재접속을 새로운 AI 호출로 취급하지 않도록' }, code: 'GenerationStreamService.subscribe (COMPLETED)' }],
            },
            { title: '입력 검사', detail: '입력이 위반이면 생성 없이 안전 응답으로 대체', code: 'GenerationStreamService.execute → SafetyGateway.checkInput' },
            {
                title: '문맥', detail: '최근 메시지 · 관계 상태 · 관련 기억 · 대화 요약으로 프롬프트 구성', content: { path: 'constraintsAndDecisions.2.decision', text: '최근 메시지·대화 요약·관련 장기 기억' }, code: 'GenerationStreamService.execute (PromptContext)',
                branches: [{ kind: 'recover', label: '기억 검색 실패', detail: '빈 목록으로 대화를 계속하고 누락 임베딩은 다음 턴에 재시도', content: { path: 'constraintsAndDecisions.2.decision', text: '임베딩 실패는 대화 실패와 분리' }, code: 'MemoryService.relevant, retryMissingEmbeddings' }],
            },
            {
                title: '출력', preview: '안전 검사 후 스트리밍', detail: '문장 경계 · 창 단위로 모아 검사를 통과한 부분만 SSE로 전송', content: { path: 'constraintsAndDecisions.1.decision', text: 'SafetyGateway를 통과한 구간만' }, code: 'SafeStreamBuffer.accept/flush',
                branches: [{ kind: 'fail', label: '차단', detail: '이후 내용은 보내지 않고 안전한 대체 응답을 저장', content: { path: 'implementation.3', text: '미전송 내용을 버리고 대체 응답' }, code: 'GenerationStreamService.execute (buffer.blocked)' }],
            },
            {
                title: '반영', detail: '관계 변화량 clamp, version 비교 갱신(낙관적 잠금)', content: { path: 'implementation.2', text: '낙관적 잠금' }, code: 'TurnAnalysisService.analyze, RelationshipStateUpdater.apply',
                branches: [{ kind: 'fail', label: 'Provider 오류', detail: 'FAILED로 기록, 실패한 최신 생성만 원본당 1회 재시도', code: 'PrimaryChatPersistence.fail/retry, V6__generation_retry.sql' }],
            },
        ],
    },
};
