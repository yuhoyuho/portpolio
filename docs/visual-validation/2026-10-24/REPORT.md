# Phase 4 기반 화면 검증

2026-10-24 KST, 미커밋 작업 트리, http://127.0.0.1:3000, Next dev, Playwright1.64.1 + Chrome155.0.8059.85, macOS arm64. visual-validation Skill 적용. MCP는 기존 browser profile 점유로 navigation 실패하여 CLI fallback 사용. 레퍼런스 재조사 없이 DESIGN_SPEC과 기존 분석 증거를 비교 기준으로 사용했다. 완성형 화면/픽셀 일치 비교가 아니다.

- 1440×900/390×844 screenshot 저장, 320/767/768/769/1023/1024/1025/1279/1280/1281 폭 추가 측정. 모든 폭 scrollWidth=viewport, main1/H1 1. gutter20/32/48px, light body와 inverse Footer 계산값 명세 일치.
- Tab 첫 skip link, Enter 후 main focus: E2E desktop/mobile PASS.
- reduce 링크 transition0s, JS off390×844에서 H1/골격 유지.
- 홈 pageerror/console error/HTTP 실패0. unknown URL HTTP404 및 안내 H1 확인(개발 서버).
- favicon404 발견 후 data SVG 빈 아이콘을 metadata에 지정, 재수집0 확인. 승인되지 않은 브랜드 자산 생성 없음.
- 증거: measurements.json, foundation-390.png, foundation-1440.png. 재현: node scripts/inspect-foundation.mjs 및 npm run test:e2e.

미검증: 실제 메뉴 항목/열린 상태 폭 전환, 카드·버튼 합성 화면/긴 문구, 실제 6섹션/상세, hover/focus 전체 상태 대비, VoiceOver/Safari/Firefox/WebKit, 200% 확대, 성능, production export/호스트. 현재 공통 골격 검증을 전체 TEST_PLAN 통과로 확대하지 않는다.
