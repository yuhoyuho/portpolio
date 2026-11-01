# 품질·검증 계획 — Phase 3

작성일: 2026-10-24 KST. **미래 수용 조건**이다. 앱이 없으므로 아래 브라우저/성능 검사를 실행하거나 통과했다고 주장하지 않는다. 요구 ID는 [REQUIREMENTS.md](REQUIREMENTS.md) C/V/Q, 토큰/모션은 [DESIGN_SPEC.md](DESIGN_SPEC.md), 타입·공개 경계는 [ARCHITECTURE.md](ARCHITECTURE.md)를 따른다.

## 1. 환경·뷰포트·데이터

- Chromium: 320×800, 390×844, 768×1024, 1024×768, 1440×900. breakpoint 경계 767/768/769 및 1023/1024/1025px(높이900), 1279/1280/1281px는 컨테이너 최대 폭 확인.
- WebKit/Firefox: 390×844 및 1440×900 핵심 흐름. Chrome/OS 실제 버전, Playwright/browser build, DPR, locale ko-KR, timezone Asia/Seoul, 실행 SHA/날짜 기록. 에뮬레이션과 실제 모바일 기기 검증을 구분한다.
- 메인과 대표 상세 각각 검증. 프로젝트 0/1/3개, 긴 한국어 제목80자·공백 없는 기술명120자·긴 URL, 선택 이미지 없음, 역할 none, 검증 notPerformed를 내부 합성 fixture로 확인한다. 합성 fixture는 실적이 아니며 release 데이터/산출물 제외.
- 200% 브라우저 확대와 텍스트 확대, 좁은 폭 재흐름, 느린 네트워크·JS 미실행·폰트 실패를 수동 보완한다.

## 2. 측정 가능한 수용 조건

| ID / 연결 | 조건·검사 | 실패 기준 |
| --- | --- | --- |
| QA01 C02/Q01 | 모든 viewport에서 section ID/순서6개, 문서 scrollWidth≤clientWidth+1px | 겹침·본문/CTA 잘림·페이지 전체 가로 스크롤. overflow hidden으로 덮은 것도 실패 |
| QA02 Q02 | 200% 확대·큰 글자에서 제목/CTA/메뉴 모두 접근, 고정 높이 잘림0 | 정보 손실·조작 불가. 코드/넓은 도식만 독립 스크롤 허용 |
| QA03 Q03/V05 | 키보드 Tab/Shift+Tab으로 모든 핵심 링크/summary 도달, Enter/Space/Escape 계약 확인 | trap0, 포커스 가려짐0, 건너뛰기 동작 실패0, focus outline 잘림0 |
| QA04 Q04 | lang ko, main1/H1각1, H2→H3 계층, 링크 이름·alt, DOM 읽기 순서 확인 | 이름 없는 컨트롤0, alt 누락0, 목적지 없는 링크0. VoiceOver+Safari 수동으로 메인/상세/메뉴 읽기 확인 |
| QA05 Q05 | 일반 텍스트4.5:1 이상, 큰 텍스트3:1, 필수 경계·포커스3:1 이상 | 모든 배경 scope/default/hover/focus에서 미달. 큰 텍스트는24px 이상 또는 굵은18.66px 이상 기준, 장식선 제외 |
| QA06 V04/V06/Q05 | reduce에서 animation/transform 이동/smooth-scroll0, JS off/observer 실패 시 본문·CTA 가시 | 타이핑 대기·숨은 콘텐츠·무한 반복1개라도 실패. 빠른 스크롤/탭 복귀 후 동일 |
| QA07 C03~C10 | approved 공개 레코드만 HTML/RSC/JS/metadata/sitemap/자산에 존재 | TODO·private·pending·합성 fixture marker 유출0, 필수 데이터 누락 release 실패 |
| QA08 C02/C07 | Home→Projects→상세→Home 앵커, 직접 상세 새로고침, unknown slug404, mailto/외부 실제 승인 href | 깨진 내부 링크·중첩 링크·이미지404·승인 안 된 외부 링크0. 메일 발송/외부 서비스 성공까지 자동 주장하지 않음 |
| QA09 Q06 | 이미지 width/height 또는 aspect 공간 예약, 지연 로딩에서도 본문 읽기 | 잘못된 비율·레이아웃 점프·외부 iframe 의존0 |
| QA10 기술 | tsc noEmit·명시적 ESLint 명령·production export build 모두 exit0 | 콘솔 uncaught/hydration 오류0, same-origin 요청 실패0. 별도 lint 스크립트로 검사, build가 lint 대체 아님 |

색상 대비는 실제 computed style과 최종 배경 합성값으로 재계산한다. Phase 3 토큰 계산은 설계 값의 산술 검사만 통과한 것이며 WCAG 적합 인증이 아니다. 자동 접근성 검사 도입 시 수동 키보드·스크린리더를 대체하지 않는다.

## 3. 성능·자산 예산

다음은 작은 정적 텍스트 중심 사이트의 **제안 수용선**이며 실측 결과가 아니다. Phase 3/A01·A02 검토 시 확정하고 측정 실패를 숨기려고 완화하지 않는다.

| 항목 | 제안 예산 |
| --- | --- |
| Lighthouse mobile | production 메인/대표 상세 각각 performance≥90, accessibility≥95, best-practices≥95, SEO≥95(승인된 도메인 메타 검사 포함) |
| 주요 lab 지표 | LCP≤2.5s, CLS≤0.1, TBT≤200ms, 점수와 별도로 기록 |
| 상호작용 | 메뉴/앵커/카드 입력→다음 paint 표본≤200ms 목표, trace로 확인. Lighthouse만으로 INP 통과 선언 금지 |
| JS | 초기 route 전송 compressed JS 총합≤180KiB, 자체 enhancement 추가분≤10KiB, 압축 방식(gzip/br)을 기록 |
| 이미지 | thumbnail variant 각≤150KiB, 상세 개별≤250KiB, 첫 viewport에서 요청한 이미지 합≤300KiB. GIF/자동재생 video/iframe0 |
| 폰트 | 기본 외부 폰트 요청0; 별도 승인 도입 시 전체 font 전송≤150KiB, 필요한 weight/글자만 |
| 초기 요청 | main/상세 각각 첫 viewport cold load 요청≤20, 전체 route 스크롤 후 이미지 lazy 포함 비용은 별도 기록 |

동일 production build·Chrome/Lighthouse 버전·환경에서 모바일 기본 throttling 설정/정확한 CPU·네트워크 수치·viewport·캐시 cold 조건을 보고서에 저장한다. 라우트당 3회 실행, 점수/지표의 중앙값과 최소~최대 기록. lab 중앙값으로 판정하되 심한 outlier 원인도 검토한다. desktop도 동일 조건 세트로 3회 별도 측정, 모바일과 섞지 않는다. INP 실사용 p75 데이터는 트래픽이 없으면 “미확보”; TBT·수동 trace가 이를 증명하지 않는다. 예산 초과 시 원인/영향과 수정 또는 명시적 사용자 예외를 기록한다.

## 4. Playwright 기능·시각 시나리오

| 시나리오 | 절차·assert | 연결 작업 |
| --- | --- | --- |
| E01 홈/앵커 | heading/landmark/6섹션 순서, 주/보조 CTA 목적지, skip-link | T0501/02/06, T0701 |
| E02 mobile 메뉴 | summary 열기·닫기, Tab·Shift+Tab, JS off, optional Escape 복귀, 열린 상태 폭 전환 | T0501, T0603 |
| E03 카드/상세 | 텍스트/이미지 카드, 역할/결과 요약과 상세 일치, 상세 8블록·목차, 홈 복귀 | T0504 |
| E04 정적 route | 승인 slug만 생성, 직접 URL reload, unknown slug404, basePath 자산(호스트 선정 후) | T0404, T0803 |
| E05 공개 정책 | missing/private/pending/unknown·metric 근거 부족을 validator가 거부, 선택 누락은 통과 | T0403, T0802 |
| E06 인터랙션 | hover/focus-within 테두리·링크, touch 핵심 정보 상시, normal/reduce/JS off·observer 오류 | T0601/02/04 |
| E07 visual | 대표 viewport 첫 화면·각 섹션·상세 상단/본문·메뉴 open·포커스 screenshot, 긴 문자열 fixture | T0702 |
| E08 runtime | console/pageerror/requestfailed 수집, 모든 내부 링크·이미지 상태, hydration | T0703 |

스크린샷은 같은 OS/browser/font/DPR에서 fonts ready·이미지 decode 이후, reduced-motion으로 정적 프레임을 비교한다. 기본 diff 제안은 threshold .2/maxDiffPixelRatio .005, 의미 있는 구조 차이는 수치 이하라도 수동 실패 처리. 폰트 플랫폼 차이는 별도 baseline으로 분리한다. [Playwright 시각 비교](https://playwright.dev/docs/test-snapshots)에 따라 승인된 새 화면을 baseline으로 삼고, 원본 복제 pixel 일치가 목표가 아니다. baseline 자동 갱신으로 실패를 지우지 않는다. 모션 normal 상태는 E06에서 따로 검사한다.

## 5. SEO·릴리스·보고 형식

제목/description/OG/정규 URL은 실제 승인 문구·도메인, 각 상세별 고유성, lang ko, favicon·OG 자산200, robots/sitemap의 공개 경로 일치 검사. 사이트 origin이 미정인 로컬 SEO 점수는 배포 승인 근거로 쓰지 않는다. 공유 preview/프로젝트 상세/404를 실제 호스트에서 확인한다.

결과에는 작업 ID·build SHA·환경·명령·횟수·실측·PASS/FAIL/미실행·증거 경로·잔여 결함을 남긴다. P0 결함0, 필수 검사 통과, 사용자 콘텐츠/배포 승인이 릴리스 조건이다. 현재 수행한 것은 문서·대비 산술 검사뿐이며 이 계획의 앱 검증은 모두 미실행이다.

## 2026-11-01 실제 Murmur 추가에 따른 갱신

섹션 순서는 Hero/Projects/About/Experience/Skills/Contact, 공개 프로젝트 수는1이다. 과거 빈 프로젝트/빈 params 기대는 실제 Murmur1개로 갱신하며 별도의 빈 콘텐츠 fixture 단위 검사는 유지한다. 미존재 상세의404 기대도 유지한다. `tests/e2e/murmur.spec.ts`에서 실제 상세200·새로고침·홈 왕복·미존재404·320/390/768/1024/1440px 및200% 텍스트 확대를 검사한다. 결과는 이번 visual-validation 보고서를 따른다.
