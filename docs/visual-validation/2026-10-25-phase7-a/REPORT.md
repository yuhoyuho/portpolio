# Phase 7-A 화면 검수

2026-10-25 KST, 기존 dirty checkout(HEAD/변경 상태는 phase7-evidence 참조), `http://127.0.0.1:3000/`, 개발 Next16.4.3, Chrome155.0.8059.85/channel chrome/headless. visual-validation 스킬 적용. Playwright MCP 탐색은 기존 프로필 점유 오류로 실패했고 CLI로 대체했다. Firefox/WebKit 실행 파일은 없어 미검증이다.

## 실제 수행

자동: 기본/LOCAL_CONTENT_PREVIEW=1 각각 320/360/390/767/768/769/1023/1024/1025/1279/1280/1281/1440/1920×900, 기존390×844/1440×900·태블릿 fixture. overflow/clipping·native 앵커 위치 안정성·menu open/Escape·키보드 순서/포커스·tap 에뮬레이션·상태 대비·active nav·reduced-motion·JS off/IO 실패를 실제 실행했다. 기본 전체34 PASS/2 FAIL/2 SKIP, preview 제한24 PASS. 실제 상세는 기대404/실제500으로 전체 FAIL이다.

수동: PNG를 이미지 도구로 직접 열어 기본320/390/768/1440/1920, 390 열린 메뉴와 첫 링크focus,320 긴 카드, preview390/1440을 판독했다. DESIGN_SPEC의 Dark Hero→Light→Dark Contact, 섹션 순서·번호·선·시스템 폰트·768 nav 전환과 대조했다. Phase6 home-mobile-390.png와 preview390을 비교했다. 승인 디자인 방향 내에서 심각한 가로 넘침·겹침·글자/CTA·focus ring 잘림은 확인되지 않았다. 기본 안내0/preview 안내6 차이는 기존 공개 정책이다. 원본 사이트 재분석·snapshot pixel diff·실제 경력 검수는 하지 않았다.

대표 증거: [320](../../phase7-evidence/home-desktop-320.png), [1440](../../phase7-evidence/home-desktop-1440.png), [1920](../../phase7-evidence/home-desktop-1920.png), [열린 메뉴/focus](../../phase7-evidence/menu-open-focus-390.png), [긴 카드](../../phase7-evidence/long-card-320.png), [preview390](../../phase7-evidence/preview/home-desktop-390.png), [측정/제약](../../phase7-evidence/REPORT.md).

## 이슈와 재검증

| ID | 영향 | 재현/기대/실제 | 증거·재검증 |
| --- | --- | --- | --- |
| P5-R01 | 배포 차단 | 미승인 /projects/not-approved/ 접속 → 기대404/실제500, generateStaticParams 빈 배열 + export 오류 | phase7-evidence/detail-http-desktop.json·mobile.json 및 server.txt. 재현됨·미해결, 기존 실패 assertion 보존 |
| P7-A-TEST | 테스트 정확성 | preview 가정·마우스 이후 focus-visible·native bottom clamp·visible glyph를 잘림으로 판정·모션 전체 이벤트합 조건 오류 | 신규 테스트/기존 모션 테스트 준비·관측 조건 보정 후 재검증 PASS. 초기~4차 로그 보존. UI 코드 수정 없음 |

홈 console/pageerror/requestfailed0은 자동 관측이며 상세 P5-R01의 server500·uncaught 오류와 구분한다. 생성된 긴 full-page PNG는 축소 표시로 읽기 어려워 별도320 카드 crop screenshot을 확인했다(실제 locator screenshot).

## 미검증

VoiceOver/Safari 수동 읽기·실제200%브라우저zoom·실기기·타 엔진·실제OS 탭복귀·느린 네트워크/실제 이미지·production Lighthouse/SEO·상세 HTTP/정적Export 성공. root 글자200% 검사와 visibilitychange 합성 이벤트는 위 검사를 대체하지 않는다. Phase7 전체/Phase8 완료로 해석하지 않는다.
