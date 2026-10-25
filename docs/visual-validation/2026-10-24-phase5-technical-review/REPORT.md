# Phase 5 기술 재검토 브라우저 회귀

2026-10-24 KST, 실제 http://127.0.0.1:3000 dev 서버, 기존 미커밋 Phase 5 UI, 앱/CSS 변경 없음. visual-validation 스킬을 재사용했다. 기존 MCP profile 점유 한계 때문에 이번에는 Playwright CLI/Chrome channel로 재검증했고 MCP를 재호출했다고 주장하지 않는다.

1440×900/390×844·경계9폭·768×1024의 메인/테스트 격리 컴포넌트, 키보드/skip-link/메뉴/앵커·focus·overflow0·JS off/reduce·홈 console/request 오류0을 재확인했다. mobile 홈 PNG를 직접 열어 기존 Phase 5의 동일 프레임과 비교했다. 디자인/모션 변경·원본 사이트 재분석 없음.

P5-R01 상세 HTTP500은 미해결이며404 요구 테스트는 desktop/mobile 모두 FAIL이다. 실제 상세 heading0·프레임워크 empty params 오류를 기록했다. 전체 Playwright exit1,10 PASS/2 FAIL/2 SKIP. 테스트 static detail 렌더는 실제 Next 상세 URL 통과 증거가 아니다.

상세 재현·대안·한계·PNG/JSON/로그는 [기술 재검토 보고서](../../phase5-evidence/technical-review/REPORT.md) 참조. 실제 상세 렌더·export·실콘텐츠·전체 접근성/성능은 BLOCKED/미검증이다.
