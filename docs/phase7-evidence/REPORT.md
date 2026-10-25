# Phase 7-A — 콘텐츠 비의존 UI 검증

2026-10-25 KST. 승인 Phase 6 UI가 있는 기존 미커밋 작업 트리에서 수행했다. 이 보고서는 Phase 7 전체 완료를 뜻하지 않는다. 기존 TASKS의 T0701~05 본문·수용 기준·체크박스와 production 콘텐츠 게이트를 유지한다. 실제 콘텐츠 추가·패키지/브라우저 설치·프레임워크/라우팅/export 정책 변경·배포·Phase 8 착수 없음.

## 1. 범위와 환경

AGENTS.md, TASKS.md, docs/TASKS.md, PROGRESS, TEST_PLAN, DESIGN_SPEC, ARCHITECTURE, COMPONENT_SPEC와 앱·콘텐츠 selector/validator·기존 단위/E2E·fixture를 대조했다. 설치된 Next use-client 가이드를 확인했다. 승인 구조는 6섹션·Dark Hero/Light Content/Dark Contact·시스템 폰트·native details·작은 Client enhancement다. 게임/고급 효과 제외.

- URL `http://127.0.0.1:3000/`, 개발 서버. 기본 preview 미설정과 `LOCAL_CONTENT_PREVIEW=1`을 **서버 재시작으로 분리**했다.
- macOS26.6.2 arm64, Node24.22.1, Next16.4.3, Playwright1.64.1, Chrome155.0.8059.85/channel chrome/headless. 상세는 [환경](environment.txt), [Git HEAD](head.txt), [시작 Git 상태](git-status.txt).
- CLI desktop/mobile은 모두 Chromium의 viewport 프로젝트다. 실제 Firefox/WebKit/모바일 기기가 아니다. CLI locale/timezone은 설정 기본값(명시 pin 없음). 별도 메뉴 관측 context는 ko-KR/Asia-Seoul/DPR1: [실제 값](manual-session.json).
- Playwright MCP 탐색은 기존 profile 점유 오류로 실패했다. 다른 프로필 종료/초기화 없이 CLI로 대체했다. MCP로 화면 검증 성공했다고 주장하지 않는다.
- Firefox/WebKit은 실제 launch를 각각 시도했으나 설치 실행 파일 부재. [원문](browsers.jsonl). 스킬의 임의 패키지 설치 금지에 따라 설치하지 않았으며 **미검증**, PASS 아님. Chromium도 bundled 경로 문자열과 실제 사용 Chrome channel을 구분한다.

## 2. 태스크별 판정

| 태스크 | 이번 검증 범위 | 원래 전체 태스크 상태 / 남은 조건 |
| --- | --- | --- |
| T0701 | 메인200, Header/Footer, 순서·앵커·CTA·active nav·메뉴·키보드/touch·빈 콘텐츠·미승인 카드 비노출 PASS | BLOCKED: 실제 승인 프로젝트/연락 링크 흐름·상세 직접 렌더, P5-R01 |
| T0702 | 기본/preview 반응형·격리 긴 카드·이미지 직접 검토 PASS | BLOCKED: 실제 콘텐츠/승인 자산·대표 상세 시각 검증 |
| T0703 | lint/typecheck/단위·홈 runtime PASS, 전체 E2E FAIL, build BLOCKED | BLOCKED: P5-R01·strict export·산출물/실제 링크·이미지 |
| T0704 | 제한 자동 접근성·키보드/상태 대비·fallback 및 dev 로딩 관측 완료 | BLOCKED: VoiceOver/실제 zoom/다른 엔진·실제 이미지·production Lighthouse/SEO |
| T0705 | 테스트 검증 조건 보정·회귀 완료, 앱 수정 필요 결함은 이번 범위에서 확인되지 않음 | BLOCKED: P5-R01 미해결, 배포 차단 결함 0 충족 안 됨 |

**Phase 7 전체 0/5 유지.** 위 PASS는 기재한 부분 범위만 의미한다. 기존 수용 기준을 축소하지 않았다.

## 3. 실행 명령과 결과

저장 로그의 npm 명령 본문 및 마지막 집계를 기준으로 판정했다. 초기 실패 로그도 보존했다.

| 실행 | 결과 | 증거 |
| --- | --- | --- |
| `npm run lint` | exit0 | [lint](lint.txt) |
| `npm run typecheck` (`tsc --noEmit`) | exit0 | [typecheck](typecheck.txt) |
| `npm test` | exit0, 13 PASS/0 FAIL | [단위](unit.txt) |
| `PHASE5_EVIDENCE_DIR=docs/phase7-evidence PHASE6_EVIDENCE_DIR=docs/phase7-evidence npm run test:e2e -- --workers=1` | **exit1, 34 PASS/2 FAIL/2 SKIP** | [최종 전체](playwright.txt) |
| preview 서버에서 `LOCAL_CONTENT_PREVIEW=1 PHASE6_EVIDENCE_DIR=docs/phase7-evidence/preview PHASE7_EVIDENCE_DIR=docs/phase7-evidence/preview npm run test:e2e -- tests/e2e/phase6.spec.ts tests/e2e/phase7.spec.ts --workers=1` | exit0, 24 PASS/0 FAIL/0 SKIP (범위 한정) | [preview](preview/playwright.txt) |
| `npm run build` | exit1, `CONTENT_GATE_BLOCKED`: 승인 profile/experiences/projects/skills 4항목 부재. next build 전에 strict preflight 차단 | [build](build.txt) |
| `git diff --check` 및 보호 파일 SHA 비교 | 최종 검증 로그 참조 | [diff](diff-check.txt), [보호 파일](protected-diff.txt) |

접근성·반응형 명령은 위 전체 및 preview Playwright 안의 `phase7.spec.ts`와 기존 `phase5/phase6.spec.ts`를 실행한 것이다. axe/Lighthouse를 실행하거나 설치하지 않았다. 기존 SKIP 2건은 모바일 프로젝트의 대표폭/태블릿 중복 제외이며 상세 실패를 skip한 것이 아니다.

### 테스트 보강과 초기 실패

- 신규 `tests/e2e/phase7.spec.ts`: landmark/heading/ARIA 참조·실제 Tab/Shift+Tab 순서, 모든 표시 링크/summary의 4상태 텍스트 대비·44px 조작 영역, 14폭 empty layout/앵커 안정성, dev 리소스/메타/CLS 관측, observe 메서드 예외/no-JS native 메뉴, 테스트 프로세스에서만 긴 3카드 4폭 검사.
- phase6 증거 디렉터리 env override를 추가해 과거 증거 덮어쓰기를 피했다. 초기 기존 모션 검사는 Hero 진행 중 동시4개 제한과 아직 방문하지 않은 섹션의 첫 등장을 전체 이벤트 합으로 비교해 불안정했다. Hero 종료 대기→Skills 표제 명시적 진입→Skills 횟수 유지 및 관측된 각 section-reveal 중복0을 검사하도록 바꿨다. 실제 앱 모션은 변경하지 않았다.
- 신규 검사 오류 보정: preview 미설정의 empty-state0과 preview의6 구분, 마우스 이후 programmatic focus를 실제 Tab modality로 변경, native 앵커의 문서 하단 clamp를 허용하고 화면 내 제목·URL·100ms 위치 안정성을 검사, line-height 밖으로 보이는 글자를 실제 hidden/clip 잘림과 구분했다. 페이지 전체 scrollWidth 검사는 그대로 유지한다.
- [초기](playwright-initial.txt), [2차](playwright-second.txt), [3차](playwright-third.txt), [4차](playwright-fourth.txt)에 당시 실패·횟수를 보존했다. 테스트 수정 후 위 최종 전체 결과로 보고한다. 테스트 코드를 수정하는 동안 실행한 초기 회차는 당시 코드/로그 기준이며 최종 결과로 합산하지 않는다.
- 앱 src/콘텐츠/production gate/상세 정책 및 P5-R01 테스트는 변경하지 않았다. [변경 전 SHA](protected-before.sha)/[후 SHA](protected-after.sha)가 일치한다.

## 4. 접근성 — 자동과 수동 구분

**자동 PASS(Chromium 범위)**

- main/banner/contentinfo 각1, H1→H2×5, lang ko, 6개 section label 참조, 표시 내비게이션 수, skip-link 첫 포커스→main. 순서는 [semantics](semantics-desktop.json), [mobile](semantics-mobile.json).
- Tab/Shift+Tab으로 Home~Contact, summary Enter/Space, Escape 닫기/summary 복귀, 메뉴 링크 선택 후 대상 포커스, 767↔768 focus 이전. modal이 아닌 native details에 trap을 만들지 않음. ARIA current=location 확인. summary의 펼침 의미는 native semantics를 사용하며 불필요한 수동 aria-expanded를 추가하지 않았다.
- 기존 touch context의 tap, 모든 표시 header/main/footer 링크·summary 최소44×44. Hover/Focus/Active에서 본문 유지·카드 focus-within과 명시 링크. 키보드·터치 에뮬레이션이며 실기기 검사 아님.
- 표시 링크/summary default/hover/keyboard-focus/active computed 색 대비와 본문·표제·메타·preview 안내 검사. [desktop](contrast-desktop.json), [mobile](contrast-mobile.json), [preview](preview/contrast-desktop.json). focus ring 표시는 신규 검사, primary outline≥3:1은 기존 phase6 responsive 검사로 재실행했다. 측정은 solid background 추적 방식이며 모든 픽셀/gradient·실제 이미지 전수 WCAG 인증은 아니다.
- reduced-motion 초기/실시간 변경, IO undefined·constructor throw·observe throw, JS off에서도 본문/CTA와 native 메뉴·키보드 앵커 유지. JS off에서 optional Escape/선택 후 닫기 기능까지 지원한다고 주장하지 않는다.
- 빠른 왕복·합성 visibilitychange 후 움직임 종료. 실제 OS 백그라운드/복귀는 미검증.

**수동 수행**: 생성 PNG를 실제 이미지 도구로 열어 320/390/768/1440/1920 기본 화면, 390 열린 메뉴/링크 focus, 320 긴 카드, preview 대표폭을 육안 확인했다. 텍스트 가독성·선/간격·조작 영역 겹침·focus ring 잘림을 확인하고 기존 Phase6 390 PNG와 비교했다. 자동 스크린샷을 사람이 눈으로 판독한 범위이며 수동 키보드 세션/스크린리더 검사를 대신하지 않는다.

**미검증**: VoiceOver+Safari 실제 읽기·다른 보조공학, 실제 브라우저200% zoom, OS 고대비/forced-colors, 느린 네트워크 및 승인 이미지 실패, 실기기. 기존 root 글자200% 재흐름 검사는 자동 재실행했으며 브라우저 zoom과 다르다.

## 5. 반응형·시각

- 신규 기본/preview: 320/360/390/767/768/769/1023/1024/1025/1279/1280/1281/1440/1920 ×900. [기본 측정](responsive-desktop.json), [preview 측정](preview/responsive-desktop.json). 기존 390×844·1440×900 프로젝트와768×1024 격리 fixture도 재사용했다.
- 페이지 전체 가로 넘침0, hidden/clip에 의한 선택 본문 잘림0, 6섹션 유지, 768부터 inline nav·그 미만 native 메뉴, CTA wrap 및 앵커 위치 안정성 PASS. 실제 텍스트 상자 scrollHeight가 큰 경우 overflow visible인 글자 영역을 무조건 결함으로 처리하지 않았다.
- 기본 상태는 안내0·내용 없는 섹션 표제 유지, preview는 안내6·필드명 표시. 두 조건 모두 실명/가상 경력/미승인 카드·상세 링크를 추가하지 않았다.
- 테스트 프로세스의 긴 한국어 제목·공백 없는120자 기술명·0/1/3카드·이미지 없음은 기존 fixture 재사용. 신규3카드 320/768=1열,1024/1920=2열·가로 넘침0. [측정](long-cards-desktop.json), [320 카드](long-card-320.png). 격리 상세는 정적 HTML 레이아웃 검사일 뿐 HTTP 상세 성공 증거가 아니다. 긴 실제 URL·승인 이미지 포함 최종 검증은 별도다.
- 기존 Phase6 PNG 및 DESIGN_SPEC의 섹션 톤·번호·토큰·네비 배치와 육안 대조. 원본 사이트 재분석/픽셀 복제·승인된 시각 snapshot 자동 diff는 하지 않았다. Next dev 도구 badge는 개발 환경 요소다.

## 6. 브라우저 결과

| 엔진 | 실행 환경 | 결과 |
| --- | --- | --- |
| Chromium | Chrome155/channel chrome, headless desktop/mobile viewport | 콘텐츠 비의존 검사 PASS, 전체 suite는 P5-R01 때문에 FAIL |
| Firefox | launch 시 실행 파일 없음 | **미검증**, 설치하지 않음 |
| WebKit | launch 시 실행 파일 없음 | **미검증**, 설치하지 않음 |

Safari 실기기/앱을 WebKit 실행으로 대체하거나 Firefox/WebKit을 PASS 처리하지 않았다.

## 7. 개발 환경 성능·SEO 기초 관측

- 소스상 자체 `'use client'`는 HomeEnhancement 하나이고 useEffect 1개, React state/전역 Provider 없음. Header/Footer/본문은 Server. effect가 class·aria/focus를 직접 보강하며 콘텐츠 렌더와 분리돼 있다. 이는 정적 코드 점검이고 React Profiler로 렌더 횟수/메모리 누수 부재를 증명한 것은 아니다. route 전환 반복 mount/unmount 프로파일은 미실시.
- 개발 script18개를 응답 body로 받아 로컬 gzip한 합856,339bytes(약836.3KiB), 자체 HomeEnhancement chunk12,737bytes→gzip2,612bytes(약2.55KiB). [원시 측정](development-js.json). HMR/devtools/개발 React 포함, 서버 실제 gzip 전송·production bundle 예산 판정이 아니다. production 초기≤180KiB/자체≤10KiB 판정 **BLOCKED**.
- 홈 관측에서 img0·font 요청0, 시스템 폰트. 요청 실패/console error/pageerror0. [desktop](loading-desktop.json), [mobile](loading-mobile.json). 이미지 컴포넌트 소스에는 width/height·lazy가 있으나 현재 이미지가 없어 실제 로딩·ratio·lazy 품질 PASS를 주장하지 않는다.
- PerformanceObserver 초기800ms 표본에서 non-recent-input layout-shift 항목0(합0). 개발 cold-load 전용 긴 측정/3회 중앙값/실사용 CLS·LCP·INP 결과가 아니다. 상호작용 trace·INP·TBT·production Lighthouse 점수 **미측정/BLOCKED**.
- 실제 title `Backend Developer`, lang ko, robots `noindex, nofollow`, canonical 없음(잘못된 localhost 배포 canonical 없음), main/heading 구조 확인. description/승인 이름·공유 OG/도메인 canonical·sitemap·robots 배포 정책은 미완성/자료·도메인 의존. 빈 SVG favicon 기본값을 실제 브랜드 자산 완료로 보지 않는다.
- 최종 SEO 점수·상세 고유 metadata·승인 이미지·성능·export/out 공개정보 점검은 실제 콘텐츠와 strict production build 성공 후 수행한다.

## 8. P5-R01 — 미해결

`/projects/not-approved/` 기대404·실제500, desktop/mobile 동일. Next16.4.3에서 output export + generateStaticParams 빈 배열 오류. 실제 응답은 [desktop](detail-http-desktop.json), [mobile](detail-http-mobile.json), stack은 [서버](server.txt).

기존 `phase5.spec.ts` assertion·파일 바이트를 보존했다. fail 제거/skip/500 기대/xfail 변경 없음. 따라서 전체 Playwright는 **FAIL**이다. 별도 route 함수·static fixture 성공은 HTTP 상세 렌더 성공이 아니다. 실자료나 가짜 slug로 결함을 덮지 않았으며 정책을 변경하지 않았다.

## 9. 실제 자료 이후 재검증·Phase 7-B

**진입에 필요한 입력**: T0203 실제 경력/프로젝트 사실·근거 정리, T0205 관련 계약/게시 문구·이름/익명화·기술/연락처·링크/자산 공개 승인, 실제 필수 자료 연결 범위와 Phase7-B 실행 요청. 최소 공개 프로젝트/상세·실제 연락 수단 등 기존 콘텐츠 필수 조건을 유지한다. 입력만으로 Phase7 전체 DONE이 되지 않는다.

**7-B에서 반드시 다시 확인**:

1. strict npm build/export 성공(T0404), 실제 승인 slug200/고유 metadata/직접 reload·Home→Projects→Detail→Home 및 unknown404/P5-R01 해소. 전체 E2E에 알려진 실패가 없어야 한다.
2. 실제 0/1/여러 카드·긴 문구·외부 URL·모든 승인 이미지·역할/결과/검증 사실·mailto/실제 href. 이미지 크기 예약/lazy/failure·responsive·대비·heading/alt 재검증.
3. out/HTML/RSC/JS/metadata/sitemap/자산 공개정보 전수 검사. private/pending/TODO/fixture 유출0. 현재 dev 검사로 QA07/QA10/E04 완료하지 않는다.
4. Firefox/WebKit 환경 준비 후 양 엔진 핵심 흐름·VoiceOver/Safari·실제200% 확대/실기기 등 남은 수동 검사.
5. 동일 production build의 Lighthouse3회/중앙값·번들/이미지/폰트/레이아웃 지표·도메인 SEO. 호스트/basePath/HTTP404·실URL 공유는 호스트 확정 후 실환경에서 검증.

P5-R01·콘텐츠/export·production 성능/SEO를 BLOCKED로 유지한다. 기존 수용 기준·G-RELEASE·Phase8 사용자 승인 조건은 바꾸지 않는다.
