# FIVLO 검증 기록 — 2026-10-25

판정: **초안·조사·검증 완료 / 공개 UI 연결 BLOCKED / 전체 테스트 FAIL**. Phase7-B 전체 완료·Phase8 진입 아님.

## 실행 결과

| 검사 | 결과 | 증거 |
| --- | --- | --- |
| Lint | PASS exit0 | fivlo-evidence/lint.txt |
| Typecheck | PASS exit0 | fivlo-evidence/typecheck.txt |
| Unit/실제 route 함수 | 15 PASS, 0 FAIL, 0 SKIP, exit0. params=[]·dynamicParams=false·notFound 확인 포함 | fivlo-evidence/unit.txt |
| 공개 승인 검사 | 개발 데이터 오류0, 공개 프로젝트/params 0, 초안/수치 유출 false. release는 projects: required | fivlo-evidence/content-gate.json |
| npm run build | BLOCKED exit1: strict preflight projects: required. Next build/export 단계 도달 못함 | fivlo-evidence/build.txt |
| 전체 Playwright | 34 PASS / 2 FAIL / 기존2 SKIP, exit1. 실패는 P5-R01 desktop/mobile 기대404·실제500 | fivlo-evidence/playwright.txt |
| git diff --check | PASS exit0 | fivlo-evidence/diff-check.txt |

첫 E2E 시도는 sandbox listen EPERM으로 시작 실패. 초기 로그 playwright-sandbox.txt 보존 후 권한 승인으로 전체 재실행했다. 실패 assertion·SKIP·기대 HTTP·프로덕션 게이트·앱 코드는 변경하지 않았다. 기존2 SKIP은 이번 추가가 아니다. 이번 변경은 문서·근거 파일뿐이며 기존 자동 검사에서 신규 회귀는 관측되지 않았다. 전체 PASS로 해석하지 않는다.

## 실제 브라우저 관측

visual-validation 스킬과 Playwright MCP로 http://127.0.0.1:3000 을 조사했다. Chrome desktop 1440×900/mobile390×844에서 상세 링크0·FIVLO/보류 성능 수치 비노출·가로 overflow=false를 확인했다. home-1440.png/home-390.png를 도구로 열어 육안 검토했다. 기존 공개 섹션 구조를 유지하며 Projects는 비어 있다. 새 상세 화면이나 디자인은 추가하지 않았다. 전체 E2E에서 기존 키보드/대비/모션/fallback/반응형/격리 상세 회귀도 재실행했다. 상세가 미공개이므로 실제 FIVLO 목차·홈 왕복·직접 새로고침 성공 검증은 BLOCKED다.

MCP에서 /projects/fivlo/ 직접 접근은 HTTP500. 콘솔은 generateStaticParams()가 빈 배열이고 output:export에서 최소 한 route가 필요하다는 오류를 보고했다. 같은 접근에서 favicon.ico404도 관측했으며 신규 회귀 여부는 미확정이다. 홈 탐색의 콘솔 초기 기록을 상세 오류와 혼동하지 않는다. 타엔진·실기기·VoiceOver·production 성능/SEO·정적 산출물 검사는 이번 미실행이다.

## P5-R01

전체 E2E에서 /projects/not-approved/가 기대404 대신500으로 두 환경 모두 실패했다. 증거 phase5/detail-http-desktop.json, detail-http-mobile.json. FIVLO 승인 DTO가 없어 **실제 승인 프로젝트 연결 후에도 발생하는지**는 검증하지 못했다. 현재 빈 params 상태의 재현이며 해결을 주장하지 않는다. 가짜 slug·게이트 완화·실패 삭제·새 SKIP을 넣지 않았다.

## 공개 차단 및 수정 범위

[FIVLO.md](FIVLO.md)에 근거와 역할·결정 주체·DB 불일치·승인 대기 문구를 명시했다. 기존 src/content/projects.ts의 빈 목록과 모든 공개 selector/상세 컴포넌트/Export 정책을 유지한다. 다른 두 프로젝트도 공개하지 않았다. 검토본은 docs에만 있으며 배포 자산으로 복사/가져오기하지 않는다. 공개 DTO/receipt 생성은 필수 사실과 명시적 문구 승인 후 수행한다.

이번 수정: FIVLO.md, 본 기록, CONTENT.md, CONTENT_SPEC.md, 루트TASKS.md, docs/TASKS.md, docs/PROGRESS.md, docs/visual-validation/2026-10-25-fivlo/REPORT.md와 fivlo-evidence/* 증거. 기존 미커밋 코드/문서 변경은 보존했다. commit/push/배포 없음.
