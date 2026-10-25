# Phase 5 화면 검증

2026-10-24 KST. 대상 http://127.0.0.1:3000/, 기존 미커밋 변경 위 Phase 5 코드. Playwright MCP는 profile 점유 오류, CLI/설치된 Chrome channel로 대체했다. 정확한 실행/범위/제약은 [Phase 5 보고서](../../phase5-evidence/REPORT.md), 실행 로그는 [playwright.txt](../../phase5-evidence/playwright.txt).

실제 홈: 320~1440 대표/경계9폭 overflow0, 6섹션 순서/H1·H2·landmark·앵커·모바일 메뉴·skip-link·focus-visible·JS off/reduce 검사. 최종 홈 console/pageerror/requestfailed0. 빈 상태390/768/1440 화면과 테스트 전용 populated tablet·상세 mobile/desktop PNG를 직접 열어 DESIGN_SPEC의 편집형 구조/색/간격/순서에 대조했다. 원본 재분석/픽셀 복제 비교는 하지 않았다.

| ID | 영향/재현 | 실제 결과/상태 | 증거 |
| --- | --- | --- | --- |
| P5-R01 | 배포/상세 차단: 승인0개로 /projects/not-approved/ 접속 | Next16.4.3 empty params export 제약500. 미해결/BLOCKED, sentinel 생성 안 함. 실제404/export는 승인 프로젝트 후 검사 | [실행 로그](../../phase5-evidence/playwright.txt), [직접 build](../../phase5-evidence/direct-build.txt) |
| P5-L01 | 테스트 전용 상세 H1에 긴 합성 제목/120자 기술명 | 줄바꿈·overflow0, 수정 필요 결함 없음. 실제 프로젝트 URL 검증 아님 | [desktop 상세](../../phase5-evidence/detail-test-only-desktop.png), [모바일 상세](../../phase5-evidence/detail-test-only-mobile.png) |
| P5-V01 | 빈 상태 홈 mobile/tablet/desktop | 순서/여백/타이포/톤 유지·overflow0 | [모바일](../../phase5-evidence/home-390.png), [태블릿](../../phase5-evidence/home-768.png), [데스크톱](../../phase5-evidence/home-1440.png) |

테스트 상세는 브라우저 setContent로 렌더한 합성 UI이며 공개 URL·배포 산출물이 아니다. 200% 확대·보조공학·다른 엔진·실제 콘텐츠·전체 상태 대비/성능은 미검증이다. 기본 text/background 대비만15.49:1 이상 확인했다. 이후 작업은 docs/TASKS를 따른다.
