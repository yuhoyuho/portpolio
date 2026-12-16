# ECC 오픈소스 기여 추가 기록 — 2026-12-16

- 출처: 2026-12-16 사용자 요청("PR #4124가 main에 병합되었으니 포트폴리오에 추가").
- 공개 문구: 기존 4건은 사용자 지정 문구였지만, #4124의 한국어 제목과 설명은 PR 본문을 근거로 Claude가 작성했다. 문구 확정은 사용자 확인이 필요하다.
- receipt 버전: `user-requested-ecc-2026-12-16-v2`. `changes.0`–`changes.4` 전 필드를 approvedPaths·evidencePaths에 등록하고 digest를 다시 계산했다.

## GitHub 원문 대조 (2026-12-16, `gh pr view 4124 --repo affaan-m/ECC`)

| PR | 상태 / base / 작성자 | 변경 파일 (추가/삭제 줄 수) | 성격 판정 | 공개 문구 근거 |
| --- | --- | --- | --- | --- |
| #4124 `fix(hooks): report edited-file type errors to Claude on Stop` | MERGED 2026-12-15T10:30:08Z / main / yuhoyuho, merge commit `a8cc9a0` | `scripts/hooks/stop-format-typecheck.js` +49/−32, `tests/hooks/module-extension-hooks.test.js` +162/−4, `tests/hooks/stop-format-typecheck.test.js` +34/−12, `hooks/README.md` +26 | 실행 코드 · 회귀 테스트 | Closes #4114(Stop 훅이 타입 오류를 stderr·exit 0으로 출력해 에이전트가 보지 못함). 본문: 편집 파일의 TS 오류를 구조화된 block 결정으로 반환, 진단 10건·4,000자 상한, `ECC_STOP_BUILD_FIX=1` 선택형 `/build-fix` 1회 요청, Windows 훅 스위트 104 테스트 통과 |

## 공개 범위와 제외한 주장

- PR 본문에 "실제 Claude Code 세션에서의 종단 간 복구·재컴파일은 미검증"이라고 적혀 있으므로, 자동 복구가 실사용에서 동작한다는 주장은 쓰지 않는다.
- "104 테스트 통과"는 Windows 훅 스위트 범위이므로 저장소 전체 테스트 통과로 쓰지 않는다.
