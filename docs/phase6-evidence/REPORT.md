# Phase 6 승인 UI 구현·검증

2026-10-25 KST. 로컬 http://127.0.0.1:3000, 기존 미커밋 작업 보존. 기준 HEAD f5cbaf1384402d6a723017d48b59f16d691c48b0 + 미커밋 변경. 환경은 environment.json 참조. T0605/Phase 7 구현 없음, 콘텐츠·패키지·라우트·production 정책 변경 없음.

## 구현과 태스크 판정

| 작업 | 이번 완료한 승인 범위 | 전체 태스크 상태 / 남은 조건 |
| --- | --- | --- |
| T0601 | Hero label/CTA 진입, 표제/카드 15% 진입 1회 모션. desktop 240/320ms·8/12px, mobile 200/240ms·4/6px, cubic-bezier(.22,1,.36,1). 초기에 보이던 표제·포커스 포함 요소는 생략 | BLOCKED: 실제 승인 콘텐츠/상세 URL 기반 진입·전환 검증 제외. 승인 범위 구현·검증은 완료 |
| T0602 | 공통 hover/focus/active, 카드 focus-within, aria-current=location, 모바일 Escape·목적지 focus, breakpoint 간 focus 보존, 실제 touch 에뮬레이션 | BLOCKED: 실제 상세 이동/복귀·승인 연락처 링크 검증 제외. 승인 범위 완료 |
| T0603 | 표제 wrap·flex 자식 축소/줄바꿈, 메뉴/포커스, 기본 heading/landmark, 빈 상태 12폭·기존 긴 문자열/격리 카드 검사 | BLOCKED: 실제 콘텐츠·승인 이미지·실제 상세의 최종 반응형/접근성 검증 제외. 승인 범위 완료 |
| T0604 | reduce CSS와 실시간 선호 변경, IO 부재/생성 예외 fallback, JS off, once/동시4개 제한·탭 가시성 이벤트에서 모션 제거, cleanup | BLOCKED: 실제 상세/production export bundle·Lighthouse·실제 콘텐츠 최종 성능 검사 제외. 승인 범위 완료 |
| T0605 | 구현 안 함 | TODO · 미승인 |

부분 검증으로 전체 태스크 DONE을 표시하지 않는 기존 G-P6-START 규칙을 적용했다. 원문 수용 기준·체크박스 및 T0203/T0205·T0404·T0502~T0506 상태는 유지했다.

본문은 서버 HTML부터 visible/opacity1/transform:none이다. Client enhancement 하나만 메인에 추가하며 public DTO나 콘텐츠를 전달하지 않는다. CSS keyframe 이동만 사용하고 숨김·stagger·smooth scroll·반복·타이핑·그림자/고급 효과 없음. reveal와 nav용 IO 두 개, matchMedia change 두 개, 위임 이벤트만 사용하고 scroll/resize 핸들러·React state·추가 리렌더 없음. 요소별 seen Set, 동시 최대4개, 중첩되지 않는 표제/카드 타깃, effect cleanup으로 재실행/누적 방지. 관찰 실패는 disconnect/stop 후 정적 표시. source 7204 bytes는 production compressed bundle 비용 측정이 아니다.

모바일 메뉴는 native details 그대로다. Escape는 메뉴 내부 조작일 때만 summary로 복귀, 메뉴 앵커 선택은 닫힌 메뉴에 포커스를 남기지 않고 목적지 section으로 옮긴 뒤 native 앵커 이동을 유지한다. desktop↔mobile 전환은 기존 포커스에 대응하는 링크/summary로 옮긴다. JS off에서는 native 메뉴/앵커가 계속 동작한다. 카드 전체는 비조작 컨테이너, badge/빈 상태는 버튼처럼 만들지 않았다.

## 실제 명령과 결과

| 명령 | 결과 |
| --- | --- |
| npm run lint | exit0 |
| npm run typecheck | exit0 |
| npm test | exit0 · 13/13 PASS |
| LOCAL_CONTENT_PREVIEW=1 PHASE5_EVIDENCE_DIR=docs/phase6-evidence npm run test:e2e | **exit1 · 22 PASS / 2 FAIL / 2 SKIP**, 전체 FAIL |
| npm run build | exit1 · strict CONTENT_GATE_BLOCKED, profile/experiences/projects/skills 미입력4개 |
| git diff --check | exit0 |

서버는 LOCAL_CONTENT_PREVIEW=1 npm run dev -- --hostname 127.0.0.1로 실행했다. 이 flag는 기존 dev 빈 상태 표시에만 사용한다. 기존 상세 assertion 파일은 바이트 동일성 검사로 보존 확인. next.config.ts·package.json/lock·src/content·src/lib/content·상세 page의 SHA256도 작업 전후 동일하다(invariants.txt). npm build가 preflight에서 멈췄으므로 실제 export/production 성능 성공은 주장하지 않는다. 직접 next build는 이번 재실행 안 함.

첫 E2E는 14 PASS/6 FAIL/2 SKIP. 신규 검사 4건은 scrollIntoView의 중앙 정렬/문서 하단 제한을 무시한 활성 메뉴 기대값과 outline을 바깥 배경 대신 버튼 내부 fill에 비교한 테스트 오류였다. 실제 상단 정렬 가능한 About으로 scroll하고, 3px offset outline이 인접한 section 배경과 대비를 비교하도록 수정했다. 초기 로그 playwright-initial.txt 보존. 실제 앱의 500 실패2건은 수정/skip/기대500 변경하지 않았다. 첫 서버는 preview flag 없이 실행되어 최초 화면에는 dev 빈 상태 설명이 생략됐고, 최종 실행은 flag를 준 서버로 재시작했다.

## 브라우저·화면·접근성 근거

- Playwright 1.64.1 / 설치 Chrome channel / macOS arm64. browser/node exact는 environment.json. desktop1440×900·mobile390×844, 추가768×1024, 경계 포함320/390/767/768/769/1023/1024/1025/1279/1280/1281/1440 폭. 모바일·touch는 에뮬레이션이며 실기기 아님.
- motion-desktop/mobile.json: animationstart의 실제 duration/easing/opacity1 기록, 아래로 이동→복귀→동일 구간 재진입 때 이벤트 증가 없음. nav About 스크롤 후 활성 표시 확인.
- responsive-desktop/mobile.json: 12폭 overflow0, main1/H1 1/H2 5, skip-link→main 포커스, CTA 44px 이상, 기본/active 텍스트4.5:1 이상·outline과 바깥 section 배경3:1 이상. 기존 Phase 5 재실행으로 주요 섹션 text/background 대비·긴 텍스트·1/3 격리 카드/상세도 검사했다. 모든 토큰/컨트롤의 상태 대비 전수 통과나 WCAG 인증은 아니다.
- Enter/Space 메뉴 토글·Escape 복귀, 링크 선택 후 목적지 focus, 767↔768 전환 focus 보존, hasTouch/tap 메뉴/Contact 이동, 카드 hover/focus 동일 border와 본문 불변, 컨테이너 tabindex 부재를 확인했다.
- reduce/IO undefined/IO constructor throw/JS off 네 환경에서 6섹션 가시·opacity1·정적 상태 확인. 빠른 왕복 스크롤·visibilitychange 합성 이벤트·실시간 reduce 변경 후 running animation0·모션 class0. 실제 OS 배경 탭 복귀는 별도 수동 미검증이다.
- 320px에서 root font200%의 텍스트 확대 재흐름 overflow0·CTA 표시 확인. 실제 브라우저200% zoom과 보조공학/VoiceOver·WebKit/Firefox·느린 네트워크/폰트 실패는 미검증이다.
- screenshots home-desktop-{390,768,1440}.png를 직접 열어 확인. 이전 phase5-evidence/technical-review/home-390.png와 비교해 모바일 섹션 순서·그리드·여백·본문 가시성이 유지됨을 확인. desktop 활성 Home underline/강조는 의도한 변화. 원본 사이트 재분석/픽셀 복제 비교는 하지 않았다.
- 홈 콘솔/pageerror/requestfailed는 기존 Phase 5 runtime 검사 재실행 PASS. 실제 상세 요청500은 아래 별도 실패다.
- Playwright MCP navigate는 기존 profile 점유 오류로 실패. 반복 재시도하지 않고 기존 CLI/Chrome channel로 대체. Codex 로컬 preview 열기는 queued 응답으로, 표시 완료를 주장하지 않는다.

## P5-R01 및 다음 검증 경계

실제 상세 기대404·실제500은 desktop/mobile 각각 FAIL, detail-http-desktop/mobile.json과 playwright.txt에 남겼다. 상세 heading0·empty params 오류이며 정상 상세 렌더가 아니다. 기존2 SKIP은 desktop 전용 폭/태블릿 검사의 mobile 중복 제외다. 신규 Phase 6 12건은 PASS이나 전체 E2E를 PASS로 합산하지 않는다.

Phase 7은 시작하지 않았다. 요청 시 메인/공통 UI·기존 격리 컴포넌트 회귀·시각·접근성 검증 범위는 수행 가능하다. 실제 상세 흐름/전체 runtime 성공·export/production 성능·콘텐츠 정확성 완료는 BLOCKED다. 실제 필수 콘텐츠 T0203·T0205 관련 명세/게시 승인·연결 후 strict build, 실제 slug200/metadata·reload·unknown404·params/export·out HTML/RSC/JS/자산 공개정보를 재검증해야 한다. QA10/E04·Phase 7 전체 완료·Phase 8 배포 전·실호스트/basePath 검증은 면제하지 않는다. 호스트/도메인·배포 승인·T0605 선택 효과 승인도 남아 있다.

## 이번 변경 파일

- src/components/enhancements/HomeEnhancement.tsx (신규)
- src/app/page.tsx, src/app/globals.css
- tests/e2e/phase6.spec.ts (신규)
- TASKS.md, docs/TASKS.md, docs/PROGRESS.md
- docs/phase6-evidence/*, docs/visual-validation/2026-10-25-phase6/REPORT.md
