# Murmur 실행 흐름 도식 코드 대조 기록 — 2026-11-18

- 요청: 2026-11-18 사용자가 도식 대조용으로 저장소 `https://github.com/yuhoyuho/murmur`(아직 미완성)를 제공.
- 대상: `src/components/projects/flows.ts`의 `murmur` 흐름. 공개 콘텐츠(`projects.ts` murmur 레코드)는 변경하지 않았다.
- 저장소: **비공개**, 기본 브랜치 `dev`, HEAD `3f146377c42468e2cc2449c8efb1f320292b275f`(2026-11-01T07:29:47Z). `gh api` contents 엔드포인트로 파일을 읽었고, 원본은 세션 scratchpad에만 두었다. 빌드·테스트는 실행하지 않았다(코드 읽기만).

## 단계별 근거 (경로는 `backend/src/main/java/com/example/app/` 기준)

| 도식 단계 | 코드 근거 | 공개 문구(자동 대조) |
| --- | --- | --- |
| 전송: 대화 행 잠금·소유권, 멱등성 키, 진행 중 생성 거절, `QUEUED` 저장 | `conversation/application/PrimaryChatPersistence.prepare` — `… WHERE id = ? AND user_id = ? … FOR UPDATE`, 같은 키·다른 내용이면 `IdempotencyConflictException`, `status IN ('QUEUED','GENERATING','ANALYZING')`이면 `ConversationBusyException` | `implementation.1` “멱등성을 검사” |
| 구독: `QUEUED → GENERATING` 조건부 선점 | `GenerationStreamService.subscribe`, `PrimaryChatPersistence.markGenerating`(`WHERE id = ? AND status = 'QUEUED'`, 갱신 1건일 때만 실행) | `constraintsAndDecisions.0.decision` “전송과 SSE 구독을 분리” |
| ↳ 재구독: 완료된 생성은 저장된 응답 재전송 | `subscribe`의 `COMPLETED`/`COMPLETED_WITH_WARNINGS` 분기 → `savedMessage` 전송 후 종료 | `constraintsAndDecisions.0.reason` “재접속을 새로운 AI 호출로 취급하지 않도록” |
| 입력 검사 | `GenerationStreamService.execute` → `safety.checkInput` → `replacesReply()`면 안전 응답 저장 | (공개 문구 없음) |
| 문맥 구성 | `execute`의 `new PromptContext(character, state, recentMessages, memories.relevant(...), summaries.context(...), eventContext)` | `constraintsAndDecisions.2.decision` “최근 메시지·대화 요약·관련 장기 기억” |
| ↳ 기억 검색 실패 시 계속 | `memory/MemoryService.relevant` — 예외 시 `List.of()`, `retryMissingEmbeddings`가 다음 턴에 누락 임베딩 재시도 | `constraintsAndDecisions.2.decision` “임베딩 실패는 대화 실패와 분리” |
| 출력: 검사 통과분만 전송 | `safety/SafeStreamBuffer` — 문장 경계 또는 창 크기에서 누적 텍스트를 검사, 통과분만 release → `assistant.delta` | `constraintsAndDecisions.1.decision` “SafetyGateway를 통과한 구간만” |
| ↳ 차단 시 대체 응답 | `execute`의 `buffer.blocked()` → `safety.replyFor(OUTPUT, …)` → `persistence.complete(turn, replacement)` | `implementation.3` “미전송 내용을 버리고 대체 응답” |
| 반영: clamp·낙관적 잠금 | `TurnAnalysisService.analyze`(`deltaPolicy.clamp`), `RelationshipStateUpdater.apply`(`UPDATE … WHERE id = ? AND version = ?`, 점수 0–100) | `implementation.2` “낙관적 잠금” |
| ↳ Provider 오류·재시도 | `execute` catch → `persistence.fail`(`FAILED`), `PrimaryChatPersistence.retry`(FAILED·최신 생성만, 재시도 멱등성 키), `db/migration/V6__generation_retry.sql`(`uq_generations_retry_source`) | (공개 문구 없음) |

## 대조 결과와 공개 범위

- 공개 콘텐츠의 주장(멱등성 키·Generation 상태·트랜잭션 잠금, SafeStreamBuffer/SafetyGateway, 임베딩 실패 분리, clamp·낙관적 잠금)과 코드 사이에 모순을 찾지 못했다.
- 비스트리밍 경로 `PrimaryChatService.generate`는 전체 응답을 모은 뒤 한 번에 출력 검사한다. 도식은 실제 SSE 경로(`GenerationStreamService`)만 그린다.
- 새로 공개하는 것은 상태 이름(`QUEUED`·`GENERATING`·`FAILED`)과 처리 순서뿐이다. 코드 본문, 저장소 링크, 설정값(출력 검사 창 크기 기본값 등), 클래스·메서드 이름(도식 화면에는 표시하지 않음)은 공개하지 않는다. `flows.ts`의 `code` 필드는 검증용 메모이며 화면에 렌더링하지 않는다.
- 저장소가 계속 바뀌는 미완성 상태다. 도식을 다시 확인할 때는 이 커밋 해시와 비교한다.
