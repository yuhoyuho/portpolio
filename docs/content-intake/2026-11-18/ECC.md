# ECC 오픈소스 기여 입력 기록 — 2026-11-18

- 출처: 2026-11-18 사용자 요청에 포함된 공개 문구(카드 제목·역할·성과·소개, PR 4건의 한국어 제목·설명·링크, 전체 보기 링크).
- 게시 승인: 사용자가 요청에서 문구와 링크를 직접 지정했다. receipt 버전은 `user-requested-ecc-2026-11-18-v1`이고, 모든 필드를 approvedPaths·evidencePaths에 등록했다.
- 데이터 위치: `src/content/contributions.ts`. 기존 `PublicRecord` + receipt digest 계약을 그대로 따른다.

## GitHub 원문 대조 (2026-11-18, `gh` CLI 공개 API 조회)

| PR | 상태 / base / 작성자 | 변경 파일 (추가/삭제 줄 수) | 성격 판정 | 공개 문구 대조 |
| --- | --- | --- | --- | --- |
| #3926 `fix(control-pane): bound action output capture and preserve streamed UTF-8` | MERGED 2026-11-16 / main / yuhoyuho | `scripts/lib/control-pane/action-output.js` +26, `server.js` +7/−18, `tests/lib/control-pane-output.test.js` +120, `tests/scripts/npm-publish-surface.test.js` +1 | 실행 코드 · 회귀 테스트 | 일치. 본문에 출력 수집 상한(20,000 UTF-16 코드 단위) 유지, 스트림 UTF-8 디코더 사용, 결정적 스트림 테스트와 실제 자식 프로세스 4 MiB 회귀 테스트가 기재됨 |
| #3921 `fix(gateguard): gate DROP DATABASE, DROP SCHEMA and ALTER TABLE ... DROP COLUMN` | MERGED 2026-11-16 / main / yuhoyuho | `scripts/hooks/gateguard-fact-force.js` +7/−1, `tests/hooks/gateguard-fact-force.test.js` +35, SKILL.md 3개 언어 각 ±1, `manifests/context-packs/skill-triggers@1.json` ±1 | 실행 코드 · 회귀 테스트 | 일치. 세 형태를 destructive gate로 분류하고, deny/allow 회귀 케이스를 추가함 |
| #3920 `fix(skills): preserve concurrent writes during column rename rollout` | MERGED 2026-11-16 / main / yuhoyuho | `skills/database-migrations/SKILL.md` +65/−16, `examples/postgres-column-rename.sql` +74 (Kiro·Pi Core 사본 동기화, `manifests/pi-core.json` +1) | 기술 가이드 · 재현 SQL | 일치. 이중 쓰기, 기존 writer drain, 배치 백필, 불일치 0 확인 후 읽기 전환, 롤백 구간 이중 쓰기 유지, 자기 검증 SQL이 기재됨. 원문 주제는 컬럼 **이름 변경(rename)** |
| #3919 `fix(skills): correct PostgreSQL ADD COLUMN migration guidance` | MERGED 2026-11-16 / main / yuhoyuho | `skills/database-migrations/SKILL.md` +27/−7, `examples/postgres-add-column.sql` +50 | 기술 가이드 · 재현 SQL | 일치. ACCESS EXCLUSIVE 잠금, PG11+ 비휘발 기본값의 재작성 회피, NOT NULL 무기본값 23502 오류를 구분하고 자기 검증 SQL을 추가함 |

- 전체 보기 링크(`is:pr is:merged author:yuhoyuho`) 검색 결과: #3926, #3921, #3920, #3919 4건, 모두 base `main`.
- 저장소: `affaan-m/ECC`. GitHub 설명은 Claude Code·Codex 등 에이전트 하네스용 skills/instincts/memory/security 모음이다.

## 공개 범위와 제외한 주장

- 각 PR 본문의 검증 범위만 근거로 삼는다. #3919·#3920·#3926은 본문에 저장소 전체 `npm test`/JS 스윕이 기존 실패로 막혔거나 중단되었다고 적혀 있고, #3921은 5건의 기존 실패를 기재했다. 따라서 "ECC 전체 테스트 통과"는 쓰지 않는다.
- 운영 장애 감소, 성능 개선율, 사용자 수 같은 성과는 원문에 없으므로 쓰지 않는다. 단위 테스트에서 해당 표현이 없는지 검사한다.
- 미확정: #3920 제목 "컬럼 변경 과정의 데이터 정합성 개선"은 사용자 지정 문구를 그대로 썼다. 원문 주제가 rename이므로 "컬럼 이름 변경 과정의 …"가 더 정확하다는 점은 docs/TASKS.md에 사용자 결정 항목으로 남긴다.
